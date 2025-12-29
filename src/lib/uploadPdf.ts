type UploadPdfResult = {
  publicId: string;
  pdfUrl: string;          // download
  previewImageUrl: string; // preview
};

export async function uploadPdfToCloudinary(
  file: File
): Promise<UploadPdfResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  // 🔥 UPLOAD QUA IMAGE PIPELINE
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error("Upload failed: " + err);
  }

  const data: {
    public_id: string;
    secure_url: string;
    version: number;
  } = await res.json();

  const publicId = data.public_id;

  // ✅ PREVIEW TRANG 1
  const previewImageUrl = `https://res.cloudinary.com/${cloudName}/image/upload/f_jpg,pg_1/${publicId}.pdf`;

  return {
    publicId,
    pdfUrl: data.secure_url,       // download PDF
    previewImageUrl,               // xem ảnh
  };
}
