"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { ArrowRight, CalendarDays, Home, Users } from "lucide-react";
import { COTTAGE_TYPES, SITE } from "@/content/site";

type Values = { arrive: string; leave: string; guests: string; cottage: string; name: string };

function whatsappUrl(v: Values) {
  const fmt = (d: string) => new Date(d + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const msg =
    `Hello, I would like to enquire about a ${v.cottage} at ${SITE.name}, ${SITE.district}.\n` +
    `Check-in: ${fmt(v.arrive)} · Check-out: ${fmt(v.leave)} · Guests: ${v.guests}` +
    (v.name ? `\nName: ${v.name}` : "") +
    `\nPlease share availability and rates.`;
  // the number comes only from NEXT_PUBLIC_WHATSAPP_NUMBER; without it WhatsApp lets the guest choose the chat
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function validate(v: Values, needName: boolean) {
  const e: Partial<Record<keyof Values, string>> = {};
  if (!v.arrive) e.arrive = "Choose your arrival date.";
  if (!v.leave) e.leave = "Choose your departure date.";
  if (v.arrive && v.leave && v.leave <= v.arrive) e.leave = "Departure must be after arrival.";
  if (needName && !v.name) e.name = "Tell us your name.";
  return e;
}

function read(form: HTMLFormElement): Values {
  const f = new FormData(form);
  const g = (k: string) => String(f.get(k) ?? "").trim();
  return { arrive: g("arrive"), leave: g("leave"), guests: g("guests") || "2", cottage: g("cottage"), name: g("name") };
}

/** today's date for the date inputs' min, read after mount (keeps the prerender free of the clock) */
const noop = () => () => {};
function useToday() {
  return useSyncExternalStore(noop, () => new Date().toISOString().slice(0, 10), () => undefined);
}

/** Slim bar for the hero: dates, guests, cottage, one action. Errors appear under their own field. */
export function EnquiryBar() {
  const id = useId();
  const today = useToday();
  const [err, setErr] = useState<Partial<Record<keyof Values, string>>>({});
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = read(e.currentTarget);
    const er = validate(v, false);
    setErr(er);
    if (!Object.keys(er).length) window.open(whatsappUrl(v), "_blank", "noopener");
  };
  const cell = "relative flex min-w-0 flex-1 flex-col justify-center px-4 py-2.5 md:border-r md:border-line md:px-5";
  const lbl = "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-heading";
  const inp = "mt-0.5 w-full bg-transparent text-[15px] font-medium text-ink outline-none";
  const er = (k: keyof Values) => err[k] && <span id={`${id}-${k}-e`} className="mt-1 text-[13px] font-medium text-[#b42318]">{err[k]}</span>;
  return (
    <form onSubmit={submit} noValidate aria-label="Check availability"
      className="grid w-full grid-cols-2 overflow-hidden rounded-[28px] bg-white text-ink shadow-[0_24px_60px_-20px_rgba(10,30,15,.55)] md:flex md:rounded-full md:p-1.5">
      <label className={cell}>
        <span className={lbl}><CalendarDays size={13} aria-hidden /> Arrival</span>
        <input name="arrive" type="date" min={today} className={inp} aria-invalid={!!err.arrive} aria-describedby={err.arrive ? `${id}-arrive-e` : undefined} />
        {er("arrive")}
      </label>
      <label className={cell}>
        <span className={lbl}><CalendarDays size={13} aria-hidden /> Departure</span>
        <input name="leave" type="date" min={today} className={inp} aria-invalid={!!err.leave} aria-describedby={err.leave ? `${id}-leave-e` : undefined} />
        {er("leave")}
      </label>
      <label className={`${cell} border-t border-line md:border-t-0`}>
        <span className={lbl}><Users size={13} aria-hidden /> Guests</span>
        <select name="guests" defaultValue="2" className={inp}>{[1, 2, 3, 4].map((g) => <option key={g}>{g}</option>)}</select>
      </label>
      <label className={`${cell} border-t border-line md:border-r-0 md:border-t-0`}>
        <span className={lbl}><Home size={13} aria-hidden /> Cottage</span>
        <select name="cottage" className={inp}>{COTTAGE_TYPES.map((c) => <option key={c.id} value={c.name.toLowerCase()}>{c.name}</option>)}</select>
      </label>
      <div className="col-span-2 p-2 md:p-0">
        <button type="submit" className="btn btn-primary h-full w-full md:!min-h-[54px] md:w-auto md:!px-6 md:!text-[13px]">
          Check availability <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </form>
  );
}

/** Full panel: adds the guest's name; used in the closing section and on /contact. */
export default function Enquiry({ tone = "light" }: { tone?: "light" | "dark" }) {
  const id = useId();
  const today = useToday();
  const [err, setErr] = useState<Partial<Record<keyof Values, string>>>({});
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = read(e.currentTarget);
    const er = validate(v, true);
    setErr(er);
    if (!Object.keys(er).length) window.open(whatsappUrl(v), "_blank", "noopener");
  };
  const lbl = `text-sm font-semibold ${tone === "dark" ? "text-on-dark" : "text-ink"}`;
  const E = (k: keyof Values) =>
    err[k] ? <p id={`${id}-${k}-e`} className={`mt-1.5 text-sm font-medium ${tone === "dark" ? "text-[#ffb4a8]" : "text-[#b42318]"}`}>{err[k]}</p> : null;
  const aria = (k: keyof Values) => ({ "aria-invalid": !!err[k], "aria-describedby": err[k] ? `${id}-${k}-e` : undefined });
  return (
    <form onSubmit={submit} noValidate className={`rounded-[28px] p-6 md:p-10 ${tone === "dark" ? "bg-[rgba(18,44,31,.86)] ring-1 ring-white/15 backdrop-blur-sm" : "bg-white shadow-[0_30px_80px_-30px_rgba(10,40,20,.35)]"}`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-arrive`} className={lbl}>Arrival</label>
          <input id={`${id}-arrive`} name="arrive" type="date" min={today} className="field" {...aria("arrive")} />
          {E("arrive")}
        </div>
        <div>
          <label htmlFor={`${id}-leave`} className={lbl}>Departure</label>
          <input id={`${id}-leave`} name="leave" type="date" min={today} className="field" {...aria("leave")} />
          {E("leave")}
        </div>
        <div>
          <label htmlFor={`${id}-guests`} className={lbl}>Guests</label>
          <select id={`${id}-guests`} name="guests" defaultValue="2" className="field">{[1, 2, 3, 4].map((g) => <option key={g}>{g}</option>)}</select>
        </div>
        <div>
          <label htmlFor={`${id}-cottage`} className={lbl}>Cottage</label>
          <select id={`${id}-cottage`} name="cottage" className="field">{COTTAGE_TYPES.map((c) => <option key={c.id} value={c.name.toLowerCase()}>{c.name}</option>)}</select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-name`} className={lbl}>Your name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" className="field" {...aria("name")} />
          {E("name")}
        </div>
      </div>
      <button type="submit" className={`btn mt-8 w-full sm:w-auto ${tone === "dark" ? "btn-light" : "btn-primary"}`}>
        Send on WhatsApp <ArrowRight size={18} aria-hidden />
      </button>
      <p className={`mt-4 text-sm ${tone === "dark" ? "text-on-dark-muted" : "text-muted"}`}>
        WhatsApp opens with your message written. An enquiry is not a booking; we reply with availability and rates.
      </p>
    </form>
  );
}
