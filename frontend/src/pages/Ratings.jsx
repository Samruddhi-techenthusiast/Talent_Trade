import { useState, useEffect } from "react";
import { FiAward } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { ratingsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Reusable star display ──────────────────────────────────────────────────────
function Stars({ value, size = "sm" }) {
  const dim = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
            <svg
                key={i}
                className={`${dim} ${i <= Math.round(value) ? "text-amber-400" : "text-slate-200"}`}
                fill="currentColor"
                viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
      </div>
  );
}

// ── Skeleton ───────────────────────────────────────────────────────────────────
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
              {[1, 2, 3, 4, 5].map((i) => (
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
                </div>
              </div>
            </div>
        ))}
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Ratings() {
  const { user } = useAuth();
  const [ratings, setRatings]   = useState([]);
  const [avgData, setAvgData]   = useState(null);
  const [loading, setLoading]   = useState(true);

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
              {/* Summary card */}
              <Card className="mb-5">
                <div className="flex items-center gap-8">
                  <div className="text-center flex-shrink-0">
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
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratings.filter((r) => r.stars === star).length;
                      const pct   = ratings.length > 0 ? (count / ratings.length) * 100 : 0;
                      return (
                          <div key={star} className="flex items-center gap-2.5">
                            <span className="text-xs text-slate-500 w-3 text-right">{star}</span>
                            <svg className="h-3 w-3 text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                  className="h-2 rounded-full bg-amber-400 transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400 w-4 text-right">{count}</span>
                          </div>
                      );
                    })}
                  </div>
                </div>
              </Card>

              {/* Review list */}
              {ratings.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white py-16 px-6 text-center">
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
                        <Card key={r.id}>
                          <div className="flex items-start gap-3">
                            <Avatar name={r.raterUserName} size="sm" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <p className="text-sm font-semibold text-slate-900">{r.raterUserName}</p>
                                <div className="flex items-center gap-2">
                                  <Stars value={r.stars} />
                                  <span className="text-xs text-slate-400">
                            {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}
                          </span>
                                </div>
                              </div>
                              {r.comment && (
                                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                    "{r.comment}"
                                  </p>
                              )}
                            </div>
                          </div>
                        </Card>
                    ))}
                  </div>
              )}
            </>
        )}
      </AppLayout>
  );
}
