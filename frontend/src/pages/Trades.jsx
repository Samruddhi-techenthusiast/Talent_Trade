import { useState, useEffect, useCallback } from "react";
import { FiRefreshCw, FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import TradeCard from "../components/shared/TradeCard";
import { Skeleton } from "../components/ui/Loader";
import { tradesService } from "../services/apiService";
import { toast } from "react-toastify";

const TABS = [
  { key: "All",       label: "All"       },
  { key: "Sent",      label: "Sent"      },
  { key: "Received",  label: "Received"  },
  { key: "Completed", label: "Completed" },
];

// ── Skeleton ───────────────────────────────────────────────────────────────────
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

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyTrades({ tab }) {
  const messages = {
    All:       { title: "No trades yet",         desc: "Find a match and send your first trade request." },
    Sent:      { title: "No sent requests",      desc: "Browse matches and send a trade request to get started." },
    Received:  { title: "No received requests",  desc: "When someone sends you a trade request, it will appear here." },
    Completed: { title: "No completed trades",   desc: "Trades you have finished will appear here." },
  };
  const { title, desc } = messages[tab] || messages.All;

  return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white py-16 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mb-3">
          <FiRefreshCw className="h-5 w-5 text-slate-400" />
        </div>
        <p className="font-medium text-slate-700 text-sm">{title}</p>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">{desc}</p>
        {(tab === "All" || tab === "Sent") && (
            <a
                href="/matches"
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600
            px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
            >
              Browse matches
              <FiArrowRight className="h-3.5 w-3.5" />
            </a>
        )}
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Trades() {
  const { user }                    = useAuth();
  const [activeTab, setActiveTab]   = useState("All");
  const [trades, setTrades]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [actionId, setActionId]     = useState(null);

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
    } catch (e) {
      toast.error(e.response?.data?.message || "Action failed.");
    } finally {
      setActionId(null);
    }
  }

  const currentUserId = user?.id ?? null;

  // Count badges per tab
  const sentCount      = trades.filter((t) => t.senderId     === currentUserId).length;
  const receivedCount  = trades.filter((t) => t.receiverId   === currentUserId).length;
  const completedCount = trades.filter((t) => t.status       === "COMPLETED").length;

  return (
      <AppLayout>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">Trades</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage your skill exchange requests
          </p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 mb-6 w-fit">
          {TABS.map(({ key, label }) => (
              <button
                  key={key}
                  onClick={() => setActiveTab(key)}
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
                  <TradeCard
                      key={t.tradeId}
                      trade={t}
                      currentUserId={currentUserId}
                      loading={actionId === t.tradeId}
                      onAccept={(id) =>
                          doAction(tradesService.acceptTrade, id, "Trade accepted.")
                      }
                      onReject={(id) =>
                          doAction(tradesService.rejectTrade, id, "Trade declined.")
                      }
                      onComplete={(id) =>
                          doAction(tradesService.completeTrade, id, "Trade marked as completed.")
                      }
                      onCancel={(id) =>
                          doAction(tradesService.cancelTrade, id, "Trade request cancelled.")
                      }
                  />
              ))}
            </div>
        )}
      </AppLayout>
  );
}
