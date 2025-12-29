"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */
type OrderStatus =
  | "Đang kiểm tra chứng từ"
  | "Đã tiếp nhận đủ chứng từ"
  | "Chứng từ hợp lệ"
  | "Chứng từ chưa hợp lệ"
  | "Hoàn tất";

type Order = {
  status?: OrderStatus;
  createdAt?: Timestamp;
};

/* ================= PAGE ================= */
export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ ADMIN được phép list toàn bộ orders
    const fetchOrders = async () => {
      const snap = await getDocs(collection(db, "orders"));
      const data: Order[] = snap.docs.map(
        (d) => d.data() as Order
      );

      setOrders(data);
      setLoading(false);
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard title="Today" orders={orders} />
        <StatCard title="Yesterday" orders={orders} />
        <StatCard title="This Month" orders={orders} />
        <StatCard title="Last Month" orders={orders} />
      </div>
    </div>
  );
}

/* ================= STAT CARD ================= */
function StatCard({
  title,
  orders,
}: {
  title: string;
  orders: Order[];
}) {
  const filtered = filterOrdersByTime(orders, title);

  const total = filtered.length;
  const completed = filtered.filter(
    (o) => o.status === "Hoàn tất"
  ).length;
  const processing = total - completed;

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {title}
      </h3>

      {/* Stats */}
      <div className="space-y-3">
        <StatRow label="Total orders" value={total} />
        <StatRow label="Completed" value={completed} />
        <StatRow label="Processing" value={processing} />
      </div>
    </div>
  );
}

/* ================= STAT ROW ================= */
function StatRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-600 text-sm">
        {label}
      </span>
      <span className="text-2xl font-bold text-gray-900">
        {value}
      </span>
    </div>
  );
}

/* ================= FILTER ================= */
function filterOrdersByTime(
  orders: Order[],
  title: string
) {
  const now = new Date();

  return orders.filter((o) => {
    if (!o.createdAt) return false;

    const d = o.createdAt.toDate();

    if (title === "Today") {
      return isSameDay(d, now);
    }

    if (title === "Yesterday") {
      const y = new Date(now);
      y.setDate(now.getDate() - 1);
      return isSameDay(d, y);
    }

    if (title === "This Month") {
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }

    if (title === "Last Month") {
      const lm = new Date(now);
      lm.setMonth(now.getMonth() - 1);
      return (
        d.getMonth() === lm.getMonth() &&
        d.getFullYear() === lm.getFullYear()
      );
    }

    return false;
  });
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}
