"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2Icon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Uploads to /api/uploads and keeps the returned path in a hidden input named `name`. */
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

  async function upload(file: File) {
    setError(null);
    setPending(true);
    const body = new FormData();
    body.set("file", file);
    body.set("kind", kind);
    const res = await fetch("/api/uploads", { method: "POST", body });
    const json = (await res.json().catch(() => ({}))) as { path?: string; error?: string };
    setPending(false);
    if (!res.ok || !json.path) {
      setError(json.error ?? "Upload failed");
      return;
    }
    setValue(json.path);
  }

  const accept = kind === "brands" ? "image/png,image/jpeg,image/webp,image/svg+xml" : "image/png,image/jpeg,image/webp";

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={value} />
      <div
        className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted ${kind === "brands" ? "size-20" : "h-24 w-36"}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className={kind === "brands" ? "size-full object-contain p-2" : "size-full object-cover"} />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" />
        )}
      </div>
      <div className="grid gap-2">
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => inputRef.current?.click()}>
            {pending ? <Loader2Icon className="animate-spin" /> : <UploadIcon />}
            {value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="icon" aria-label="Remove image" onClick={() => setValue("")}>
              <XIcon />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {kind === "brands" ? "PNG, JPG, WebP or SVG" : "PNG, JPG or WebP"} · max 5 MB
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
          if (file) void upload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
