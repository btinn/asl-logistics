"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

const STATUS_COUNT_STYLE: Record<string, { bg: string; text: string }> = {
  All: { bg: "bg-gray-600", text: "text-white" },

  "Đã tiếp nhận đủ chứng từ": {
    bg: "bg-blue-500",
    text: "text-white",
  },

  "Đang kiểm tra chứng từ": {
    bg: "bg-orange-500",
    text: "text-white",
  },

  "Chứng từ hợp lệ": {
    bg: "bg-green-500",
    text: "text-white",
  },

  "Chứng từ chưa hợp lệ": {
    bg: "bg-red-500",
    text: "text-white",
  },

  "Hoàn tất": {
    bg: "bg-emerald-600",
    text: "text-white",
  },
};



const STATUS_STYLE: Record<
  string,
  {
    tabBg: string;
    tabText: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  All: {
    tabBg: "bg-gray-50",
    tabText: "text-gray-600",
    badgeBg: "bg-gray-200",
    badgeText: "text-gray-700",
  },

  "Đã tiếp nhận đủ chứng từ": {
    tabBg: "bg-blue-50",
    tabText: "text-blue-600",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-600",
  },

  "Đang kiểm tra chứng từ": {
    tabBg: "bg-orange-50",
    tabText: "text-orange-600",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-600",
  },

  "Chứng từ hợp lệ": {
    tabBg: "bg-green-50",
    tabText: "text-green-600",
    badgeBg: "bg-green-100",
    badgeText: "text-green-600",
  },

  "Chứng từ chưa hợp lệ": {
    tabBg: "bg-red-50",
    tabText: "text-red-600",
    badgeBg: "bg-red-100",
    badgeText: "text-red-600",
  },

  "Hoàn tất": {
    tabBg: "bg-emerald-50",
    tabText: "text-emerald-700",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
  },
};



export type Order = {
  id: string;
  orderCode?: string;
  status: string;
  request?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  createdBy?: {
    displayName?: string;
    email?: string;
  };
};

const STATUS_LIST = [
  "All",
  "Đã tiếp nhận đủ chứng từ",
  "Đang kiểm tra chứng từ",
  "Chứng từ hợp lệ",
  "Chứng từ chưa hợp lệ",
  "Hoàn tất",
];


export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState<string>("All");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setOrders([]);
        setLoading(false);
        return;
      }

      const q = query(
        collection(db, "orders"),
        where("createdBy.uid", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const snap = await getDocs(q);

      const data: Order[] = snap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Order, "id">),
      }));

      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredOrders =
    activeStatus === "All"
      ? orders
      : orders.filter((o) => o.status === activeStatus);

  const getStatusCount = (status: string) => {
    if (status === "All") return orders.length;
    return orders.filter((o) => o.status === status).length;
  };

  return (
    <div className="space-y-5">
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-orange-600 font-semibold">
          <span>{">>"}</span>
          <h1 className="text-lg">Orders</h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="px-4 py-2 border border-gray-300 text-gray-600 rounded-md text-sm">
            Export
          </button>

          <button
            onClick={() => router.push("/dashboard/orders/import")}
            className="px-4 py-2 border bg-orange-500 border-gray-300 text-gray-600 rounded-md text-sm"
          >
            Import
          </button>


        </div>
      </div>

      {/* ===== FILTER BAR (GIỮ NGUYÊN UI) ===== */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          placeholder="Search by ID, name, code..."
          className="w-64 px-3 py-2 border border-gray-30 text-gray-400 rounded-md text-sm"
        />

        <input
          type="date"
          className="px-3 py-2 border border-gray-30 text-gray-400  rounded-md text-sm"
        />
        <span className="text-gray-500">→</span>
        <input
          type="date"
          className="px-3 py-2 border border-gray-30 text-gray-400  rounded-md text-sm"
        />

        <button className="px-3 py-2 bg-orange-500 text-white rounded-md text-sm">
          Tìm kiếm
        </button>
      </div>

      {/* ===== STATUS TABS ===== */}
      <div className="flex flex-wrap gap-2 text-sm">
        {STATUS_LIST.map((status) => {
          const count = getStatusCount(status);
          const countStyle = STATUS_COUNT_STYLE[status];

          return (
            <div
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full border cursor-pointer transition
                ${
                  activeStatus === status
                    ? "border-orange-500 bg-orange-50 text-orange-600"
                    : "border-gray-300 bg-white text-gray-800"
                }`}
            >
              <span>{status}</span>

              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold
                  ${countStyle.bg} ${countStyle.text}`}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>


      {/* ===== TABLE ===== */}
      <div className="bg-white rounded-md border border-gray-300 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#fafafa] border-b border-gray-300">
            <tr>
              <th className="p-3 w-10">
                <input type="checkbox" />
              </th>
              <th className="p-3 text-left text-black">Order</th>
              <th className="p-3 text-left text-black">Request</th>
              <th className="p-3 text-left text-black">Status</th>
              <th className="p-3 text-left text-black">Created</th>

            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={10} className="py-10 text-center text-gray-600">
                  Đang tải dữ liệu...
                </td>
              </tr>
            )}

            {!loading && filteredOrders.length === 0 && (
              <tr>
                <td colSpan={10} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-gray-800 font-semibold text-base">
                      Chưa có order nào
                    </p>
                   
                  </div>
                </td>
              </tr>
            )}

            {!loading &&
              filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  <td className="p-3">
                    <input type="checkbox" />
                  </td>

                  <td
                    className="p-3 text-orange-600 font-medium cursor-pointer"
                    onClick={() =>
                      router.push(`/dashboard/orders/${order.id}`)
                    }
                  >
                    {order.orderCode ?? order.id.slice(0, 8)}
                  </td>

                  {/* REQUEST */}
                  <td className="p-3 text-gray-700">
                    {order.request ?? "—"}
                  </td>

                  <td className="p-3">
                    {(() => {
                      const style =
                        STATUS_STYLE[order.status] ??
                        STATUS_STYLE["Đang kiểm tra chứng từ"];

                      return (
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium
                            ${style.badgeBg} ${style.badgeText}`}
                        >
                          {order.status}
                        </span>
                      );
                    })()}
                  </td>

                  <td className="p-3 text-gray-600">
                    {order.createdAt
                      ? order.createdAt
                          .toDate()
                          .toLocaleDateString("vi-VN")
                      : "—"}
                  </td>

                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="flex items-center justify-between text-xs text-gray-600">
        <span>© 2025 ASL Global Logistics. All rights reserved.</span>
      </div>
    </div>
  );

}
