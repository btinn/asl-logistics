"use client";

import { Timestamp, doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import Image from "next/image";

/* ===== TYPES ===== */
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
  status?: string;
  createdAt?: Timestamp;
  documents?: DocumentItem[];
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // file đang được chọn để preview
  const [activeIndex, setActiveIndex] = useState(0);

  // zoom
  const [zoom, setZoom] = useState(1);
  const zoomIn = () => setZoom((z) => Math.min(z + 0.2, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoom = () => setZoom(1);

  useEffect(() => {
    const fetchOrder = async () => {
      const ref = doc(db, "orders", id);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        router.push("/dashboard/orders");
        return;
      }

      setOrder(snap.data() as Order);
      setLoading(false);
    };

    fetchOrder();
  }, [id, router]);

  if (loading) return <p className="p-6">Đang tải dữ liệu...</p>;
  if (!order) return null;

  const documents = order.documents ?? [];
  const activeDoc = documents[activeIndex];

  return (
    <div className="p-6 space-y-4">
      {/* ===== HEADER ===== */}
      <div className="flex items-center gap-2 text-orange-600 font-semibold">
        <span>«</span>
        <span
          className="cursor-pointer"
          onClick={() => router.push("/dashboard/orders")}
        >
          Orders
        </span>
        <span>/</span>
        <span className="text-black">
          {order.orderCode ?? id.slice(0, 8)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ===== LEFT ===== */}
        <div className="lg:col-span-2 space-y-4">
          {/* ORDER INFO */}
          <div className="bg-white border rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-black">Request Information</h2>

            <Info label="Order" value={order.orderCode ?? id.slice(0, 8)} />
            <Info label="Request" value={order.request} />
            <Info label="Status" value={order.status} />
            <Info
              label="Created"
              value={
                order.createdAt
                  ? order.createdAt.toDate().toLocaleString("vi-VN")
                  : "—"
              }
            />
          </div>

          {/* FILE LIST */}
          <div className="bg-white border rounded-xl p-4">
            <h3 className="font-semibold text-black mb-3">
              Documents ({documents.length})
            </h3>

            {documents.length === 0 && (
              <p className="text-sm text-gray-400">
                Không có file trong order
              </p>
            )}

            <div className="space-y-2">
              {documents.map((doc, i) => (
                <div
                  key={doc.pdfPublicId}
                  onClick={() => {
                    setActiveIndex(i);
                    resetZoom();
                  }}
                  className={`p-2 rounded-md border cursor-pointer text-sm
                    ${
                      i === activeIndex
                        ? "border-orange-500 bg-orange-50"
                        : "hover:bg-gray-50"
                    }`}
                >
                  <p className="font-medium text-black truncate">
                    {i + 1}. {doc.fileName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== RIGHT: PREVIEW ===== */}
        <div className="lg:col-span-3 bg-white border rounded-xl p-4 flex flex-col">
          {/* TOOLBAR */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">
              Document Preview
            </h2>

            {activeDoc && (
              <div className="flex items-center gap-2">
                <button
                  onClick={zoomOut}
                  className="px-2 py-1 border rounded text-sm"
                >
                  −
                </button>
                <button
                  onClick={zoomIn}
                  className="px-2 py-1 border rounded text-sm"
                >
                  +
                </button>
                <button
                  onClick={resetZoom}
                  className="px-2 py-1 border rounded text-sm"
                >
                  Reset
                </button>

                <a
                  href={activeDoc.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 px-3 py-1.5 border rounded-md text-sm hover:bg-gray-50"
                >
                  Download PDF
                </a>
              </div>
            )}
          </div>

          {/* PREVIEW AREA */}
          <div className="flex-1 border rounded-md overflow-auto bg-gray-100">
            {activeDoc?.pdfPreviewUrl ? (
              <div
                className="relative mx-auto"
                style={{
                  width: 800,
                  height: 1100,
                  transform: `scale(${zoom})`,
                  transformOrigin: "top center",
                }}
              >
                <Image
                  src={activeDoc.pdfPreviewUrl}
                  alt={activeDoc.fileName}
                  fill
                  className="object-contain select-none"
                  sizes="800px"
                  priority
                  draggable={false}
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Chọn file để xem preview
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== INFO ROW ===== */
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
