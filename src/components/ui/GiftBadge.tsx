import { Gift } from "lucide-react";
import { MIN_GIFT_VALUE } from "@/lib/constants";
import { Badge } from "./Badge";

export function GiftBadge({ value = MIN_GIFT_VALUE }: { value?: number }) {
  return (
    <Badge className="gift-badge">
      <Gift size={18} aria-hidden="true" />
      <span>Valor mínimo do presente: R$ {value.toFixed(2).replace(".", ",")}</span>
    </Badge>
  );
}
