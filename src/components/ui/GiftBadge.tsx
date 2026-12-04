import { Gift } from "lucide-react";
import { GIFT_VALUE_RANGE_LABEL } from "@/lib/constants";
import { Badge } from "./Badge";

export function GiftBadge() {
  return (
    <Badge className="gift-badge">
      <Gift size={18} aria-hidden="true" />
      <span>Valor do chocolate: {GIFT_VALUE_RANGE_LABEL}</span>
    </Badge>
  );
}
