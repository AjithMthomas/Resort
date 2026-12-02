import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "House rules and policies",
  description: "Check-in, cancellation, children, pets and quiet hours at the Kenichira cottages.",
};

// The client adds the final policies last (docs/MASTER-PLAN.md section 0). Until then this page says
// plainly that they are confirmed with each booking, and lists what the policies will cover.
const TOPICS = ["Check-in and check-out times", "Deposits and cancellation", "Children and extra guests", "Pets", "Pool use and safety", "Quiet hours"];

export default function Policies() {
  return (
    <section data-tone="light" className="band pt-[calc(var(--header-h)+80px)]">
      <div className="wrap max-w-3xl">
        <h1 className="h2">House rules and policies</h1>
        <p className="lead mt-6">We confirm the house rules with every booking on WhatsApp. They cover:</p>
        <ul className="rules mt-6">{TOPICS.map((t) => <li key={t}>{t}</li>)}</ul>
        <Link href="/contact" className="link mt-8">Ask us about any of these <ArrowRight size={18} aria-hidden /></Link>
      </div>
    </section>
  );
}
