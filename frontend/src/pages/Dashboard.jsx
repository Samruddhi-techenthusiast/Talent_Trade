import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import StatCard from "../components/shared/StatCard";
import TradeCard from "../components/shared/TradeCard";
import UserCard from "../components/shared/UserCard";
import { PageLoader } from "../components/ui/Loader";
import { tradesService, matchesService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

function EmptyBox({ icon, title, desc }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-white p-8 text-center">
      <p className="text-3xl mb-2">{icon}</p>
      <p className="font-medium text-slate-700">{title}</p>
      <p className="text-sm text-slate-400 mt-1">{desc}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ skills:0, trades:0, matches:0 });
  const [recentTrades, setRecentTrades] = useState([]);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [s, t, m] = await Promise.allSettled([
          skillsService.getMySkills(),
          tradesService.getMyTrades(),
          matchesService.getRecommendations(),
        ]);
        const skills  = s.status === "fulfilled" ? s.value : [];
        const trades  = t.status === "fulfilled" ? t.value : [];
        const matches = m.status === "fulfilled" ? m.value : [];
        const active  = trades.filter(tr => tr.status === "PENDING" || tr.status === "ACCEPTED");
        setStats({ skills: skills.length, trades: active.length, matches: matches.length });
        setRecentTrades(trades.slice(0, 3));
        setMatches(matches.slice(0, 3));
      } finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <AppLayout><PageLoader /></AppLayout>;

  const firstName = user?.fullName?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <AppLayout>
      {/* Welcome banner */}
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
        <p className="text-sm font-medium mb-1 text-blue-100">{greeting}</p>
        <h1 className="text-2xl font-bold">{firstName} 👋</h1>
        <p className="text-blue-100 mt-1 text-sm">Here's what's happening with your skill trades today.</p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatCard label="Total Skills"  value={stats.skills}  icon="⚡" color="blue" />
        <StatCard label="Active Trades" value={stats.trades}  icon="⇄" color="green" />
        <StatCard label="Matches Found" value={stats.matches} icon="✦" color="purple" />
      </div>

      {/* Content grid */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Trades</h2>
            <button onClick={()=>navigate("/trades")} className="text-sm text-brand-600 hover:underline font-medium">View all</button>
          </div>
          {recentTrades.length === 0
            ? <EmptyBox icon="⇄" title="No trades yet" desc="Find a match and send your first trade request." />
            : <div className="space-y-3">{recentTrades.map(t=><TradeCard key={t.tradeId} trade={t} currentUserId={null} />)}</div>
          }
        </div>
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Top Matches</h2>
            <button onClick={()=>navigate("/matches")} className="text-sm text-brand-600 hover:underline font-medium">View all</button>
          </div>
          {matches.length === 0
            ? <EmptyBox icon="✦" title="No matches yet" desc="Add skills to get matched." />
            : <div className="space-y-3">{matches.map(m=><UserCard key={m.userId} user={m} onSendTrade={()=>navigate("/matches")} />)}</div>
          }
        </div>
      </div>
    </AppLayout>
  );
}
