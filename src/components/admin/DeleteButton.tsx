import { ActionIcon, Button, Modal, TextInput, Tooltip } from "@mantine/core";
import { AlertTriangle, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import {
  adminErrorMessage,
  deleteAdminItem,
  type DeletableKind,
} from "../../lib/adminData";

/**
 * Deletes one row for good, after a confirm step. The admin types DELETE to
 * confirm, because there is no undo. When the server refuses (a course with
 * students, say) its reason is shown inside the dialog, where it was asked.
 */
export default function DeleteButton({
  kind,
  id,
  name,
  noun,
  consequence,
  onDeleted,
  variant = "icon",
}: {
  kind: DeletableKind;
  id: string;
  /** What is being deleted, as the admin knows it: a name or a title. */
  name: string;
  /** "course", "student", ... used in the dialog's wording. */
  noun: string;
  /** What else goes with it, in one sentence. */
  consequence?: string;
  onDeleted?: () => void;
  variant?: "icon" | "button";
}) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setOpen(false);
    setTyped("");
    setRefusal(null);
  };

  const confirm = async () => {
    setBusy(true);
    setRefusal(null);
    try {
      await deleteAdminItem(kind, id);
      toast.success(`Deleted ${name}`);
      setOpen(false);
      setTyped("");
      onDeleted?.();
    } catch (error) {
      setRefusal(
        await adminErrorMessage(error, "Could not delete. Try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const label = `Delete ${noun}`;

  return (
    <>
      {variant === "icon" ? (
        <Tooltip label={label} withArrow>
          <ActionIcon
            variant="subtle"
            color="red"
            radius="md"
            size="lg"
            aria-label={`${label}: ${name}`}
            onClick={() => setOpen(true)}
          >
            <Trash2 size={16} aria-hidden />
          </ActionIcon>
        </Tooltip>
      ) : (
        <Button
          variant="light"
          color="red"
          radius="md"
          leftSection={<Trash2 size={16} aria-hidden />}
          onClick={() => setOpen(true)}
        >
          {label}
        </Button>
      )}

      <Modal
        opened={open}
        onClose={close}
        title={<span className="font-semibold text-ink">{label}?</span>}
        radius="md"
        centered
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            <span className="font-semibold text-ink [overflow-wrap:anywhere]">
              {name}
            </span>{" "}
            will be removed for good. This cannot be undone.
            {consequence ? ` ${consequence}` : ""}
          </p>

          {refusal ? (
            <div
              role="alert"
              className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              <AlertTriangle
                size={18}
                className="mt-0.5 flex-shrink-0"
                aria-hidden
              />
              <span>{refusal}</span>
            </div>
          ) : (
            <TextInput
              label="Type DELETE to confirm"
              value={typed}
              onChange={(e) => setTyped(e.currentTarget.value)}
              autoComplete="off"
              radius="md"
              data-autofocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && typed === "DELETE") void confirm();
              }}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="default"
              radius="md"
              onClick={close}
              disabled={busy}
            >
              {refusal ? "Close" : "Cancel"}
            </Button>
            {!refusal && (
              <Button
                color="red"
                radius="md"
                loading={busy}
                disabled={typed !== "DELETE"}
                onClick={() => void confirm()}
              >
                Delete for good
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
