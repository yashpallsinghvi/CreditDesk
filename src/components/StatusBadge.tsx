import { statusLabels } from "@/config/site";

const styles: Record<string, string> = {
  pending_payment: "bg-amber-50 text-amber-800",
  paid: "bg-sky-50 text-sky-800",
  in_progress: "bg-indigo-50 text-indigo-800",
  delivered: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-gray-100 text-gray-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] ?? ""}`}>
      {statusLabels[status] ?? status}
    </span>
  );
}
