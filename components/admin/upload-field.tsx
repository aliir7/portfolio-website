"use client";

import { useRef, useState } from "react";
import { put } from "@vercel/blob/client";
import { RiDeleteBinLine, RiUploadLine } from "@remixicon/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authorizeUpload } from "@/lib/actions/admin/upload.actions";
import { imageTypes, MAX_UPLOAD_BYTES, pdfType, type UploadFolder } from "@/lib/upload";
import { notifyResult } from "@/lib/utils/notify";
import TextField from "./text-field";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  onUploadingChange?: (busy: boolean) => void;
  kind?: "image" | "pdf";
  error?: string;
  onBlur?: () => void;
};

export default function UploadField({ id, label, value, onChange, folder, kind = "image", error, onBlur, onUploadingChange }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const uploading = progress !== null;
  const types: readonly string[] = kind === "image" ? imageTypes : [pdfType];
  const localImage = kind === "image" && /^\/assets\/img\/[\w/-]+\.(webp|png|jpe?g|avif|gif)$/i.test(value);

  async function upload(selected?: File) {
    onUploadingChange?.(true);
    setProgress(0);
    let failure = "دریافت تصویر فعلی از سایت ناموفق بود.";
    try {
      let file: Blob;
      if (selected) file = selected;
      else if (localImage) {
        const response = await fetch(value);
        if (!response.ok) throw new Error();
        file = await response.blob();
      } else return;

      if (!types.includes(file.type) || !file.size || file.size > MAX_UPLOAD_BYTES) {
        toast.error("نوع یا حجم فایل مجاز نیست. حداکثر حجم فایل ۱۰ مگابایت است.");
        return;
      }
      failure = "دریافت مجوز آپلود ناموفق بود. صفحه را تازه کن و دوباره تلاش کن.";
      const result = await authorizeUpload({ folder, contentType: file.type });
      if (!result.success) {
        notifyResult(result);
        return;
      }
      if (!result.data) throw new Error();
      const { pathname, token } = result.data;
      failure = "ارسال فایل به Vercel Blob ناموفق بود. اتصال را بررسی کن و دوباره تلاش کن.";
      const blob = await put(pathname, file, {
        access: "public",
        token,
        contentType: file.type,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      if (!blob.url?.startsWith("https://") || blob.pathname !== pathname) {
        toast.error("آدرس فایل آپلودشده معتبر نیست. فرم تغییر نکرد.");
        return;
      }
      onChange(blob.url);
      toast.success("فایل آپلود شد. برای اعمال، فرم را ذخیره کن.");
    } catch {
      toast.error(failure);
    } finally {
      setProgress(null);
      onUploadingChange?.(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <fieldset disabled={uploading} className="grid min-w-0 gap-2" aria-busy={uploading}>
      <TextField id={id} label={label} value={value} placeholder="آدرس فایل" onChange={onChange} error={error} onBlur={onBlur} />
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileInput} type="file" accept={types.join(",")} className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
          <RiUploadLine /> {uploading ? `در حال آپلود… ${progress}٪` : "آپلود فایل"}
        </Button>
        {localImage && (
          <Button type="button" variant="outline" size="sm" onClick={() => void upload()}>
            انتقال تصویر فعلی به Blob
          </Button>
        )}
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <RiDeleteBinLine /> حذف
          </Button>
        )}
      </div>
      <p className="text-muted-foreground text-xs">
        {kind === "pdf" ? "PDF" : "JPG، PNG، WebP، AVIF، GIF"} · حداکثر ۱۰ مگابایت
      </p>
      {value && kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary URL
        <img src={value} alt={label} className="bg-muted/50 h-40 w-full rounded-xl object-contain" />
      )}
      {value && kind === "pdf" && (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary text-sm underline">
          مشاهده فایل
        </a>
      )}
    </fieldset>
  );
}
