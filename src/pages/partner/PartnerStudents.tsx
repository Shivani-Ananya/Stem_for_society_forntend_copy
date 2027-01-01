import { Input } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Search } from "lucide-react";
import Loading from "../../components/Loading";
import PartnerErrorHandler from "../../components/PartnerErrorHandler";
import Table from "../../components/Table";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import { api } from "../../lib/api";
import { GenericError, GenericResponse } from "../../lib/types";
import { useMemo, useState } from "react";

type PartnerStudents = {
  id: number;
  firstName: string;
  lastName?: string;
  email: string;
  mobile: string;
};

function usePartnerStudents() {
  return useQuery<GenericResponse<PartnerStudents[]>, AxiosError<GenericError>>(
    {
      queryKey: ["partner", "students"],
      queryFn: async () => {
        return (await api("partnerAuth").get("/partner/students")).data;
      },
      staleTime: 1000 * 60 * 5,
    },
  );
}

export default function PartnerStudents() {
  const { data, isLoading, error } = usePartnerStudents();
  const [search, setSearch] = useState<string | undefined>();
  const filteredStudents = useMemo(() => {
    if (!data) return [];
    return data.data.filter(
      (d) =>
        d.firstName
          .toLowerCase()
          .trim()
          .includes(search?.toLowerCase() || "") ||
        d.lastName
          ?.toLowerCase()
          .trim()
          .includes(search?.toLowerCase() || "") ||
        d.email
          .toLowerCase()
          .trim()
          .includes(search?.toLowerCase() || "") ||
        d.mobile
          .toLowerCase()
          .trim()
          .includes(search?.toLowerCase() || ""),
    );
  }, [data, search]);

  if (isLoading) {
    return <Loading />;
  }

  if (error) return <PartnerErrorHandler error={error} />;

  const students = data?.data;

  return (
    <PageFrame
      title="Students"
      description="View all enrolled students in your courses"
    >
      {!students || students.length === 0 ? (
        <Panel>
          {/* An account with no students at all is a different situation
              from a search that matched none of them, and the reader needs
              to know which one they are looking at. */}
          <p className="py-8 text-center text-gray-600">
            {search?.trim()
              ? `No students match "${search.trim()}".`
              : "No students have enrolled in your courses yet."}
          </p>
        </Panel>
      ) : (
        <Panel bodyClassName="p-0">
          <Toolbar>
            <Input
              leftSection={<Search size={16} aria-hidden />}
              className="w-full sm:w-72"
              placeholder="Search by name, email or phone"
              aria-label="Search students"
              value={search}
              radius="md"
              onChange={(e) => setSearch(e.target.value)}
              type="search"
              classNames={{ input: "h-10" }}
            />
            <ListCount
              shown={filteredStudents.length}
              total={students.length}
              noun="students"
            />
          </Toolbar>
          <div className="overflow-x-auto">
            <Table
              emptyMessage={
                search?.trim()
                  ? `No students match "${search.trim()}".`
                  : "No students to show."
              }
              headers={[
                { id: 1, render: "#", className: "w-12 text-left pl-5" },
                { id: 2, render: "Name", className: "text-left" },
                { id: 3, render: "Email", className: "text-left" },
                { id: 5, render: "Phone number", className: "text-left pr-5" },
              ]}
              classNames={LIST_TABLE_CLASSES}
              rows={filteredStudents.map((r, i) => ({
                id: r.id,
                cells: [
                  {
                    render: <span className="text-gray-500">{i + 1}</span>,
                    className: "text-left pl-5",
                  },
                  {
                    render: (
                      <span className="font-medium text-ink">
                        {r.firstName} {r.lastName || ""}
                      </span>
                    ),
                    className: "text-left",
                  },
                  {
                    render: <span className="text-gray-700">{r.email}</span>,
                    className: "text-left",
                  },
                  {
                    render: <span className="text-gray-700">{r.mobile}</span>,
                    className: "text-left pr-5",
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
