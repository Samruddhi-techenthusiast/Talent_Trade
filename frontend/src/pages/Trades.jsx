import { useState, useEffect, useCallback } from "react";
import { FiRefreshCw, FiArrowRight, FiStar } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import TradeCard from "../components/shared/TradeCard";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { tradesService, ratingsService } from "../services/apiService";
import { toast } from "react-toastify";

const TABS = [
  { key: "All",       label: "All"       },
  { key: "Sent",      label: "Sent"      },
  { key: "Received",  label: "Received"  },
  { key: "Completed", label: "Completed" },
];

// ── Star picker ───────────────────────────────────────────────────────────────
function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button"
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => onChange(star)}
                    className="focus-visible:outline-none"
                    aria-label={`${star} star${star !== 1 ? "s" : ""}`}
            >
              <svg
                  className={`h-8 w-8 transition-colors
              ${star <= (hovered || value) ? "text-amber-400" : "text-slate-200"}`}
                  fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
        ))}
        {value > 0 && (
            <span className="ml-2 text-sm font-medium text-slate-600">
          {["", "Poor", "Fair", "Good", "Very good", "Excellent"][value]}
        </span>
        )}
      </div>
  );
}

// ── Dimension star picker (smaller) ──────────────────────────────────────────
function SmallStarPicker({ value, onChange, label }) {
  return (
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => onChange(star)}
                      className="focus-visible:outline-none">
                <svg
                    className={`h-5 w-5 transition-colors
                ${star <= (value || 0) ? "text-amber-400" : "text-slate-200"}`}
                    fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
          ))}
          {value > 0 && (
              <span className="ml-1.5 text-xs text-slate-500">{value}/5</span>
          )}
        </div>
      </div>
  );
}

