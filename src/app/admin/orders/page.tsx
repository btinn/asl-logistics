"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

/* ================= TYPES ================= */
type Order = {
  id: string;
  orderCode?: string;
  request: string;
  status: string;
  createdAt?: Timestamp;
  createdBy?: {
    email?: string;
    uid?: string;
  };
};

const STATUS_FILTERS = [
  "All",
  "Đang kiểm tra chứng từ",
  "Đã tiếp nhận đủ chứng từ",
  "Chứng từ hợp lệ",
  "Chứng từ chưa hợp lệ",
  "Hoàn tất",
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number];

/* ================= HELPERS ================= */
function toStartOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function toEndOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function safeLower(s?: string) {
  return (s ?? "").toLowerCase();
}

/* ================= PAGE ================= */
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  // ===== UI input (chưa áp dụng) =====
  const [qInput, setQInput] = useState("");
  const [fromInput, setFromInput] = useState(""); // yyyy-mm-dd
  const [toInput, setToInput] = useState(""); // yyyy-mm-dd

  // ===== applied filters (bấm nút Tìm kiếm mới áp dụng) =====
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  /* ===== FETCH ORDERS ===== */
  useEffect(() => {
    const fetchOrders = async () => {
      const q = query(
        collection(db, "orders"),
        orderBy("createdAt", "desc")
      );
      const snap = await getDocs(q);

      const data = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, "id">),
      }));

      setOrders(data);
    };

    fetchOrders();
  }, []);

  /* ===== APPLY SEARCH BUTTON ===== */
  const applySearch = () => {
    const q = qInput.trim();
    setSearchQuery(q);

    setFromDate(fromInput ? toStartOfDay(new Date(fromInput)) : null);
    setToDate(toInput ? toEndOfDay(new Date(toInput)) : null);
  };

  /* ===== FILTERED ORDERS (DERIVED) ===== */
  const filteredOrders = useMemo(() => {
    let list = orders;

    // status
    if (statusFilter !== "All") {
      list = list.filter((o) => o.status === statusFilter);
    }

    // search: orderCode / id / createdBy.email
    if (searchQuery) {
      const qq = searchQuery.toLowerCase();
      list = list.filter((o) => {
        const haystack = [
          o.orderCode,
          o.id,
          o.createdBy?.email,
        ]
          .map(safeLower)
          .join(" ");
        return haystack.includes(qq);
      });
    }

    // date range: createdAt
    if (fromDate || toDate) {
      list = list.filter((o) => {
        const created = o.createdAt?.toDate();
        if (!created) return false; // không có createdAt thì loại
        const t = created.getTime();

        if (fromDate && t < fromDate.getTime()) return false;
        if (toDate && t > toDate.getTime()) return false;
        return true;
      });
    }

    return list;
  }, [orders, statusFilter, searchQuery, fromDate, toDate]);

  /* ===== COUNT (theo toàn bộ orders, không theo filter) ===== */
  const getStatusCount = (status: StatusFilter) => {
    if (status === "All") return orders.length;
    return orders.filter((o) => o.status === status).length;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Orders</h1>

        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-md border bg-white hover:bg-gray-50">
            Export
          </button>
          <button className="px-4 py-2 rounded-md bg-orange-500 text-white hover:opacity-90">
            Import
          </button>
        </div>
      </div>

      {/* ===== SEARCH + DATE RANGE ===== */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Search by ID, email, code..."
          className="w-80 border rounded-lg px-4 py-2 bg-white"
        />

        <input
          type="date"
          value={fromInput}
          onChange={(e) => setFromInput(e.target.value)}
          className="border rounded-lg px-4 py-2 bg-white"
        />

        <span className="text-gray-500">→</span>

        <input
          type="date"
          value={toInput}
          onChange={(e) => setToInput(e.target.value)}
          className="border rounded-lg px-4 py-2 bg-white"
        />

        <button
          onClick={applySearch}
          className="px-5 py-2 rounded-lg bg-orange-500 text-white hover:opacity-90"
        >
          Tìm kiếm
        </button>
      </div>

      {/* ===== STATUS FILTER ===== */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => {
          const active = statusFilter === s;

          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm
                ${
                  active
                    ? "bg-orange-50 border-orange-500 text-orange-600"
                    : "bg-white hover:bg-gray-50"
                }`}
            >
              <span>{s}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold
                  ${
                    active
                      ? "bg-orange-500 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
              >
                {getStatusCount(s)}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===== TABLE ===== */}
      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Order</th>
              <th className="p-3">Request</th>
              <th className="p-3">Status</th>
              <th className="p-3">Created</th>
              <th className="p-3">User</th>
              <th className="p-3"></th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((o) => (
              <tr key={o.id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">
                  {o.orderCode ?? o.id}
                </td>
                <td className="p-3 text-center text-gray-700">
                    {o.request}
                </td>
                <td className="p-3 text-center">
                  <StatusBadge status={o.status} />
                </td>

                <td className="p-3 text-center text-gray-700">
                  {o.createdAt
                    ? o.createdAt.toDate().toLocaleDateString("vi-VN")
                    : "—"}
                </td>

                <td className="p-3 text-center text-gray-600">
                  {o.createdBy?.email ?? "-"}
                </td>

                <td className="p-3 text-center">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="text-orange-600 hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-400">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= STATUS BADGE ================= */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "Đang kiểm tra chứng từ": "bg-orange-100 text-orange-700",
    "Đã tiếp nhận đủ chứng từ": "bg-blue-100 text-blue-700",
    "Chứng từ hợp lệ": "bg-green-100 text-green-700",
    "Chứng từ chưa hợp lệ": "bg-red-100 text-red-700",
    "Hoàn tất": "bg-emerald-100 text-emerald-700",
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${
        map[status] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}
