import { Badge, Input, Select } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ExportButton from "../../components/admin/ExportButton";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import Errorbox from "../../components/Errorbox";
import Loading from "../../components/Loading";
import Table from "../../components/Table";
import { api } from "../../lib/api";
import { GenericError, GenericResponse } from "../../lib/types";
import { mutationErrorHandler } from "../../lib/utils";

type TransactionStatus = "pending" | "success" | "cancelled" | "failed";

type AdminTransaction = {
  id: string;
  txnNo: string | null;
  orderId: string;
  paymentId: string | null;
  amount: string;
  status: TransactionStatus;
  createdAt: string;
  student: { id: string; name: string; email: string; mobile: string } | null;
  training: { id: string; title: string } | null;
};

const STATUS_LABELS: Record<TransactionStatus, string> = {
  success: "Paid",
  pending: "Not finished",
  failed: "Failed",
  cancelled: "Cancelled",
};

const STATUS_COLORS: Record<TransactionStatus, string> = {
  success: "green",
  pending: "yellow",
  failed: "red",
  cancelled: "gray",
};

const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as TransactionStatus[]).map(
  (value) => ({ value, label: STATUS_LABELS[value] }),
);

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function useAdminTransactions() {
  return useQuery<
    GenericResponse<AdminTransaction[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "transactions"],
    queryFn: async () =>
      (await api("adminAuth").get("/admin/transactions")).data,
    staleTime: 1000 * 60,
  });
}

/**
 * Every Razorpay order started on the site, newest first. Payment records are
 * kept for tax and accounts, so there is no delete here.
 */
export default function AdminTransactions() {
  const { data, isLoading, error } = useAdminTransactions();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (error) mutationErrorHandler(error, navigate, "/admin/signin");
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [error]);

  const rows = useMemo(() => data?.data ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (t) =>
        (!status || t.status === status) &&
        (!q ||
          t.training?.title.toLowerCase().includes(q) ||
          t.student?.name.toLowerCase().includes(q) ||
          t.student?.email.toLowerCase().includes(q) ||
          t.orderId.toLowerCase().includes(q) ||
          t.paymentId?.toLowerCase().includes(q) ||
          String(t.txnNo ?? "").includes(q)),
    );
  }, [rows, search, status]);

  // Only completed payments count towards money received.
  const paid = rows.filter((t) => t.status === "success");
  const received = paid.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  if (isLoading) return <Loading />;
  if (error) return <Errorbox message={error.message} />;

  return (
    <PageFrame
      title="Transactions"
      description="Every payment started on the site, newest first. Payment records are kept for accounts and cannot be deleted."
      actions={<ExportButton dataset="transactions" />}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Panel>
          <p className="text-sm text-gray-600">Money received</p>
          <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
            {rupees.format(received)}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-gray-600">Paid enrolments</p>
          <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
            {paid.length}
            <span className="ml-2 text-sm font-normal text-gray-500">
              of {rows.length} started
            </span>
          </p>
        </Panel>
      </div>

      <Panel bodyClassName="p-0">
        <Toolbar>
          <Input
            leftSection={<Search size={18} aria-hidden />}
            placeholder="Course, student, order or payment ID"
            aria-label="Search transactions"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            radius="md"
            className="w-full sm:w-80"
            classNames={{ input: "h-10" }}
          />
          <Select
            aria-label="Filter by status"
            placeholder="All statuses"
            data={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            clearable
            radius="md"
            className="w-full sm:w-44"
            classNames={{ input: "h-10" }}
          />
          <ListCount
            shown={filtered.length}
            total={rows.length}
            noun="transactions"
          />
        </Toolbar>
        <div className="overflow-x-auto">
          <Table
            headers={[
              { render: "Date", className: "text-left pl-5" },
              { render: "Course", className: "text-left" },
              { render: "Student", className: "text-left" },
              { render: "Amount", className: "text-right" },
              { render: "Status", className: "text-center" },
              { render: "Razorpay IDs", className: "text-left pr-5" },
            ]}
            classNames={LIST_TABLE_CLASSES}
            emptyMessage={
              rows.length === 0
                ? "No payments yet"
                : "No transactions match these filters"
            }
            rows={filtered.map((t) => ({
              id: t.id,
              cells: [
                {
                  render: (
                    <span className="whitespace-nowrap text-gray-700">
                      {dateTime.format(new Date(t.createdAt))}
                    </span>
                  ),
                  className: "text-left pl-5",
                },
                {
                  render: t.training ? (
                    <Link
                      to={`/admin/trainings/${t.training.id}`}
                      className="line-clamp-2 rounded-sm font-medium text-ink hover:text-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
                    >
                      {t.training.title}
                    </Link>
                  ) : (
                    <span className="text-gray-500">Course removed</span>
                  ),
                  className: "text-left max-w-xs",
                },
                {
                  render: t.student ? (
                    <div className="min-w-0">
                      <Link
                        to={`/admin/students/${t.student.id}`}
                        className="rounded-sm text-ink hover:text-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
                      >
                        {t.student.name || t.student.email}
                      </Link>
                      <p className="truncate text-xs text-gray-500">
                        {t.student.email}
                      </p>
                    </div>
                  ) : (
                    <span className="text-gray-500">Unknown</span>
                  ),
                  className: "text-left",
                },
                {
                  render: (
                    <span className="whitespace-nowrap font-semibold text-ink tabular-nums">
                      {rupees.format(Number(t.amount) || 0)}
                    </span>
                  ),
                  className: "text-right",
                },
                {
                  render: (
                    <Badge
                      variant="light"
                      color={STATUS_COLORS[t.status]}
                      size="sm"
                      tt="none"
                      className="whitespace-nowrap"
                    >
                      {STATUS_LABELS[t.status]}
                    </Badge>
                  ),
                  className: "text-center",
                },
                {
                  render: (
                    <div className="font-mono text-xs text-gray-600">
                      <p>{t.orderId}</p>
                      {t.paymentId && <p>{t.paymentId}</p>}
                    </div>
                  ),
                  className: "text-left pr-5",
                },
              ],
            }))}
          />
        </div>
      </Panel>
    </PageFrame>
  );
}
