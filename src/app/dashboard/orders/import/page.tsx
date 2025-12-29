"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadPdfToCloudinary } from "@/lib/uploadPdf";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getAuth } from "firebase/auth";

type UploadState = "idle" | "uploading" | "error";

const REQUEST_OPTIONS = [
  "Certificate of Origin",
  "Phytosanitary Certificate",
  "Certificate of Quality",
  "Certificate of Analysis",
  "Fumigation Certificate",
] as const;

const REQUEST_STATUS_MAP: Record<string, string> = {
  "Certificate of Origin": "Đã tiếp nhận đủ chứng từ",
  "Phytosanitary Certificate": "Đang kiểm tra chứng từ",
  "Certificate of Quality": "Chứng từ hợp lệ",
  "Certificate of Analysis": "Chứng từ chưa hợp lệ",
  "Fumigation Certificate": "Hoàn tất",
};

export default function ImportPdfPage() {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;

  const [files, setFiles] = useState<File[]>([]);
  const [request, setRequest] = useState("");

  const [state, setState] = useState<UploadState>("idle");
  const [error, setError] = useState("");

  const isAllPdf = useMemo(
    () => files.every((f) => f.type === "application/pdf"),
    [files]
  );

  const onPickFiles = (list: File[]) => {
    setError("");

    const invalid = list.find((f) => f.type !== "application/pdf");
    if (invalid) {
      setError("Tất cả file phải là PDF.");
      return;
    }

    setFiles(list);
  };

  const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onPickFiles(Array.from(e.dataTransfer.files ?? []));
  };

  const onUpload = async () => {
    if (!user) {
      setError("Bạn cần đăng nhập trước khi import.");
      return;
    }

    if (files.length === 0) {
      setError("Vui lòng chọn ít nhất 1 file PDF.");
      return;
    }

    if (!isAllPdf) {
      setError("Chỉ chấp nhận file PDF.");
      return;
    }

    if (!request) {
      setError("Vui lòng chọn yêu cầu cần thực hiện.");
      return;
    }

    try {
      setState("uploading");
      setError("");

      // 1️⃣ Upload tất cả PDF trước
      const documents = [];

      for (const file of files) {
        const res = await uploadPdfToCloudinary(file);

        documents.push({
          pdfPublicId: res.publicId,
          pdfUrl: res.pdfUrl,
          pdfPreviewUrl: res.previewImageUrl,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          
        });
      }

      // 2️⃣ Tạo 1 ORDER DUY NHẤT
      const docRef = await addDoc(collection(db, "orders"), {
        orderCode: `ORD-${Date.now()}`,
        request,
        status: REQUEST_STATUS_MAP[request],

        documents,

        source: "import_pdf",

        createdBy: {
          uid: user.uid,
          email: user.email ?? null,
          displayName: user.displayName ?? null,
        },

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 3️⃣ Redirect
      router.push(`/dashboard/orders/${docRef.id}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Import thất bại.");
    } finally {
      setState("idle");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* HEADER */}
      <h1 className="text-lg font-semibold text-orange-600">
        Import orders
      </h1>

      {/* UPLOAD */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className="border-2 border-dashed border-gray-300 rounded-xl bg-white
                   py-14 px-6 text-center"
      >
        <label className="cursor-pointer">
          <input
            type="file"
            accept="application/pdf"
            multiple
            hidden
            onChange={(e) =>
              onPickFiles(Array.from(e.target.files ?? []))
            }
          />
          <p className="font-medium">
            Click or drag PDF files here
          </p>
        </label>

        {files.length > 0 && (
          <div className="mt-4 text-xs text-gray-600 space-y-1">
            {files.map((f, i) => (
              <div key={i}>
                {i + 1}. {f.name} •{" "}
                {(f.size / 1024 / 1024).toFixed(2)} MB
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REQUEST */}
      <select
        value={request}
        onChange={(e) => setRequest(e.target.value)}
        className="border rounded-md px-3 py-2 w-full"
      >
        <option value="">-- Chọn yêu cầu --</option>
        {REQUEST_OPTIONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <button
        onClick={onUpload}
        disabled={state === "uploading"}
        className="px-5 py-2 bg-orange-500 text-white rounded-md"
      >
        {state === "uploading"
          ? "Đang import..."
          : "Import & Create Order"}
      </button>
    </div>
  );
}
