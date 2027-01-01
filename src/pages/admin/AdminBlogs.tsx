import { Badge, Button, Input, Pill } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Errorbox from "../../components/Errorbox";
import Loading from "../../components/Loading";
import Table from "../../components/Table";
import DeleteButton from "../../components/admin/DeleteButton";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import { api } from "../../lib/api";
import { GenericError, GenericResponse } from "../../lib/types";
import { formatDate, mutationErrorHandler } from "../../lib/utils";
import { Blog } from "../BlogListing";

export type AdminBlogType = Blog & {
  approvedBy: string | null;
  /** Set when a moderator turned this down; null means it is still pending. */
  rejectedAt: string | null;
};

function useAdminBlogs() {
  return useQuery<GenericResponse<AdminBlogType[]>, AxiosError<GenericError>>({
    queryKey: ["admin", "blogs"],
    queryFn: async () => (await api("adminAuth").get("/blogs")).data,
    staleTime: 1000 * 60 * 5,
  });
}

export default function AdminBlogs() {
  const { data, isLoading, error } = useAdminBlogs();
  const navigate = useNavigate();
  const [search, setSearch] = useState<string | undefined>("");

  const filteredBlogs = useMemo(() => {
    if (!data) return [];
    return data.data.filter(
      (blog) =>
        blog.title.toLowerCase().includes(search?.toLowerCase() || "") ||
        blog.blogAuthor.name
          .toLowerCase()
          .includes(search?.toLowerCase() || "") ||
        (blog.references &&
          blog.references
            .join("")
            .toLowerCase()
            .includes(search?.toLowerCase() || "")) ||
        formatDate(blog.createdAt)
          .toLowerCase()
          .includes(search?.toLowerCase() || ""),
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
      title="Blogs"
      description="Articles sent in for the website. Open one to read it and approve or reject it."
    >
      {!data ? (
        <Errorbox message="Cannot get data due to some unknown error" />
      ) : (
        <Panel bodyClassName="p-0">
          <Toolbar>
            <Input
              leftSection={<Search size={18} aria-hidden />}
              placeholder="Search by title or author"
              aria-label="Search blogs"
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
              shown={filteredBlogs.length}
              total={data.data.length}
              noun="posts"
            />
          </Toolbar>
          <div className="overflow-x-auto">
            <Table
              headers={[
                { render: "#", className: "w-12 text-left pl-5" },
                { render: "Title", className: "text-left" },
                { render: "Author", className: "text-left" },
                { render: "References", className: "text-left" },
                { render: "Sent on", className: "text-left" },
                { render: "Status", className: "text-center" },
                { render: "Actions", className: "w-36 text-right pr-5" },
              ]}
              classNames={LIST_TABLE_CLASSES}
              emptyMessage={
                data.data.length === 0
                  ? "No blog posts yet"
                  : "No blog posts match this search"
              }
              rows={filteredBlogs.map((r, i) => ({
                id: r.id,
                cells: [
                  {
                    render: <span className="text-gray-500">{i + 1}</span>,
                    className: "text-left pl-5",
                  },
                  {
                    render: (
                      <span className="font-medium text-gray-900 line-clamp-1">
                        {r.title}
                      </span>
                    ),
                    className: "text-left max-w-xs",
                  },
                  {
                    render: (
                      <span className="text-gray-700 text-sm">
                        {r.blogAuthor.name}
                      </span>
                    ),
                    className: "text-left",
                  },
                  {
                    render: (
                      <div className="flex flex-wrap gap-1">
                        {r.references && r.references.length > 0 ? (
                          r.references.slice(0, 2).map((ref) => (
                            <Link key={ref} to={ref} target="_blank">
                              <Pill size="sm" className="text-xs">
                                DOI
                              </Pill>
                            </Link>
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">N/A</span>
                        )}
                      </div>
                    ),
                    className: "text-left",
                  },
                  {
                    render: (
                      <span className="text-gray-600 text-sm">
                        {formatDate(r.createdAt)}
                      </span>
                    ),
                    className: "text-left",
                  },
                  {
                    render: (
                      <Badge
                        color={
                          r.approvedBy
                            ? "green"
                            : r.rejectedAt
                              ? "red"
                              : "yellow"
                        }
                        variant="light"
                        size="sm"
                      >
                        {r.approvedBy
                          ? "Approved"
                          : r.rejectedAt
                            ? "Rejected"
                            : "Pending"}
                      </Badge>
                    ),
                    className: "text-center",
                  },
                  {
                    render: (
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          component={Link}
                          to={`/admin/blogs/${r.slug}`}
                          size="xs"
                          variant="light"
                          radius="md"
                        >
                          View
                        </Button>
                        <DeleteButton
                          kind="blogs"
                          id={r.id}
                          name={r.title}
                          noun="blog post"
                        />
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
