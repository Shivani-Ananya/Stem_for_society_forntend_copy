import {
  Badge,
  BadgeProps,
  Button,
  Input,
  Modal,
  Text,
  Tooltip,
} from "@mantine/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Edit2, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ApprovalBadge from "../../components/ApprovalBadge";
import Errorbox from "../../components/Errorbox";
import Loading from "../../components/Loading";
import Table from "../../components/Table";
import {
  ListCount,
  PageFrame,
  Panel,
  Toolbar,
} from "../../components/dashboard/PageFrame";
import { LIST_TABLE_CLASSES } from "../../components/dashboard/shared";
import { api } from "../../lib/api";
import { ApprovalStatus, getApprovalStatus } from "../../lib/approvalStatus";
import {
  academySkillOf,
  finishingSchoolLevelOf,
} from "../../lib/courseCategories";
import { GenericError, GenericResponse } from "../../lib/types";
import { formatDate, mutationErrorHandler } from "../../lib/utils";
import { usePartnerTrainings } from "../../lib/partnerTrainings";

export type PartnerTraining = {
  id: string;
  title: string;
  description: string | null;
  coverImg: string | null;
  link: string | null;
  startDate: Date | null;
  endDate: Date | null;
  durationValue: string;
  durationType: "Weeks" | "Days" | "Months" | "Hours";
  type: "ONLINE" | "OFFLINE" | "HYBRID";
  location: string | null;
  cost: string | null;
  cut: number | null;
  ratings?: {
    userId: string;
    trainingId: string;
    rating: number;
    feedback: string;
  }[];
  createdBy: string | null;
  approvedBy: string | null;
  /** Sent by newer backends; read it through getApprovalStatus. */
  approvalStatus?: ApprovalStatus | null;
  /** Admin's note when approvalStatus is "rejected". */
  rejectionReason?: string | null;
  courseType?: string | null;
  /** Sent by newer backends; read it through academySkillOf. */
  academySkill?: string | null;
  whoIsItFor?: string[] | string | null;
  whatYouWillLearn?: string[] | string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  category: string | null;
  lessons: {
    id: string;
    createdAt: Date | null;
    updatedAt: Date | null;
    title: string;
    location: string | null;
    type: "ONLINE" | "OFFLINE";
    trainingId: string | null;
    content: string | null;
    video: string | null;
    lastDate: Date | null;
  }[];
};

export type PartnerTrainingResponse = PartnerTraining & {
  instructor: {
    firstName: string;
    lastName?: string;
  };
  enrolments: {
    id: number;
  }[];
};

type ProgrammeBadgeProps = {
  course: Pick<PartnerTraining, "academySkill" | "courseType" | "category">;
} & Omit<BadgeProps, "color" | "children">;

/**
 * The course's Our Academy programme ("Finishing School · Undergraduate"), or
 * an orange "Needs programme" for older courses saved without a valid one.
 */
export function ProgrammeBadge({ course, ...badgeProps }: ProgrammeBadgeProps) {
  const skill = academySkillOf(course);
  if (!skill) {
    return (
      <Tooltip
        label="Edit the course to choose its Our Academy programme"
        withArrow
      >
        <Badge variant="light" size="sm" {...badgeProps} color="orange">
          Needs programme
        </Badge>
      </Tooltip>
    );
  }
  const level = finishingSchoolLevelOf(course);
  return (
    <Badge variant="light" size="sm" {...badgeProps} color="blue">
      {level ? `${skill} · ${level}` : skill}
    </Badge>
  );
}

function useDeleteTraining() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation<GenericResponse, AxiosError<GenericError>, string>({
    mutationFn: async (id) => {
      return (await api("partnerAuth").delete(`/partner/trainings/${id}`)).data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Training deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["partner", "trainings"] });
    },
    onError: (err) => mutationErrorHandler(err, navigate, "/partner/signin"),
  });
}

