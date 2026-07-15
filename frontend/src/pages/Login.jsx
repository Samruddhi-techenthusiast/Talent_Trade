import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const redirectTo   = location.state?.from?.pathname || "/dashboard";

  const [values, setValues]     = useState({ email: "", password: "" });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const [notVerified, setNotVerified] = useState(false);

  function validate() {
    const e = {};
    if (!values.email.trim())
      e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      e.email = "Enter a valid email address.";
    if (!values.password)
      e.password = "Password is required.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setNotVerified(false);
    try {
      const user = await login(values.email.trim(), values.password);
      toast.success(`Welcome back, ${user.fullName.split(" ")[0]}.`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid email or password.";
      // Show inline banner for unverified email instead of a toast
      if (msg.toLowerCase().includes("verify")) {
        setNotVerified(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  const set = (k) => (e) => {
    setValues((p) => ({ ...p, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
    setNotVerified(false);
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center p-4">
        <div className="w-full max-w-md">

          {/* Brand */}
          <div className="text-center mb-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-600 font-bold text-xl mb-4 shadow-lg">
              TT
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back</h1>
            <p className="text-blue-100 mt-1 text-sm">Sign in to your Talent Trade account</p>
          </div>

          {/* Card */}
          <div className="rounded-2xl bg-white p-8 shadow-2xl">

            {/* Email not verified banner */}
            {notVerified && (
                <div className="mb-5 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
                  <p className="text-sm font-medium text-amber-800">
                    Please verify your email address before logging in.
                  </p>
                  <Link
                      to="/resend-verification"
                      className="mt-1 inline-flex items-center gap-1 text-sm text-amber-700
                  underline underline-offset-2 hover:text-amber-900 transition-colors"
                  >
                    Resend verification email
                    <FiArrowRight className="h-3 w-3" />
                  </Link>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <FiMail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                      type="email"
                      value={values.email}
                      onChange={set("email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      autoFocus
                      className={`w-full rounded-lg border pl-10 pr-4 py-2.5 text-sm
                    text-slate-900 placeholder:text-slate-400 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
                    ${errors.email ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                  />
                </div>
                {errors.email && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-brand-600 hover:text-brand-700
                    hover:underline transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <FiLock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                      type={showPwd ? "text" : "password"}
                      value={values.password}
                      onChange={set("password")}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className={`w-full rounded-lg border pl-10 pr-10 py-2.5 text-sm
                    text-slate-900 placeholder:text-slate-400 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
                    ${errors.password ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                  />
                  <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5
                    text-slate-400 hover:text-slate-600 transition-colors"
                      aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    {showPwd
                        ? <FiEyeOff className="h-4 w-4" />
                        : <FiEye   className="h-4 w-4" />
                    }
                  </button>
                </div>
                {errors.password && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>
                )}
              </div>

              {/* Submit */}
              <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg
                bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white
                hover:bg-brand-700 disabled:opacity-60 transition-colors mt-1"
              >
                {loading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                    <FiArrowRight className="h-4 w-4" />
                )}
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                  to="/register"
                  className="font-semibold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
  );
}