// ── Rate Trade Modal ──────────────────────────────────────────────────────────
function RateTradeModal({ isOpen, onClose, trade, currentUserId, onRated }) {
  const otherUser = trade?.senderId === currentUserId
      ? { id: trade?.receiverId, name: trade?.receiverName }
      : { id: trade?.senderId,   name: trade?.senderName   };

  const [stars,          setStars]          = useState(0);
  const [comment,        setComment]        = useState("");
  const [communication,  setCommunication]  = useState(0);
  const [knowledge,      setKnowledge]      = useState(0);
  const [wouldRecommend, setWouldRecommend] = useState(null);
  const [saving,         setSaving]         = useState(false);
  const [errors,         setErrors]         = useState({});

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setStars(0); setComment(""); setCommunication(0);
      setKnowledge(0); setWouldRecommend(null); setErrors({});
    }
  }, [isOpen]);

  async function handleSubmit() {
    if (stars === 0) { setErrors({ stars: "Please select a star rating." }); return; }
    if (comment.length > 1000) { setErrors({ comment: "Comment must not exceed 1000 characters." }); return; }

    setSaving(true);
    try {
      await ratingsService.giveRating({
        tradeId:       trade.tradeId,
        ratedUserId:   otherUser.id,
        stars,
        comment:       comment.trim() || undefined,
        communication: communication || undefined,
        knowledge:     knowledge     || undefined,
        wouldRecommend: wouldRecommend,
      });
      toast.success("Rating submitted. Thank you for your feedback.");
      onRated(trade.tradeId);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to submit rating.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  if (!trade) return null;

  return (
      <Modal isOpen={isOpen} onClose={onClose} title={`Rate ${otherUser.name}`}>
        <div className="space-y-5">

          {/* Overall stars — required */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Overall Rating <span className="text-red-500">*</span>
            </label>
            <StarPicker value={stars} onChange={(v) => { setStars(v); setErrors({}); }} />
            {errors.stars && <p className="mt-1.5 text-xs text-red-500">{errors.stars}</p>}
          </div>

          {/* Dimension ratings — optional */}
          <div className="rounded-xl border border-border bg-slate-50 p-4 space-y-4">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Optional — Rate specific dimensions
            </p>
            <SmallStarPicker
                label="Communication"
                value={communication}
                onChange={setCommunication}
            />
            <SmallStarPicker
                label="Knowledge & Skill Quality"
                value={knowledge}
                onChange={setKnowledge}
            />
          </div>

          {/* Would recommend */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Would you recommend {otherUser.name}?
            </label>
            <div className="flex gap-2">
              {[{ value: true, label: "Yes" }, { value: false, label: "No" }].map(({ value, label }) => (
                  <button key={label} type="button"
                          onClick={() => setWouldRecommend(v => v === value ? null : value)}
                          className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors
                  ${wouldRecommend === value
                              ? "bg-brand-600 text-white border-brand-600"
                              : "bg-white text-slate-600 border-border hover:border-brand-400"
                          }`}
                  >
                    {label}
                  </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Review <span className="text-slate-400">(optional)</span>
            </label>
            <textarea value={comment} onChange={(e) => { setComment(e.target.value); setErrors({}); }}
                      rows={3} placeholder="Share your experience…"
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm resize-none
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
              ${errors.comment ? "border-red-400" : "border-border"}`} />
            <div className="flex items-center justify-between mt-1">
              {errors.comment
                  ? <p className="text-xs text-red-500">{errors.comment}</p>
                  : <span />
              }
              <p className={`text-xs text-right ${comment.length > 1000 ? "text-red-500" : "text-slate-400"}`}>
                {comment.length}/1000
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
            <Button variant="primary" fullWidth loading={saving} onClick={handleSubmit}
                    disabled={stars === 0}>
              <FiStar className="h-3.5 w-3.5" />
              Submit Rating
            </Button>
          </div>
        </div>
      </Modal>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function TradesSkeleton() {
  return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
        ))}
      </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyTrades({ tab }) {
  const messages = {
    All:       { title: "No trades yet",        desc: "Find a match and send your first trade request." },
    Sent:      { title: "No sent requests",     desc: "Browse matches and send a trade request to get started." },
    Received:  { title: "No received requests", desc: "When someone sends you a trade request, it will appear here." },
    Completed: { title: "No completed trades",  desc: "Trades you have finished will appear here." },
  };
  const { title, desc } = messages[tab] || messages.All;
  return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed
      border-border bg-white py-16 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mb-3">
          <FiRefreshCw className="h-5 w-5 text-slate-400" />
        </div>
        <p className="font-medium text-slate-700 text-sm">{title}</p>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">{desc}</p>
        {(tab === "All" || tab === "Sent") && (
            <a href="/matches" className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600
          px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors">
              Browse matches <FiArrowRight className="h-3.5 w-3.5" />
            </a>
        )}
      </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Trades() {
  const { user }                    = useAuth();
  const [activeTab, setActiveTab]   = useState("All");
  const [trades, setTrades]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [actionId, setActionId]     = useState(null);

  // Rating state
  const [rateTarget, setRateTarget]   = useState(null);   // trade to rate
  const [ratedTradeIds, setRatedTradeIds] = useState(new Set()); // trades already rated

  const currentUserId = user?.id ?? null;

  const fetchTrades = useCallback(async () => {
    setLoading(true);
    try {
      const fetchers = {
        All:       tradesService.getMyTrades,
        Sent:      tradesService.getSentTrades,
        Received:  tradesService.getReceivedTrades,
        Completed: tradesService.getMyTrades,
      };
      let data = await fetchers[activeTab]();
      if (activeTab === "Completed") {
        data = data.filter((t) => t.status === "COMPLETED");
      }
      setTrades(data);

      // For completed trades, check which ones the user has already rated
      const completed = data.filter((t) => t.status === "COMPLETED");
      if (completed.length > 0) {
        const checks = await Promise.allSettled(
            completed.map((t) => ratingsService.hasRatedTrade(t.tradeId))
        );
        const alreadyRated = new Set(
            completed
                .filter((_, i) => checks[i].status === "fulfilled" && checks[i].value?.hasRated)
                .map((t) => t.tradeId)
        );
        setRatedTradeIds(alreadyRated);
      }
    } catch {
      toast.error("Failed to load trades.");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => { fetchTrades(); }, [fetchTrades]);

  async function doAction(fn, id, successMsg) {
    setActionId(id);
    try {
      await fn(id);
      toast.success(successMsg);
      await fetchTrades();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionId(null);
    }
  }

  function handleRated(tradeId) {
    setRatedTradeIds((prev) => new Set([...prev, tradeId]));
  }

  return (
      <AppLayout>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">Trades</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage your skill exchange requests</p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 mb-6 w-fit">
          {TABS.map(({ key, label }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                      className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors
              ${activeTab === key
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
              >
                {label}
              </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
            <TradesSkeleton />
        ) : trades.length === 0 ? (
            <EmptyTrades tab={activeTab} />
        ) : (
            <div className="space-y-4">
              {trades.map((t) => (
                  <div key={t.tradeId}>
                    <TradeCard
                        trade={t}
                        currentUserId={currentUserId}
                        loading={actionId === t.tradeId}
                        onAccept={(id) => doAction(tradesService.acceptTrade,   id, "Trade accepted.")}
                        onReject={(id) => doAction(tradesService.rejectTrade,   id, "Trade declined.")}
                        onComplete={(id) => doAction(tradesService.completeTrade, id, "Trade marked as completed.")}
                    />
                    {/* Rate button — only on COMPLETED trades, only if not yet rated */}
                    {t.status === "COMPLETED" && (
                        <div className="mt-2 flex justify-end">
                          {ratedTradeIds.has(t.tradeId) ? (
                              <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium px-3 py-1.5 rounded-lg bg-green-50 border border-green-100">
                      <FiStar className="h-3.5 w-3.5" />
                      You've rated this trade
                    </span>
                          ) : (
                              <Button variant="secondary" size="sm" onClick={() => setRateTarget(t)}>
                                <FiStar className="h-3.5 w-3.5" />
                                Rate this trade
                              </Button>
                          )}
                        </div>
                    )}
                  </div>
              ))}
            </div>
        )}

        {/* Rate modal */}
        <RateTradeModal
            isOpen={!!rateTarget}
            onClose={() => setRateTarget(null)}
            trade={rateTarget}
            currentUserId={currentUserId}
            onRated={handleRated}
        />
      </AppLayout>
  );
}
