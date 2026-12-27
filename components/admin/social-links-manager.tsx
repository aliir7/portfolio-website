"use client";

import { useState } from "react";
import { RiArrowDownLine, RiArrowUpLine, RiSaveLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { socialPlatforms } from "@/db/schema/values";
import { saveSocialLinksAction } from "@/lib/actions/admin/content.actions";
import { socialIcons } from "@/lib/constants";
import { notifyResult } from "@/lib/utils/notify";
import { socialLinksSchema } from "@/lib/validations";
import type { SocialLinkInput } from "@/types";
import TextField from "./text-field";
import { useFormValidation } from "./use-form-validation";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";

export default function SocialLinksManager({ initial }: { initial: SocialLinkInput[] }) {
  // Keep the existing display order and expose every available personal profile.
  const [links, setLinks] = useState<SocialLinkInput[]>(() => [
    ...initial,
    ...socialPlatforms
      .filter((platform) => !initial.some((link) => link.platform === platform))
      .map((platform) => ({ platform, href: "", visible: false })),
  ]);
  const v = useFormValidation(socialLinksSchema, links);
  useUnsavedChangesGuard(v.isDirty);

  const update = (platform: SocialLinkInput["platform"], patch: Partial<Pick<SocialLinkInput, "href" | "visible">>) =>
    setLinks((current) => current.map((link) => link.platform === platform ? { ...link, ...patch } : link));

  const move = (index: number, offset: -1 | 1) => {
    setLinks((current) => {
      const next = [...current];
      const target = index + offset;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary mb-2 text-sm font-medium">محتوا</p>
          <h2 className="text-3xl font-black">لینک‌های شخصی و شبکه‌های اجتماعی</h2>
          <p className="text-muted-foreground mt-2">آدرس حساب‌های خودت را وارد کن. لینک‌های فعال در صفحهٔ اصلی و منوی سایت نمایش داده می‌شوند. برای حذف لینک، آدرس آن را خالی کن.</p>
        </div>
        <Button onClick={() => v.submit(async () => notifyResult(await saveSocialLinksAction(links)))} disabled={v.pending}>
          {v.pending ? <Spinner /> : <RiSaveLine />} ذخیره تغییرات
        </Button>
      </section>
      <div className="grid gap-4">
        {links.map((link, index) => {
          const { icon: Icon, label } = socialIcons[link.platform];
          const id = `social-${link.platform}`;
          return (
            <Card key={link.platform} className="glass-panel border-0">
              <CardContent className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Icon className="size-5" /> {label}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="ghost" size="icon" aria-label={`انتقال ${label} به بالا`} disabled={v.pending || index === 0} onClick={() => move(index, -1)}><RiArrowUpLine /></Button>
                    <Button variant="ghost" size="icon" aria-label={`انتقال ${label} به پایین`} disabled={v.pending || index === links.length - 1} onClick={() => move(index, 1)}><RiArrowDownLine /></Button>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <Checkbox checked={link.visible} disabled={v.pending || !link.href.trim()} onCheckedChange={(checked) => update(link.platform, { visible: checked === true })} />
                    نمایش در سایت
                  </label>
                  </div>
                </div>
                <TextField id={id} label={`آدرس حساب ${label}`} placeholder="https://..." value={link.href}
                  onChange={(href) => update(link.platform, { href, visible: href.trim() ? link.visible : false })}
                  {...v.field(`${index}.href`)} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
