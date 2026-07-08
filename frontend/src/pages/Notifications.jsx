import { useState, useEffect } from "react";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { PageLoader } from "../components/ui/Loader";
import { notificationsService } from "../services/apiService";
import { toast } from "react-toastify";

const TYPE_ICON = {
  TRADE_REQUEST:   "⇄",
  TRADE_ACCEPTED:  "✅",
  TRADE_REJECTED:  "❌",
  TRADE_COMPLETED: "🎉",
  NEW_MATCH_FOUND: "✦",
  RATING_RECEIVED: "★",
};

export default function Notifications() {
  const [data, setData]           = useState({ notifications:[], totalPages:1 });
  const [page, setPage]           = useState(0);
  const [loading, setLoading]     = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  useEffect(() => { fetchPage(page); }, [page]);

  async function fetchPage(p) {
    setLoading(true);
    try {
      const res = await notificationsService.getAll(p);
      setData(res);
    } catch { toast.error("Failed to load notifications."); }
    finally { setLoading(false); }
  }

  async function handleMarkRead(id) {
    setMarkingId(id);
    try {
      await notificationsService.markRead(id);
      setData(prev => ({
        ...prev,
        notifications: prev.notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
      }));
    } catch { toast.error("Failed to mark as read."); }
    finally { setMarkingId(null); }
  }

  async function handleMarkAll() {
    setMarkingAll(true);
    try {
      await notificationsService.markAllRead();
      setData(prev => ({
        ...prev,
        notifications: prev.notifications.map(n => ({ ...n, isRead: true })),
      }));
      toast.success("All notifications marked as read.");
    } catch { toast.error("Failed to mark all as read."); }
    finally { setMarkingAll(false); }
  }

  const notifications = data.notifications || [];
  const unreadCount   = notifications.filter(n => !n.isRead).length;

  return (
    <AppLayout>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" loading={markingAll} onClick={handleMarkAll}>
            Mark all as read
          </Button>
        )}
      </div>

      {loading ? <PageLoader /> : notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <p className="text-4xl mb-3">🔔</p>
          <p className="font-semibold text-slate-700">No notifications yet</p>
          <p className="text-sm text-slate-400 mt-1">
            We'll notify you when someone sends a trade request or accepts yours.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id}
              className={`flex items-start gap-4 rounded-xl border px-5 py-4 transition-colors
                ${n.isRead ? "border-border bg-white" : "border-brand-100 bg-brand-50"}`}>

              {/* Icon */}
              <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-lg
                ${n.isRead ? "bg-slate-100" : "bg-brand-100"}`}>
                {TYPE_ICON[n.notificationType] || "🔔"}
              </div>

              {/* Body */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${n.isRead ? "text-slate-700" : "text-slate-900"}`}>
                  {n.title}
                </p>
                <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1.5">
                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                </p>
              </div>

              {/* Unread dot + action */}
              {!n.isRead && (
                <div className="flex flex-shrink-0 items-center gap-2 pt-1">
                  <span className="h-2 w-2 rounded-full bg-brand-600" />
                  <button
                    disabled={markingId === n.id}
                    onClick={() => handleMarkRead(n.id)}
                    className="text-xs text-brand-600 hover:underline font-medium whitespace-nowrap disabled:opacity-50"
                  >
                    {markingId === n.id ? "…" : "Mark read"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
            ← Previous
          </Button>
          <span className="text-sm text-slate-500">
            Page {page + 1} of {data.totalPages}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>
            Next →
          </Button>
        </div>
      )}
    </AppLayout>
  );
}
