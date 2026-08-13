import { useState, useEffect } from "react";
import { CalendarDays, Clock, Video, Plus, X, RefreshCw, CheckCircle2, AlertCircle, ExternalLink,  } from "lucide-react";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { meetingsService, tradesService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Status config ──────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
    SCHEDULED:   { label: "Scheduled",   variant: "blue",   Icon: CalendarDays     },
    ONGOING:     { label: "Ongoing",     variant: "green",  Icon: Clock        },
    COMPLETED:   { label: "Completed",   variant: "gray",   Icon: CheckCircle2  },
    CANCELLED:   { label: "Cancelled",   variant: "red",    Icon: X            },
    RESCHEDULED: { label: "Rescheduled", variant: "amber",  Icon: RefreshCw    },
};

// ── Skeleton loader ────────────────────────────────────────────────────────────
function MeetingCardSkeleton() {
    return (
        <div className="rounded-xl border border-border bg-white p-5 space-y-3">
            <div className="flex items-start justify-between">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-72" />
            <div className="flex gap-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-9 w-36 rounded-xl" />
        </div>
    );
}

// ── Single meeting card ────────────────────────────────────────────────────────
function MeetingCard({ meeting, onCancel, onReschedule, cancelling }) {
    const cfg   = STATUS_CONFIG[meeting.status] || STATUS_CONFIG.SCHEDULED;
    const StatusIcon = cfg.Icon;

    const dateStr = meeting.meetingDate
        ? new Date(meeting.meetingDate).toLocaleDateString("en-IN", {
            weekday: "short", day: "numeric", month: "short", year: "numeric",
        })
        : "";

    const timeStr = meeting.startTime
        ? `${meeting.startTime} – ${meeting.endTime}`
        : "";

    const canCancel    = meeting.status === "SCHEDULED" || meeting.status === "RESCHEDULED";
    const canReschedule = canCancel;

    return (
        <Card hover className="flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink text-sm leading-snug truncate">
                        {meeting.title}
                    </p>
                    <p className="text-xs text-ink/50 mt-0.5">
                        with <span className="font-medium text-ink/75">
              {meeting.hostName}
            </span> &amp; <span className="font-medium text-ink/75">
              {meeting.participantName}
            </span>
                    </p>
                </div>
                <Badge variant={cfg.variant} className="flex-shrink-0 flex items-center gap-1">
                    <StatusIcon className="h-3 w-3" />
                    {cfg.label}
                </Badge>
            </div>

            {/* Topic */}
            {meeting.topic && (
                <div className="rounded-xl bg-surface border border-border px-3 py-2 text-xs text-ink/60">
                    <span className="font-medium text-ink/75">Topic:</span> {meeting.topic}
                </div>
            )}

            {/* Date + time */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-ink/60">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-ink/35" />
            {dateStr}
        </span>
                <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-ink/35" />
                    {timeStr} ({meeting.durationMinutes} min)
        </span>
            </div>

            {/* Description */}
            {meeting.description && (
                <p className="text-xs text-ink/50 leading-relaxed line-clamp-2">
                    {meeting.description}
                </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
                {/* Join meeting — only shown while the meeting is still joinable
                    AND a real link exists (defensive: older/edge-case rows
                    should never render a dead button) */}
                {meeting.meetingLink && (meeting.status === "SCHEDULED" ||
                    meeting.status === "RESCHEDULED" ||
                    meeting.status === "ONGOING") && (
                    <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3 py-1.5
              text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                        <Video className="h-3.5 w-3.5" />
                        Join Meeting
                        <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                )}

                {/* Reschedule */}
                {canReschedule && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onReschedule(meeting)}
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reschedule
                    </Button>
                )}

                {/* Cancel */}
                {canCancel && (
                    <Button
                        variant="danger"
                        size="sm"
                        loading={cancelling === meeting.id}
                        onClick={() => onCancel(meeting.id)}
                    >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                    </Button>
                )}
            </div>
        </Card>
    );
}

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyMeetings({ message }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl
      border border-dashed border-border bg-white py-14 px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 mb-3">
                <CalendarDays className="h-5 w-5 text-ink/35" />
            </div>
            <p className="font-medium text-ink/75 text-sm">{message}</p>
            <p className="text-xs text-ink/35 mt-1">
                Meetings can be scheduled once a trade request is accepted.
            </p>
        </div>
    );
}

