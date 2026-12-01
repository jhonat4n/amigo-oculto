import { Gift } from "lucide-react";
import { MIN_GIFT_VALUE } from "@/lib/constants";

export function GiftBadge({ value = MIN_GIFT_VALUE }: { value?: number }) {
  return (
    <div className="gift-badge" role="note">
      <Gift size={18} aria-hidden="true" />
      <span>Valor mínimo do presente: R$ {value.toFixed(2).replace(".", ",")}</span>
    </div>
  );
}
