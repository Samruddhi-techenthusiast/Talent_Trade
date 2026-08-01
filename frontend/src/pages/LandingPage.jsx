import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles, Users, Star, Bell, ArrowRight, ArrowLeftRight,
  CheckCircle2, ShieldCheck, TrendingUp, CalendarDays,
  Menu, X, Store,
} from "lucide-react";

// ── Signature logomark ──────────────────────────────────────────────────────
function SwapMark({ className = "" }) {
  return (
    <div className={`relative flex h-8 w-8 items-center justify-center rounded-xl bg-primary-600 ${className}`}>
      <ArrowLeftRight className="h-4 w-4 text-white" strokeWidth={2.5} />
      <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-ember-500 ring-2 ring-white" />
    </div>
  );
}

function NavAnchor({ href, children }) {
  return (
    <a href={href} className="text-sm font-medium text-ink/60 hover:text-primary-700 transition-colors">
      {children}
    </a>
  );
}

// ── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ navigate }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SwapMark />
            <span className="font-display text-lg font-bold text-ink tracking-tight">Talent Trade</span>
          </div>

          <nav className="hidden md:flex items-center gap-7">
            <NavAnchor href="#how-it-works">How it works</NavAnchor>
            <NavAnchor href="#features">Features</NavAnchor>
            <NavAnchor href="#why-us">Why us</NavAnchor>
            <NavAnchor href="#faq">FAQ</NavAnchor>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={() => navigate("/login")}
                    className="text-sm font-medium text-ink/70 hover:text-primary-700 transition-colors px-3 py-1.5">
              Sign in
            </button>
            <button onClick={() => navigate("/register")}
                    className="flex items-center gap-1.5 rounded-full bg-ember-500 px-4 py-2
                      text-sm font-semibold text-white hover:bg-ember-600 transition-colors shadow-ember-glow">
              Get started free
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>

          <button onClick={() => setOpen(!open)}
                  className="rounded-full p-2 text-ink/60 hover:bg-primary-50 md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-border py-4 space-y-3 md:hidden">
            {[["How it works", "#how-it-works"], ["Features", "#features"], ["Why us", "#why-us"], ["FAQ", "#faq"]].map(([label, href]) => (
              <a key={href} href={href}
                 className="block px-2 py-1.5 text-sm font-medium text-ink/65 hover:text-primary-700"
                 onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
            <div className="flex gap-2 pt-2">
              <button onClick={() => navigate("/login")}
                      className="flex-1 rounded-full border border-border py-2 text-sm font-medium text-ink/75">
                Sign in
              </button>
              <button onClick={() => navigate("/register")}
                      className="flex-1 rounded-full bg-ember-500 py-2 text-sm font-semibold text-white">
                Get started
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ navigate }) {
  return (
    <section className="relative overflow-hidden bg-white pt-16 pb-20">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-primary-200
            bg-primary-50 px-4 py-1.5 text-xs font-semibold text-primary-700 mb-8"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ember-500 animate-pulse" />
          A skill exchange, not a marketplace of money
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-ink mb-6"
        >
          Teach what you know.<br />
          <span className="text-primary-600">Learn what you don't</span>
          <span className="text-ember-500">.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto max-w-2xl text-lg sm:text-xl text-ink/55 leading-relaxed mb-10"
        >
          Talent Trade matches people who want to swap knowledge, one skill for another.
          No tuition, no subscriptions — the currency is what you already know.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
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

        {/* Signature "trade" preview strip — the product's core moment, up front */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mx-auto mt-16 max-w-lg rounded-3xl border border-border bg-white/70 backdrop-blur p-5 shadow-card"
        >
          <div className="flex items-center gap-4">
            <div className="flex-1 text-left">
              <p className="text-[10px] font-semibold text-primary-600/70 uppercase tracking-wider mb-1">You offer</p>
              <p className="font-display text-sm font-bold text-ink">UI Design</p>
            </div>
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-ember-500 shadow-md">
              <ArrowLeftRight className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1 text-right">
              <p className="text-[10px] font-semibold text-ember-600/80 uppercase tracking-wider mb-1">You learn</p>
              <p className="font-display text-sm font-bold text-ink">Python Basics</p>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-ink/45">
          {["Free to join", "No payments", "Verified profiles", "Secure by default"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" strokeWidth={2} />
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Stats ────────────────────────────────────────────────────────────────────
function Stats() {
  const stats = [
    { value: "1:1",  label: "Skill-for-skill trades",  color: "text-primary-400" },
    { value: "0 ₹",  label: "Cost to join or trade",   color: "text-ember-400"   },
    { value: "24hr",  label: "JWT session security",    color: "text-teal-400"    },
    { value: "★★★★★", label: "Post-trade reputation",   color: "text-primary-400" },
  ];
  return (
    <section className="bg-ink py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map(({ value, label, color }) => (
            <div key={label} className="text-center">
              <p className={`font-display text-3xl sm:text-4xl font-bold ${color} mb-1`}>{value}</p>
              <p className="text-sm text-white/50">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const features = [
    { Icon: Users,        title: "Smart Matching",          color: "bg-primary-100 text-primary-600", desc: "A scored matching algorithm surfaces the people whose \"teach\" list overlaps with your \"learn\" list — and vice versa." },
    { Icon: ShieldCheck,  title: "Tracked Trade Requests",   color: "bg-teal-100 text-teal-600",       desc: "Every trade moves through a clear lifecycle — pending, accepted, completed, or declined — so both sides always know where things stand." },
    { Icon: Star,         title: "Reputation System",        color: "bg-ember-100 text-ember-600",     desc: "Ratings and reviews after each completed trade build a trust record you can see before you commit." },
    { Icon: Bell,         title: "Live Notifications",       color: "bg-primary-100 text-primary-600", desc: "Instant alerts when someone sends a request, accepts a trade, or leaves a rating." },
    { Icon: Store,        title: "Skill Marketplace",        color: "bg-ember-100 text-ember-600",     desc: "Browse skills by category and experience level, and discover new people to trade with." },
    { Icon: CalendarDays, title: "Meeting Scheduling",       color: "bg-teal-100 text-teal-600",       desc: "Once a trade is accepted, coordinate a session time directly — reschedule or cancel as plans change." },
  ];

  return (
    <section id="features" className="py-24 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">Platform features</p>
          <h2 className="font-display text-4xl font-bold text-ink mb-4">Everything you need to trade skills</h2>
          <p className="text-ink/50 max-w-xl mx-auto">From finding your match to completing your exchange — every step is supported.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, title, desc, color }) => (
            <div key={title}
                 className="group rounded-2xl border border-border bg-white p-6
                   hover:shadow-card-hover hover:-translate-y-0.5 hover:border-primary-200 transition-all duration-200">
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

// ── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { num: "01", title: "Create your profile", desc: "Sign up and build your profile — add your background and what you're looking for." },
    { num: "02", title: "List your skills",     desc: "Add skills you can teach and skills you want to learn. Detail improves your match score." },
    { num: "03", title: "Find your match",      desc: "Browse the marketplace or let matching surface the most compatible trading partners." },
    { num: "04", title: "Start trading",        desc: "Send a trade request, schedule a session once accepted, and begin exchanging skills." },
  ];
  return (
    <section id="how-it-works" className="py-24 bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">How it works</p>
          <h2 className="font-display text-4xl font-bold text-ink mb-4">Trading skills in four steps</h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ num, title, desc }, i) => (
            <div key={num} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-6 left-full w-full h-0.5
                  bg-gradient-to-r from-primary-200 to-transparent -z-10" />
              )}
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl
                bg-primary-600 text-white font-display font-bold text-lg mb-4 shadow-lg shadow-primary-200">
                {num}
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

// ── Why Talent Trade ─────────────────────────────────────────────────────────
function WhyUs() {
  const reasons = [
    { title: "Zero cost",           desc: "No subscription fees, no per-trade charges. What you know is the only currency." },
    { title: "Community-driven",    desc: "Built on reciprocity and mutual respect — not competition or algorithmic feeds." },
    { title: "Any skill counts",    desc: "Programming to cooking, music to finance — every skill has value to someone." },
    { title: "Flexible scheduling", desc: "Sessions on your time. Coordinate meetings that work for both parties." },
  ];
  return (
    <section id="why-us" className="py-24 bg-gradient-to-br from-primary-700 to-primary-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl font-bold text-white mb-4">Why choose Talent Trade?</h2>
          <p className="text-primary-200 max-w-xl mx-auto">We built the platform we wished existed — honest, accessible, and human.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ title, desc }) => (
            <div key={title} className="rounded-2xl bg-white/10 border border-white/15 p-6">
              <CheckCircle2 className="h-6 w-6 text-ember-400 mb-3" strokeWidth={2} />
              <h3 className="font-display text-base font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-primary-200 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials() {
  const quotes = [
    { name: "Rahul Sharma", role: "Software Engineer", text: "I taught React to a designer and learned UI/UX in return. Best decision I made this year." },
    { name: "Priya Nair",   role: "Graphic Designer",  text: "Found a Python mentor in 24 hours. The matching score made it easy to pick the right person." },
    { name: "Aryan Mehta",  role: "Product Manager",   text: "Exchanged product thinking for data analysis. Scheduling the sessions was completely painless." },
  ];
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">Testimonials</p>
          <h2 className="font-display text-4xl font-bold text-ink">What members say</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {quotes.map(({ name, role, text }) => (
            <div key={name} className="rounded-2xl border border-border bg-white p-6 shadow-card">
              <div className="flex gap-0.5 mb-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-4 w-4 text-ember-400 fill-ember-400" strokeWidth={0} />
                ))}
              </div>
              <p className="text-sm text-ink/65 leading-relaxed mb-4">"{text}"</p>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-sm font-bold">
                  {name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{name}</p>
                  <p className="text-xs text-ink/40">{role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState(null);
  const items = [
    { q: "Is Talent Trade free?",                  a: "Yes, completely free. We don't charge for trades, memberships, or any platform features. Skills are the only exchange medium." },
    { q: "How does skill matching work?",          a: "The algorithm compares what you can teach with what others want to learn, and vice versa. A match score is computed and top matches are surfaced." },
    { q: "What happens after a trade is accepted?",a: "You can coordinate a meeting time directly with your trade partner, reschedule as needed, and track it through to completion." },
    { q: "Can I rate my trade partner?",           a: "Yes. Once a trade is completed, both parties can leave a star rating and review." },
    { q: "Is my data safe?",                       a: "Passwords are encrypted with BCrypt, and authentication uses stateless JWTs that expire in 24 hours." },
  ];
  return (
    <section id="faq" className="py-24 bg-surface">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">FAQ</p>
          <h2 className="font-display text-4xl font-bold text-ink">Frequently asked questions</h2>
        </div>
        <div className="space-y-3">
          {items.map(({ q, a }, i) => (
            <div key={i} className="rounded-2xl border border-border bg-white overflow-hidden">
              <button onClick={() => setOpen(open === i ? null : i)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left">
                <span className="text-sm font-semibold text-ink">{q}</span>
                <span className={`text-primary-500 text-lg leading-none transition-transform duration-200 ${open === i ? "rotate-45" : ""}`}>+</span>
              </button>
              {open === i && (
                <div className="px-5 pb-4 animate-fade-in">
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

// ── CTA ──────────────────────────────────────────────────────────────────────
function CTA({ navigate }) {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
        <h2 className="font-display text-4xl font-bold text-ink mb-4">Ready to start your first trade?</h2>
        <p className="text-ink/50 mb-8 text-lg">Join a community exchanging skills every day. Free, forever.</p>
        <button onClick={() => navigate("/register")}
                className="inline-flex items-center gap-2 rounded-full bg-ember-500 px-8 py-4
                  text-base font-bold text-white hover:bg-ember-600 transition-colors shadow-ember-glow active:scale-[0.98]">
          Create your free account
          <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SwapMark className="h-7 w-7" />
            <span className="font-display text-sm font-bold text-white">Talent Trade</span>
          </div>
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} Talent Trade. Built for learners, by learners.
          </p>
          <div className="flex gap-4 text-xs text-white/40">
            <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/70 transition-colors">Contact</a>
          </div>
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
      <Stats />
      <Features />
      <HowItWorks />
      <WhyUs />
      <Testimonials />
      <FAQ />
      <CTA navigate={navigate} />
      <Footer />
    </div>
  );
}
