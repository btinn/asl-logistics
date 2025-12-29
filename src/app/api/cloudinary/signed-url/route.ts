import cloudinary from "@/lib/cloudinary";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { publicId } = await req.json();

  const url = cloudinary.url(publicId, {
    resource_type: "raw",
    sign_url: true,
  });

  return NextResponse.json({ url });
}
