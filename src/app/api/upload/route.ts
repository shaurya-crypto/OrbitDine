import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

const sj = (v: string) => { let x = v; while (x.length > 0 && x.charCodeAt(0) === 0xFEFF) x = x.slice(1); return x.trim(); };
cloudinary.config({
  cloud_name: sj(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? ""),
  api_key: sj(process.env.CLOUDINARY_API_KEY ?? ""),
  api_secret: sj(process.env.CLOUDINARY_API_SECRET ?? ""),
});

export async function DELETE(request: NextRequest) {
  try {
    const { publicId } = await request.json();

    if (!publicId) {
      return NextResponse.json({ error: "No publicId provided" }, { status: 400 });
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });

    return NextResponse.json({ success: result.result === "ok" });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
