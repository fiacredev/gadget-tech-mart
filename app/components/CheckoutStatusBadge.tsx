import { checkoutStatusLabel, type CheckoutStatus } from "../lib/api";

const styles: Record<CheckoutStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  collecting: "bg-blue-100 text-blue-800",
  ready_for_collection: "bg-purple-100 text-purple-800",
  out_for_delivery: "bg-indigo-100 text-indigo-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function CheckoutStatusBadge({ status }: { status: CheckoutStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
      {checkoutStatusLabel[status]}
    </span>
  );
}
