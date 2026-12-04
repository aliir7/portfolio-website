"use client";

import { useRef, useState } from "react";
import { RiDeleteBinLine, RiUploadLine } from "@remixicon/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createCloudinarySignature } from "@/lib/actions/admin/cloudinary.actions";
import { notifyResult } from "@/lib/utils/notify";
import TextField from "./text-field";

const MAX_BYTES = 10 * 1024 * 1024;

// Cloudinary errors can echo keys and signatures. Only show known reasons and the HTTP status.
function uploadError(status: number, message: unknown) {
  const reason = typeof message === "string" ? message : "";
  let detail = "درخواست آپلود رد شد.";
  if (/invalid signature/i.test(reason)) detail = "امضای آپلود معتبر نیست.";
  else if (/unknown api[_ ]key|invalid api[_ ]key/i.test(reason)) detail = "کلید API معتبر نیست.";
  else if (/unknown cloud name|invalid cloud name|cloud name is disabled/i.test(reason)) detail = "نام فضای ابری نامعتبر یا غیرفعال است.";
  else if (/invalid image|unsupported (image|file)/i.test(reason)) detail = "فایل خراب است یا فرمت آن پشتیبانی نمی‌شود.";
  else if (status === 413 || /file size too large/i.test(reason)) detail = "حجم فایل بیشتر از حد مجاز سرویس است.";
  else if (status === 401 || status === 403) detail = "مجوز آپلود تأیید نشد.";
  else if (status === 420 || status === 429) detail = "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کن.";
  else if (status >= 500) detail = "سرویس آپلود خطا داد. کمی بعد دوباره تلاش کن.";
  return `Cloudinary (${status}) — ${detail}`;
}

// "auto" lets Cloudinary pick the resource type, which is what PDFs need.
const kinds = {
  image: {
    accept: "image/*",
    resourceType: "image",
    isValid: (file: File) => file.type.startsWith("image/"),
    invalidMessage: "فقط فایل تصویر تا ۱۰ مگابایت مجاز است.",
    placeholder: "https://res.cloudinary.com/...",
  },
  pdf: {
    accept: "application/pdf",
    resourceType: "auto",
    isValid: (file: File) => file.type === "application/pdf",
    invalidMessage: "فقط فایل PDF تا ۱۰ مگابایت مجاز است.",
    placeholder: "/resume.pdf یا آدرس فایل آپلودشده",
  },
} as const;

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** One of `uploadFolders`. */
  folder: string;
  kind?: keyof typeof kinds;
  error?: string;
  onBlur?: () => void;
};

/** A URL field with direct signed upload to Cloudinary (the URL can still be pasted by hand). */
export default function UploadField({ id, label, value, onChange, folder, kind = "image", error, onBlur }: Props) {
  const config = kinds[kind];
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    if (!config.isValid(file) || file.size > MAX_BYTES) {
      toast.error(config.invalidMessage);
      return;
    }

    let failure = "دریافت امضای آپلود از سایت ناموفق بود. صفحه را تازه کن و دوباره تلاش کن.";
    setUploading(true);
    try {
      const signed = await createCloudinarySignature(folder);
      if (!signed.success) {
        notifyResult(signed);
        return;
      }
      if (!signed.data) {
        toast.error(failure);
        return;
      }

      const { cloudName, apiKey, timestamp, signature, folder: signedFolder } = signed.data;
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", apiKey);
      body.append("timestamp", String(timestamp));
      body.append("signature", signature);
      body.append("folder", signedFolder);

      failure = "مرورگر نتوانست از Cloudinary پاسخ بگیرد. اتصال اینترنت یا شبکه‌ی دیگری را امتحان کن.";
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${config.resourceType}/upload`, {
        method: "POST",
        body,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(uploadError(response.status, result?.error?.message));
        return;
      }
      if (typeof result?.secure_url !== "string" || !result.secure_url.startsWith("https://")) {
        toast.error("پاسخ Cloudinary آدرس معتبر فایل را نداشت. فرم تغییر نکرد.");
        return;
      }
      failure = "فایل آپلود شد، اما ثبت آدرس در فرم ناموفق بود.";
      onChange(result.secure_url);
      toast.success("فایل آپلود شد. برای اعمال، فرم را ذخیره کن.");
    } catch {
      toast.error(failure);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  return (
    <div className="grid gap-2">
      <TextField id={id} label={label} value={value} placeholder={config.placeholder} onChange={onChange} error={error} onBlur={onBlur} />
      <div className="flex items-center gap-2">
        <input
          ref={fileInput}
          type="file"
          accept={config.accept}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <Button variant="outline" size="sm" disabled={uploading} onClick={() => fileInput.current?.click()}>
          <RiUploadLine /> {uploading ? "در حال آپلود…" : "آپلود فایل"}
        </Button>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange("")}>
            <RiDeleteBinLine /> حذف
          </Button>
        )}
      </div>
      {value && kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary URL
        <img src={value} alt="" className="h-32 w-auto max-w-full rounded-xl object-cover" />
      )}
      {value && kind === "pdf" && (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary text-sm underline">
          مشاهده فایل
        </a>
      )}
    </div>
  );
}
