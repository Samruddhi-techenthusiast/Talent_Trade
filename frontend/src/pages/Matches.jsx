import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ArrowRight, MapPin, Clock, Zap, BookOpen, Star,  } from "lucide-react";
import AppLayout from "../components/shared/AppLayout";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Avatar from "../components/ui/Avatar";
import { Skeleton } from "../components/ui/Loader";
import { matchesService, tradesService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function MatchesSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-white p-5 space-y-4">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-11 w-11 rounded-full" />
                        <div className="space-y-1.5 flex-1">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-6 w-12 rounded-full" />
                    </div>
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-9 w-full rounded-xl" />
                </div>
            ))}
        </div>
    );
}

// ── Match score badge variant ─────────────────────────────────────────────────
function scoreBadge(score) {
    if (score >= 100) return "green";
    if (score >= 50)  return "blue";
    return "gray";
}

// ── Single match card ─────────────────────────────────────────────────────────
function MatchCard({ match, onSendTrade }) {
    const {
        userName,
        matchingScore,
        matchedTeachSkills = [],  // candidate CAN TEACH → I want to LEARN
        matchedLearnSkills = [],  // candidate WANTS TO LEARN → I can TEACH
        location,
        profileImageUrl,
        availability,
    } = match;

    return (
        <div className="group rounded-xl border border-border bg-white p-5 flex flex-col gap-4
      hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">

            {/* Header — avatar + name + score */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    {profileImageUrl ? (
                        <img src={profileImageUrl} alt={userName}
                             className="h-11 w-11 rounded-full object-cover flex-shrink-0" />
                    ) : (
                        <Avatar name={userName} size="md" />
                    )}
                    <div className="min-w-0">
                        <p className="font-semibold text-ink text-sm truncate">{userName}</p>
                        {location && (
                            <p className="flex items-center gap-1 text-xs text-ink/35 mt-0.5">
                                <MapPin className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">{location}</span>
                            </p>
                        )}
                    </div>
                </div>
                <Badge variant={scoreBadge(matchingScore)} className="flex-shrink-0 text-xs">
                    {matchingScore} pts
                </Badge>
            </div>

            {/* They can teach you */}
            {matchedTeachSkills.length > 0 && (
                <div className="rounded-xl bg-secondary-50 border border-secondary-100 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide
            text-secondary-700 mb-1.5">
                        <Zap className="h-3 w-3" />
                        They can teach you
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {matchedTeachSkills.slice(0, 3).map((s) => (
                            <span key={s.id}
                                  className="rounded-lg bg-white border border-secondary-200 px-2 py-0.5
                  text-xs font-medium text-secondary-700">
                {s.name}
              </span>
                        ))}
                        {matchedTeachSkills.length > 3 && (
                            <span className="text-xs text-secondary-500 self-center">
                +{matchedTeachSkills.length - 3}
              </span>
                        )}
                    </div>
                </div>
            )}

            {/* They want to learn from you */}
            {matchedLearnSkills.length > 0 && (
                <div className="rounded-xl bg-primary-50 border border-primary-100 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide
            text-primary-700 mb-1.5">
                        <BookOpen className="h-3 w-3" />
                        Wants to learn from you
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {matchedLearnSkills.slice(0, 3).map((s) => (
                            <span key={s.id}
                                  className="rounded-lg bg-white border border-primary-200 px-2 py-0.5
                  text-xs font-medium text-primary-700">
                {s.name}
              </span>
                        ))}
                        {matchedLearnSkills.length > 3 && (
                            <span className="text-xs text-primary-500 self-center">
                +{matchedLearnSkills.length - 3}
              </span>
                        )}
                    </div>
                </div>
            )}

            {/* Availability */}
            {availability && (
                <p className="flex items-center gap-1.5 text-xs text-ink/50">
                    <Clock className="h-3 w-3 text-ink/35 flex-shrink-0" />
                    {availability}
                </p>
            )}

            {/* CTA */}
            <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onSendTrade(match)}
                className="mt-auto"
            >
                <ArrowRight className="h-3.5 w-3.5" />
                Send Trade Request
            </Button>
        </div>
    );
}