// ── Schedule modal ─────────────────────────────────────────────────────────────
function ScheduleMeetingModal({ isOpen, onClose, onSuccess }) {
    const [acceptedTrades, setAcceptedTrades] = useState([]);
    const [form, setForm] = useState({
        tradeRequestId: "",
        title: "",
        description: "",
        meetingDate: "",
        startTime: "",
        durationMinutes: "60",
        topic: "",
    });
    const [saving, setSaving] = useState(false);
    const [loadingTrades, setLoadingTrades] = useState(true);

    useEffect(() => {
        if (!isOpen) return;
        tradesService.getMyTrades()
            .then(trades => setAcceptedTrades(trades.filter(t => t.status === "ACCEPTED")))
            .catch(() => toast.error("Failed to load accepted trades."))
            .finally(() => setLoadingTrades(false));
    }, [isOpen]);

    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

    async function handleSubmit() {
        if (!form.tradeRequestId) { toast.error("Please select a trade."); return; }
        if (!form.title.trim())   { toast.error("Meeting title is required."); return; }
        if (!form.meetingDate)    { toast.error("Please select a date."); return; }
        if (!form.startTime)      { toast.error("Please select a start time."); return; }

        // meetingDate must be today or in the future
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const chosen = new Date(form.meetingDate);
        if (chosen < today) { toast.error("Meeting date must be today or in the future."); return; }

        setSaving(true);
        try {
            const payload = {
                tradeRequestId: Number(form.tradeRequestId),
                title: form.title.trim(),
                description: form.description.trim() || undefined,
                meetingDate: form.meetingDate,
                startTime: form.startTime,
                durationMinutes: Number(form.durationMinutes),
                topic: form.topic.trim() || undefined,
            };
            await meetingsService.create(payload);
            toast.success("Meeting scheduled successfully.");
            onSuccess();
            onClose();
        } catch (e) {
            toast.error(e.response?.data?.message || "Failed to schedule meeting.");
        } finally {
            setSaving(false);
        }
    }

    // Minimum date = today
    const minDate = new Date().toISOString().split("T")[0];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Schedule a Meeting" size="lg">
            <div className="space-y-4">

                {/* Trade selector */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Accepted Trade <span className="text-red-500">*</span>
                    </label>
                    {loadingTrades ? (
                        <Skeleton className="h-10 w-full rounded-xl" />
                    ) : acceptedTrades.length === 0 ? (
                        <div className="rounded-xl bg-ember-50 border border-ember-200 px-3 py-2.5 text-sm text-ember-800 flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            No accepted trades found. A trade must be accepted before you can schedule a meeting.
                        </div>
                    ) : (
                        <select
                            value={form.tradeRequestId}
                            onChange={set("tradeRequestId")}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        >
                            <option value="">Select an accepted trade</option>
                            {acceptedTrades.map(t => (
                                <option key={t.tradeId} value={t.tradeId}>
                                    {t.offeredSkill} ↔ {t.requestedSkill} (with {t.senderName === "You" ? t.receiverName : t.senderName})
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Title */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Meeting Title <span className="text-red-500">*</span>
                    </label>
                    <input
                        value={form.title}
                        onChange={set("title")}
                        placeholder="e.g. React Hooks Learning Session"
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                </div>

                {/* Topic */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Topic / Skill Focus
                    </label>
                    <input
                        value={form.topic}
                        onChange={set("topic")}
                        placeholder="e.g. React Hooks, useState, useEffect"
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                </div>

                {/* Date + Time */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink/75">
                            Date <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            value={form.meetingDate}
                            min={minDate}
                            onChange={set("meetingDate")}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink/75">
                            Start Time <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="time"
                            value={form.startTime}
                            onChange={set("startTime")}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        />
                    </div>
                </div>

                {/* Duration */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Duration
                    </label>
                    <select
                        value={form.durationMinutes}
                        onChange={set("durationMinutes")}
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    >
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="90">1 hour 30 minutes</option>
                        <option value="120">2 hours</option>
                    </select>
                </div>

                {/* Description */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Description <span className="text-ink/35">(optional)</span>
                    </label>
                    <textarea
                        value={form.description}
                        onChange={set("description")}
                        rows={3}
                        placeholder="What will you cover in this session?"
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              resize-none focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                </div>

                {/* Google Meet note */}
                <div className="rounded-xl bg-primary-50 border border-primary-100 px-3 py-2.5 flex items-start gap-2">
                    <Video className="h-4 w-4 text-primary-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-primary-700">
                        A Jitsi Meet link will be automatically generated and shared with both participants — no account needed to join.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
                    <Button
                        variant="primary"
                        fullWidth
                        loading={saving}
                        onClick={handleSubmit}
                        disabled={acceptedTrades.length === 0 && !loadingTrades}
                    >
                        <CalendarDays className="h-3.5 w-3.5" />
                        Schedule Meeting
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

// ── Reschedule modal ───────────────────────────────────────────────────────────
function RescheduleMeetingModal({ isOpen, onClose, meeting, onSuccess }) {
    const [form, setForm] = useState({
        meetingDate: meeting?.meetingDate || "",
        startTime: meeting?.startTime || "",
        durationMinutes: String(meeting?.durationMinutes || 60),
        reason: "",
    });
    const [saving, setSaving] = useState(false);

    // Sync form when meeting changes
    useEffect(() => {
        if (meeting) {
            setForm({
                meetingDate: meeting.meetingDate || "",
                startTime: meeting.startTime || "",
                durationMinutes: String(meeting.durationMinutes || 60),
                reason: "",
            });
        }
    }, [meeting]);

    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
    const minDate = new Date().toISOString().split("T")[0];

    async function handleSubmit() {
        if (!form.meetingDate) { toast.error("Please select a new date."); return; }
        if (!form.startTime)   { toast.error("Please select a new start time."); return; }

        setSaving(true);
        try {
            await meetingsService.reschedule(meeting.id, {
                meetingDate: form.meetingDate,
                startTime: form.startTime,
                durationMinutes: Number(form.durationMinutes),
                reason: form.reason.trim() || undefined,
            });
            toast.success("Meeting rescheduled.");
            onSuccess();
            onClose();
        } catch (e) {
            toast.error(e.response?.data?.message || "Failed to reschedule meeting.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Reschedule Meeting">
            <div className="space-y-4">
                <div className="rounded-xl bg-surface border border-border px-3 py-2 text-sm text-ink/60">
                    <span className="font-medium text-ink/75">Meeting:</span> {meeting?.title}
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink/75">
                            New Date <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            value={form.meetingDate}
                            min={minDate}
                            onChange={set("meetingDate")}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink/75">
                            New Start Time <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="time"
                            value={form.startTime}
                            onChange={set("startTime")}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">Duration</label>
                    <select
                        value={form.durationMinutes}
                        onChange={set("durationMinutes")}
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    >
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="90">1 hour 30 minutes</option>
                        <option value="120">2 hours</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Reason <span className="text-ink/35">(optional)</span>
                    </label>
                    <textarea
                        value={form.reason}
                        onChange={set("reason")}
                        rows={2}
                        placeholder="Let the other participant know why you're rescheduling…"
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              resize-none focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                </div>

                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
                    <Button variant="primary" fullWidth loading={saving} onClick={handleSubmit}>
                        Confirm Reschedule
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

// ── Main page ──────────────────────────────────────────────────────────────────
const TABS = ["Upcoming", "History"];

export default function Meetings() {
    const [tab, setTab]                   = useState("Upcoming");
    const [upcoming, setUpcoming]         = useState([]);
    const [history, setHistory]           = useState([]);
    const [loading, setLoading]           = useState(true);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [rescheduleTarget, setRescheduleTarget] = useState(null);
    const [cancelling, setCancelling]     = useState(null);

    useEffect(() => { fetchAll(); }, []);

    async function fetchAll() {
        setLoading(true);
        try {
            const [up, hist] = await Promise.allSettled([
                meetingsService.getUpcoming(),
                meetingsService.getHistory(),
            ]);
            setUpcoming(up.status   === "fulfilled" ? up.value   : []);
            setHistory(hist.status  === "fulfilled" ? hist.value : []);
        } catch {
            toast.error("Failed to load meetings.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCancel(id) {
        setCancelling(id);
        try {
            await meetingsService.cancel(id);
            toast.success("Meeting cancelled.");
            await fetchAll();
        } catch (e) {
            toast.error(e.response?.data?.message || "Failed to cancel meeting.");
        } finally {
            setCancelling(null);
        }
    }

    const displayed = tab === "Upcoming" ? upcoming : history;

    return (
        <AppLayout>
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-ink">Meetings</h1>
                    <p className="mt-0.5 text-sm text-ink/50">
                        Schedule and manage your skill exchange sessions
                    </p>
                </div>
                <Button variant="primary" onClick={() => setScheduleOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Schedule Meeting
                </Button>
            </div>

            {/* Stats row */}
            {!loading && (
                <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                        { label: "Upcoming",    value: upcoming.filter(m => m.status === "SCHEDULED").length,    color: "text-primary-600",  bg: "bg-primary-50"  },
                        { label: "Rescheduled", value: upcoming.filter(m => m.status === "RESCHEDULED").length,  color: "text-ember-600",  bg: "bg-ember-50"  },
                        { label: "Completed",   value: history.length,                                            color: "text-teal-600",  bg: "bg-teal-50"  },
                        { label: "Total",       value: upcoming.length + history.length,                          color: "text-ink/75",  bg: "bg-primary-50" },
                    ].map(({ label, value, color, bg }) => (
                        <div key={label} className={`rounded-xl ${bg} px-4 py-3 text-center`}>
                            <p className={`text-2xl font-bold ${color} tabular-nums`}>{value}</p>
                            <p className="text-xs text-ink/50 mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Tab bar */}
            <div className="flex gap-1 rounded-xl bg-primary-50 p-1 mb-5 w-fit">
                {TABS.map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`rounded-xl px-5 py-1.5 text-sm font-medium transition-colors
              ${tab === t
                            ? "bg-white text-ink shadow-sm"
                            : "text-ink/50 hover:text-ink/75"
                        }`}
                    >
                        {t}
                        {t === "Upcoming" && upcoming.length > 0 && (
                            <span className="ml-1.5 rounded-full bg-primary-100 text-primary-700 px-1.5 py-0.5 text-xs font-semibold">
                {upcoming.length}
              </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Content */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <MeetingCardSkeleton key={i} />)}
                </div>
            ) : displayed.length === 0 ? (
                <EmptyMeetings
                    message={
                        tab === "Upcoming"
                            ? "No upcoming meetings"
                            : "No completed meetings yet"
                    }
                />
            ) : (
                <div className="space-y-4">
                    {displayed.map(m => (
                        <MeetingCard
                            key={m.id}
                            meeting={m}
                            onCancel={handleCancel}
                            onReschedule={(meeting) => setRescheduleTarget(meeting)}
                            cancelling={cancelling}
                        />
                    ))}
                </div>
            )}

            {/* Schedule modal */}
            <ScheduleMeetingModal
                isOpen={scheduleOpen}
                onClose={() => setScheduleOpen(false)}
                onSuccess={fetchAll}
            />

            {/* Reschedule modal */}
            {rescheduleTarget && (
                <RescheduleMeetingModal
                    isOpen={!!rescheduleTarget}
                    onClose={() => setRescheduleTarget(null)}
                    meeting={rescheduleTarget}
                    onSuccess={() => { setRescheduleTarget(null); fetchAll(); }}
                />
            )}
        </AppLayout>
    );
}
