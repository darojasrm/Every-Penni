import {
  Car,
  Clapperboard,
  HeartPulse,
  House,
  Receipt,
  ShoppingBag,
  UtensilsCrossed,
  Zap,
} from "lucide-react";

// Icon per default category name; anything else gets a receipt.
export default function CategoryIcon({ name, size = 18 }) {
  switch (String(name || "").toLowerCase()) {
    case "food":
      return <UtensilsCrossed size={size} />;
    case "transport":
      return <Car size={size} />;
    case "rent":
      return <House size={size} />;
    case "entertainment":
      return <Clapperboard size={size} />;
    case "utilities":
      return <Zap size={size} />;
    case "health":
      return <HeartPulse size={size} />;
    case "shopping":
      return <ShoppingBag size={size} />;
    default:
      return <Receipt size={size} />;
  }
}
