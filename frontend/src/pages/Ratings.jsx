import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import { PageLoader } from "../components/ui/Loader";
import { ratingsService } from "../services/apiService";
import { toast } from "react-toastify";

function Stars({ value, size="md" }) {
  const cls = size==="lg" ? "text-2xl" : "text-sm";
  return (
    <span className="flex gap-0.5">
      {[1,2,3,4,5].map(i=>(
        <span key={i} className={`${cls} ${i<=Math.round(value)?"text-amber-400":"text-slate-200"}`}>★</span>
      ))}
    </span>
  );
}

export default function Ratings() {
  const { user } = useAuth();
  const [ratings, setRatings]   = useState([]);
  const [avgData, setAvgData]   = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    Promise.all([ratingsService.getMyRatings(user.id), ratingsService.getAvgRating(user.id)])
      .then(([r, a]) => { setRatings(r); setAvgData(a); })
      .catch(() => toast.error("Failed to load ratings."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <AppLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900">Ratings & Reviews</h1>
        <p className="text-sm text-slate-500 mt-0.5">Feedback from your trade partners</p>
      </div>

      {loading ? <PageLoader /> : (
        <>
          {/* Summary */}
          <Card className="mb-5">
            <div className="flex items-center gap-8">
              <div className="text-center">
                <p className="text-5xl font-bold text-slate-900">
                  {avgData?.totalRatings > 0 ? avgData.averageRating.toFixed(1) : "—"}
                </p>
                <Stars value={avgData?.averageRating || 0} size="lg" />
                <p className="text-sm text-slate-400 mt-1">
                  {avgData?.totalRatings || 0} review{avgData?.totalRatings !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex-1 space-y-2">
                {[5,4,3,2,1].map(star => {
                  const count = ratings.filter(r=>r.stars===star).length;
                  const pct   = ratings.length > 0 ? (count/ratings.length)*100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-3">{star}</span>
                      <span className="text-amber-400 text-xs">★</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-2 rounded-full bg-amber-400 transition-all duration-500" style={{width:`${pct}%`}} />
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
            <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
              <p className="text-4xl mb-3">★</p>
              <p className="font-semibold text-slate-700">No reviews yet</p>
              <p className="text-sm text-slate-400 mt-1">Complete trades to receive ratings from partners.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ratings.map(r => (
                <Card key={r.id}>
                  <div className="flex items-start gap-3">
                    <Avatar name={r.raterUserName} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className="font-medium text-slate-900 text-sm">{r.raterUserName}</p>
                        <div className="flex items-center gap-2">
                          <Stars value={r.stars} />
                          <span className="text-xs text-slate-400">
                            {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}
                          </span>
                        </div>
                      </div>
                      {r.comment && (
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">"{r.comment}"</p>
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
