import {
  CircleHelp,
  Coffee,
  CreditCard,
  Toilet,
  Wrench,
  Zap,
} from "lucide-react";
export function getServiceIcon(category: string) {
  switch (category) {
    case "Payments":
      return CreditCard;

    case "Food":
      return Coffee;

    case "Vehicle":
      return Wrench;

    case "Washroom":
      return Toilet;

    case "EV":
      return Zap;

    default:
      return CircleHelp;
  }
}
