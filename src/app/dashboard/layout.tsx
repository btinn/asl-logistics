"use client";

import Link from "next/link";
import { ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ShoppingCart,
  FileText,
  // Store,
  // Boxes,
  // MapPin,
  // Settings,
  ChevronDown,
} from "lucide-react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [openOrders, setOpenOrders] = useState(true);
  const [openBilling, setOpenBilling] = useState(true);
  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/");

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* ===== SIDEBAR ===== */}
      <aside className="w-290px bg-white border-r">
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-6 text-xl font-bold">
          <span className="text-orange-500">ASL</span>
        </div>

        {/* Menu */}
        <nav className="px-4 space-y-1 text-[15px] font-medium text-gray-800">
          <SidebarItem
            icon={<LayoutGrid size={18} />}
            href="/dashboard"
            label="Dashboard"
            active={isActive("/dashboard")}
          />

          {/* ORDERS */}
          <button
            onClick={() => setOpenOrders(!openOrders)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition
              ${
                isActive("/dashboard/orders")
                  ? "bg-orange-50 text-orange-600"
                  : "hover:bg-gray-100"
              }`}
          >
            <div className="flex items-center gap-3">
              <ShoppingCart size={18} />
              <span>Orders</span>
            </div>
            <ChevronDown
              size={16}
              className={`transition ${openOrders ? "rotate-180" : ""}`}
            />
          </button>

          {openOrders && (
            <div className="ml-6 mt-1 space-y-1 border-l pl-4">
              <SidebarSubItem
                href="/dashboard/orders"
                label="Order"
                active={pathname === "/dashboard/orders"}
              />
              {/* <SidebarSubItem
                href="/dashboard/orders/"
                label="FBA"
                active={pathname === "/dashboard/orders/fba"}
              /> */}
            </div>
          )}

          {/* ===== BILLING ===== */}
          <button
            onClick={() => setOpenBilling(!openBilling)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition
              ${
                isActive("/dashboard/billing")
                  ? "bg-orange-50 text-orange-600"
                  : "hover:bg-gray-100"
              }`}
          >
            <div className="flex items-center gap-3">
              <FileText size={18} />
              <span>Billing</span>
            </div>
            <ChevronDown
              size={16}
              className={`transition ${openBilling ? "rotate-180" : ""}`}
            />
          </button>

          {openBilling && (
            <div className="ml-6 mt-1 space-y-1 border-l pl-4">
              <SidebarSubItem
                href="/dashboard/billing/wallet"
                label="ASL Wallet"
                active={pathname === "/dashboard/billing/wallet"}
              />
              <SidebarSubItem
                href="/dashboard/billing/invoice"
                label="Invoice"
                active={pathname === "/dashboard/billing/invoice"}
              />
            </div>
          )}
          {/* <SidebarItem icon={<Store size={18} />} label="Store" />
          <SidebarItem icon={<Boxes size={18} />} label="Inventories" />
          <SidebarItem icon={<MapPin size={18} />} label="Locations" />
          <SidebarItem icon={<Settings size={18} />} label="Operations" /> */}
        </nav>
      </aside>

      {/* ===== MAIN ===== */}
      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b flex items-center justify-end px-6 text-sm text-gray-600">
          GILL CARE LIMITED
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

function SidebarItem({
  href,
  label,
  icon,
  active,
}: {
  href?: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
}) {
  if (!href) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 text-gray-400 cursor-not-allowed">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition
        ${
          active
            ? "bg-orange-50 text-orange-600"
            : "hover:bg-gray-100"
        }`}
    >
      {icon}
      {label}
    </Link>
  );
}

function SidebarSubItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block px-3 py-2 rounded-md text-sm transition
        ${
          active
            ? "text-orange-600 font-semibold"
            : "text-gray-600 hover:text-gray-900"
        }`}
    >
      {label}
    </Link>
  );
}
