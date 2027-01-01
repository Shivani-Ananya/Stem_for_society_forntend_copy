import { useQuery } from "@tanstack/react-query";
import Table from "../../components/Table";
import { PartnerTrainingResponse } from "../partner/PartnerTrainings";
import { api } from "../../lib/api";
import { GenericError, GenericResponse } from "../../lib/types";
import { AxiosError } from "axios";
import { useEffect, useMemo, useState } from "react";
import { formatDate, mutationErrorHandler } from "../../lib/utils";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Loading from "../../components/Loading";
import Errorbox from "../../components/Errorbox";
import ApprovalBadge from "../../components/ApprovalBadge";
import { Badge, Button, Input, Select, Text } from "@mantine/core";
import DeleteButton from "../../components/admin/DeleteButton";
import ExportButton from "../../components/admin/ExportButton";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import { Calendar1, CalendarCheckIcon, Search } from "lucide-react";
import {
  APPROVAL_STATUSES,
  APPROVAL_STATUS_LABELS,
  ApprovalStatus,
  getApprovalStatus,
  isApprovalStatus,
} from "../../lib/approvalStatus";
import {
  ACADEMY_SKILL_OPTIONS,
  AcademySkill,
  FINISHING_SCHOOL_CATEGORIES,
  FINISHING_SCHOOL_LEVEL_OPTIONS,
  FinishingSchoolCategory,
  academySkillOf,
  finishingSchoolLevelOf,
  isAcademySkill,
} from "../../lib/courseCategories";

type AdminTrainingsType = PartnerTrainingResponse & {
  /** These are absent on older backends. */
  courseType?: string | null;
  academySkill?: string | null;
  approvalStatus?: ApprovalStatus | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
};

const STATUS_FILTER_OPTIONS = APPROVAL_STATUSES.map((s) => ({
  value: s,
  label: APPROVAL_STATUS_LABELS[s],
}));

/** Courses whose stored pair is not a valid programme (older courses). */
const NEEDS_PROGRAMME = "none";
type ProgrammeFilter = AcademySkill | typeof NEEDS_PROGRAMME;

const PROGRAMME_FILTER_OPTIONS = [
  ...ACADEMY_SKILL_OPTIONS,
  { value: NEEDS_PROGRAMME, label: "Needs programme" },
];

function isProgrammeFilter(value: unknown): value is ProgrammeFilter {
  return value === NEEDS_PROGRAMME || isAcademySkill(value);
}

function isFinishingSchoolLevel(
  value: unknown,
): value is FinishingSchoolCategory {
  return (
    typeof value === "string" &&
    (FINISHING_SCHOOL_CATEGORIES as readonly string[]).includes(value)
  );
}

/**
 * Old links used ?courseType=&category=. Map them onto a programme and level
 * so they keep working; only the new params are ever written back.
 */
function legacyProgramme(
  courseType: string | null,
  category: string | null,
): { skill: AcademySkill | null; level: FinishingSchoolCategory | null } {
  if (isFinishingSchoolLevel(category)) {
    return !courseType || courseType === "Finishing School"
      ? { skill: "Finishing School", level: category }
      : { skill: null, level: null };
  }
  if (courseType === "Finishing School") {
    return { skill: "Finishing School", level: null };
  }
  if (
    isAcademySkill(category) &&
    category !== "Finishing School" &&
    (!courseType || courseType === "Skill Development")
  ) {
    return { skill: category, level: null };
  }
  return { skill: null, level: null };
}

/**
 * Filters live in the URL (?skill=&level=&status=) so links work: the
 * dashboard links to /admin/trainings?status=pending. Unknown values are
 * ignored rather than filtering everything out.
 */
function useTrainingFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const skillParam = searchParams.get("skill");
  const levelParam = searchParams.get("level");
  let skill: ProgrammeFilter | null = null;
  let level: FinishingSchoolCategory | null = null;
  if (skillParam !== null) {
    skill = isProgrammeFilter(skillParam) ? skillParam : null;
    level =
      skill === "Finishing School" && isFinishingSchoolLevel(levelParam)
        ? levelParam
        : null;
  } else {
    const legacy = legacyProgramme(
      searchParams.get("courseType"),
      searchParams.get("category"),
    );
    skill = legacy.skill;
    level = legacy.level;
  }

  const statusParam = searchParams.get("status");
  const status: ApprovalStatus | null = isApprovalStatus(statusParam)
    ? statusParam
    : null;

  const update = (changes: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        // Carry any legacy programme filter over before dropping its params.
        if (!next.has("skill")) {
          if (skill) next.set("skill", skill);
          if (level) next.set("level", level);
        }
        next.delete("courseType");
        next.delete("category");
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  };

  return {
    skill,
    level,
    status,
    setSkill: (value: string | null) => {
      const nextSkill = isProgrammeFilter(value) ? value : null;
      // A level only narrows Finishing School.
      update({
        skill: nextSkill,
        level: nextSkill === "Finishing School" ? level : null,
      });
    },
    setLevel: (value: string | null) =>
      update({ level: isFinishingSchoolLevel(value) ? value : null }),
    setStatus: (value: string | null) => update({ status: value }),
  };
}

/** The programme of a course, or a flag for older courses without a valid one. */
function ProgrammeCell({ training }: { training: AdminTrainingsType }) {
  const skill = academySkillOf(training);
  if (!skill) {
    return (
      <div className="flex flex-col items-start gap-1">
        <Badge variant="light" color="orange" size="sm">
          Needs programme
        </Badge>
        {training.category && (
          <Text size="xs" c="dimmed">
            {training.category}
          </Text>
        )}
      </div>
    );
  }
  const level = finishingSchoolLevelOf(training);
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant="light" color="blue" size="sm">
        {skill}
      </Badge>
      {level && (
        <Text size="xs" c="dimmed">
          {level}
        </Text>
      )}
    </div>
  );
}

function useAdminTrainings() {
  return useQuery<
    GenericResponse<AdminTrainingsType[]>,
    AxiosError<GenericError>
  >({
    queryKey: ["admin", "trainings"],
    queryFn: async () => (await api("adminAuth").get("/admin/trainings")).data,
    staleTime: 1000 * 60 * 5,
  });
}

