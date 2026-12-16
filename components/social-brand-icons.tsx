// Monochrome assets from @persianlabs/icons 1.0.4. The mask inherits the link color in both themes.
function BrandIcon({ brand, className }: { brand: string; className?: string }) {
  return <span aria-hidden="true" className={className} style={{ display: "inline-block", backgroundColor: "currentColor", mask: `url(/assets/social/${brand}.svg) center / contain no-repeat` }} />;
}

export function AparatIcon({ className }: { className?: string }) {
  return <BrandIcon brand="aparat" className={className} />;
}

export function JobvisionIcon({ className }: { className?: string }) {
  return <BrandIcon brand="jobvision" className={className} />;
}
