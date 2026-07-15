import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiZap, FiRefreshCw, FiUsers, FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import StatCard from "../components/shared/StatCard";
import TradeCard from "../components/shared/TradeCard";
import UserCard from "../components/shared/UserCard";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { tradesService, matchesService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ icon: Icon, title, description, action }) {
  const navigate = useNavigate();
  return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white py-10 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mb-3">
          <Icon className="h-5 w-5 text-slate-400" />
        </div>
        <p className="font-medium text-slate-700 text-sm">{title}</p>
        <p className="text-xs text-slate-400 mt-1 max-w-[200px]">{description}</p>
        {action && (
            <button
                onClick={() => navigate(action.href)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600
            px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 transition-colors"
            >
              {action.label}
              <FiArrowRight className="h-3 w-3" />
            </button>
        )}
      </div>
  );
}

// ── Skeleton for stats ────────────────────────────────────────────────────────
function StatsSkeleton() {
  return (
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-white p-5">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-7 w-12" />
            </div>
        ))}
      </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [loading, setLoading]           = useState(true);
  const [stats, setStats]               = useState({ skills: 0, trades: 0, matches: 0 });
  const [recentTrades, setRecentTrades] = useState([]);
  const [matches, setMatches]           = useState([]);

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
        const recs    = m.status === "fulfilled" ? m.value : [];
        const active  = trades.filter(
            (tr) => tr.status === "PENDING" || tr.status === "ACCEPTED"
        );
        setStats({ skills: skills.length, trades: active.length, matches: recs.length });
        setRecentTrades(trades.slice(0, 3));
        setMatches(recs.slice(0, 3));
      } catch {
        toast.error("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const firstName = user?.fullName?.split(" ")[0] || "there";
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
      <AppLayout>

        {/* ── Welcome banner ─────────────────────────────────────────────────── */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
          <p className="text-sm font-medium text-blue-100">{greeting},</p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">{firstName}</h1>
          <p className="mt-1 text-sm text-blue-100">
            Here's a snapshot of your skill trade activity.
          </p>
        </div>

        {/* ── Stats ──────────────────────────────────────────────────────────── */}
        {loading ? (
            <StatsSkeleton />
        ) : (
            <div className="mb-6 grid grid-cols-3 gap-4">
              <StatCard
                  label="Total Skills"
                  value={stats.skills}
                  icon={<FiZap />}
                  color="blue"
                  onClick={() => navigate("/skills")}
              />
              <StatCard
                  label="Active Trades"
                  value={stats.trades}
                  icon={<FiRefreshCw />}
                  color="green"
                  onClick={() => navigate("/trades")}
              />
              <StatCard
                  label="Matches Found"
                  value={stats.matches}
                  icon={<FiUsers />}
                  color="purple"
                  onClick={() => navigate("/matches")}
              />
            </div>
        )}

        {/* ── Content grid ───────────────────────────────────────────────────── */}
        {loading ? (
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="lg:col-span-3 space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-xl border border-border bg-white p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-28" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                      <Skeleton className="h-14 w-full rounded-lg" />
                    </div>
                ))}
              </div>
              <div className="lg:col-span-2 space-y-3">
                {[1, 2].map((i) => (
                    <div key={i} className="rounded-xl border border-border bg-white p-5">
                      <Skeleton className="h-10 w-full mb-3 rounded-lg" />
                      <Skeleton className="h-6 w-3/4" />
                    </div>
                ))}
              </div>
            </div>
        ) : (
            <div className="grid gap-6 lg:grid-cols-5">

              {/* Recent trades */}
              <div className="lg:col-span-3">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Recent Trades</h2>
                  <button
                      onClick={() => navigate("/trades")}
                      className="flex items-center gap-1 text-xs font-medium text-brand-600
                  hover:text-brand-700 transition-colors"
                  >
                    View all <FiArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {recentTrades.length === 0 ? (
                    <EmptyState
                        icon={FiRefreshCw}
                        title="No trades yet"
                        description="Find a match and send your first trade request."
                        action={{ label: "Browse matches", href: "/matches" }}
                    />
                ) : (
                    <div className="space-y-3">
                      {recentTrades.map((t) => (
                          <TradeCard key={t.tradeId} trade={t} currentUserId={null} />
                      ))}
                    </div>
                )}
              </div>

              {/* Top matches */}
              <div className="lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Top Matches</h2>
                  <button
                      onClick={() => navigate("/matches")}
                      className="flex items-center gap-1 text-xs font-medium text-brand-600
                  hover:text-brand-700 transition-colors"
                  >
                    View all <FiArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {matches.length === 0 ? (
                    <EmptyState
                        icon={FiUsers}
                        title="No matches yet"
                        description="Add teach and learn skills to get matched."
                        action={{ label: "Add skills", href: "/skills" }}
                    />
                ) : (
                    <div className="space-y-3">
                      {matches.map((m) => (
                          <UserCard
                              key={m.userId}
                              user={m}
                              onSendTrade={() => navigate("/matches")}
                          />
                      ))}
                    </div>
                )}
              </div>
            </div>
        )}
      </AppLayout>
  );
}
