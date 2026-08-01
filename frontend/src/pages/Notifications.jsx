import { useState, useEffect } from "react";
import { ArrowLeftRight } from "lucide-react";
import { CheckCircle2, XCircle, Award, Users, Bell, Check, MessageCircle,  } from "lucide-react";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { PageLoader } from "../components/ui/Loader";
import { notificationsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Notification type → icon + colour ─────────────────────────────────────────
const TYPE_CONFIG = {
  TRADE_REQUEST:   { Icon: ArrowLeftRight, bg: "bg-primary-50",   text: "text-primary-600"   },
  TRADE_ACCEPTED:  { Icon: CheckCircle2,    bg: "bg-teal-50",  text: "text-teal-600"  },
  TRADE_REJECTED:  { Icon: XCircle,        bg: "bg-red-50",    text: "text-red-500"    },
  TRADE_COMPLETED: { Icon: CheckCircle2,    bg: "bg-primary-50",  text: "text-primary-600"  },
  NEW_MATCH_FOUND: { Icon: Users,          bg: "bg-purple-50", text: "text-purple-600" },
  RATING_RECEIVED: { Icon: Award,          bg: "bg-ember-50",  text: "text-ember-600"  },
  // NEW: chat message notification type added alongside NEW_MESSAGE backend enum
  NEW_MESSAGE:     { Icon: MessageCircle,  bg: "bg-sky-50",    text: "text-sky-600"    },
};

const DEFAULT_CONFIG = { Icon: Bell, bg: "bg-primary-50", text: "text-ink/50" };

// ── Single notification row ───────────────────────────────────────────────────
function NotificationRow({ notification, onMarkRead, marking }) {
  const { id, title, message, notificationType, isRead, createdAt } = notification;
  const { Icon, bg, text } = TYPE_CONFIG[notificationType] || DEFAULT_CONFIG;

  return (
      <div
          className={`flex items-start gap-4 rounded-xl border px-5 py-4 transition-colors
        ${isRead ? "border-border bg-white" : "border-primary-100 bg-primary-50"}`}
      >
        {/* Type icon */}
        <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${bg}`}>
          <Icon className={`h-4 w-4 ${text}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold leading-snug
          ${isRead ? "text-ink/75" : "text-ink"}`}>
            {title}
          </p>
          <p className="mt-0.5 text-sm text-ink/50 leading-relaxed">{message}</p>
          <p className="mt-1.5 text-xs text-ink/35">
            {createdAt ? new Date(createdAt).toLocaleString() : ""}
          </p>
        </div>

        {/* Unread indicator + mark-read action */}
        {!isRead && (
            <div className="flex flex-shrink-0 items-center gap-2 pt-0.5">
              <span className="h-2 w-2 rounded-full bg-primary-500" />
              <button
                  disabled={marking}
                  onClick={() => onMarkRead(id)}
                  className="flex items-center gap-1 text-xs font-medium text-primary-600
              hover:text-primary-700 transition-colors disabled:opacity-50"
              >
                {marking ? (
                    <span className="h-3 w-3 animate-spin rounded-full border border-primary-300 border-t-primary-600" />
                ) : (
                    <Check className="h-3 w-3" />
                )}
                Mark read
              </button>
            </div>
        )}
      </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Notifications() {
  const [data, setData]             = useState({ notifications: [], totalPages: 1 });
  const [page, setPage]             = useState(0);
  const [loading, setLoading]       = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId]   = useState(null);

  useEffect(() => {
    fetchPage(page);
  }, [page]);

  async function fetchPage(p) {
    setLoading(true);
    try {
      setData(await notificationsService.getAll(p));
    } catch {
      toast.error("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkRead(id) {
    setMarkingId(id);
    try {
      await notificationsService.markRead(id);
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
        ),
      }));
    } catch {
      toast.error("Failed to mark as read.");
    } finally {
      setMarkingId(null);
    }
  }

  async function handleMarkAll() {
    setMarkingAll(true);
    try {
      await notificationsService.markAllRead();
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
      }));
      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Failed to mark all as read.");
    } finally {
      setMarkingAll(false);
    }
  }

  const notifications = data.notifications || [];
  const unreadCount   = notifications.filter((n) => !n.isRead).length;

  return (
      <AppLayout>
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-ink">Notifications</h1>
            <p className="mt-0.5 text-sm text-ink/50">
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
            </p>
          </div>
          {unreadCount > 0 && (
              <Button variant="secondary" size="sm" loading={markingAll} onClick={handleMarkAll}>
                <Check className="h-3.5 w-3.5" />
                Mark all as read
              </Button>
          )}
        </div>

        {/* Content */}
        {loading ? (
            <PageLoader />
        ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed
          border-border bg-white py-16 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 mb-3">
                <Bell className="h-5 w-5 text-ink/35" />
              </div>
              <p className="font-medium text-ink/75 text-sm">No notifications yet</p>
              <p className="text-xs text-ink/35 mt-1">
                You'll be notified when someone sends or responds to a trade request.
              </p>
            </div>
        ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                  <NotificationRow
                      key={n.id}
                      notification={n}
                      onMarkRead={handleMarkRead}
                      marking={markingId === n.id}
                  />
              ))}
            </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <Button variant="secondary" size="sm"
                      disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="text-sm text-ink/50">{page + 1} / {data.totalPages}</span>
              <Button variant="secondary" size="sm"
                      disabled={page >= data.totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
        )}
      </AppLayout>
  );
}
