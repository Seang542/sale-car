"use client";

// Ported from stmtl-web (src/components/widgets/image-crop-dialog.tsx), Radix → Base UI.
// Added: `outputType` so logos keep transparency (PNG) while photos are compressed (JPEG).

import { useCallback, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Crop, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { LoadingButton } from "@/components/widgets/form-pending";

type OutputType = "image/jpeg" | "image/png";

async function getCroppedImg(imageSrc: string, pixelCrop: Area, fileName: string, type: OutputType, maxWidth?: number): Promise<File> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = imageSrc;
  });
  // Downscale big camera photos so uploads stay small
  const scale = maxWidth && pixelCrop.width > maxWidth ? maxWidth / pixelCrop.width : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pixelCrop.width * scale);
  canvas.height = Math.round(pixelCrop.height * scale);
  const ctx = canvas.getContext("2d")!;
  if (type === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error("Canvas is empty"));
        const base = fileName.replace(/\.[^.]+$/, "");
        resolve(new File([blob], `${base}.${type === "image/png" ? "png" : "jpg"}`, { type }));
      },
      type,
      0.9,
    );
  });
}

export function ImageCropDialog({
  open,
  onOpenChange,
  imageSrc,
  aspect = 1,
  cropShape = "rect",
  fileName = "photo.jpg",
  outputType = "image/jpeg",
  maxWidth,
  title = "Crop image",
  onCrop,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string;
  aspect?: number;
  cropShape?: "round" | "rect";
  fileName?: string;
  outputType?: OutputType;
  /** Resize the cropped image down to this width (px) */
  maxWidth?: number;
  title?: string;
  onCrop: (file: File) => void | Promise<unknown>;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [applying, setApplying] = useState(false);
  const applyInFlightRef = useRef(false);

  const onCropComplete = useCallback((_: Area, pixels: Area) => setCroppedAreaPixels(pixels), []);

  const handleOpenChange = (val: boolean) => {
    if (applying) return;
    if (!val) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
    onOpenChange(val);
  };

  const handleConfirm = async () => {
    if (!croppedAreaPixels || applyInFlightRef.current) return;
    applyInFlightRef.current = true;
    setApplying(true);
    try {
      const file = await getCroppedImg(imageSrc, croppedAreaPixels, fileName, outputType, maxWidth);
      await onCrop(file);
    } finally {
      setApplying(false);
      applyInFlightRef.current = false;
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} disablePointerDismissal>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading">{title}</DialogTitle>
        </DialogHeader>
        <div className="relative h-72 overflow-hidden rounded-md bg-muted">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            cropShape={cropShape}
            showGrid={false}
            restrictPosition
            minZoom={1}
            maxZoom={5}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
          />
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Zoom</p>
          <Slider min={1} max={5} step={0.05} value={[zoom]} onValueChange={(v) => setZoom(Array.isArray(v) ? v[0] : v)} aria-label="Zoom" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={applying}>
            <X className="size-3" /> Cancel
          </Button>
          <LoadingButton onClick={handleConfirm} loading={applying} loadingLabel="Uploading…" icon={<Crop className="size-3" />} spinnerClassName="size-3">
            Crop & upload
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
