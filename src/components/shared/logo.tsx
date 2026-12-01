import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-brand to-brand-accent text-white"
      >
        {siteConfig.name[0]}
      </span>
      <span dir="ltr">{siteConfig.name}</span>
    </Link>
  );
}
