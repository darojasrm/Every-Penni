import {
  BadgeCheck,
  Briefcase,
  Car,
  Clapperboard,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  Megaphone,
  Package,
  Paperclip,
  Plane,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  UtensilsCrossed,
  Wrench,
  Zap,
} from "lucide-react";

// Icon per default category name; anything else gets a receipt.
const ICONS = {
  // Everyday
  food: UtensilsCrossed,
  transport: Car,
  rent: House,
  entertainment: Clapperboard,
  utilities: Zap,
  health: HeartPulse,
  shopping: ShoppingBag,
  // Business (T2125)
  "advertising & marketing": Megaphone,
  "meals with clients": UtensilsCrossed,
  insurance: ShieldCheck,
  "bank fees & interest": Landmark,
  "licences & memberships": BadgeCheck,
  "office & software": Laptop,
  "office supplies": Paperclip,
  "professional fees": Briefcase,
  "business rent": Store,
  "repairs & maintenance": Wrench,
  "business travel": Plane,
  "phone & internet": Smartphone,
  "delivery & shipping": Package,
  "vehicle expenses": Car,
  "home office": House,
};

export default function CategoryIcon({ name, size = 18 }) {
  const Icon = ICONS[String(name || "").toLowerCase()] || Receipt;
  return <Icon size={size} />;
}