export default function AdminTrainings() {
  const { data, isLoading, error } = useAdminTrainings();
  const [search, setSearch] = useState<string | undefined>();
  const navigate = useNavigate();
  const filters = useTrainingFilters();
  const {
    skill: skillFilter,
    level: levelFilter,
    status: statusFilter,
  } = filters;

  // Filtered here rather than by query params, so an older backend that
  // ignores them still gets the right rows.
  const filteredTrainings = useMemo(() => {
    if (!data) return [];
    const matchesProgramme = (training: AdminTrainingsType) => {
      if (!skillFilter) return true;
      const skill = academySkillOf(training);
      if (skillFilter === NEEDS_PROGRAMME) return skill === null;
      if (skill !== skillFilter) return false;
      return !levelFilter || finishingSchoolLevelOf(training) === levelFilter;
    };
    return data.data.filter(
      (training) =>
        matchesProgramme(training) &&
        (!statusFilter || getApprovalStatus(training) === statusFilter) &&
        (training.title.toLowerCase().includes(search?.toLowerCase() || "") ||
          training.instructor.firstName
            .toLowerCase()
            .includes(search?.toLowerCase() || "") ||
          (training.instructor.lastName &&
            training.instructor.lastName
              .toLowerCase()
              .includes(search?.toLowerCase() || "")) ||
          training.enrolments?.length.toString().includes(search || "")),
    );
  }, [data, search, skillFilter, levelFilter, statusFilter]);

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
      title="Trainings"
      description="Every course partners have sent in. Open one to approve or reject it. Only courses nobody has joined can be deleted."
      actions={<ExportButton dataset="trainings" />}
    >
      {!data ? (
        <Errorbox message="Cannot get data due to some unknown error" />
      ) : (
        <Panel bodyClassName="p-0">
          <Toolbar>
            <Input.Wrapper label="Search" className="w-full sm:w-64">
              <Input
                leftSection={<Search size={18} aria-hidden />}
                radius="md"
                placeholder="Course or instructor"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Input.Wrapper>
            <Select
              label="Programme"
              placeholder="All programmes"
              data={PROGRAMME_FILTER_OPTIONS}
              value={skillFilter}
              onChange={filters.setSkill}
              clearable
              radius="md"
              className="w-full sm:w-52"
            />
            {skillFilter === "Finishing School" && (
              <Select
                label="Level"
                placeholder="All levels"
                data={FINISHING_SCHOOL_LEVEL_OPTIONS}
                value={levelFilter}
                onChange={filters.setLevel}
                clearable
                radius="md"
                className="w-full sm:w-52"
              />
            )}
            <Select
              label="Status"
              placeholder="All statuses"
              data={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={filters.setStatus}
              clearable
              radius="md"
              className="w-full sm:w-40"
            />
            <ListCount
              shown={filteredTrainings.length}
              total={data.data.length}
              noun="courses"
            />
          </Toolbar>
          <div className="overflow-x-auto">
            <Table
              headers={[
                { render: "#", className: "w-12 text-left pl-5" },
                { render: "Course", className: "text-left" },
                { render: "Instructor", className: "text-left" },
                { render: "Programme", className: "text-left" },
                { render: "Students", className: "text-center" },
                { render: "Dates", className: "text-left" },
                { render: "Status", className: "text-center" },
                { render: "Actions", className: "w-36 text-right pr-5" },
              ]}
              classNames={{
                ...LIST_TABLE_CLASSES,
                // Eight columns: give them room and scroll sideways if needed.
                root: `${LIST_TABLE_CLASSES.root} min-w-[68rem]`,
              }}
              emptyMessage={
                data.data.length === 0
                  ? "No trainings yet"
                  : "No trainings match these filters"
              }
              rows={filteredTrainings.map((r, i) => ({
                id: r.id,
                cells: [
                  {
                    render: <span className="text-gray-500">{i + 1}</span>,
                    className: "text-left pl-5",
                  },
                  {
                    render: (
                      <Link
                        to={`/admin/trainings/${r.id}`}
                        className="line-clamp-2 rounded-sm font-medium text-ink hover:text-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
                      >
                        {r.title}
                      </Link>
                    ),
                    className: "text-left max-w-xs",
                  },
                  {
                    render: (
                      <span className="text-gray-700">
                        {r.instructor.firstName +
                          " " +
                          (r.instructor.lastName ?? "")}
                      </span>
                    ),
                    className: "text-left",
                  },
                  {
                    render: <ProgrammeCell training={r} />,
                    className: "text-left",
                  },
                  {
                    render: (
                      <span className="font-semibold text-ink">
                        {r.enrolments?.length ?? 0}
                      </span>
                    ),
                    className: "text-center",
                  },
                  {
                    render: (
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center gap-1.5 text-gray-700">
                          <Calendar1 size={14} aria-hidden />
                          <span className="whitespace-nowrap">
                            {formatDate(r.startDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <CalendarCheckIcon size={14} aria-hidden />
                          <span className="whitespace-nowrap">
                            {formatDate(r.endDate)}
                          </span>
                        </div>
                      </div>
                    ),
                    className: "text-left",
                  },
                  {
                    render: <ApprovalBadge record={r} />,
                    className: "text-center",
                  },
                  {
                    render: (
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          component={Link}
                          to={`/admin/trainings/${r.id}`}
                          size="xs"
                          variant="light"
                          radius="md"
                        >
                          View
                        </Button>
                        {(r.enrolments?.length ?? 0) === 0 && (
                          <DeleteButton
                            kind="trainings"
                            id={r.id}
                            name={r.title}
                            noun="course"
                            consequence="Its lessons and ratings go with it."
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
