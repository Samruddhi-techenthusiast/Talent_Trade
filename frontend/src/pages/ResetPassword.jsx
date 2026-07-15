import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiLock, FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";
import axiosInstance from "../services/axiosInstance";

export default function ResetPassword() {
    const location = useLocation();
    const navigate  = useNavigate();

    // Email pre-filled if navigating from ForgotPassword page
    const [email, setEmail]           = useState(location.state?.email || "");
    const [otp, setOtp]               = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors]         = useState({});
    const [loading, setLoading]       = useState(false);

    function validate() {
        const e = {};
        if (!email.trim()) e.email = "Email is required.";
        if (!otp.trim() || otp.length !== 6) e.otp = "Please enter the 6-digit code.";
        if (!newPassword || newPassword.length < 8) e.newPassword = "Password must be at least 8 characters.";
        return e;
    }

    async function handleSubmit(evt) {
        evt.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setLoading(true);
        try {
            const res = await axiosInstance.post("/auth/reset-password", {
                email: email.trim(),
                otp: otp.trim(),
                newPassword,
            });
            toast.success(res.data.message || "Password reset successfully.");
            navigate("/login", { replace: true });
        } catch (err) {
            const msg = err.response?.data?.message || "Invalid or expired code.";
            toast.error(msg);
            setErrors({ otp: msg });
        } finally {
            setLoading(false);
        }
    }

    const set = (field) => (e) => {
        if (field === "otp") {
            // Only allow digits, max 6
            const val = e.target.value.replace(/\D/g, "").slice(0, 6);
            setOtp(val);
        } else if (field === "email") {
            setEmail(e.target.value);
        } else {
            setNewPassword(e.target.value);
        }
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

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
                            <FiLock className="h-5 w-5 text-brand-600" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900">Set new password</h2>
                        <p className="text-slate-500 text-sm mt-1">
                            Enter the 6-digit code from your email and choose a new password.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        {/* Email (pre-filled but editable) */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={set("email")}
                                placeholder="you@example.com"
                                autoComplete="email"
                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900
                  placeholder:text-slate-400 focus:outline-none focus:ring-2
                  focus:ring-brand-500/30 focus:border-brand-500 transition-colors
                  ${errors.email ? "border-red-400" : "border-border"}`}
                            />
                            {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
                        </div>

                        {/* OTP */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                6-digit reset code
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={otp}
                                onChange={set("otp")}
                                placeholder="000000"
                                maxLength={6}
                                autoFocus={!!location.state?.email}
                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900
                  placeholder:text-slate-400 focus:outline-none focus:ring-2
                  focus:ring-brand-500/30 focus:border-brand-500 transition-colors
                  tracking-[0.5em] font-mono text-center
                  ${errors.otp ? "border-red-400" : "border-border"}`}
                            />
                            {errors.otp && <p className="mt-1.5 text-xs text-red-500">{errors.otp}</p>}
                        </div>

                        {/* New password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                New password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={set("newPassword")}
                                    placeholder="At least 8 characters"
                                    autoComplete="new-password"
                                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-sm text-slate-900
                    placeholder:text-slate-400 focus:outline-none focus:ring-2
                    focus:ring-brand-500/30 focus:border-brand-500 transition-colors
                    ${errors.newPassword ? "border-red-400" : "border-border"}`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.newPassword && (
                                <p className="mt-1.5 text-xs text-red-500">{errors.newPassword}</p>
                            )}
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
                            {loading ? "Resetting..." : "Reset password"}
                        </button>
                    </form>

                    <div className="mt-6 space-y-3 text-center">
                        <p className="text-sm text-slate-500">
                            Didn't receive a code?{" "}
                            <Link to="/forgot-password" className="text-brand-600 font-medium hover:underline">
                                Resend
                            </Link>
                        </p>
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
