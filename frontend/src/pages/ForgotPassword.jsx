import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import axiosInstance from "../services/axiosInstance";

export default function ForgotPassword() {
    const [email, setEmail]       = useState("");
    const [error, setError]       = useState("");
    const [loading, setLoading]   = useState(false);
    const [submitted, setSubmitted] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!email.trim()) { setError("Email is required."); return; }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) { setError("Please enter a valid email address."); return; }

        setLoading(true);
        setError("");
        try {
            await axiosInstance.post("/auth/forgot-password", { email: email.trim() });
            // Always show success — backend returns generic message regardless of
            // whether the email exists (prevents user enumeration)
            setSubmitted(true);
        } catch {
            // Even on network error, show the same UI to avoid leaking information
            setSubmitted(true);
        } finally {
            setLoading(false);
        }
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-surface flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-xl mb-4">TT</div>
                        <h1 className="text-2xl font-bold text-slate-900">Talent Trade</h1>
                    </div>
                    <div className="rounded-2xl border border-border bg-white p-8 shadow-sm text-center">
                        <div className="flex justify-center mb-4">
                            <FiCheckCircle className="h-12 w-12 text-green-500" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900 mb-2">Check your email</h2>
                        <p className="text-slate-500 text-sm mb-6">
                            If an account exists for <span className="font-medium text-slate-700">{email}</span>,
                            we've sent a 6-digit reset code. It expires in 10 minutes.
                        </p>
                        <Link
                            to="/reset-password"
                            state={{ email }}
                            className="inline-flex items-center justify-center w-full rounded-lg
                bg-brand-600 text-white px-4 py-2.5 text-sm font-semibold
                hover:bg-brand-700 transition-colors mb-3"
                        >
                            Enter reset code
                        </Link>
                        <button
                            onClick={() => setSubmitted(false)}
                            className="inline-flex items-center justify-center w-full rounded-lg
                border border-border text-slate-700 px-4 py-2.5 text-sm font-medium
                hover:bg-slate-50 transition-colors"
                        >
                            Try a different email
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-xl mb-4">TT</div>
                    <h1 className="text-2xl font-bold text-slate-900">Talent Trade</h1>
                </div>

                <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
                    <div className="mb-6">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 mb-4">
                            <FiMail className="h-5 w-5 text-brand-600" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900">Forgot password?</h2>
                        <p className="text-slate-500 text-sm mt-1">
                            Enter your email and we'll send you a reset code.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                                placeholder="you@example.com"
                                autoComplete="email"
                                autoFocus
                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900
                  placeholder:text-slate-400 focus:outline-none focus:ring-2
                  focus:ring-brand-500/30 focus:border-brand-500 transition-colors
                  ${error ? "border-red-400" : "border-border"}`}
                            />
                            {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-lg
                bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white
                hover:bg-brand-700 disabled:opacity-60 transition-colors"
                        >
                            {loading && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            )}
                            {loading ? "Sending..." : "Send reset code"}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                        >
                            <FiArrowLeft className="h-3.5 w-3.5" />
                            Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
