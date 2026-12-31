import { Skeleton } from "@mantine/core";
import { PageFrame, Panel } from "../../components/dashboard/PageFrame";
import { cn } from "../../lib/utils";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Inbox,
  Users,
} from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import {
  countByApprovalStatus,
  getApprovalStatus,
} from "../../lib/approvalStatus";
import { useInquirySummary } from "../../lib/inquiryApi";
import { GenericError, GenericResponse } from "../../lib/types";
import { AdminStudentsType } from "./AdminStudents";
import { AdminPartnersType } from "./AdminParnters";
import { AdminBlogType } from "./AdminBlogs";
import { PartnerTrainingResponse } from "../partner/PartnerTrainings";
import {
  InstitutionInquiryMetrics,
  PartnerRegistrationMetrics,
} from "../../components/admin/dashboard/InquiryMetrics";
import {
  ApprovalMetricsCard,
  ProgrammeMetricsCard,
} from "../../components/admin/dashboard/CourseMetrics";
import {
  DASHBOARD_LINKS,
  programmeMetrics,
} from "../../components/admin/dashboard/metrics";

// Hooks for fetching data
function useAdminStudentsCount() {
  return useQuery<
    GenericResponse<AdminStudentsType[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "students"],
    queryFn: async () => (await api("adminAuth").get("/admin/students")).data,
    staleTime: 1000 * 60 * 5,
  });
}

function useAdminTrainingsCount() {
  return useQuery<
    GenericResponse<PartnerTrainingResponse[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "trainings"],
    queryFn: async () => (await api("adminAuth").get("/admin/trainings")).data,
    staleTime: 1000 * 60 * 5,
  });
}

function useAdminPartnersCount() {
  return useQuery<
    GenericResponse<AdminPartnersType[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "partners"],
    queryFn: async () => (await api("adminAuth").get("/admin/partners")).data,
    staleTime: 1000 * 60 * 5,
  });
}

function useAdminBlogsCount() {
  return useQuery<GenericResponse<AdminBlogType[]>, AxiosError<GenericError>>({
    queryKey: ["admin", "blogs"],
    queryFn: async () => (await api("adminAuth").get("/blogs")).data,
    staleTime: 1000 * 60 * 5,
  });
}

type DashboardStat = {
  label: string;
  value: string;
  icon: typeof BookOpen;
  color: "blue" | "green" | "purple" | "orange" | "pink" | "teal";
  /** "#" renders the card without a link (used when it carries its own links). */
  link: string;
  loading: boolean;
  links?: { label: string; to: string }[];
};

