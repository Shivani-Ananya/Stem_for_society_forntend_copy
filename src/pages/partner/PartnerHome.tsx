import { Button, Skeleton, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { PageFrame } from "../../components/dashboard/PageFrame";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Hourglass,
  LucideIcon,
  PlusCircle,
  Users,
  XCircle,
} from "lucide-react";
import PartnerErrorHandler from "../../components/PartnerErrorHandler";
import PayoutStatusBanner from "../../components/PayoutStatusBanner";
import { countByApprovalStatus } from "../../lib/approvalStatus";
import { usePartner, usePartnerHomeData } from "../../lib/hooks";
import { usePartnerTrainings } from "../../lib/partnerTrainings";

type StatCard = {
  label: string;
  value: number;
  icon: LucideIcon;
  color: keyof typeof colorClasses;
  description: string;
};

/** One quiet tone per figure; colour only marks the status figures. */
const colorClasses = {
  blue: "text-deep",
  purple: "text-deep",
  green: "text-green-700",
  orange: "text-orange-700",
  yellow: "text-gold-deep",
  red: "text-red-700",
};

function StatCards({ stats }: { stats: StatCard[] }) {
  return (
    <>
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-card border border-gray-200 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Icon
                size={16}
                className={colorClasses[stat.color]}
                aria-hidden
              />
              {stat.label}
            </div>
            <p className="mt-2 text-3xl font-bold leading-none text-ink tabular-nums">
              {stat.value.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-gray-500">{stat.description}</p>
          </div>
        );
      })}
    </>
  );
}

export default function PartnerHome() {
  const { user } = usePartner();
  const { data, isLoading, error } = usePartnerHomeData();
  const isApproved = Boolean(user?.user.isApproved);
  const { data: trainings, isLoading: trainingsLoading } = usePartnerTrainings({
    enabled: isApproved,
  });

  if (error) return <PartnerErrorHandler error={error} />;

  const stats: StatCard[] = [
    {
      label: "Total Students",
      value: data?.studentsCount || 0,
      icon: Users,
      color: "blue",
      description: "Enrolled students",
    },
    {
      // Counts every course this partner created, pending and rejected included
      // (partnerMisc getHomeStatistics), so "Active" overstated it.
      label: "Total Courses",
      value: data?.trainingsCount || 0,
      icon: BookOpen,
      color: "purple",
      description: "All courses you have created",
    },
  ];

  const approvalCounts = countByApprovalStatus(trainings?.data);
  const approvalStats: StatCard[] = [
    {
      label: "Pending Courses",
      value: approvalCounts.pending,
      icon: Hourglass,
      color: "yellow",
      description: "Awaiting admin approval",
    },
    {
      label: "Approved Courses",
      value: approvalCounts.approved,
      icon: CheckCircle2,
      color: "green",
      description: "Live on the website",
    },
    {
      label: "Rejected Courses",
      value: approvalCounts.rejected,
      icon: XCircle,
      color: "red",
      description: "Need changes before resubmitting",
    },
  ];

  if (!isApproved) {
    return (
      <PageFrame title="Dashboard">
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="w-full max-w-2xl rounded-card border border-amber-200 bg-amber-50 p-6 sm:p-8">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="relative">
                <img
                  src="/Waiting-rafiki.png"
                  className="h-64 w-64 object-contain sm:h-80 sm:w-80"
                  alt="Waiting for approval"
                />
                <div className="absolute right-0 top-0">
                  <Clock className="text-amber-500" size={32} aria-hidden />
                </div>
              </div>
              <div className="space-y-2">
                <Text size="xl" fw={600} className="text-amber-700">
                  Account Pending Approval
                </Text>
                <Text size="sm" className="max-w-md text-amber-900">
                  Our team is reviewing your application. You'll receive a
                  notification once your account is activated. Thank you for
                  your patience!
                </Text>
              </div>
            </div>
          </div>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame
      title={`Welcome back, ${user?.user.firstName ?? ""}!`}
      description="Here's an overview of your partner dashboard"
      actions={
        <Button
          component={Link}
          to="/partner/create"
          radius="md"
          leftSection={<PlusCircle size={16} aria-hidden />}
        >
          Create a course
        </Button>
      }
    >
      {/* Payout status first: it is the one thing that can need action. */}
      {isLoading || !data ? (
        <Skeleton width="100%" height={88} radius="md" />
      ) : (
        <PayoutStatusBanner status={data.payoutEligibility} />
      )}

      <section aria-labelledby="partner-totals" className="space-y-3">
        <h2 id="partner-totals" className="text-lg font-semibold text-ink">
          Your totals
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {isLoading ? (
            <>
              <Skeleton height={112} radius="md" />
              <Skeleton height={112} radius="md" />
            </>
          ) : (
            <StatCards stats={stats} />
          )}
        </div>
      </section>

      <section aria-labelledby="partner-reviews" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="partner-reviews" className="text-lg font-semibold text-ink">
            Course reviews
          </h2>
          <Link
            to="/partner/trainings"
            className="rounded-sm text-sm font-medium text-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
          >
            See your courses
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {trainingsLoading ? (
            <>
              <Skeleton height={112} radius="md" />
              <Skeleton height={112} radius="md" />
              <Skeleton height={112} radius="md" />
            </>
          ) : (
            <StatCards stats={approvalStats} />
          )}
        </div>
      </section>
    </PageFrame>
  );
}
