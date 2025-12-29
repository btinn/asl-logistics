"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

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
export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔐 chờ auth xong rồi mới query
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setOrders([]);
        setLoading(false);
        return;
      }

      // ✅ CHỈ query order của user này
      const q = query(
        collection(db, "orders"),
        where("createdBy.uid", "==", user.uid)
      );

      const snap = await getDocs(q);
      const data: Order[] = snap.docs.map(
        (d) => d.data() as Order
      );

      setOrders(data);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Today"
          orders={filterOrders(orders, "today")}
        />
        <StatCard
          title="Yesterday"
          orders={filterOrders(orders, "yesterday")}
        />
        <StatCard
          title="This Month"
          orders={filterOrders(orders, "thisMonth")}
        />
        <StatCard
          title="Last Month"
          orders={filterOrders(orders, "lastMonth")}
        />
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
  const total = orders.length;
  const completed = orders.filter(
    (o) => o.status === "Hoàn tất"
  ).length;
  const processing = total - completed;

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {title}
      </h3>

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

/* ================= DATE FILTER ================= */
function filterOrders(
  orders: Order[],
  type: "today" | "yesterday" | "thisMonth" | "lastMonth"
) {
  const now = new Date();

  return orders.filter((o) => {
    if (!o.createdAt) return false;

    const d = o.createdAt.toDate();

    if (type === "today") {
      return isSameDay(d, now);
    }

    if (type === "yesterday") {
      const y = new Date(now);
      y.setDate(now.getDate() - 1);
      return isSameDay(d, y);
    }

    if (type === "thisMonth") {
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }

    if (type === "lastMonth") {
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
