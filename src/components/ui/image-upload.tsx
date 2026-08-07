"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { mediaService } from "@/services/media.service";
import toast from "react-hot-toast";

interface ImageUploadProps {
  value: string;
  publicId?: string;
  onChange: (url: string, publicId?: string) => void;
  folder?: string;
  className?: string;
  aspectRatio?: "square" | "banner" | "wide";
  placeholder?: string;
}

export function ImageUpload({
  value,
  publicId,
  onChange,
  folder = "orbitdine",
  className,
  aspectRatio = "square",
  placeholder = "Upload Image",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const aspectClasses = {
    square: "aspect-square",
    banner: "aspect-[3/1]",
    wide: "aspect-[2/1]",
  };

  const handleUpload = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const result = await mediaService.uploadImage(file, folder);
        if (result) {
          onChange(result.url, result.publicId);
          toast.success("Image uploaded");
        } else {
          toast.error("Upload failed");
        }
      } catch {
        toast.error("Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [folder, onChange]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleUpload(file);
    }
  };

  const handleRemove = async () => {
    if (publicId) {
      await mediaService.deleteImage(publicId);
    }
    onChange("", undefined);
  };

  return (
    <div className={cn("relative group", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className={cn("relative rounded-xl overflow-hidden border border-border", aspectClasses[aspectRatio])}>
          <img
            src={value}
            alt="Uploaded"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Replace"}
            </button>
            <button
              onClick={handleRemove}
              disabled={uploading}
              className="px-3 py-1.5 rounded-lg bg-red-500/30 backdrop-blur-sm text-white text-xs font-medium hover:bg-red-500/50 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={cn(
            "w-full rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground hover:border-accent/50",
            aspectClasses[aspectRatio],
            dragActive ? "border-accent bg-accent/5" : "border-border",
            uploading && "pointer-events-none opacity-50"
          )}
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                {aspectRatio === "banner" ? (
                  <ImageIcon className="w-5 h-5" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>
              <span className="text-xs font-medium">{placeholder}</span>
              <span className="text-[10px] text-muted-foreground/60">PNG, JPG, WebP up to 10MB</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
