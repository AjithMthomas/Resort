import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAV, SITE } from "@/content/site";

export default function Footer() {
  return (
    <footer data-tone="dark" className="relative bg-deep pb-28 pt-16 text-on-dark lg:pb-12">
      <div className="wrap grid gap-12 border-t border-white/15 pt-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-[34px] uppercase leading-none tracking-wide text-white">{SITE.name}</p>
          <a href={SITE.mapSearch} target="_blank" rel="noopener" className="link mt-4 !text-on-dark text-[16px]">
            {SITE.district}, Kerala <ArrowUpRight size={16} aria-hidden />
          </a>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-on-dark-muted">
            Five cottages in the hills of north Kerala. Fly into Kozhikode or Kannur; we will help with the drive up.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-4">
          <ul className="grid grid-cols-2 gap-x-6">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="link !text-on-dark inline-flex min-h-[44px] text-[15px]">{n.label}</Link></li>
            ))}
            <li><Link href="/policies" className="link !text-on-dark inline-flex min-h-[44px] text-[15px]">House rules</Link></li>
          </ul>
        </nav>
        <div className="md:col-span-3">
          <Link href="/contact" className="btn btn-light w-full">Enquire on WhatsApp</Link>
        </div>
      </div>
      <div className="wrap mt-14 flex flex-col gap-2 text-[13px] text-on-dark-muted md:flex-row md:justify-between">
        <p>© {SITE.name}, {SITE.region}. Cottage images are artist&apos;s impressions.</p>
        <Link href="/credits" className="link !text-on-dark-muted !font-medium">Photo and sound credits: Wikimedia Commons contributors</Link>
      </div>
    </footer>
  );
}
