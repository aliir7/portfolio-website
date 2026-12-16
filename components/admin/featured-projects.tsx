"use client";

import { WORKS_SLIDER_COUNT } from "@/lib/constants";
import { saveFeaturedProjectsAction } from "@/lib/actions/admin/project.actions";
import { notifyResult } from "@/lib/utils/notify";
import { featuredProjectsSchema } from "@/lib/validations/project.validations";
import { ListEditorPage, ListItemCard } from "./list-editor";
import SelectField from "./select-field";
import { useFormValidation } from "./use-form-validation";
import { useListEditor } from "./use-list-editor";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";

type Choice = { id: string; title: string; featuredOrder: number | null };

export default function FeaturedProjects({ projects }: { projects: Choice[] }) {
  const initial = projects.filter((item) => item.featuredOrder !== null)
    .sort((a, b) => a.featuredOrder! - b.featuredOrder!);
  const list = useListEditor(initial.map(({ id }) => ({ id })));
  const ids = list.values.map((row) => row.id);
  const form = useFormValidation(featuredProjectsSchema, ids);
  useUnsavedChangesGuard(form.isDirty);
  const available = projects.find((project) => !ids.includes(project.id));

  return (
    <ListEditorPage eyebrow="پروژه‌ها" title="منتخب‌های صفحهٔ اصلی"
      description={`تا ${WORKS_SLIDER_COUNT.toLocaleString("fa-IR")} پروژهٔ منتشرشده را به ترتیب نمایش انتخاب کن.`}
      onSave={() => form.submit(async () => notifyResult(await saveFeaturedProjectsAction(ids)))}
      saving={form.pending} addLabel="افزودن به منتخب‌ها" addDisabled={!available || ids.length >= WORKS_SLIDER_COUNT}
      onAdd={() => available && list.add({ id: available.id })} isEmpty={!ids.length}>
      {list.rows.map((row, index) => (
        <ListItemCard key={row.uid} title="جایگاه" index={index} count={ids.length}
          onRemove={() => list.remove(row.uid)} onMove={(offset) => list.move(row.uid, offset)}>
          <SelectField id={row.uid} label="پروژه" value={row.id}
            options={projects.map((project) => ({ value: project.id, label: project.title, disabled: project.id !== row.id && ids.includes(project.id) }))}
            onChange={(id) => list.update(row.uid, { id })} />
        </ListItemCard>
      ))}
    </ListEditorPage>
  );
}
