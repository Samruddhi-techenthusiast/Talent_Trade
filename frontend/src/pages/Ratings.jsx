import { useState, useEffect } from "react";
import { FiAward, FiMessageCircle, FiThumbsUp, FiStar } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { ratingsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Stars component ───────────────────────────────────────────────────────────
function Stars({ value, size = "sm" }) {
    const dim = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i}
                     className={`${dim} ${i <= Math.round(value) ? "text-amber-400" : "text-slate-200"}`}
                     fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
}

// ── Small inline star rating row ──────────────────────────────────────────────
function DimensionRating({ label, value }) {
    if (value == null) return null;
    return (
        <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{label}</span>
            <div className="flex items-center gap-1.5">
                <Stars value={value} />
                <span className="text-xs font-medium text-slate-600 tabular-nums">{value}/5</span>
            </div>
        </div>
    );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function RatingsSkeleton() {
    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-border bg-white p-6">
                <div className="flex items-center gap-8">
                    <div className="text-center space-y-2">
                        <Skeleton className="h-12 w-16 mx-auto" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map((i) => (
                            <Skeleton key={i} className="h-3 w-full rounded-full" />
                        ))}
                    </div>
                </div>
            </div>
            {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-white p-5">
                    <div className="flex items-start gap-3">
                        <Skeleton className="h-9 w-9 rounded-full flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-3/4" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Single review card ────────────────────────────────────────────────────────
function ReviewCard({ rating }) {
    const hasDimensions = rating.communication != null || rating.knowledge != null;

    return (
        <Card>
            <div className="flex items-start gap-3">
                <Avatar name={rating.raterUserName} size="sm" />
                <div className="flex-1 min-w-0">

                    {/* Header row */}
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                        <p className="text-sm font-semibold text-slate-900">{rating.raterUserName}</p>
                        <div className="flex items-center gap-2">
                            <Stars value={rating.stars} />
                            <span className="text-xs text-slate-400">
                {rating.createdAt ? new Date(rating.createdAt).toLocaleDateString() : ""}
              </span>
                        </div>
                    </div>

                    {/* Dimension ratings */}
                    {hasDimensions && (
                        <div className="mb-3 space-y-1 rounded-lg bg-slate-50 border border-border px-3 py-2">
                            <DimensionRating label="Communication" value={rating.communication} />
                            <DimensionRating label="Knowledge"     value={rating.knowledge}     />
                        </div>
                    )}

                    {/* Would recommend badge */}
                    {rating.wouldRecommend === true && (
                        <div className="flex items-center gap-1.5 mb-2">
                            <FiThumbsUp className="h-3.5 w-3.5 text-green-600" />
                            <span className="text-xs font-medium text-green-700">Would recommend</span>
                        </div>
                    )}

                    {/* Comment */}
                    {rating.comment && (
                        <p className="text-sm text-slate-600 leading-relaxed">"{rating.comment}"</p>
                    )}
                </div>
            </div>
        </Card>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Ratings() {
    const { user }              = useAuth();
    const [ratings, setRatings] = useState([]);
    const [avgData, setAvgData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.id) { setLoading(false); return; }
        Promise.all([
            ratingsService.getMyRatings(user.id),
            ratingsService.getAvgRating(user.id),
        ])
            .then(([r, a]) => { setRatings(r); setAvgData(a); })
            .catch(() => toast.error("Failed to load ratings."))
            .finally(() => setLoading(false));
    }, [user?.id]);

    // Compute per-star counts for histogram
    const starCounts = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: ratings.filter((r) => r.stars === star).length,
    }));

    // Compute average communication and knowledge if available
    const commValues  = ratings.filter((r) => r.communication != null).map((r) => r.communication);
    const knowValues  = ratings.filter((r) => r.knowledge != null).map((r) => r.knowledge);
    const avgComm     = commValues.length ? commValues.reduce((a, b) => a + b, 0) / commValues.length : null;
    const avgKnow     = knowValues.length ? knowValues.reduce((a, b) => a + b, 0) / knowValues.length : null;
    const recommendCount = ratings.filter((r) => r.wouldRecommend === true).length;
    const recommendPct   = ratings.length > 0 ? Math.round((recommendCount / ratings.length) * 100) : null;

    return (
        <AppLayout>
            <div className="mb-5">
                <h1 className="text-xl font-bold text-slate-900">Ratings & Reviews</h1>
                <p className="mt-0.5 text-sm text-slate-500">Feedback from your trade partners</p>
            </div>

            {loading ? (
                <RatingsSkeleton />
            ) : (
                <>
                    {/* ── Summary card ──────────────────────────────────────────────── */}
                    <Card className="mb-5">
                        <div className="flex flex-col sm:flex-row items-start gap-6">

                            {/* Overall score */}
                            <div className="text-center flex-shrink-0 sm:border-r sm:border-border sm:pr-6">
                                <p className="text-5xl font-bold text-slate-900 tabular-nums">
                                    {avgData?.totalRatings > 0
                                        ? avgData.averageRating.toFixed(1)
                                        : "—"}
                                </p>
                                <Stars value={avgData?.averageRating || 0} size="lg" />
                                <p className="text-xs text-slate-400 mt-1">
                                    {avgData?.totalRatings || 0} review{avgData?.totalRatings !== 1 ? "s" : ""}
                                </p>
                            </div>

                            {/* Histogram */}
                            <div className="flex-1 w-full space-y-1.5">
                                {starCounts.map(({ star, count }) => {
                                    const pct = ratings.length > 0 ? (count / ratings.length) * 100 : 0;
                                    return (
                                        <div key={star} className="flex items-center gap-2.5">
                                            <span className="text-xs text-slate-500 w-3 text-right">{star}</span>
                                            <svg className="h-3 w-3 text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <div className="h-2 rounded-full bg-amber-400 transition-all duration-500"
                                                     style={{ width: `${pct}%` }} />
                                            </div>
                                            <span className="text-xs text-slate-400 w-4 text-right tabular-nums">{count}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Dimension averages (only if any ratings have dimensions) */}
                        {(avgComm != null || avgKnow != null || recommendPct != null) && (
                            <div className="mt-5 pt-5 border-t border-border grid grid-cols-3 gap-4 text-center">
                                {avgComm != null && (
                                    <div>
                                        <div className="flex justify-center mb-1">
                                            <Stars value={avgComm} />
                                        </div>
                                        <p className="text-xs font-medium text-slate-700">{avgComm.toFixed(1)}</p>
                                        <p className="text-xs text-slate-400">Communication</p>
                                    </div>
                                )}
                                {avgKnow != null && (
                                    <div>
                                        <div className="flex justify-center mb-1">
                                            <Stars value={avgKnow} />
                                        </div>
                                        <p className="text-xs font-medium text-slate-700">{avgKnow.toFixed(1)}</p>
                                        <p className="text-xs text-slate-400">Knowledge</p>
                                    </div>
                                )}
                                {recommendPct != null && (
                                    <div>
                                        <p className="text-2xl font-bold text-green-600">{recommendPct}%</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Would recommend</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </Card>

                    {/* ── Review list ───────────────────────────────────────────────── */}
                    {ratings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border
              border-dashed border-border bg-white py-16 px-6 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mb-3">
                                <FiAward className="h-5 w-5 text-slate-400" />
                            </div>
                            <p className="font-medium text-slate-700 text-sm">No reviews yet</p>
                            <p className="text-xs text-slate-400 mt-1">
                                Complete trades to receive ratings from your partners.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {ratings.map((r) => (
                                <ReviewCard key={r.id} rating={r} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </AppLayout>
    );
}