// ── Send trade modal ──────────────────────────────────────────────────────────
function SendTradeModal({ isOpen, onClose, selectedUser }) {
    const [mySkills, setMySkills]   = useState([]);
    const [form, setForm]           = useState({ offeredSkillId: "", requestedSkillId: "", message: "" });
    const [sending, setSending]     = useState(false);

    // The candidate's own TEACH skills that overlap with what I want to learn —
    // these are the only valid values for requestedSkillId (the backend requires
    // the requested skill to belong to the receiver).
    const theirTeachSkills = selectedUser?.matchedTeachSkills || [];

    useEffect(() => {
        if (!isOpen) return;
        setForm({ offeredSkillId: "", requestedSkillId: "", message: "" });
        skillsService.getMySkills()
            .then((skills) => setMySkills(skills.filter((s) => s.skillType === "TEACH")))
            .catch(() => toast.error("Failed to load your skills."));
    }, [isOpen]);

    async function handleSend() {
        if (!form.offeredSkillId)   { toast.error("Please select a skill to offer.");            return; }
        if (!form.requestedSkillId) { toast.error("Please select a skill you want in return.");  return; }
        setSending(true);
        try {
            await tradesService.sendTrade({
                receiverId:       selectedUser.userId,
                offeredSkillId:   Number(form.offeredSkillId),
                requestedSkillId: Number(form.requestedSkillId),
                message:          form.message,
            });
            toast.success("Trade request sent.");
            onClose();
        } catch (e) {
            toast.error(e.response?.data?.message || "Failed to send request.");
        } finally {
            setSending(false);
        }
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Send Trade Request to ${selectedUser?.userName}`}
        >
            <div className="space-y-4">
                {/* Skill to offer */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Skill I'll offer <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={form.offeredSkillId}
                        onChange={(e) => setForm((f) => ({ ...f, offeredSkillId: e.target.value }))}
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30
              focus:border-primary-500"
                    >
                        <option value="">Select one of your teach skills</option>
                        {mySkills.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                {/* Skill I want in return — must be one of THEIR teach skills */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Skill I want in return <span className="text-red-500">*</span>
                    </label>
                    {theirTeachSkills.length === 0 ? (
                        <p className="rounded-xl bg-ember-50 border border-ember-200 px-3.5 py-2.5 text-xs text-ember-800">
                            No overlapping skills found for this match — try adjusting your learn list.
                        </p>
                    ) : (
                        <select
                            value={form.requestedSkillId}
                            onChange={(e) => setForm((f) => ({ ...f, requestedSkillId: e.target.value }))}
                            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
                  bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30
                  focus:border-primary-500"
                        >
                            <option value="">Select a skill they can teach you</option>
                            {theirTeachSkills.map((s) => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Message */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Message <span className="text-ink/35">(optional)</span>
                    </label>
                    <textarea
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        rows={3}
                        placeholder="Introduce yourself and explain what you'd like to trade…"
                        className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm
              resize-none focus:outline-none focus:ring-2 focus:ring-primary-500/30
              focus:border-primary-500"
                    />
                </div>

                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
                    <Button variant="primary" fullWidth loading={sending} onClick={handleSend}>
                        Send Request
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Matches() {
    const navigate = useNavigate();

    const [matches, setMatches]       = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState(null);
    const [modal, setModal]           = useState(false);
    const [selectedUser, setSelected] = useState(null);

    useEffect(() => {
        matchesService.getRecommendations()
            .then(setMatches)
            .catch(() => setError("Failed to load matches. Please try again."))
            .finally(() => setLoading(false));
    }, []);

    function openModal(match) {
        setSelected(match);
        setModal(true);
    }

    return (
        <AppLayout>
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-xl font-bold text-ink">Skill Matches</h1>
                <p className="mt-0.5 text-sm text-ink/50">
                    {!loading && !error && `${matches.length} ${matches.length === 1 ? "person" : "people"} matched with your skills`}
                </p>
            </div>

            {/* States */}
            {loading && <MatchesSkeleton />}

            {error && (
                <div className="flex flex-col items-center justify-center rounded-xl border
          border-red-200 bg-red-50 py-12 px-6 text-center">
                    <p className="text-sm font-medium text-red-700">{error}</p>
                    <Button variant="secondary" size="sm" className="mt-4"
                            onClick={() => { setError(null); setLoading(true); matchesService.getRecommendations().then(setMatches).catch(() => setError("Failed to load matches.")).finally(() => setLoading(false)); }}>
                        Retry
                    </Button>
                </div>
            )}

            {!loading && !error && matches.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border
          border-dashed border-border bg-white py-16 px-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 mb-4">
                        <Users className="h-6 w-6 text-ink/35" />
                    </div>
                    <p className="font-semibold text-ink/75">No matches found</p>
                    <p className="text-sm text-ink/35 mt-1 max-w-xs">
                        Add teach and learn skills to your profile so we can find people to trade with.
                    </p>
                    <Button variant="primary" size="sm" className="mt-5"
                            onClick={() => navigate("/skills")}>
                        <ArrowRight className="h-3.5 w-3.5" />
                        Add skills now
                    </Button>
                </div>
            )}

            {!loading && !error && matches.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {matches.map((m) => (
                        <MatchCard key={m.userId} match={m} onSendTrade={openModal} />
                    ))}
                </div>
            )}

            {/* Modal */}
            {selectedUser && (
                <SendTradeModal
                    isOpen={modal}
                    onClose={() => setModal(false)}
                    selectedUser={selectedUser}
                />
            )}
        </AppLayout>
    );
}
