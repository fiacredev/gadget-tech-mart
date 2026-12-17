import { paymentStatusLabel, type CheckoutPaymentStatus } from "../lib/api";

const styles: Record<CheckoutPaymentStatus, string> = {
  unpaid: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-700",
  partially_refunded: "bg-orange-100 text-orange-800",
  refunded: "bg-neutral-200 text-neutral-700",
};

export default function PaymentStatusBadge({ status }: { status: CheckoutPaymentStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {paymentStatusLabel[status]}
    </span>
  );
}
