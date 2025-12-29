"use client";

import {
  Timestamp,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import Image from "next/image";

/* ================= TYPES ================= */
type OrderStatus =
  | "Đang kiểm tra chứng từ"
  | "Đã tiếp nhận đủ chứng từ"
  | "Chứng từ hợp lệ"
  | "Chứng từ chưa hợp lệ"
  | "Hoàn tất";

type Invoice = {
  id: string;
  orderId: string;
  orderCode: string;
  request?: string;
  amount: number;
  status: "unpaid" | "paid";
  createdAt: Timestamp;
  paidAt?: Timestamp;
};

type DocumentItem = {
  pdfPublicId: string;
  pdfUrl: string;
  pdfPreviewUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
};

type Order = {
  orderCode?: string;
  request?: string;
  status?: OrderStatus;
  invoiceCreated?: boolean;
  invoicePaid?: boolean;
  createdAt?: Timestamp;
  documents?: DocumentItem[];
  createdBy?: {
    email?: string;
    uid?: string;
  };
};

type UserDoc = {
  invoices?: Invoice[];
};

/* ================= CONST ================= */
const STATUS_ACTIONS: OrderStatus[] = [
  "Đang kiểm tra chứng từ",
  "Đã tiếp nhận đủ chứng từ",
  "Chứng từ hợp lệ",
  "Chứng từ chưa hợp lệ",
];

const REQUEST_PRICE: Record<string, number> = {
  "Certificate of Origin": 30,
  "Phytosanitary Certificate": 25,
  "Certificate of Quality": 20,
  "Certificate of Analysis": 20,
  "Fumigation Certificate": 15,
};

/* ================= PAGE ================= */
export default function AdminOrderDetailPage() {
  const { id: orderId } = useParams<{ id: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // document đang xem
  const [activeIndex, setActiveIndex] = useState(0);

  /* ===== FETCH ORDER ===== */
  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      const ref = doc(db, "orders", orderId);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        router.push("/admin/orders");
        return;
      }

      setOrder(snap.data() as Order);
      setLoading(false);
    };

    fetchOrder();
  }, [orderId, router]);

  /* ===== CREATE INVOICE (1 LẦN) ===== */
  const createInvoiceForOrder = async (orderData: Order) => {
    if (!orderData.createdBy?.uid || !orderId) return;

    const userRef = doc(db, "users", orderData.createdBy.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;

    const userData = userSnap.data() as UserDoc;
    const invoices = userData.invoices ?? [];

    if (invoices.some((i) => i.orderId === orderId)) return;

    const invoice: Invoice = {
      id: `${orderId}_${Date.now()}`,
      orderId,
      orderCode: orderData.orderCode ?? orderId.slice(0, 8),
      request: orderData.request,
      amount: REQUEST_PRICE[orderData.request ?? ""] ?? 0,
      status: "unpaid",
      createdAt: Timestamp.now(),
    };

    await updateDoc(userRef, {
      invoices: [...invoices, invoice],
    });
  };

  /* ===== CHANGE STATUS ===== */
  const changeStatus = async (nextStatus: OrderStatus) => {
    if (!order || !orderId) return;

    if (order.status === "Hoàn tất" || order.invoicePaid) {
      alert("Đơn hàng đã bị khóa trạng thái.");
      return;
    }

    if (order.status === nextStatus) return;

    if (
      nextStatus === "Chứng từ hợp lệ" &&
      order.invoiceCreated !== true
    ) {
      await createInvoiceForOrder(order);
    }

    try {
      setSaving(true);

      await updateDoc(doc(db, "orders", orderId), {
        status: nextStatus,
        invoiceCreated:
          order.invoiceCreated || nextStatus === "Chứng từ hợp lệ",
        updatedAt: serverTimestamp(),
        updatedBy: "admin",
      });

      setOrder((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              invoiceCreated:
                prev.invoiceCreated ||
                nextStatus === "Chứng từ hợp lệ",
            }
          : prev
      );

      alert("Cập nhật trạng thái thành công");
    } catch {
      alert("Không thể cập nhật trạng thái");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6">Đang tải dữ liệu...</p>;
  if (!order) return null;

  const documents = order.documents ?? [];
  const activeDoc = documents[activeIndex];

  return (
    <div className="p-6 space-y-4">
      {/* ===== BREADCRUMB ===== */}
      <div className="flex items-center gap-2 text-orange-600 font-semibold">
        <span>«</span>
        <span
          className="cursor-pointer"
          onClick={() => router.push("/admin/orders")}
        >
          Orders
        </span>
        <span>/</span>
        <span className="text-black">
          {order.orderCode ?? orderId.slice(0, 8)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT */}
        <div className="lg:col-span-2 space-y-4">
          {/* INFO */}
          <div className="bg-white border rounded-xl p-5 space-y-3">
            <h2 className="font-semibold">Request Information</h2>

            <Info label="Order" value={order.orderCode} />
            <Info label="User" value={order.createdBy?.email} />
            <Info label="Request" value={order.request} />
            <Info label="Status" value={order.status} />

            {(order.invoicePaid || order.status === "Hoàn tất") && (
              <p className="text-sm text-red-600">
                Đơn hàng đã hoàn tất / thanh toán. Trạng thái bị khóa.
              </p>
            )}
          </div>

          {/* DOCUMENT LIST */}
          <div className="bg-white border rounded-xl p-4">
            <h3 className="font-semibold mb-3">
              Documents ({documents.length})
            </h3>

            {documents.map((d, i) => (
              <div
                key={d.pdfPublicId}
                onClick={() => setActiveIndex(i)}
                className={`p-2 mb-2 rounded-md border cursor-pointer text-sm
                  ${
                    i === activeIndex
                      ? "border-orange-500 bg-orange-50"
                      : "hover:bg-gray-50"
                  }`}
              >
                <p className="font-medium truncate">
                  {i + 1}. {d.fileName}
                </p>
                <p className="text-xs text-gray-500">
                  {(d.fileSize / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            ))}
          </div>

          {/* STATUS ACTION */}
          <div className="bg-white border rounded-xl p-4 space-y-2">
            {STATUS_ACTIONS.map((s) => (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                disabled={
                  saving ||
                  order.status === s ||
                  order.status === "Hoàn tất" ||
                  order.invoicePaid
                }
                className={`w-full px-4 py-2 rounded-md text-sm border
                  ${
                    saving ||
                    order.status === s ||
                    order.status === "Hoàn tất" ||
                    order.invoicePaid
                      ? "bg-gray-200 text-gray-500"
                      : "bg-orange-500 text-white"
                  }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT PREVIEW */}
        <div className="lg:col-span-3 bg-white border rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Document Preview</h2>

            {activeDoc && (
              <a
                href={activeDoc.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 border rounded-md text-sm"
              >
                Download PDF
              </a>
            )}
          </div>

          <div className="flex-1 border rounded-md overflow-auto bg-gray-100">
            {activeDoc?.pdfPreviewUrl ? (
              <div
                className="relative mx-auto"
                style={{ width: 800, height: 1100 }}
              >
                <Image
                  src={activeDoc.pdfPreviewUrl}
                  alt={activeDoc.fileName}
                  fill
                  className="object-contain"
                  draggable={false}
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                Chọn file để xem preview
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= INFO ================= */
function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid grid-cols-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="col-span-2 text-black">
        {value && value !== "" ? value : "—"}
      </span>
    </div>
  );
}
