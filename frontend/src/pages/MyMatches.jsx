import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Clock, CheckCircle2, XCircle, Ban, ArrowLeftRight,
    Video, ExternalLink, Star, UserCheck,
} from "lucide-react";
import AppLayout from "../components/shared/AppLayout";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import { Skeleton } from "../components/ui/Loader";
import { matchesService } from "../services/apiService";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const STATUS_CONFIG = {
    PENDING:   { label: "Pending",   variant: "amber", Icon: Clock       },
    ACCEPTED:  { label: "Accepted",  variant: "green",  Icon: CheckCircle2 },
    REJECTED:  { label: "Rejected",  variant: "red",   Icon: XCircle     },
    COMPLETED: { label: "Completed", variant: "blue",  Icon: CheckCircle2 },
    CANCELLED: { label: "Cancelled", variant: "gray",  Icon: Ban         },
};

function MatchCard({ match, currentUserId, navigate }) {
    const {
        matchId, senderId, senderName, receiverId, receiverName,
        offeredSkill, requestedSkill, status, meetingLink,
        hasRated, createdAt,
    } = match;

    const cfg = STATUS_CONFIG[status] || { label: status, variant: "gray", Icon: Clock };
    const StatusIcon = cfg.Icon;
    const isSender = senderId === currentUserId;
    const otherName = isSender ? receiverName : senderName;

    // Only ever show the join button when the backend actually gave us a link —
    // never render a button that points nowhere.
    const canJoinMeeting = Boolean(meetingLink);

    return (
        <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Avatar name={otherName} size="sm" />
                    <div>
                        <p className="text-sm font-semibold text-ink">{otherName}</p>
                        <p className="text-xs text-ink/40">
                            {isSender ? "You sent" : "Received from them"} ·{" "}
                            {createdAt ? new Date(createdAt).toLocaleDateString() : ""}
                        </p>
                    </div>
                </div>
                <Badge variant={cfg.variant} className="flex items-center gap-1.5">
                    <StatusIcon className="h-3 w-3" strokeWidth={2.5} />
                    {cfg.label}
                </Badge>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary-50 via-white to-ember-50 border border-border px-4 py-3">
                <div className="flex-1 text-center">
                    <p className="text-[10px] font-semibold text-primary-600/70 uppercase tracking-wider mb-1">Offering</p>
                    <p className="text-sm font-semibold text-ink truncate">{offeredSkill}</p>
                </div>
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white border border-border shadow-sm">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-primary-500" strokeWidth={2.25} />
                </div>
                <div className="flex-1 text-center">
                    <p className="text-[10px] font-semibold text-ember-600/80 uppercase tracking-wider mb-1">For</p>
                    <p className="text-sm font-semibold text-ink truncate">{requestedSkill}</p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {canJoinMeeting && (
                    <a
                        href={meetingLink}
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

                {status === "COMPLETED" && (
                    hasRated ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                <Star className="h-3.5 w-3.5 fill-teal-500 text-teal-500" strokeWidth={0} />
                    Rated
              </span>
                    ) : (
                        <button
                            onClick={() => navigate("/trades")}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5
                  text-xs font-semibold text-ink/70 hover:bg-surface transition-colors"
                        >
                            <Star className="h-3.5 w-3.5" />
                            Rate this trade
                        </button>
                    )
                )}
            </div>
        </Card>
    );
}

export default function MyMatches() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [matches, setMatches] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState(false);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(false);
        matchesService.getMyMatches()
            .then((data) => { if (!cancelled) setMatches(data); })
            .catch(() => {
                if (cancelled) return;
                setError(true);
                toast.error("Failed to load your matches.");
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

    return (
        <AppLayout>
            <div className="mx-auto max-w-4xl">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
                        <UserCheck className="h-5 w-5" strokeWidth={2} />
                    </div>
                    <div>
                        <h1 className="font-display text-xl font-bold text-ink">My Matches</h1>
                        <p className="text-sm text-ink/45">
                            Every trade relationship you're part of, with meeting links and rating status in one place.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
                    </div>
                ) : error ? (
                    <Card className="py-16 text-center text-sm text-ink/35">
                        Something went wrong loading your matches. Please try again later.
                    </Card>
                ) : !matches || matches.length === 0 ? (
                    <Card className="py-16 text-center text-sm text-ink/35">
                        No matches yet — send a trade request from the Matches page to get started.
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {matches.map((m) => (
                            <MatchCard key={m.matchId} match={m} currentUserId={user?.id} navigate={navigate} />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
