import { useState, useEffect } from "react";
import { Users, UserX, Zap, Repeat, Star, TrendingUp } from "lucide-react";
import AdminLayout from "../../components/shared/AdminLayout";
import AdminTabs from "../../components/admin/AdminTabs";
import Card from "../../components/ui/Card";
import { PageLoader } from "../../components/ui/Loader";
import { adminService } from "../../services/apiService";
import { toast } from "react-toastify";

function StatCard({ icon: Icon, label, value, tone = "brand" }) {
  const toneClasses = {
    brand: "bg-primary-50 text-primary-600",
    green: "bg-teal-50 text-teal-600",
    red:   "bg-red-50 text-red-600",
    amber: "bg-ember-50 text-ember-600",
  };
  return (
      <Card padding={false} className="flex items-center gap-3 p-4">
        <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-semibold text-ink">{value}</p>
          <p className="text-xs text-ink/50">{label}</p>
        </div>
      </Card>
  );
}

const STATUS_LABELS = {
  PENDING: "Pending", ACCEPTED: "Accepted", REJECTED: "Rejected",
  CANCELLED: "Cancelled", COMPLETED: "Completed",
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setData(await adminService.getAnalytics());
      } catch {
        toast.error("Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
      <AdminLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-ink">Admin Console</h1>
          <p className="mt-1 text-sm text-ink/50">Platform overview and moderation tools.</p>
        </div>

        <AdminTabs />

        {loading ? <PageLoader /> : !data ? null : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                <StatCard icon={Users} label="Total users" value={data.totalUsers} />
                <StatCard icon={UserX} label="Blocked users" value={data.blockedUsers} tone="red" />
                <StatCard icon={Zap} label="Total skills" value={data.totalSkills} tone="amber" />
                <StatCard icon={Repeat} label="Total trades" value={data.totalTrades} tone="green" />
                <StatCard icon={TrendingUp} label="New users (7d)" value={data.newUsersLast7Days} />
                <StatCard icon={TrendingUp} label="New users (30d)" value={data.newUsersLast30Days} />
                <StatCard icon={Repeat} label="New trades (7d)" value={data.newTradesLast7Days} tone="green" />
                <StatCard
                    icon={Star}
                    label="Platform avg rating"
                    value={data.platformAverageRating != null ? data.platformAverageRating.toFixed(2) : "—"}
                    tone="amber"
                />
              </div>

              <Card className="p-5">
                <h2 className="mb-4 text-sm font-semibold text-ink/75">Trades by status</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {Object.entries(data.tradesByStatus || {}).map(([status, count]) => (
                      <div key={status} className="rounded-xl bg-surface px-3 py-3 text-center">
                        <p className="text-xl font-semibold text-ink">{count}</p>
                        <p className="mt-0.5 text-xs text-ink/50">{STATUS_LABELS[status] || status}</p>
                      </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <h2 className="mb-4 text-sm font-semibold text-ink/75">Skills breakdown</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-surface px-3 py-3 text-center">
                    <p className="text-xl font-semibold text-ink">{data.teachSkillsCount}</p>
                    <p className="mt-0.5 text-xs text-ink/50">Teach skills</p>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-3 text-center">
                    <p className="text-xl font-semibold text-ink">{data.learnSkillsCount}</p>
                    <p className="mt-0.5 text-xs text-ink/50">Learn skills</p>
                  </div>
                  <div className="rounded-xl bg-surface px-3 py-3 text-center">
                    <p className="text-xl font-semibold text-ink">{data.totalReviews}</p>
                    <p className="mt-0.5 text-xs text-ink/50">Total reviews</p>
                  </div>
                </div>
              </Card>
            </div>
        )}
      </AdminLayout>
  );
}
