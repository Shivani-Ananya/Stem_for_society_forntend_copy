import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  PlusCircle,
  Settings,
} from "lucide-react";
import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import DashboardShell from "../components/dashboard/DashboardShell";
import type { ShellGroup } from "../components/dashboard/shared";
import { usePartner } from "../lib/hooks";
import { useDailySignOut } from "../lib/useDailySignOut";

const PARTNER_NAV: ShellGroup[] = [
  {
    links: [{ label: "Dashboard", url: "/partner", icon: LayoutDashboard }],
  },
  {
    label: "Your courses",
    links: [
      { label: "Trainings", url: "/partner/trainings", icon: BookOpen },
      { label: "Create a course", url: "/partner/create", icon: PlusCircle },
      { label: "Students", url: "/partner/students", icon: GraduationCap },
    ],
  },
  {
    label: "Account",
    links: [{ label: "Settings", url: "/partner/settings", icon: Settings }],
  },
];

/** Until a partner is approved, only the dashboard (which explains the wait) is open. */
const PENDING_NAV: ShellGroup[] = [
  {
    links: [{ label: "Dashboard", url: "/partner", icon: LayoutDashboard }],
  },
];

export default function PartnerLayout() {
  const { signOut, user, isLoading } = usePartner();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthRoute =
    location.pathname === "/partner/signin" ||
    location.pathname === "/partner/signup";

  useEffect(() => {
    if (!isLoading && !user && !isAuthRoute) {
      navigate("/partner/signin", {
        replace: true,
        state: { from: location.pathname + location.search },
      });
      return;
    }

    /** Disabling extra safety check to ensure partner does not use other pages while they are yet to be approved */
    if (user?.user.isApproved === false) {
      navigate("/partner");
      return;
    }
  }, [
    user,
    isLoading,
    isAuthRoute,
    navigate,
    location.pathname,
    location.search,
  ]);

  // Stays signed in through the day; signs out after midnight once idle.
  useDailySignOut("partner", Boolean(user) && !isAuthRoute, signOut);

  const handleLogout = () => {
    signOut();
    navigate("/partner/signin");
  };

  if (isAuthRoute) {
    return <Outlet />;
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardShell
      panelName="Partner panel"
      roleLabel="Partner"
      groups={user.user.isApproved ? PARTNER_NAV : PENDING_NAV}
      homeUrl="/partner"
      navPath={location.pathname}
      firstName={user.user.firstName}
      lastName={user.user.lastName}
      settingsUrl={user.user.isApproved ? "/partner/settings" : undefined}
      onLogout={handleLogout}
    >
      <Outlet />
    </DashboardShell>
  );
}
