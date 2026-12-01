"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Phone action bar: appears after the first screen; stays out of the way of the walk-through and of
 *  any screen that already shows the enquiry form. */
export default function PhoneBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const covered = new Set<Element>();
    const update = () =>
      setShow(window.scrollY > window.innerHeight * 0.8 && covered.size === 0 && location.pathname !== "/contact");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? covered.add(e.target) : covered.delete(e.target)));
      update();
    });
    document.querySelectorAll('section[aria-label="Virtual walk-through"], #enquire').forEach((el) => io.observe(el));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white p-3 transition-transform duration-300 lg:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!show}
    >
      <Link href="/contact" tabIndex={show ? 0 : -1} className="btn btn-primary w-full">Enquire on WhatsApp</Link>
    </div>
  );
}
