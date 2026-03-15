"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  HomeIcon,
  CloudIcon,
  BeakerIcon,
  AdjustmentsHorizontalIcon,
  CubeIcon,
  CurrencyRupeeIcon,
  UsersIcon,
  InboxArrowDownIcon,
  BellAlertIcon,
  ClipboardDocumentListIcon,
  BuildingStorefrontIcon,
} from "@heroicons/react/24/outline";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

const farmerNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { href: "/weather", label: "Weather", icon: CloudIcon },
  { href: "/drip", label: "Drip", icon: BeakerIcon },
  { href: "/spray", label: "Spray", icon: ClipboardDocumentListIcon },
  { href: "/chhatni", label: "Pruning", icon: AdjustmentsHorizontalIcon },
  { href: "/plantation", label: "Plantation", icon: CubeIcon },
  { href: "/market-value", label: "Market Value", icon: CurrencyRupeeIcon },
  { href: "/vyapari", label: "Buyer List", icon: UsersIcon },
  { href: "/upload-product", label: "Upload Grapes", icon: InboxArrowDownIcon },
  { href: "/orders", label: "Orders", icon: BuildingStorefrontIcon },
  { href: "/notifications", label: "Notifications", icon: BellAlertIcon },
];

const adminNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { href: "/admin/farmers", label: "Manage Farmers", icon: UsersIcon },
  { href: "/admin/schedules", label: "Schedules", icon: ClipboardDocumentListIcon },
  { href: "/admin/market-value", label: "Market Prices", icon: CurrencyRupeeIcon },
  { href: "/admin/vyapari", label: "Manage Buyers", icon: BuildingStorefrontIcon },
  { href: "/admin/approve-products", label: "Approve Grapes", icon: InboxArrowDownIcon },
  { href: "/admin/notifications", label: "Notifications", icon: BellAlertIcon },
];

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const items = user.role === "farmer" ? farmerNav : adminNav;

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-gradient-to-b from-white to-emerald-50 border-r border-slate-200 shadow-soft">
      <div className="h-16 flex items-center px-4 border-b border-slate-200">
        <div>
          <div className="text-sm font-bold text-emerald-700">
            Smart Farm Panel
          </div>
          <div className="text-xs text-slate-500">
            {user.role === "farmer" ? "Farmer View" : "Admin View"}
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <span
                className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer text-xs font-medium transition
                ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}