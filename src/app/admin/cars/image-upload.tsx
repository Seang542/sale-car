"use client";

/* eslint-disable @next/next/no-img-element -- uploaded files are served by our own /uploads route */
import { useEffect, useRef, useState } from "react";
import { ImageIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageCropDialog } from "@/components/widgets/image-crop-dialog";
import { LoadingButton } from "@/components/widgets/form-pending";

const CROP = {
  cars: { aspect: 16 / 10, outputType: "image/jpeg", maxWidth: 1600, title: "Crop car photo" },
  brands: { aspect: 1, outputType: "image/png", maxWidth: 512, title: "Crop brand logo" },
} as const;

/**
 * Pick → crop (ImageCropDialog) → upload to /api/uploads.
 * Keeps the returned path in a hidden input named `name`, so it posts with the form.
 * SVG logos skip cropping (vector files can't be cropped on a canvas).
 */
export function ImageUpload({
  name,
  defaultValue = "",
  kind = "cars",
}: {
  name: string;
  defaultValue?: string;
  kind?: "cars" | "brands";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState("image.jpg");
  const crop = CROP[kind];

  // Free the object URL once the crop dialog is done with it
  useEffect(() => () => void (cropSrc && URL.revokeObjectURL(cropSrc)), [cropSrc]);

  async function upload(file: File) {
    setError(null);
    setPending(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("kind", kind);
      const res = await fetch("/api/uploads", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { path?: string; error?: string };
      if (!res.ok || !json.path) {
        setError(json.error ?? "Upload failed");
        return;
      }
      setValue(json.path);
    } finally {
      setPending(false);
    }
  }

  function onPick(file: File) {
    if (file.size > 15 * 1024 * 1024) {
      setError("Image is too large (max 15 MB before cropping).");
      return;
    }
    if (file.type === "image/svg+xml") {
      if (kind === "cars") setError("Car photos must be JPG, PNG or WebP.");
      else void upload(file);
      return;
    }
    setFileName(file.name);
    setCropSrc(URL.createObjectURL(file));
  }

  const accept = kind === "brands" ? "image/png,image/jpeg,image/webp,image/svg+xml" : "image/png,image/jpeg,image/webp";

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={value} />
      <div className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted ${kind === "brands" ? "size-20 bg-white" : "h-24 w-36"}`}>
        {value ? (
          <img src={value} alt="" className={kind === "brands" ? "size-full object-contain p-2" : "size-full object-cover"} />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" />
        )}
      </div>
      <div className="grid gap-2">
        <div className="flex gap-2">
          <LoadingButton type="button" variant="outline" loading={pending} icon={<UploadIcon />} onClick={() => inputRef.current?.click()}>
            {value ? "Replace" : "Upload"}
          </LoadingButton>
          {value && (
            <Button type="button" variant="ghost" size="icon" aria-label="Remove image" onClick={() => setValue("")}>
              <XIcon />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {kind === "brands" ? "PNG, JPG, WebP or SVG · square crop" : "PNG, JPG or WebP · 16:10 crop"}
        </p>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
      {cropSrc && (
        <ImageCropDialog
          open
          onOpenChange={(open) => !open && setCropSrc(null)}
          imageSrc={cropSrc}
          aspect={crop.aspect}
          outputType={crop.outputType}
          maxWidth={crop.maxWidth}
          fileName={fileName}
          title={crop.title}
          onCrop={upload}
        />
      )}
    </div>
  );
}
