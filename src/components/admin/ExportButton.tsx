import { Button, Menu } from "@mantine/core";
import { ChevronDown, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import {
  adminErrorMessage,
  downloadExport,
  type ExportDataset,
} from "../../lib/adminData";

type ExportOption = { dataset: ExportDataset; label: string };

/**
 * Downloads the whole list as a CSV file (opens in Excel or Google Sheets).
 * It exports everything, not just what the filters show, and says so.
 * Several datasets make it a small menu (Institutions has three lists).
 */
export default function ExportButton({
  dataset,
  options,
  label = "Export CSV",
}: {
  dataset?: ExportDataset;
  options?: ExportOption[];
  label?: string;
}) {
  const [busy, setBusy] = useState<ExportDataset | null>(null);

  const run = async (name: ExportDataset) => {
    setBusy(name);
    try {
      await downloadExport(name);
      toast.success("Export downloaded");
    } catch (error) {
      toast.error(
        await adminErrorMessage(error, "Could not export. Try again."),
      );
    } finally {
      setBusy(null);
    }
  };

  if (options && options.length > 1) {
    return (
      <Menu position="bottom-end" width={260} shadow="md">
        <Menu.Target>
          <Button
            variant="default"
            radius="md"
            leftSection={<Download size={16} aria-hidden />}
            rightSection={<ChevronDown size={14} aria-hidden />}
            loading={busy !== null}
          >
            {label}
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Every row, as a CSV file</Menu.Label>
          {options.map((option) => (
            <Menu.Item
              key={option.dataset}
              onClick={() => void run(option.dataset)}
              leftSection={<Download size={14} aria-hidden />}
            >
              {option.label}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>
    );
  }

  const only = dataset ?? options?.[0]?.dataset;
  if (!only) return null;
  return (
    <Button
      variant="default"
      radius="md"
      leftSection={<Download size={16} aria-hidden />}
      loading={busy !== null}
      onClick={() => void run(only)}
      title="Downloads every row as a CSV file, whatever the filters show"
    >
      {label}
    </Button>
  );
}
