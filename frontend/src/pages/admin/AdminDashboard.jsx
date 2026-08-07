import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Users, UserX, UserCheck, Zap, Repeat, Star, TrendingUp,
    ArrowRight, ShieldAlert, ClipboardList,
} from "lucide-react";
import AdminLayout from "../../components/shared/AdminLayout";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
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

const TRADE_BADGE_VARIANT = {
    PENDING: "amber", ACCEPTED: "blue", COMPLETED: "green",
    REJECTED: "red", CANCELLED: "gray",
};

const QUICK_ACTIONS = [
    { to: "/admin/users",   label: "Manage users",     desc: "Search, block, or unblock accounts",     Icon: Users,         tone: "brand" },
    { to: "/admin/skills",  label: "Review skills",     desc: "Remove inappropriate skill listings",    Icon: Zap,           tone: "amber" },
    { to: "/admin/trades",  label: "Monitor trades",    desc: "Track trade requests platform-wide",     Icon: Repeat,        tone: "green" },
    { to: "/admin/reviews", label: "Moderate reviews",  desc: "Remove fake or abusive ratings",          Icon: ShieldAlert,   tone: "red" },
];

function QuickActionCard({ to, label, desc, Icon, tone }) {
    const toneClasses = {
        brand: "bg-primary-50 text-primary-600",
        green: "bg-teal-50 text-teal-600",
        red:   "bg-red-50 text-red-600",
        amber: "bg-ember-50 text-ember-600",
    };
    return (
        <Link to={to} className="group">
            <Card hover className="flex items-center gap-3 p-4 h-full">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink">{label}</p>
                    <p className="text-xs text-ink/45 truncate">{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-ink/25 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all" />
            </Card>
        </Link>
    );
}

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [recentUsers, setRecentUsers] = useState(null);
    const [recentTrades, setRecentTrades] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [analytics, users, trades] = await Promise.all([
                    adminService.getAnalytics(),
                    adminService.searchUsers({ page: 0, size: 5 }),
                    adminService.monitorTrades({ page: 0, size: 5 }),
                ]);
                setData(analytics);
                setRecentUsers(users.content || []);
                setRecentTrades(trades.content || []);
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


            {loading ? <PageLoader /> : !data ? null : (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        <StatCard icon={Users} label="Total users" value={data.totalUsers} />
                        <StatCard icon={UserCheck} label="Active users" value={data.activeUsers} tone="green" />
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

                    {/* ── Quick actions ─────────────────────────────────────────── */}
                    <div>
                        <h2 className="mb-3 text-sm font-semibold text-ink/75">Quick actions</h2>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {QUICK_ACTIONS.map((action) => (
                                <QuickActionCard key={action.to} {...action} />
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card className="p-5">
                            <h2 className="mb-4 text-sm font-semibold text-ink/75">Trades by status</h2>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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
                            <div className="grid grid-cols-3 gap-3">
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

                    {/* ── Recent activity — live data from the same search/monitor
                     endpoints Users/Trades pages use, not a mocked feed ──── */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card padding={false} className="overflow-hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                                <h2 className="text-sm font-semibold text-ink/75">Recent signups</h2>
                                <Link to="/admin/users" className="text-xs font-medium text-primary-600 hover:text-primary-700">
                                    View all
                                </Link>
                            </div>
                            {!recentUsers || recentUsers.length === 0 ? (
                                <p className="px-5 py-8 text-center text-sm text-ink/35">No users yet.</p>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {recentUsers.map((u) => (
                                        <li key={u.id} className="flex items-center justify-between gap-3 px-5 py-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-ink truncate">{u.fullName}</p>
                                                <p className="text-xs text-ink/35 truncate">{u.email}</p>
                                            </div>
                                            {u.enabled ? (
                                                <Badge variant="green">Active</Badge>
                                            ) : (
                                                <Badge variant="red">Blocked</Badge>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>

                        <Card padding={false} className="overflow-hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                                <h2 className="text-sm font-semibold text-ink/75">Recent trades</h2>
                                <Link to="/admin/trades" className="text-xs font-medium text-primary-600 hover:text-primary-700">
                                    View all
                                </Link>
                            </div>
                            {!recentTrades || recentTrades.length === 0 ? (
                                <p className="px-5 py-8 text-center text-sm text-ink/35">No trades yet.</p>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {recentTrades.map((t) => (
                                        <li key={t.tradeId} className="flex items-center justify-between gap-3 px-5 py-3">
                                            <div className="min-w-0 flex items-center gap-2 text-sm">
                                                <ClipboardList className="h-4 w-4 flex-shrink-0 text-ink/25" />
                                                <span className="truncate">
                                  <span className="font-medium text-ink">{t.senderName}</span>
                                  <span className="text-ink/40"> ⇄ </span>
                                  <span className="font-medium text-ink">{t.receiverName}</span>
                                </span>
                                            </div>
                                            <Badge variant={TRADE_BADGE_VARIANT[t.status] || "gray"}>
                                                {STATUS_LABELS[t.status] || t.status}
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
