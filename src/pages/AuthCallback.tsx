import { toastError } from "@/lib/utils";
import type { HttpErrorLike } from "@/lib/errors";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api, queryClient } from "../lib/api";
import { endSupabaseSession, supabase } from "../lib/supabase";
import PhoneVerificationModal from "@/components1/PhoneVerificationModal";
import { LogoLoader } from "@/components/LogoLoader";

/**
 * Back to the sign-in page, keeping the page the visitor was heading for (the Google button stored it before
 * leaving), so an interrupted Google sign-in can simply be tried again.
 */
function loginPathKeepingReturn(): string {
  try {
    const returnTo = sessionStorage.getItem("postLoginRedirect");
    if (returnTo && returnTo !== "/") return `/login?returnTo=${encodeURIComponent(returnTo)}`;
  } catch {
    /* storage unavailable */
  }
  return "/login";
}

/**
 * Completes a Google sign-in.
 *
 * The whole exchange is one call to /auth/google carrying the Supabase access
 * token. The server verifies that token with Supabase and decides whether this
 * is a sign-in or a first-time sign-up.
 *
 * This replaces a scheme that derived a password from the Supabase user id
 * ("Google" + six characters of the uuid + "123!") and drove /auth/register and
 * /auth/sign-in with it. Besides making every Google account's password
 * guessable from a public identifier, it could not sign in an address that
 * already had a password account, it broke on names shorter than three
 * characters, and it matched on backend error strings that no longer existed -
 * so a user who had not signed up was told "Invalid email or password".
 */

type GoogleAuthResponse = {
  data: {
    token: string;
    user: Record<string, unknown>;
  };
};

const AuthCallback = () => {
  const navigate = useNavigate();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  /** Guards against the effect running twice under React 18 strict mode. */
  const startedRef = useRef(false);
  /**
   * Whether the page is still open. A ref rather than a variable inside the effect: under strict mode React
   * mounts, unmounts and remounts once, and the startedRef guard means only the first run does the work, so a
   * per-run variable would already read "unmounted" when that work finishes and the page would sit on
   * "Completing sign-in…" for ever.
   */
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /** Stores the session this app issues, and sends the visitor on their way. */
  const completeSignIn = useCallback(
    (payload: GoogleAuthResponse) => {
      // The Google session has done its job; this app's own token takes over.
      // Keeping it would let the next person on this computer back in.
      endSupabaseSession();
      queryClient.setQueryData(["auth"], payload.data);
      localStorage.setItem(
        "studentAuth",
        JSON.stringify({ ...payload.data, timestamp: Date.now() }),
      );
      toast.success("Signed in successfully.");

      /**
       * Return the visitor to whatever sent them to sign in. The Google button
       * preserves it across the OAuth round trip in sessionStorage, because the
       * redirect back from Google cannot carry app state in the URL.
       */
      let returnTo = "/";
      try {
        returnTo = sessionStorage.getItem("postLoginRedirect") || "/";
        sessionStorage.removeItem("postLoginRedirect");
      } catch {
        /* storage unavailable; the default is fine */
      }
      navigate(returnTo, { replace: true });
    },
    [navigate],
  );

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const finishAuth = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");

        /**
         * Pressing Cancel (or "Back to app") on Google's page is not an error: say so gently and put the visitor
         * back on the sign-in page. Anything else Google refuses is reported in Google's own words.
         */
        const oauthErrorCode = params.get("error");
        if (oauthErrorCode === "access_denied") {
          endSupabaseSession();
          toast.info("Google sign-in was cancelled. You can try again or log in with your email.");
          if (mountedRef.current) navigate(loginPathKeepingReturn(), { replace: true });
          return;
        }
        const oauthError = params.get("error_description") || oauthErrorCode;
        if (oauthError) {
          throw new Error(oauthError);
        }

        /**
         * PKCE. The client redeems ?code= by itself while it starts up, and
         * getSession() waits for that, so ask for the session first and only
         * exchange the code if it is still unredeemed - redeeming it twice
         * fails. There is deliberately no fallback that accepts tokens from the
         * URL fragment: that let a crafted link sign a visitor into an
         * attacker's account.
         */
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        let session = sessionData.session;

        if (!session && code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          session = data.session ?? null;
        }

        /**
         * Opened with nothing from Google at all - a bookmark, a refresh after the sign-in finished, or Back
         * from the next page. There is nothing to finish and nothing went wrong, so no error message.
         */
        if (!session && !code) {
          if (mountedRef.current) navigate(loginPathKeepingReturn(), { replace: true });
          return;
        }

        if (sessionError || !session?.access_token) {
          throw new Error(
            sessionError?.message || "Google did not return a session.",
          );
        }

        if (!mountedRef.current) return;
        setAccessToken(session.access_token);

        try {
          const response = await api().post<GoogleAuthResponse>("/auth/google", {
            accessToken: session.access_token,
          });
          if (mountedRef.current) completeSignIn(response.data);
        } catch (caught) {
          const error = caught as HttpErrorLike;
          /**
           * The one expected failure: there is no account yet and the server
           * needs a mobile number before it can create one. Everything else is
           * a real error.
           */
          if (error?.response?.data?.code === "PHONE_REQUIRED") {
            if (mountedRef.current) {
              setPendingEmail(session.user?.email ?? "");
              setShowPhoneVerification(true);
            }
            return;
          }
          throw error;
        }
      } catch (caught) {
        const error = caught as HttpErrorLike;
        // The status only: the full error carries request config and headers.
        if (import.meta.env.DEV) console.error("Google sign-in failed:", error?.response?.status ?? error?.message);
        toastError(error, "Google sign-in failed");
        endSupabaseSession();
        if (mountedRef.current) navigate(loginPathKeepingReturn(), { replace: true });
      }
    };

    void finishAuth();
  }, [navigate, completeSignIn]);

  const handlePhoneVerificationSuccess = async (mobile: string) => {
    if (!accessToken) {
      toast.error("Your Google session expired. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    try {
      const response = await api().post<GoogleAuthResponse>("/auth/google", {
        accessToken,
        mobile,
      });
      setShowPhoneVerification(false);
      completeSignIn(response.data);
    } catch (caught) {
      const error = caught as HttpErrorLike;
      if (import.meta.env.DEV) console.error("Google sign-up failed:", error?.response?.status ?? error?.message);
      // Kept open so a duplicate mobile number can be corrected in place
      // instead of restarting the whole OAuth round trip.
      toastError(error, "Could not finish creating your account");
    }
  };

  return (
    <div className="sfs-ui sfs-skin flex min-h-screen items-center justify-center bg-surface px-4">
      <PhoneVerificationModal
        isOpen={showPhoneVerification}
        onClose={() => {
          // Closing the phone step abandons the sign-up: drop the half-finished Google session as well, so it
          // cannot carry over to the next person on this computer.
          setShowPhoneVerification(false);
          endSupabaseSession();
          toast.info("Sign-up was not finished. You can continue with Google again at any time.");
          navigate(loginPathKeepingReturn(), { replace: true });
        }}
        onSuccess={handlePhoneVerificationSuccess}
        userEmail={pendingEmail}
      />
      {!showPhoneVerification && (
        <div className="card px-10 py-10 shadow-raised">
          <LogoLoader label="Completing sign-in…" />
        </div>
      )}
    </div>
  );
};

export default AuthCallback;
