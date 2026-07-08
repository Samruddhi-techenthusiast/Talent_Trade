import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import TradeCard from "../components/shared/TradeCard";
import { PageLoader } from "../components/ui/Loader";
import { tradesService } from "../services/apiService";
import { toast } from "react-toastify";

const TABS = ["All","Sent","Received","Completed"];

export default function Trades() {
  const { user } = useAuth();
  const [tab, setTab]         = useState("All");
  const [trades, setTrades]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchTrades = useCallback(async () => {
    setLoading(true);
    try {
      const fetchers = { All:tradesService.getMyTrades, Sent:tradesService.getSentTrades, Received:tradesService.getReceivedTrades, Completed:tradesService.getMyTrades };
      let data = await fetchers[tab]();
      if (tab === "Completed") data = data.filter(t=>t.status==="COMPLETED");
      setTrades(data);
    } catch { toast.error("Failed to load trades."); }
    finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { fetchTrades(); }, [fetchTrades]);

  async function doAction(fn, id, msg) {
    setActionId(id);
    try { await fn(id); toast.success(msg); await fetchTrades(); }
    catch (e) { toast.error(e.response?.data?.message || "Action failed."); }
    finally { setActionId(null); }
  }

  return (
    <AppLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900">Trades</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your skill exchange requests</p>
      </div>

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 mb-5 w-fit">
        {TABS.map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${tab===t?"bg-white text-slate-900 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : trades.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <p className="text-4xl mb-3">⇄</p>
          <p className="font-semibold text-slate-700">No {tab.toLowerCase()} trades</p>
          <p className="text-sm text-slate-400 mt-1">Your trade requests will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {trades.map(t=>(
            <TradeCard key={t.tradeId} trade={t} currentUserId={user?.id ?? null}
              loading={actionId===t.tradeId}
              onAccept={id=>doAction(tradesService.acceptTrade, id, "Trade accepted!")}
              onReject={id=>doAction(tradesService.rejectTrade, id, "Trade rejected.")}
              onComplete={id=>doAction(tradesService.completeTrade, id, "Trade completed!")} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
