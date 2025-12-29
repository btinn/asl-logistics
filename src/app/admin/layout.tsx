"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ShoppingCart,
  Users,
  FileText,
  Settings,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/");

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* ===== ADMIN SIDEBAR ===== */}
      <aside className="w-72 bg-slate-900 text-slate-100">
        <div className="px-6 py-6 text-xl font-bold">
          <span className="text-orange-400">ASL</span>{" "}
          <span className="text-sm font-normal text-slate-400">
            Admin
          </span>
        </div>

        <nav className="px-4 space-y-1 text-sm">
          <AdminItem
            href="/admin"
            label="Overview"
            icon={<LayoutGrid size={18} />}
            active={isActive("/admin")}
          />

          <AdminItem
            href="/admin/orders"
            label="Orders"
            icon={<ShoppingCart size={18} />}
            active={isActive("/admin/orders")}
          />

          <AdminItem
            href="/admin/users"
            label="Users"
            icon={<Users size={18} />}
            active={isActive("/admin/users")}
          />

          <AdminItem
            href="/admin/settings"
            label="Settings"
            icon={<Settings size={18} />}
            active={isActive("/admin/settings")}
          />
        </nav>
      </aside>

      {/* ===== MAIN ===== */}
      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b flex items-center justify-end px-6 text-sm text-gray-600">
          ADMIN PANEL
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

function AdminItem({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition
        ${
          active
            ? "bg-slate-800 text-white"
            : "hover:bg-slate-800 text-slate-300"
        }`}
    >
      {icon}
      {label}
    </Link>
  );
}