export default function AdminHome() {
  const { data: studentsData, isLoading: studentsLoading } =
    useAdminStudentsCount();
  const {
    data: trainingsData,
    isLoading: trainingsLoading,
    isError: trainingsError,
    refetch: refetchTrainings,
  } = useAdminTrainingsCount();
  const {
    data: partnersData,
    isLoading: partnersLoading,
    isError: partnersError,
    refetch: refetchPartners,
  } = useAdminPartnersCount();
  const { data: blogsData, isLoading: blogsLoading } = useAdminBlogsCount();
  const {
    data: inquirySummary,
    isLoading: inquiriesLoading,
    isError: inquiriesError,
    refetch: refetchInquiries,
  } = useInquirySummary();

  // Calculate counts
  const studentsCount = studentsData?.data?.length || 0;
  const partnersCount = partnersData?.data?.length || 0;
  const blogsCount = blogsData?.data?.length || 0;
  // The card links to the institution inquiries page, so it counts those when
  // the API splits by kind; an older API only has the combined figure.
  const newInquiriesCount =
    inquirySummary?.byKindStatus?.institution?.new ??
    inquirySummary?.byStatus?.new ??
    0;

  // Approval state goes through getApprovalStatus so a rejected course is
  // neither "active" nor "pending", and older backends without the field
  // still count correctly.
  const activeTrainingsCount = useMemo(
    () =>
      (trainingsData?.data ?? []).filter(
        (t) => getApprovalStatus(t) === "approved",
      ).length,
    [trainingsData],
  );
  const pendingCoursesCount = useMemo(
    () =>
      (trainingsData?.data ?? []).filter(
        (t) => getApprovalStatus(t) === "pending",
      ).length,
    [trainingsData],
  );
  const pendingPartnersCount = useMemo(
    () =>
      (partnersData?.data ?? []).filter(
        (p) => getApprovalStatus(p) === "pending",
      ).length,
    [partnersData],
  );

  // Metrics area
  const programmeSummary = useMemo(
    () => programmeMetrics(trainingsData?.data, new Date()),
    [trainingsData],
  );
  const partnerApprovals = useMemo(
    () => countByApprovalStatus(partnersData?.data),
    [partnersData],
  );
  const courseApprovals = useMemo(
    () => countByApprovalStatus(trainingsData?.data),
    [trainingsData],
  );

  const stats: DashboardStat[] = [
    {
      label: "Total Students",
      value: studentsCount.toLocaleString(),
      icon: GraduationCap,
      color: "blue",
      link: "/admin/students",
      loading: studentsLoading,
    },
    {
      label: "Active Trainings",
      value: activeTrainingsCount.toLocaleString(),
      icon: BookOpen,
      color: "green",
      link: "/admin/trainings",
      loading: trainingsLoading,
    },
    {
      label: "Partners",
      value: partnersCount.toLocaleString(),
      icon: Users,
      color: "purple",
      link: "/admin/partners",
      loading: partnersLoading,
    },
    {
      label: "New inquiries",
      value: newInquiriesCount.toLocaleString(),
      icon: Inbox,
      color: "orange",
      link: DASHBOARD_LINKS.institutions,
      loading: inquiriesLoading,
    },
    {
      label: "Pending approvals",
      value: (pendingPartnersCount + pendingCoursesCount).toLocaleString(),
      icon: ClipboardCheck,
      color: "teal",
      link: "#",
      loading: partnersLoading || trainingsLoading,
      links: [
        {
          label: `${pendingPartnersCount.toLocaleString()} ${pendingPartnersCount === 1 ? "partner" : "partners"}`,
          to: "/admin/partners?status=pending",
        },
        {
          label: `${pendingCoursesCount.toLocaleString()} ${pendingCoursesCount === 1 ? "course" : "courses"}`,
          to: "/admin/trainings?status=pending",
        },
      ],
    },
    {
      label: "Blog Posts",
      value: blogsCount.toLocaleString(),
      icon: FileText,
      color: "pink",
      link: "/admin/blogs",
      loading: blogsLoading,
    },
  ];

  // Pending approvals and new enquiries are in the to-do list above the
  // totals, so they are not repeated as figures.
  const figures = stats.filter(
    (stat) => !stat.links && stat.link !== DASHBOARD_LINKS.institutions,
  );
  const todo = [
    {
      label: "Partners waiting for approval",
      count: pendingPartnersCount,
      to: "/admin/partners?status=pending",
      loading: partnersLoading,
    },
    {
      label: "Courses waiting for approval",
      count: pendingCoursesCount,
      to: "/admin/trainings?status=pending",
      loading: trainingsLoading,
    },
    {
      label: "New institution enquiries",
      count: newInquiriesCount,
      to: DASHBOARD_LINKS.institutions,
      loading: inquiriesLoading,
    },
  ];

  return (
    <PageFrame
      title="Dashboard"
      description="What is waiting for you first, then how the platform is doing."
    >
      {/* What needs doing: each row opens the list already filtered. */}
      <Panel
        title="Needs your attention"
        description="Open a row to see the list, already filtered."
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-gray-100">
          {todo.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors duration-150 hover:bg-surface/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-deep sm:px-5"
              >
                <span className="text-sm text-ink">{item.label}</span>
                {item.loading ? (
                  <Skeleton height={24} width={40} />
                ) : (
                  <span
                    className={cn(
                      "min-w-[2.5rem] rounded-full px-2.5 py-0.5 text-center text-sm font-semibold tabular-nums",
                      item.count > 0
                        ? "bg-gold/20 text-ink"
                        : "bg-gray-100 text-gray-500",
                    )}
                  >
                    {item.count.toLocaleString()}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Totals: each opens its list. */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {figures.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.link}
              className="rounded-card border border-gray-200 bg-white p-4 transition-colors duration-150 hover:border-deep/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep sm:p-5"
            >
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Icon size={16} className="text-deep" aria-hidden />
                {stat.label}
              </div>
              {stat.loading ? (
                <Skeleton height={32} width={72} mt={8} />
              ) : (
                <p className="mt-2 text-2xl font-bold text-ink tabular-nums">
                  {stat.value}
                </p>
              )}
            </Link>
          );
        })}
      </div>

      {/* Metrics */}
      <section className="space-y-3" aria-labelledby="admin-metrics-heading">
        <h2
          id="admin-metrics-heading"
          className="text-lg font-semibold text-ink"
        >
          Metrics
        </h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <InstitutionInquiryMetrics
            summary={inquirySummary}
            loading={inquiriesLoading}
            error={inquiriesError}
            onRetry={() => void refetchInquiries()}
          />
          <PartnerRegistrationMetrics
            summary={inquirySummary}
            loading={inquiriesLoading}
            error={inquiriesError}
            onRetry={() => void refetchInquiries()}
          />
          <ProgrammeMetricsCard
            summary={programmeSummary}
            loading={trainingsLoading}
            error={trainingsError && !trainingsData}
            onRetry={() => void refetchTrainings()}
          />
          <ApprovalMetricsCard
            partners={{
              counts: partnerApprovals,
              loading: partnersLoading,
              error: partnersError && !partnersData,
              onRetry: () => void refetchPartners(),
            }}
            courses={{
              counts: courseApprovals,
              loading: trainingsLoading,
              error: trainingsError && !trainingsData,
              onRetry: () => void refetchTrainings(),
            }}
          />
        </div>
      </section>

      <Panel title="Quick actions" bodyClassName="p-2">
        <div className="grid gap-1 sm:grid-cols-3">
          {[
            {
              to: "/admin/applications",
              title: "Review pending applications",
              hint: "Check and approve new applications",
            },
            {
              to: "/admin/trainings",
              title: "Manage trainings",
              hint: "View and approve training courses",
            },
            {
              to: "/admin/blogs",
              title: "Review blog posts",
              hint: "Approve or reject blog submissions",
            },
          ].map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="block rounded-md p-3 transition-colors duration-150 hover:bg-surface/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
            >
              <span className="block text-sm font-medium text-ink">
                {action.title}
              </span>
              <span className="block text-xs text-gray-500">{action.hint}</span>
            </Link>
          ))}
        </div>
      </Panel>
    </PageFrame>
  );
}
