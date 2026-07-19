import { useState, useEffect } from "react";
import {
    FiCalendar, FiClock, FiVideo, FiPlus, FiX,
    FiRefreshCw, FiCheckCircle, FiAlertCircle, FiExternalLink,
} from "react-icons/fi";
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
    SCHEDULED:   { label: "Scheduled",   variant: "blue",   Icon: FiCalendar     },
    ONGOING:     { label: "Ongoing",     variant: "green",  Icon: FiClock        },
    COMPLETED:   { label: "Completed",   variant: "gray",   Icon: FiCheckCircle  },
    CANCELLED:   { label: "Cancelled",   variant: "red",    Icon: FiX            },
    RESCHEDULED: { label: "Rescheduled", variant: "amber",  Icon: FiRefreshCw    },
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
            <Skeleton className="h-9 w-36 rounded-lg" />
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
                    <p className="font-semibold text-slate-900 text-sm leading-snug truncate">
                        {meeting.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                        with <span className="font-medium text-slate-700">
              {meeting.hostName}
            </span> &amp; <span className="font-medium text-slate-700">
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
                <div className="rounded-lg bg-slate-50 border border-border px-3 py-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-700">Topic:</span> {meeting.topic}
                </div>
            )}

            {/* Date + time */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
        <span className="flex items-center gap-1.5">
          <FiCalendar className="h-3.5 w-3.5 text-slate-400" />
            {dateStr}
        </span>
                <span className="flex items-center gap-1.5">
          <FiClock className="h-3.5 w-3.5 text-slate-400" />
                    {timeStr} ({meeting.durationMinutes} min)
        </span>
            </div>

            {/* Description */}
            {meeting.description && (
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {meeting.description}
                </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
                {/* Join Google Meet — always shown if scheduled or ongoing */}
                {(meeting.status === "SCHEDULED" ||
                    meeting.status === "RESCHEDULED" ||
                    meeting.status === "ONGOING") && (
                    <a
                        href={meeting.googleMeetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5
              text-xs font-semibold text-white hover:bg-brand-700 transition-colors"
                    >
                        <FiVideo className="h-3.5 w-3.5" />
                        Join Google Meet
                        <FiExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                )}

                {/* Reschedule */}
                {canReschedule && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onReschedule(meeting)}
                    >
                        <FiRefreshCw className="h-3.5 w-3.5" />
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
                        <FiX className="h-3.5 w-3.5" />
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
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mb-3">
                <FiCalendar className="h-5 w-5 text-slate-400" />
            </div>
            <p className="font-medium text-slate-700 text-sm">{message}</p>
            <p className="text-xs text-slate-400 mt-1">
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
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Accepted Trade <span className="text-red-500">*</span>
                    </label>
                    {loadingTrades ? (
                        <Skeleton className="h-10 w-full rounded-lg" />
                    ) : acceptedTrades.length === 0 ? (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-800 flex items-start gap-2">
                            <FiAlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            No accepted trades found. A trade must be accepted before you can schedule a meeting.
                        </div>
                    ) : (
                        <select
                            value={form.tradeRequestId}
                            onChange={set("tradeRequestId")}
                            className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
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
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Meeting Title <span className="text-red-500">*</span>
                    </label>
                    <input
                        value={form.title}
                        onChange={set("title")}
                        placeholder="e.g. React Hooks Learning Session"
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                    />
                </div>

                {/* Topic */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Topic / Skill Focus
                    </label>
                    <input
                        value={form.topic}
                        onChange={set("topic")}
                        placeholder="e.g. React Hooks, useState, useEffect"
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                    />
                </div>

                {/* Date + Time */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Date <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            value={form.meetingDate}
                            min={minDate}
                            onChange={set("meetingDate")}
                            className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Start Time <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="time"
                            value={form.startTime}
                            onChange={set("startTime")}
                            className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                    </div>
                </div>

                {/* Duration */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Duration
                    </label>
                    <select
                        value={form.durationMinutes}
                        onChange={set("durationMinutes")}
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                    >
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="90">1 hour 30 minutes</option>
                        <option value="120">2 hours</option>
                    </select>
                </div>

                {/* Description */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Description <span className="text-slate-400">(optional)</span>
                    </label>
                    <textarea
                        value={form.description}
                        onChange={set("description")}
                        rows={3}
                        placeholder="What will you cover in this session?"
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                    />
                </div>

                {/* Google Meet note */}
                <div className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2.5 flex items-start gap-2">
                    <FiVideo className="h-4 w-4 text-brand-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-blue-700">
                        A Google Meet link will be automatically generated and shared with both participants.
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
                        <FiCalendar className="h-3.5 w-3.5" />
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
                <div className="rounded-lg bg-slate-50 border border-border px-3 py-2 text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Meeting:</span> {meeting?.title}
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            New Date <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            value={form.meetingDate}
                            min={minDate}
                            onChange={set("meetingDate")}
                            className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            New Start Time <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="time"
                            value={form.startTime}
                            onChange={set("startTime")}
                            className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Duration</label>
                    <select
                        value={form.durationMinutes}
                        onChange={set("durationMinutes")}
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                    >
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="90">1 hour 30 minutes</option>
                        <option value="120">2 hours</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Reason <span className="text-slate-400">(optional)</span>
                    </label>
                    <textarea
                        value={form.reason}
                        onChange={set("reason")}
                        rows={2}
                        placeholder="Let the other participant know why you're rescheduling…"
                        className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
              resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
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
                    <h1 className="text-xl font-bold text-slate-900">Meetings</h1>
                    <p className="mt-0.5 text-sm text-slate-500">
                        Schedule and manage your skill exchange sessions
                    </p>
                </div>
                <Button variant="primary" onClick={() => setScheduleOpen(true)}>
                    <FiPlus className="h-4 w-4" />
                    Schedule Meeting
                </Button>
            </div>

            {/* Stats row */}
            {!loading && (
                <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                        { label: "Upcoming",    value: upcoming.filter(m => m.status === "SCHEDULED").length,    color: "text-brand-600",  bg: "bg-brand-50"  },
                        { label: "Rescheduled", value: upcoming.filter(m => m.status === "RESCHEDULED").length,  color: "text-amber-600",  bg: "bg-amber-50"  },
                        { label: "Completed",   value: history.length,                                            color: "text-green-600",  bg: "bg-green-50"  },
                        { label: "Total",       value: upcoming.length + history.length,                          color: "text-slate-700",  bg: "bg-slate-100" },
                    ].map(({ label, value, color, bg }) => (
                        <div key={label} className={`rounded-xl ${bg} px-4 py-3 text-center`}>
                            <p className={`text-2xl font-bold ${color} tabular-nums`}>{value}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Tab bar */}
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1 mb-5 w-fit">
                {TABS.map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`rounded-lg px-5 py-1.5 text-sm font-medium transition-colors
              ${tab === t
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-500 hover:text-slate-700"
                        }`}
                    >
                        {t}
                        {t === "Upcoming" && upcoming.length > 0 && (
                            <span className="ml-1.5 rounded-full bg-brand-100 text-brand-700 px-1.5 py-0.5 text-xs font-semibold">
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
