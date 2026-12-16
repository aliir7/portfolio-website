import { Button } from "@/components/ui/button";
import Link from "next/link";

export const CTAButtons = ({ worksText, resumeText }: { worksText: string; resumeText: string }) => {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-6">
      <Button
        variant="cta"
        size="lg"
        asChild
        className="ease-custom px-6 py-2 transition-colors duration-700"
      >
        <Link href="#works">{worksText}</Link>
      </Button>

      <Button variant="ctaLink" className="text-base" asChild>
        <Link href="#resume">{resumeText}</Link>
      </Button>
    </div>
  );
};
