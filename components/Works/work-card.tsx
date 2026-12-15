"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Project } from "@/types";
import { RiExternalLinkLine } from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";
import { Link as LocaleLink } from "@/i18n/navigation";
import { Button } from "../ui/button";
import { useDictionary, useLocale } from "@/lib/i18n";
import { WORK_CARD_MAX_BADGES } from "@/lib/constants";
import TechBadges from "./tech-badges";

type WorkCardProps = {
  project: Project;
  /** Set for cards above the fold so the browser fetches their image early. */
  priority?: boolean;
};

const WorkCard = ({ project, priority = false }: WorkCardProps) => {
  const dictionary = useDictionary();
  const locale = useLocale();
  return (
    <Card className="hover:border-secondary-foreground dark:hover:border-primary hover:shadow-4px relative h-full overflow-hidden border pt-0 transition-all duration-300 [--card-spacing:--spacing(3)] hover:-translate-y-1 md:[--card-spacing:--spacing(4)]">
      {/* IMAGE */}
      <LocaleLink href={`/works/${project.slug}`} className="bg-muted/50 relative block aspect-16/10 shrink-0 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2">
        <Image
          src={project.image || "/assets/img/placeholder.svg"}
          alt={project.title}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-contain"
        />
      </LocaleLink>

      {/* MAIN CONTENT WRAPPER – keep content above shape */}
      <div className="relative z-10 flex flex-1 flex-col">
        <CardHeader className="mt-4 space-y-1.5 md:mt-6">
          {/* One line (full title in the tooltip) and a reserved two-line description keep every card aligned */}
          <CardTitle className="line-clamp-1 text-lg">
            <LocaleLink
              href={`/works/${project.slug}`}
              title={project.title}
              className="hover:text-primary transition-colors"
            >
              {project.title}
            </LocaleLink>
          </CardTitle>
          <CardDescription className="line-clamp-2 min-h-10">
            {project.description}
          </CardDescription>

          <CardAction>
            <Badge
              variant="outline"
              className="bg-primary text-primary-foreground px-3 py-3 capitalize"
            >
              {dictionary.common[project.category] ?? project.category}
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="flex-1 pb-4 md:pb-6">
          <TechBadges
            items={project.techStack}
            max={WORK_CARD_MAX_BADGES}
            className="mt-2 md:mt-4"
          />
        </CardContent>

        {/* FOOTER – anchor for shape */}
        <CardFooter className="bg-card relative z-10 gap-2 overflow-hidden border-none p-3 md:gap-3 md:p-4">
          <Button className="relative z-10" variant="ctaLink" asChild>
            <LocaleLink
              href={`/works/${project.slug}`}
              className="text-sm font-medium"
            >
              {dictionary.works.details}
            </LocaleLink>
          </Button>

          {project.linkType !== "none" && project.liveUrl && (
            <Button className="relative z-10" variant="ctaLink" asChild>
              <Link
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium"
              >
                <RiExternalLinkLine className="size-4" />
                {dictionary.common[project.linkType === "demo" ? "viewDemo" : "viewProject"]}
              </Link>
            </Button>
          )}

          {/* SHAPE 3 — stays in footer corner */}
          <Image
            src="/assets/img/shape-3.png"
            alt=""
            aria-hidden="true"
            width={120}
            height={120}
            className={
              locale === "fa"
                ? "pointer-events-none absolute -bottom-14 -left-8 z-0 opacity-35 md:-bottom-12 md:left-2 md:opacity-80 dark:invert"
                : "pointer-events-none absolute -right-8 -bottom-14 z-0 opacity-35 md:right-2 md:-bottom-12 md:opacity-80 dark:invert"
            }
          />
        </CardFooter>
      </div>
    </Card>
  );
};
export default WorkCard;