export default function PartnerTrainings() {
  const navigate = useNavigate();
  const [search, setSearch] = useState<string | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isPending, error } = usePartnerTrainings();
  const { mutate: deleteTraining, isPending: isDeleting } = useDeleteTraining();

  const filteredTrainings = useMemo(() => {
    if (!data) return [];
    return data.data.filter(
      (training) =>
        training.title.toLowerCase().includes(search?.toLowerCase() || "") ||
        training.instructor.firstName
          .toLowerCase()
          .includes(search?.toLowerCase() || "") ||
        (training.instructor.lastName &&
          training.instructor.lastName
            .toLowerCase()
            .includes(search?.toLowerCase() || "")) ||
        training.enrolments?.length.toString().includes(search || ""),
    );
  }, [data, search]);

  useEffect(() => {
    if (error) mutationErrorHandler(error, navigate, "/partner/signin");
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [error]);

  const handleDelete = () => {
    if (deleteId) {
      deleteTraining(deleteId, {
        onSettled: () => setDeleteId(null),
      });
    }
  };

  return (
    <PageFrame
      title="Your Trainings"
      description="Manage and monitor your training courses"
      actions={
        <Button
          component={Link}
          to="/partner/create"
          radius="md"
          leftSection={<Plus size={18} aria-hidden />}
        >
          Create Course
        </Button>
      }
    >
      {/* Delete Confirmation Modal */}
      <Modal
        opened={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Training Course"
        centered
        radius="md"
      >
        <div className="space-y-4">
          <Text size="sm">
            Are you sure you want to delete this training course? This action
            cannot be undone.
          </Text>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="subtle"
              onClick={() => setDeleteId(null)}
              radius="md"
            >
              Cancel
            </Button>
            <Button
              color="red"
              onClick={handleDelete}
              loading={isDeleting}
              radius="md"
            >
              Delete Course
            </Button>
          </div>
        </div>
      </Modal>

      {/* Content */}
      <div>
        {error ? (
          <Errorbox message={error.message} />
        ) : !error && isPending ? (
          <Loading />
        ) : (
          data && (
            <Panel bodyClassName="p-0">
              <Toolbar>
                <Input
                  leftSection={<Search size={16} aria-hidden />}
                  className="w-full sm:w-72"
                  onChange={(e) => setSearch(e.target.value)}
                  radius="md"
                  placeholder="Search by course name"
                  aria-label="Search trainings"
                  type="search"
                  classNames={{ input: "h-10" }}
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
                    { render: "Students", className: "text-center w-[12%]" },
                    { render: "Dates", className: "text-left" },
                    { render: "Status", className: "text-center w-[10%]" },
                    { render: "Actions", className: "text-right pr-5" },
                  ]}
                  classNames={LIST_TABLE_CLASSES}
                  rows={filteredTrainings.map((r, i) => ({
                    id: r.id,
                    cells: [
                      {
                        render: <span className="text-gray-500">{i + 1}</span>,
                        className: "text-left pl-5",
                      },
                      {
                        render: (
                          <div>
                            <div className="font-medium text-gray-900">
                              {r.title}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              by {r.instructor.firstName}{" "}
                              {r.instructor.lastName || ""}
                            </div>
                            <ProgrammeBadge course={r} radius="sm" mt={4} />
                            {getApprovalStatus(r) === "rejected" &&
                              r.rejectionReason && (
                                <div
                                  className="text-xs text-red-600 mt-1 line-clamp-2"
                                  title={r.rejectionReason}
                                >
                                  Rejected: {r.rejectionReason}
                                </div>
                              )}
                          </div>
                        ),
                        className: "text-left",
                      },
                      {
                        render: (
                          <div className="flex items-center justify-center">
                            <span className="font-semibold text-ink tabular-nums">
                              {r.enrolments?.length ?? 0}
                            </span>
                          </div>
                        ),
                        className: "text-center",
                      },
                      {
                        render: (
                          <div className="text-sm text-gray-700">
                            <div>{formatDate(r.startDate)}</div>
                            <div className="text-xs text-gray-500">
                              to {formatDate(r.endDate)}
                            </div>
                          </div>
                        ),
                        className: "text-left",
                      },
                      {
                        render: (
                          <div className="flex justify-center">
                            <ApprovalBadge
                              record={r}
                              size="md"
                              radius="sm"
                              classNames={{ label: "font-medium capitalize" }}
                            />
                          </div>
                        ),
                        className: "text-center",
                      },
                      {
                        render: (
                          <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                            <Link to={`/partner/trainings/${r.id}`}>
                              <Button
                                size="xs"
                                radius="md"
                                variant="light"
                                className="hover:bg-blue-50 transition-colors duration-200"
                              >
                                View
                              </Button>
                            </Link>
                            <Link to={`/partner/trainings/${r.id}/edit`}>
                              <Button
                                size="xs"
                                radius="md"
                                variant="light"
                                color="blue"
                                className="hover:bg-blue-50 transition-colors duration-200"
                                leftSection={<Edit2 size={14} />}
                              >
                                {getApprovalStatus(r) === "rejected"
                                  ? "Edit and resubmit"
                                  : "Edit"}
                              </Button>
                            </Link>
                            <Button
                              size="xs"
                              radius="md"
                              variant="light"
                              color="red"
                              className="hover:bg-red-50 transition-colors duration-200"
                              leftSection={<Trash2 size={14} />}
                              onClick={() => setDeleteId(r.id)}
                              disabled={isDeleting && deleteId === r.id}
                            >
                              Delete
                            </Button>
                          </div>
                        ),
                        className: "text-right pr-5",
                      },
                    ],
                  }))}
                />
              </div>
            </Panel>
          )
        )}
      </div>
    </PageFrame>
  );
}
