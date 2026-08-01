import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiZap, FiUsers, FiStar, FiBell, FiArrowRight,
    FiCheckCircle, FiShield, FiTrendingUp, FiMessageCircle,
    FiMenu, FiX,
} from "react-icons/fi";

// ── Helpers ────────────────────────────────────────────────────────────────────

function NavLink({ href, children }) {
    return (
        <a href={href}
           className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors">
            {children}
        </a>
    );
}

// ── Sections ───────────────────────────────────────────────────────────────────

function Navbar({ navigate }) {
    const [open, setOpen] = useState(false);
    return (
        <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
                            <FiZap className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-bold text-slate-900 tracking-tight">
              Talent<span className="text-primary-600">Trade</span>
            </span>
                    </div>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-6">
                        <NavLink href="#features">Features</NavLink>
                        <NavLink href="#how-it-works">How It Works</NavLink>
                        <NavLink href="#why-us">Why Us</NavLink>
                        <NavLink href="#faq">FAQ</NavLink>
                    </nav>

                    {/* Desktop CTAs */}
                    <div className="hidden md:flex items-center gap-3">
                        <button onClick={() => navigate("/login")}
                                className="text-sm font-medium text-slate-700 hover:text-primary-600 transition-colors px-3 py-1.5">
                            Sign in
                        </button>
                        <button onClick={() => navigate("/register")}
                                className="flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2
                text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
                            Get started free
                            <FiArrowRight className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    {/* Mobile menu button */}
                    <button onClick={() => setOpen(!open)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden">
                        {open ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                    </button>
                </div>

                {/* Mobile menu */}
                {open && (
                    <div className="border-t border-border py-4 space-y-3 md:hidden">
                        {["Features", "How It Works", "Why Us", "FAQ"].map((item) => (
                            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                               className="block px-2 py-1.5 text-sm font-medium text-slate-600 hover:text-primary-600"
                               onClick={() => setOpen(false)}>
                                {item}
                            </a>
                        ))}
                        <div className="flex gap-2 pt-2">
                            <button onClick={() => navigate("/login")}
                                    className="flex-1 rounded-lg border border-border py-2 text-sm font-medium text-slate-700">
                                Sign in
                            </button>
                            <button onClick={() => navigate("/register")}
                                    className="flex-1 rounded-lg bg-primary-600 py-2 text-sm font-semibold text-white">
                                Get started
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero({ navigate }) {
    return (
        <section className="relative overflow-hidden bg-white pt-16 pb-24">
            {/* Background gradient blobs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
                <div className="absolute -top-40 -right-32 h-[600px] w-[600px] rounded-full
          bg-primary-100 opacity-40 blur-3xl" />
                <div className="absolute top-20 -left-32 h-[400px] w-[400px] rounded-full
          bg-secondary-100 opacity-30 blur-3xl" />
                <div className="absolute bottom-0 left-1/2 h-[300px] w-[500px] rounded-full
          bg-accent-100 opacity-20 blur-3xl -translate-x-1/2" />
            </div>

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-primary-200
          bg-primary-50 px-4 py-1.5 text-xs font-semibold text-primary-700 mb-8">
                    <span className="h-1.5 w-1.5 rounded-full bg-secondary-500 animate-pulse" />
                    The skill-sharing platform for curious learners
                </div>

                {/* Headline */}
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-6">
                    Trade your skills,<br />
                    <span className="text-primary-600">grow together.</span>
                </h1>

                {/* Sub-headline */}
                <p className="mx-auto max-w-2xl text-lg sm:text-xl text-slate-500 leading-relaxed mb-10">
                    Talent Trade connects people who want to exchange knowledge. Teach what you know,
                    learn what you don't — no money, no gatekeeping, just human connection.
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button onClick={() => navigate("/register")}
                            className="flex items-center gap-2 rounded-xl bg-primary-600 px-7 py-3.5
              text-base font-semibold text-white hover:bg-primary-700 transition-colors
              shadow-lg shadow-primary-200">
                        Start trading skills
                        <FiArrowRight className="h-4 w-4" />
                    </button>
                    <button onClick={() => navigate("/login")}
                            className="flex items-center gap-2 rounded-xl border border-border bg-white
              px-7 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50
              transition-colors">
                        Sign in
                    </button>
                </div>

                {/* Trust strip */}
                <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-slate-400">
                    {["Free to join", "No payments", "Verified users", "Secure platform"].map((t) => (
                        <span key={t} className="flex items-center gap-1.5">
              <FiCheckCircle className="h-3.5 w-3.5 text-secondary-500" />
                            {t}
            </span>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function Stats() {
    const stats = [
        { value: "10,000+", label: "Skills Shared",       color: "text-primary-600"   },
        { value: "5,000+",  label: "Successful Trades",   color: "text-secondary-600" },
        { value: "2,000+",  label: "Active Members",      color: "text-accent-600"    },
        { value: "95%",     label: "Match Success Rate",  color: "text-primary-600"   },
    ];
    return (
        <section className="bg-slate-900 py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
                    {stats.map(({ value, label, color }) => (
                        <div key={label} className="text-center">
                            <p className={`text-4xl font-bold ${color} mb-1`}>{value}</p>
                            <p className="text-sm text-slate-400">{label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── Features ──────────────────────────────────────────────────────────────────
function Features() {
    const features = [
        { Icon: FiUsers,          title: "Smart Matching",         color: "bg-primary-100 text-primary-600",   desc: "Our algorithm connects you with the exact people who need what you offer and offer what you need." },
        { Icon: FiShield,         title: "Secure Trades",          color: "bg-secondary-100 text-secondary-600", desc: "Every trade request is verified. Built-in status tracking keeps both sides accountable." },
        { Icon: FiStar,           title: "Reputation System",      color: "bg-amber-100 text-amber-600",       desc: "Ratings, reviews, and recommendations build trust so you know exactly who you're trading with." },
        { Icon: FiBell,           title: "Real-Time Notifications",color: "bg-accent-100 text-accent-600",     desc: "Instant alerts for trade requests, acceptances, messages, and completed exchanges." },
        { Icon: FiTrendingUp,     title: "Skill Marketplace",      color: "bg-rose-100 text-rose-600",         desc: "Browse thousands of skills by category, experience level, and availability. Discover mentors instantly." },
        { Icon: FiMessageCircle,  title: "Integrated Chat",        color: "bg-teal-100 text-teal-600",         desc: "Once a trade is accepted, a private chat room unlocks — schedule sessions and coordinate seamlessly." },
    ];

    return (
        <section id="features" className="py-24 bg-white">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="text-center mb-16">
                    <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">
                        Platform Features
                    </p>
                    <h2 className="text-4xl font-bold text-slate-900 mb-4">
                        Everything you need to trade skills
                    </h2>
                    <p className="text-slate-500 max-w-xl mx-auto">
                        From finding your match to completing your exchange — every step is supported.
                    </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ Icon, title, desc, color }) => (
                        <div key={title}
                             className="group rounded-2xl border border-border bg-white p-6
                hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
                            <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${color} mb-4`}>
                                <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── How It Works ──────────────────────────────────────────────────────────────
function HowItWorks() {
    const steps = [
        { num: "01", title: "Create your profile",  desc: "Sign up and build your profile. Add your skills, experience, and what you want to learn." },
        { num: "02", title: "Add your skills",       desc: "List skills you can teach and skills you want to learn. The more detail you add, the better your matches." },
        { num: "03", title: "Find your match",       desc: "Browse the marketplace or let our algorithm surface the most compatible trading partners." },
        { num: "04", title: "Start trading",         desc: "Send a trade request, schedule sessions, and begin your skill exchange journey." },
    ];
    return (
        <section id="how-it-works" className="py-24 bg-surface">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="text-center mb-16">
                    <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">
                        How It Works
                    </p>
                    <h2 className="text-4xl font-bold text-slate-900 mb-4">
                        Trading skills in four steps
                    </h2>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map(({ num, title, desc }, i) => (
                        <div key={num} className="relative">
                            {i < steps.length - 1 && (
                                <div className="hidden lg:block absolute top-6 left-full w-full h-0.5
                  bg-gradient-to-r from-primary-200 to-transparent -z-10" />
                            )}
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl
                bg-primary-600 text-white font-bold text-lg mb-4 shadow-lg shadow-primary-200">
                                {num}
                            </div>
                            <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── Why Talent Trade ──────────────────────────────────────────────────────────
function WhyUs() {
    const reasons = [
        { title: "Zero cost",          desc: "No subscription fees. No per-trade charges. Skills are the only currency." },
        { title: "Community-driven",   desc: "Built on reciprocity and mutual respect — not competition." },
        { title: "Any skill",          desc: "Programming to cooking, music to finance — all skills are valid." },
        { title: "Flexible scheduling",desc: "Sessions on your time. Schedule meetings that work for both parties." },
    ];
    return (
        <section id="why-us" className="py-24 bg-primary-600">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-white mb-4">Why choose Talent Trade?</h2>
                    <p className="text-primary-200 max-w-xl mx-auto">
                        We built the platform we wished existed — honest, accessible, and human.
                    </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {reasons.map(({ title, desc }) => (
                        <div key={title} className="rounded-2xl bg-white/10 border border-white/20 p-6">
                            <FiCheckCircle className="h-6 w-6 text-secondary-400 mb-3" />
                            <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
                            <p className="text-sm text-primary-200 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── Testimonials ──────────────────────────────────────────────────────────────
function Testimonials() {
    const quotes = [
        { name: "Rahul Sharma",  role: "Software Engineer",  text: "I taught React to a designer and learned UI/UX in return. Best decision I made this year." },
        { name: "Priya Nair",    role: "Graphic Designer",   text: "Found a Python mentor in 24 hours. The matching algorithm is surprisingly accurate." },
        { name: "Aryan Mehta",   role: "Product Manager",    text: "Exchanged product thinking skills for data analysis. The platform made scheduling effortless." },
    ];
    return (
        <section className="py-24 bg-white">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="text-center mb-16">
                    <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">
                        Testimonials
                    </p>
                    <h2 className="text-4xl font-bold text-slate-900">What members say</h2>
                </div>
                <div className="grid gap-6 sm:grid-cols-3">
                    {quotes.map(({ name, role, text }) => (
                        <div key={name} className="rounded-2xl border border-border bg-white p-6 shadow-card">
                            <div className="flex gap-0.5 mb-4">
                                {[1,2,3,4,5].map((s) => (
                                    <svg key={s} className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed mb-4">"{text}"</p>
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full
                  bg-primary-100 text-primary-700 text-sm font-bold">
                                    {name.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">{name}</p>
                                    <p className="text-xs text-slate-400">{role}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
function FAQ() {
    const [open, setOpen] = useState(null);
    const items = [
        { q: "Is Talent Trade free?",                 a: "Yes, completely free. We don't charge for trades, memberships, or any platform features. Skills are the only exchange medium." },
        { q: "How does skill matching work?",          a: "Our algorithm compares what you can teach with what others want to learn, and vice versa. A score is computed and top matches are surfaced." },
        { q: "What happens after a trade is accepted?",a: "A private chat opens between the two users. You can schedule sessions, share resources, and coordinate your exchange." },
        { q: "Can I rate my trade partner?",           a: "Yes. Once a trade is completed, both parties can leave a star rating, review, and dimension scores for communication and knowledge." },
        { q: "Is my data safe?",                       a: "All data is stored securely. Passwords are encrypted with BCrypt. JWTs are stateless and expire in 24 hours." },
    ];
    return (
        <section id="faq" className="py-24 bg-surface">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
                <div className="text-center mb-16">
                    <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 mb-3">FAQ</p>
                    <h2 className="text-4xl font-bold text-slate-900">Frequently asked questions</h2>
                </div>
                <div className="space-y-3">
                    {items.map(({ q, a }, i) => (
                        <div key={i} className="rounded-xl border border-border bg-white overflow-hidden">
                            <button onClick={() => setOpen(open === i ? null : i)}
                                    className="flex w-full items-center justify-between px-5 py-4 text-left">
                                <span className="text-sm font-semibold text-slate-900">{q}</span>
                                <span className={`text-slate-400 transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
                            </button>
                            {open === i && (
                                <div className="px-5 pb-4">
                                    <p className="text-sm text-slate-500 leading-relaxed">{a}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── CTA ───────────────────────────────────────────────────────────────────────
function CTA({ navigate }) {
    return (
        <section className="py-24 bg-white">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
                <h2 className="text-4xl font-bold text-slate-900 mb-4">
                    Ready to start your first trade?
                </h2>
                <p className="text-slate-500 mb-8 text-lg">
                    Join thousands of people exchanging skills every day. Free, forever.
                </p>
                <button onClick={() => navigate("/register")}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-4
            text-base font-bold text-white hover:bg-primary-700 transition-colors
            shadow-xl shadow-primary-200">
                    Create your free account
                    <FiArrowRight className="h-4 w-4" />
                </button>
            </div>
        </section>
    );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
    return (
        <footer className="border-t border-border bg-slate-900 py-12">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <FiZap className="h-4 w-4 text-primary-400" />
                        <span className="text-sm font-bold text-white">Talent Trade</span>
                    </div>
                    <p className="text-xs text-slate-500">
                        © {new Date().getFullYear()} Talent Trade. Built for learners, by learners.
                    </p>
                    <div className="flex gap-4 text-xs text-slate-500">
                        <a href="#" className="hover:text-slate-300 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-slate-300 transition-colors">Terms</a>
                        <a href="#" className="hover:text-slate-300 transition-colors">Contact</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LandingPage() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-white">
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
