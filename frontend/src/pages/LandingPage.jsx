import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Star, Bell, ArrowRight,
  CheckCircle2, ShieldCheck, CalendarDays, Store,
  Menu, X, Sparkles, Repeat, Search, Code2, Palette,
  Music, Languages, Dumbbell, ChefHat, Plus,
} from "lucide-react";
import SwapMark from "../components/shared/SwapMark";

// ── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ navigate }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["How it works", "#how-it-works"],
    ["Features", "#features"],
    ["Why us", "#why-us"],
    ["FAQ", "#faq"],
  ];
  return (
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-[72px] items-center justify-between gap-6">
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <SwapMark />
              <span className="font-display text-lg font-bold text-ink tracking-tight">Talent Trade</span>
            </div>

            {/* Pill-shaped nav cluster — deliberately not a flat inline list */}
            <nav className="hidden md:flex items-center gap-1 rounded-full border border-border bg-surface/80 p-1">
              {links.map(([label, href]) => (
                  <a key={href} href={href}
                     className="rounded-full px-4 py-1.5 text-sm font-medium text-ink/60
                   hover:bg-white hover:text-primary-700 hover:shadow-card transition-all">
                    {label}
                  </a>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3 flex-shrink-0">
              <button onClick={() => navigate("/login")}
                      className="text-sm font-medium text-ink/70 hover:text-primary-700 transition-colors px-3 py-1.5">
                Sign in
              </button>
              <button onClick={() => navigate("/register")}
                      className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5
                      text-sm font-semibold text-white hover:bg-ink/85 transition-colors">
                Get started
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            </div>

            <button onClick={() => setOpen(!open)}
                    className="rounded-full p-2 text-ink/60 hover:bg-primary-50 md:hidden">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {open && (
              <div className="border-t border-border py-4 space-y-1 md:hidden">
                {links.map(([label, href]) => (
                    <a key={href} href={href}
                       className="block rounded-xl px-3 py-2 text-sm font-medium text-ink/65 hover:bg-primary-50 hover:text-primary-700"
                       onClick={() => setOpen(false)}>
                      {label}
                    </a>
                ))}
                <div className="flex gap-2 pt-3">
                  <button onClick={() => navigate("/login")}
                          className="flex-1 rounded-full border border-border py-2 text-sm font-medium text-ink/75">
                    Sign in
                  </button>
                  <button onClick={() => navigate("/register")}
                          className="flex-1 rounded-full bg-ink py-2 text-sm font-semibold text-white">
                    Get started
                  </button>
                </div>
              </div>
          )}
        </div>
      </header>
  );
}

// ── Hero (asymmetric split, not centered) ────────────────────────────────────
function TradeCard({ label, tint, skill, sub }) {
  return (
      <div className={`rounded-2xl border ${tint.border} ${tint.bg} p-4`}>
        <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${tint.label}`}>{label}</p>
        <p className="font-display text-sm font-bold text-ink">{skill}</p>
        <p className="text-xs text-ink/40 mt-0.5">{sub}</p>
      </div>
  );
}

function Hero({ navigate }) {
  return (
      <section className="relative overflow-hidden bg-white pt-14 pb-24">
        <div className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_100%_0%,black,transparent)]" aria-hidden />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-16 items-center">

            {/* ── Left: copy ── */}
            <div>
              <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 rounded-full border border-primary-200
                bg-primary-50 px-4 py-1.5 text-xs font-semibold text-primary-700 mb-7"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-ember-500 animate-pulse" />
                A skill exchange, not a marketplace of money
              </motion.div>

              <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.05 }}
                  className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-ink mb-6 leading-[1.08]"
              >
                Teach what you know.
                <br />
                <span className="text-primary-600">Learn what you don't</span>
                <span className="text-ember-500">.</span>
              </motion.h1>

              <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="max-w-md text-lg text-ink/55 leading-relaxed mb-9"
              >
                Talent Trade matches people who want to swap knowledge, one skill for another.
                No tuition, no subscriptions — the currency is what you already know.
              </motion.p>

              <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 }}
                  className="flex flex-col sm:flex-row items-start gap-4 mb-10"
              >
                <button onClick={() => navigate("/register")}
                        className="flex items-center gap-2 rounded-full bg-ember-500 px-7 py-3.5
                        text-base font-semibold text-white hover:bg-ember-600 transition-colors
                        shadow-ember-glow active:scale-[0.98]">
                  Start trading skills
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <button onClick={() => navigate("/login")}
                        className="flex items-center gap-2 rounded-full border border-border bg-white
                        px-7 py-3.5 text-base font-semibold text-ink/75 hover:bg-primary-50
                        hover:border-primary-200 transition-colors">
                  Sign in
                </button>
              </motion.div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/45">
                {["Free to join", "No payments", "Verified profiles"].map((t) => (
                    <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" strokeWidth={2} />
                      {t}
                </span>
                ))}
              </div>
            </div>

            {/* ── Right: illustrative trade panel, not a screenshot, not fake metrics ── */}
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
            >
              <div className="absolute -top-8 -right-6 h-40 w-40 rounded-full bg-ember-100 blur-3xl opacity-70" aria-hidden />
              <div className="absolute -bottom-10 -left-8 h-44 w-44 rounded-full bg-primary-100 blur-3xl opacity-70" aria-hidden />

              <div className="relative rounded-3xl border border-border bg-white p-6 shadow-modal">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-semibold uppercase tracking-widest text-ink/35">Sample trade</span>
                  <span className="flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> Accepted
                </span>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mb-5">
                  <TradeCard label="You offer" skill="UI Design" sub="Advanced"
                             tint={{ border: "border-primary-200", bg: "bg-primary-50/60", label: "text-primary-600/80" }} />
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-ember-500 shadow-md">
                    <Repeat className="h-4 w-4 text-white" strokeWidth={2.5} />
                  </div>
                  <TradeCard label="You learn" skill="Python Basics" sub="Beginner"
                             tint={{ border: "border-ember-200", bg: "bg-ember-50/60", label: "text-ember-600/80" }} />
                </div>

                <div className="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink/45">Match score</span>
                    <span className="font-display font-bold text-primary-700">Strong overlap</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink/45">Session</span>
                    <span className="flex items-center gap-1.5 font-medium text-ink/70">
                    <CalendarDays className="h-3.5 w-3.5" /> Scheduled by both sides
                  </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink/45">Reputation</span>
                    <span className="flex items-center gap-1 font-medium text-ink/70">
                    <Star className="h-3.5 w-3.5 text-ember-400 fill-ember-400" strokeWidth={0} />
                    Rated after completion
                  </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
  );
}

// ── How It Works — vertical zig-zag, not equal-width columns ─────────────────
function HowItWorks() {
  const steps = [
    { num: "01", title: "Create your profile", desc: "Sign up and build your profile — add your background and what you're looking for.", Icon: Users },
    { num: "02", title: "List your skills",     desc: "Add skills you can teach and skills you want to learn. Detail improves your match score.", Icon: Sparkles },
    { num: "03", title: "Find your match",      desc: "Browse the marketplace or let matching surface the most compatible trading partners.", Icon: Search },
    { num: "04", title: "Start trading",        desc: "Send a trade request, schedule a session once accepted, and begin exchanging skills.", Icon: Repeat },
  ];
  return (
      <section id="how-it-works" className="py-24 bg-surface">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-lg mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">How it works</p>
            <h2 className="font-display text-4xl font-bold text-ink">Trading skills in four steps</h2>
          </div>

          <div className="space-y-4">
            {steps.map(({ num, title, desc, Icon }, i) => (
                <div key={num}
                     className={`flex flex-col sm:flex-row items-start sm:items-center gap-6 rounded-3xl border border-border
                   bg-white p-6 sm:p-7 ${i % 2 === 1 ? "sm:ml-10" : ""}`}>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="font-display text-3xl font-bold text-primary-200">{num}</span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-200">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink mb-1">{title}</h3>
                    <p className="text-sm text-ink/50 leading-relaxed">{desc}</p>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </section>
  );
}

// ── Features — asymmetric bento, not a uniform card grid ─────────────────────
function Features() {
  const secondary = [
    { Icon: Bell,         title: "Live Notifications",     color: "bg-primary-100 text-primary-600", desc: "Instant alerts when someone sends a request, accepts a trade, or leaves a rating." },
    { Icon: Store,        title: "Skill Marketplace",      color: "bg-ember-100 text-ember-600",     desc: "Browse skills by category and experience level to discover new people to trade with." },
    { Icon: CalendarDays, title: "Meeting Scheduling",     color: "bg-teal-100 text-teal-600",       desc: "Once a trade is accepted, coordinate a session time directly — reschedule as plans change." },
  ];
  return (
      <section id="features" className="py-24 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">Platform features</p>
            <h2 className="font-display text-4xl font-bold text-ink mb-4">Everything you need to trade skills</h2>
            <p className="text-ink/50 max-w-xl mx-auto">From finding your match to completing your exchange — every step is supported.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Spotlight card — Smart Matching */}
            <div className="lg:col-span-2 lg:row-span-2 rounded-3xl border border-border bg-gradient-to-br from-primary-50 to-white p-8 flex flex-col justify-between">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white mb-5">
                  <Users className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="font-display text-2xl font-bold text-ink mb-3">Smart Matching</h3>
                <p className="text-ink/55 leading-relaxed max-w-md">
                  A scored matching algorithm surfaces the people whose "teach" list overlaps with your
                  "learn" list — and vice versa — so you spend less time browsing and more time trading.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {["Teach ↔ Learn overlap", "Location bonus", "Ranked results"].map((t) => (
                    <span key={t} className="rounded-full border border-primary-200 bg-white px-3 py-1 text-xs font-medium text-primary-700">
                  {t}
                </span>
                ))}
              </div>
            </div>

            {/* Second spotlight — Reputation */}
            <div className="rounded-3xl border border-border bg-white p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ember-100 text-ember-600 mb-4">
                <Star className="h-5 w-5" strokeWidth={2} />
              </div>
              <h3 className="font-display text-base font-semibold text-ink mb-2">Reputation System</h3>
              <p className="text-sm text-ink/50 leading-relaxed">
                Ratings and reviews after each completed trade build a trust record you can see before you commit.
              </p>
            </div>

            {/* Third spotlight — Tracked requests */}
            <div className="rounded-3xl border border-border bg-white p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 mb-4">
                <ShieldCheck className="h-5 w-5" strokeWidth={2} />
              </div>
              <h3 className="font-display text-base font-semibold text-ink mb-2">Tracked Trade Requests</h3>
              <p className="text-sm text-ink/50 leading-relaxed">
                Every trade moves through a clear lifecycle — pending, accepted, completed, or declined.
              </p>
            </div>

            {secondary.map(({ Icon, title, desc, color }) => (
                <div key={title} className="rounded-3xl border border-border bg-white p-6 hover:border-primary-200 hover:-translate-y-0.5 transition-all">
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${color} mb-4`}>
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink mb-2">{title}</h3>
                  <p className="text-sm text-ink/50 leading-relaxed">{desc}</p>
                </div>
            ))}
          </div>
        </div>
      </section>
  );
}

