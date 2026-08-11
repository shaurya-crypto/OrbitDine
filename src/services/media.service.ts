export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export const mediaService = {
  async uploadImage(file: File, folder: string = "orbitdine"): Promise<UploadResult | null> {
    const sj = (v: string) => { let x = v; while (x.length > 0 && x.charCodeAt(0) === 0xFEFF) x = x.slice(1); return x.trim(); };
    const cloudName = sj(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "");
    const uploadPreset = sj(process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "");

    if (!cloudName || !uploadPreset) {
      console.error("Cloudinary env vars missing");
      return null;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", folder);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error("Upload failed:", error.error?.message || error);
        return null;
      }

      const result = await response.json();
      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      };
    } catch (error) {
      console.error("Upload error:", error);
      return null;
    }
  },

  async deleteImage(publicId: string): Promise<boolean> {
    try {
      const response = await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId }),
      });
      return response.ok;
    } catch (error) {
      console.error("Delete error:", error);
      return false;
    }
  },

  getThumbnailUrl(url: string, width: number = 200, height: number = 200): string {
    if (!url || !url.includes("cloudinary.com")) return url;
    const parts = url.split("/upload/");
    if (parts.length !== 2) return url;
    return `${parts[0]}/upload/w_${width},h_${height},c_fill,q_auto,f_auto/${parts[1]}`;
  },

  getCardUrl(url: string, width: number = 600, height: number = 400): string {
    if (!url || !url.includes("cloudinary.com")) return url;
    const parts = url.split("/upload/");
    if (parts.length !== 2) return url;
    return `${parts[0]}/upload/w_${width},h_${height},c_fill,q_auto,f_auto/${parts[1]}`;
  },
};
