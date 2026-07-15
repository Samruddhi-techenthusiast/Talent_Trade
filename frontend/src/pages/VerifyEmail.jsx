import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiCheckCircle, FiXCircle, FiLoader, FiMail } from "react-icons/fi";
import axiosInstance from "../services/axiosInstance";

/**
 * VerifyEmail page
 *
 * Reached when the user clicks the link in their verification email:
 *   http://localhost:5173/verify-email?token=<uuid>
 *
 * On mount, reads the token from the URL and POSTs it to the backend.
 * Shows success or error state based on the response.
 */
export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("loading"); // "loading" | "success" | "error" | "no-token"
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("no-token");
            return;
        }

        axiosInstance
            .post("/auth/verify-email", { token })
            .then((res) => {
                setStatus("success");
                setMessage(res.data.message || "Email verified successfully.");
            })
            .catch((err) => {
                setStatus("error");
                setMessage(
                    err.response?.data?.message ||
                    "This verification link is invalid or has expired."
                );
            });
    }, [token]);

    return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-xl mb-4">
                        TT
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Talent Trade</h1>
                </div>

                <div className="rounded-2xl border border-border bg-white p-8 shadow-sm text-center">

                    {/* Loading */}
                    {status === "loading" && (
                        <>
                            <div className="flex justify-center mb-4">
                                <FiLoader className="h-12 w-12 text-brand-600 animate-spin" />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900 mb-2">
                                Verifying your email
                            </h2>
                            <p className="text-slate-500 text-sm">Please wait a moment...</p>
                        </>
                    )}

                    {/* Success */}
                    {status === "success" && (
                        <>
                            <div className="flex justify-center mb-4">
                                <FiCheckCircle className="h-12 w-12 text-green-500" />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900 mb-2">
                                Email verified
                            </h2>
                            <p className="text-slate-500 text-sm mb-6">{message}</p>
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center w-full rounded-lg
                  bg-brand-600 text-white px-4 py-2.5 text-sm font-semibold
                  hover:bg-brand-700 transition-colors"
                            >
                                Continue to Login
                            </Link>
                        </>
                    )}

                    {/* Error */}
                    {status === "error" && (
                        <>
                            <div className="flex justify-center mb-4">
                                <FiXCircle className="h-12 w-12 text-red-500" />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900 mb-2">
                                Verification failed
                            </h2>
                            <p className="text-slate-500 text-sm mb-6">{message}</p>
                            <div className="space-y-3">
                                <Link
                                    to="/resend-verification"
                                    className="inline-flex items-center justify-center w-full rounded-lg
                    bg-brand-600 text-white px-4 py-2.5 text-sm font-semibold
                    hover:bg-brand-700 transition-colors"
                                >
                                    Request a new verification email
                                </Link>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center w-full rounded-lg
                    border border-border text-slate-700 px-4 py-2.5 text-sm font-medium
                    hover:bg-slate-50 transition-colors"
                                >
                                    Back to Login
                                </Link>
                            </div>
                        </>
                    )}

                    {/* No token in URL */}
                    {status === "no-token" && (
                        <>
                            <div className="flex justify-center mb-4">
                                <FiMail className="h-12 w-12 text-slate-400" />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900 mb-2">
                                No verification token
                            </h2>
                            <p className="text-slate-500 text-sm mb-6">
                                This page requires a verification token. Please click the link
                                in your verification email.
                            </p>
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center w-full rounded-lg
                  border border-border text-slate-700 px-4 py-2.5 text-sm font-medium
                  hover:bg-slate-50 transition-colors"
                            >
                                Back to Login
                            </Link>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
}
