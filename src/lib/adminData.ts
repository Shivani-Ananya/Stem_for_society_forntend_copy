import { AxiosError } from "axios";
import { api, queryClient } from "./api";
import { GenericError } from "./types";

/** The lists the server can export as CSV (GET /admin/export/:dataset). */
export type ExportDataset =
  | "students"
  | "transactions"
  | "trainings"
  | "partners"
  | "inquiries"
  | "campus-ambassadors"
  | "institution-registrations"
  | "institution-plans";

/**
 * Things an admin can delete for good (DELETE /admin/<path>/:id). The server
 * refuses with a reason when the row is still in use, for example a course
 * that has students.
 */
export type DeletableKind =
  | "trainings"
  | "students"
  | "partners"
  | "inquiries"
  | "applications/ca"
  | "applications/individual"
  | "applications/institution-plans"
  | "blogs";

/** Cached lists that show each kind, so they refresh after a delete. */
const AFFECTED_QUERIES: Record<DeletableKind, readonly (readonly string[])[]> =
  {
    trainings: [["admin", "trainings"]],
    students: [["admin", "students"]],
    partners: [
      ["admin", "partners"],
      ["admin", "inquiries"],
    ],
    inquiries: [["admin", "inquiries"]],
    "applications/ca": [["admin", "enquiry", "ca"]],
    "applications/individual": [["admin", "applications"]],
    "applications/institution-plans": [["admin", "applications"]],
    blogs: [["admin", "blogs"]],
  };

function fileNameFrom(header: unknown, fallback: string): string {
  const match =
    typeof header === "string" ? /filename="?([^";]+)"?/i.exec(header) : null;
  return match?.[1] ?? fallback;
}

/** Downloads one admin list as a CSV file that opens in Excel or Google Sheets. */
export async function downloadExport(dataset: ExportDataset): Promise<void> {
  const res = await api("adminAuth").get(`/admin/export/${dataset}`, {
    responseType: "blob",
  });
  const name = fileNameFrom(
    res.headers["content-disposition"],
    `${dataset}.csv`,
  );
  const url = URL.createObjectURL(res.data as Blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before freeing the file.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Permanently deletes one row, then refreshes the lists that showed it. */
export async function deleteAdminItem(
  kind: DeletableKind,
  id: string,
): Promise<void> {
  await api("adminAuth").delete(`/admin/${kind}/${id}`);
  await Promise.all(
    AFFECTED_QUERIES[kind].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey: [...queryKey] }),
    ),
  );
}

/**
 * The server's own message for a refused delete or export. A blob response
 * (the export) carries its JSON error as a Blob, so read that too.
 */
export async function adminErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  const axiosError = error as AxiosError<GenericError | Blob>;
  const data = axiosError?.response?.data;
  if (data instanceof Blob) {
    try {
      const parsed = JSON.parse(await data.text()) as { error?: string };
      if (parsed?.error) return parsed.error;
    } catch {
      /* not JSON */
    }
    return fallback;
  }
  if (data && typeof data === "object" && "error" in data && data.error) {
    return String(data.error);
  }
  return fallback;
}