// ── Why Talent Trade — split layout, not four equal cards ────────────────────
function WhyUs() {
  const reasons = [
    { title: "Zero cost",           desc: "No subscription fees, no per-trade charges. What you know is the only currency." },
    { title: "Community-driven",    desc: "Built on reciprocity and mutual respect — not competition or algorithmic feeds." },
    { title: "Any skill counts",    desc: "Programming to cooking, music to finance — every skill has value to someone." },
    { title: "Flexible scheduling", desc: "Sessions on your time. Coordinate meetings that work for both parties." },
  ];
  return (
      <section id="why-us" className="py-24 bg-gradient-to-br from-primary-700 to-primary-900">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid lg:grid-cols-[0.8fr_1.2fr] gap-14 items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-ember-300 mb-3">Why us</p>
            <h2 className="font-display text-4xl font-bold text-white mb-5">Why choose Talent Trade?</h2>
            <p className="text-primary-200 leading-relaxed max-w-sm">
              We built the platform we wished existed — honest, accessible, and built around
              what people already know, not what they can afford.
            </p>
          </div>
          <div className="space-y-3">
            {reasons.map(({ title, desc }, i) => (
                <div key={title} className="flex items-start gap-4 rounded-2xl bg-white/10 border border-white/15 p-5">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-ember-500 text-white text-xs font-bold">
                {i + 1}
              </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white mb-1">{title}</h3>
                    <p className="text-sm text-primary-200 leading-relaxed">{desc}</p>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </section>
  );
}

// ── Who trades here — generic category showcase, not fake testimonials ──────
function WhoTradesHere() {
  const categories = [
    { Icon: Code2,     label: "Programming" },
    { Icon: Palette,   label: "Design" },
    { Icon: Music,     label: "Music" },
    { Icon: Languages, label: "Languages" },
    { Icon: ChefHat,   label: "Cooking" },
    { Icon: Dumbbell,  label: "Fitness" },
  ];
  return (
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">Any skill, any background</p>
            <h2 className="font-display text-4xl font-bold text-ink mb-4">Built for every kind of trade</h2>
            <p className="text-ink/50 max-w-xl mx-auto">
              Skills are added by members themselves through the marketplace — here are a few
              categories people commonly list.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map(({ Icon, label }) => (
                <div key={label}
                     className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border
                   bg-surface p-6 text-center hover:border-primary-200 hover:bg-primary-50/40 transition-colors">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-border">
                    <Icon className="h-5 w-5 text-primary-600" strokeWidth={2} />
                  </div>
                  <span className="text-sm font-medium text-ink/70">{label}</span>
                </div>
            ))}
          </div>
        </div>
      </section>
  );
}

// ── FAQ — two-column, numbered ────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState(0);
  const items = [
    { q: "Is Talent Trade free?",                   a: "Yes, completely free. We don't charge for trades, memberships, or any platform features. Skills are the only exchange medium." },
    { q: "How does skill matching work?",           a: "The algorithm compares what you can teach with what others want to learn, and vice versa. A match score is computed and top matches are surfaced." },
    { q: "What happens after a trade is accepted?", a: "You can coordinate a meeting time directly with your trade partner, reschedule as needed, and track it through to completion." },
    { q: "Can I rate my trade partner?",            a: "Yes. Once a trade is completed, both parties can leave a star rating and review." },
    { q: "Is my data safe?",                        a: "Passwords are encrypted with BCrypt, and authentication uses stateless JWTs that expire after a limited session window." },
    { q: "Do I need to offer a skill to join?",     a: "You can browse and set up your profile right away — adding at least one skill to teach and learn helps the matching algorithm find you partners." },
  ];
  return (
      <section id="faq" className="py-24 bg-surface">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">FAQ</p>
            <h2 className="font-display text-4xl font-bold text-ink">Frequently asked questions</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {items.map(({ q, a }, i) => (
                <div key={i} className="rounded-2xl border border-border bg-white overflow-hidden h-fit">
                  <button onClick={() => setOpen(open === i ? null : i)}
                          className="flex w-full items-start gap-3 px-5 py-4 text-left">
                    <span className="font-display text-xs font-bold text-primary-300 mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-sm font-semibold text-ink">{q}</span>
                    <Plus className={`h-4 w-4 flex-shrink-0 text-primary-500 transition-transform duration-200 ${open === i ? "rotate-45" : ""}`} strokeWidth={2.5} />
                  </button>
                  {open === i && (
                      <div className="px-5 pb-4 pl-11 animate-fade-in">
                        <p className="text-sm text-ink/55 leading-relaxed">{a}</p>
                      </div>
                  )}
                </div>
            ))}
          </div>
        </div>
      </section>
  );
}

// ── CTA — bordered gradient panel, not plain centered text ───────────────────
function CTA({ navigate }) {
  return (
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-8 py-16 sm:px-16 text-center">
            <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-primary-600/30 blur-3xl" aria-hidden />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-ember-500/25 blur-3xl" aria-hidden />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">Ready to start your first trade?</h2>
              <p className="text-white/50 mb-8 text-lg max-w-md mx-auto">Join a community exchanging skills every day. Free, forever.</p>
              <button onClick={() => navigate("/register")}
                      className="inline-flex items-center gap-2 rounded-full bg-ember-500 px-8 py-4
                      text-base font-bold text-white hover:bg-ember-600 transition-colors shadow-ember-glow active:scale-[0.98]">
                Create your free account
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      </section>
  );
}

// ── Footer — multi-column, not a single centered row ─────────────────────────
function Footer() {
  const columns = [
    { title: "Product", links: [["How it works", "#how-it-works"], ["Features", "#features"], ["FAQ", "#faq"]] },
    { title: "Account",  links: [["Sign in", "/login"], ["Create account", "/register"]] },
    { title: "Legal",    links: [["Privacy", "#"], ["Terms", "#"]] },
  ];
  return (
      <footer className="border-t border-white/10 bg-ink pt-16 pb-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 pb-12">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <SwapMark className="h-7 w-7" />
                <span className="font-display text-sm font-bold text-white">Talent Trade</span>
              </div>
              <p className="text-sm text-white/40 max-w-xs leading-relaxed">
                A peer-to-peer skill exchange — trade what you know for what you want to learn.
              </p>
            </div>
            {columns.map(({ title, links }) => (
                <div key={title}>
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4">{title}</p>
                  <ul className="space-y-2.5">
                    {links.map(([label, href]) => (
                        <li key={label}>
                          <a href={href} className="text-sm text-white/50 hover:text-white transition-colors">{label}</a>
                        </li>
                    ))}
                  </ul>
                </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-white/35">
              © {new Date().getFullYear()} Talent Trade. Built for learners, by learners.
            </p>
          </div>
        </div>
      </footer>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  return (
      <div className="min-h-screen bg-white font-body">
        <Navbar navigate={navigate} />
        <Hero navigate={navigate} />
        <HowItWorks />
        <Features />
        <WhyUs />
        <WhoTradesHere />
        <FAQ />
        <CTA navigate={navigate} />
        <Footer />
      </div>
  );
}
