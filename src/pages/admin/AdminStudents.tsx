import { Button, Input } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Errorbox from "../../components/Errorbox";
import Loading from "../../components/Loading";
import Table from "../../components/Table";
import DeleteButton from "../../components/admin/DeleteButton";
import ExportButton from "../../components/admin/ExportButton";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import { api } from "../../lib/api";
import { GenericError, GenericResponse } from "../../lib/types";
import { mutationErrorHandler } from "../../lib/utils";
import { Search } from "lucide-react";

export type AdminStudents = {
  id: string;
  firstName: string;
  lastName?: string | null;
  email: string;
  mobile: string;
};

export type AdminStudentsType = AdminStudents & {
  trainings?:
    | {
        id: string;
      }[]
    | null;
  /** Course enrolments (IDs only); absent on older backends. */
  enrolments?: { id: string }[];
};

function useAdminStudents() {
  return useQuery<
    GenericResponse<AdminStudentsType[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "students"],
    queryFn: async () => (await api("adminAuth").get("/admin/students")).data,
    staleTime: 1000 * 60 * 5,
  });
}

export default function AdminStudents() {
  const { data, isLoading, error } = useAdminStudents();
  const [search, setSearch] = useState<string | undefined>();
  const navigate = useNavigate();

  const filteredStudents = useMemo(() => {
    if (!data) return [];
    return data.data.filter(
      (d) =>
        d.firstName
          .toLowerCase()
          .trim()
          .includes(search || "") ||
        d.lastName
          ?.toLowerCase()
          .trim()
          .includes(search || "") ||
        d.email
          .toLowerCase()
          .trim()
          .includes(search || "") ||
        d.mobile
          .toLowerCase()
          .trim()
          .includes(search || ""),
    );
  }, [data, search]);

  useEffect(() => {
    if (error) mutationErrorHandler(error, navigate, "/admin/signin");
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [error]);

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <Errorbox message={error.message} />;
  }

  return (
    <PageFrame
      title="Students"
      description="Everyone who has signed up to learn. Open a student to see their courses and payments."
      actions={<ExportButton dataset="students" />}
    >
      {!data ? (
        <Errorbox message="Cannot get data due to some unknown error" />
      ) : (
        <Panel bodyClassName="p-0">
          <Toolbar>
            <Input
              leftSection={<Search size={18} aria-hidden />}
              placeholder="Search by name, email or mobile"
              aria-label="Search students"
              type="search"
              value={search}
              radius="md"
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-80"
              classNames={{
                input: "h-10",
              }}
            />
            <ListCount
              shown={filteredStudents.length}
              total={data.data.length}
              noun="students"
            />
          </Toolbar>
          <div className="overflow-x-auto">
            <Table
              headers={[
                { render: "#", className: "w-12 text-left pl-5" },
                { render: "Name", className: "text-left" },
                { render: "Email", className: "text-left" },
                { render: "Mobile", className: "text-left" },
                { render: "Courses", className: "text-center" },
                { render: "Actions", className: "w-40 text-right pr-5" },
              ]}
              classNames={LIST_TABLE_CLASSES}
              emptyMessage={
                data.data.length === 0
                  ? "No students yet"
                  : "No students match this search"
              }
              rows={filteredStudents.map((r, i) => ({
                id: r.id,
                cells: [
                  {
                    render: <span className="text-gray-500">{i + 1}</span>,
                    className: "text-left pl-5",
                  },
                  {
                    render: (
                      <Link
                        to={`/admin/students/${r.id}`}
                        className="font-medium text-ink hover:text-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep rounded-sm"
                      >
                        {r.firstName + " " + (r.lastName ?? "")}
                      </Link>
                    ),
                    className: "text-left",
                  },
                  {
                    render: <span className="text-gray-700">{r.email}</span>,
                    className: "text-left",
                  },
                  {
                    render: <span className="text-gray-700">{r.mobile}</span>,
                    className: "text-left",
                  },
                  {
                    render: (
                      <span className="font-semibold text-ink">
                        {r.enrolments?.length ?? "-"}
                      </span>
                    ),
                    className: "text-center",
                  },
                  {
                    render: (
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          component={Link}
                          to={`/admin/students/${r.id}`}
                          size="xs"
                          variant="light"
                          radius="md"
                        >
                          View
                        </Button>
                        {(r.enrolments?.length ?? 0) === 0 && (
                          <DeleteButton
                            kind="students"
                            id={r.id}
                            name={`${r.firstName} ${r.lastName ?? ""}`.trim()}
                            noun="student"
                            consequence="Their sign-in goes too."
                          />
                        )}
                      </div>
                    ),
                    className: "text-right pr-5",
                  },
                ],
              }))}
            />
          </div>
        </Panel>
      )}
    </PageFrame>
  );
}
