import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Link2, Pencil, CheckCircle2, Clock, Monitor, Star, ArrowRight, RefreshCw, Zap, BookOpen,  } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import ProfileImageUpload from "../components/ProfileImageUpload";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import RequestTradeModal from "../components/shared/RequestTradeModal";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { profileService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Constants ─────────────────────────────────────────────────────────────────

const PREFERRED_MODE_OPTIONS = [
    { value: "ONLINE",  label: "Online"         },
    { value: "OFFLINE", label: "Offline"        },
    { value: "BOTH",    label: "Online & Offline" },
];

const MODE_VARIANT = { ONLINE: "green", OFFLINE: "blue", BOTH: "purple" };
const LEVEL_VARIANT = { BEGINNER: "green", INTERMEDIATE: "blue", ADVANCED: "purple" };

// ── Star display ──────────────────────────────────────────────────────────────

function Stars({ value, size = "sm" }) {
    const dim = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i}
                     className={`${dim} ${i <= Math.round(value) ? "text-ember-400" : "text-border"}`}
                     fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
}

// ── Profile completion ────────────────────────────────────────────────────────

function getCompletion(profile) {
    if (!profile) return { pct: 0, checks: [] };
    const checks = [
        { label: "Full name",       done: !!profile.fullName        },
        { label: "Bio",             done: !!profile.bio             },
        { label: "Location",        done: !!profile.location        },
        { label: "Profile photo",   done: !!profile.profileImageUrl },
        { label: "Availability",    done: !!profile.availability    },
        { label: "Preferred mode",  done: !!profile.preferredMode   },
        { label: "LinkedIn",        done: !!profile.linkedinUrl     },
        { label: "Teach a skill",   done: (profile.teachSkills?.length ?? 0) > 0 },
        { label: "Learn a skill",   done: (profile.learnSkills?.length  ?? 0) > 0 },
    ];
    const done = checks.filter((c) => c.done).length;
    return { pct: Math.round((done / checks.length) * 100), checks };
}

function CompletionBar({ pct, checks }) {
    const [open, setOpen] = useState(false);
    const color = pct >= 80 ? "bg-teal-500" : pct >= 50 ? "bg-primary-500" : "bg-ember-500";
    return (
        <Card className="mb-4">
            <button onClick={() => setOpen((v) => !v)} className="w-full text-left">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-ink/75">Profile completion</span>
                    <span className="text-sm font-bold text-ink">{pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-primary-50 overflow-hidden">
                    <div className={`h-2 rounded-full transition-all duration-500 ${color}`}
                         style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-ink/35">
                    {pct === 100
                        ? "Your profile is complete."
                        : `${9 - checks.filter(c => c.done).length} items left — click to see what's missing.`}
                </p>
            </button>
            {open && (
                <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-border">
                    {checks.map((c) => (
                        <div key={c.label} className="flex items-center gap-2 text-xs">
                            <CheckCircle2 className={`h-3.5 w-3.5 flex-shrink-0 ${c.done ? "text-teal-500" : "text-ink/25"}`} />
                            <span className={c.done ? "text-ink/75" : "text-ink/35"}>{c.label}</span>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatPill({ icon: Icon, label, value, color = "slate" }) {
    const colors = {
        slate:  "bg-surface  text-ink/60",
        amber:  "bg-ember-50  text-ember-700",
        green:  "bg-teal-50  text-teal-700",
        brand:  "bg-primary-50  text-primary-700",
    };
    return (
        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 ${colors[color]}`}>
            <Icon className="h-4 w-4 flex-shrink-0" />
            <div>
                <p className="text-xs text-current opacity-70">{label}</p>
                <p className="text-sm font-semibold">{value}</p>
            </div>
        </div>
    );
}

// ── Skill list ────────────────────────────────────────────────────────────────

function SkillList({ skills, type }) {
    if (!skills || skills.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-border p-4 text-center">
                <p className="text-sm text-ink/35">
                    {type === "teach" ? "No teach skills added yet." : "No learn skills added yet."}
                </p>
            </div>
        );
    }
    return (
        <div className="grid gap-2 sm:grid-cols-2">
            {skills.map((s) => (
                <div key={s.id}
                     className="flex items-start gap-3 rounded-xl border border-border bg-surface/50 px-3 py-2.5">
                    {s.imageUrl ? (
                        <img src={s.imageUrl} alt={s.name}
                             className="h-8 w-8 rounded-xl object-cover flex-shrink-0 mt-0.5" />
                    ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-border flex-shrink-0 mt-0.5">
                            {type === "teach"
                                ? <Zap className="h-3.5 w-3.5 text-primary-500" />
                                : <BookOpen className="h-3.5 w-3.5 text-purple-500" />
                            }
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{s.name}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                            {s.level && (
                                <Badge variant={LEVEL_VARIANT[s.level] || "gray"} className="text-[10px] py-0">
                                    {s.level.charAt(0) + s.level.slice(1).toLowerCase()}
                                </Badge>
                            )}
                            {s.category && (
                                <span className="text-[10px] text-ink/35">{s.category}</span>
                            )}
                            {s.experienceInYears != null && (
                                <span className="text-[10px] text-ink/35">
                  {s.experienceInYears} yr{s.experienceInYears !== 1 ? "s" : ""}
                </span>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Profile skeleton ──────────────────────────────────────────────────────────

function ProfileSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="rounded-xl border border-border bg-white overflow-hidden">
                <Skeleton className="h-28 w-full rounded-none" />
                <div className="px-6 pb-6 pt-2 space-y-3">
                    <Skeleton className="h-20 w-20 rounded-full -mt-10" />
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-64" />
                    <div className="grid grid-cols-3 gap-3 pt-2">
                        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
                    </div>
                </div>
            </div>
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
        </div>
    );
}

// ── Edit modal ────────────────────────────────────────────────────────────────

function EditProfileModal({ isOpen, onClose, profile, onSaved }) {
    const [form, setForm]   = useState({});
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (profile && isOpen) {
            setForm({
                fullName:      profile.fullName      || "",
                bio:           profile.bio           || "",
                location:      profile.location      || "",
                linkedinUrl:   profile.linkedinUrl   || "",
                githubUrl:     profile.githubUrl     || "",
                availability:  profile.availability  || "",
                preferredMode: profile.preferredMode || "",
            });
            setErrors({});
        }
    }, [profile, isOpen]);

    function validate() {
        const e = {};
        if (!form.fullName?.trim()) e.fullName = "Full name is required.";
        if (form.fullName?.trim().length < 2) e.fullName = "Full name must be at least 2 characters.";
        if (form.bio?.length > 1000) e.bio = "Bio must not exceed 1000 characters.";
        if (form.location?.length > 150) e.location = "Location must not exceed 150 characters.";
        if (form.availability?.length > 200) e.availability = "Availability must not exceed 200 characters.";
        if (form.linkedinUrl && !/^(https?:\/\/(www\.)?linkedin\.com\/.*)?$/.test(form.linkedinUrl)) {
            e.linkedinUrl = "Must be a valid LinkedIn URL.";
        }
        if (form.githubUrl && !/^(https?:\/\/(www\.)?github\.com\/.*)?$/.test(form.githubUrl)) {
            e.githubUrl = "Must be a valid GitHub URL.";
        }
        return e;
    }

    const set = (k) => (e) => {
        setForm((f) => ({ ...f, [k]: e.target.value }));
        setErrors((err) => ({ ...err, [k]: undefined }));
    };

    async function handleSave() {
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setSaving(true);
        try {
            const payload = {
                fullName:      form.fullName.trim(),
                bio:           form.bio           || undefined,
                location:      form.location      || undefined,
                linkedinUrl:   form.linkedinUrl   || undefined,
                githubUrl:     form.githubUrl     || undefined,
                availability:  form.availability  || undefined,
                preferredMode: form.preferredMode || undefined,
            };
            const updated = await profileService.updateMe(payload);
            toast.success("Profile updated.");
            onSaved(updated);
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    }

    const inputClass = (key) =>
        `w-full rounded-xl border px-3.5 py-2.5 text-sm
     focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors
     ${errors[key] ? "border-red-400 bg-red-50" : "border-border bg-white"}`;

    const charCount = (val, max) => (
        <p className={`mt-1 text-xs text-right ${(val?.length || 0) > max ? "text-red-500" : "text-ink/35"}`}>
            {val?.length || 0}/{max}
        </p>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" size="lg">
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">

                {/* Full name */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Full Name <span className="text-red-500">*</span>
                    </label>
                    <input value={form.fullName || ""} onChange={set("fullName")}
                           placeholder="Your full name" className={inputClass("fullName")} />
                    {errors.fullName && <p className="mt-1.5 text-xs text-red-500">{errors.fullName}</p>}
                </div>

                {/* Bio */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">Bio</label>
                    <textarea value={form.bio || ""} onChange={set("bio")} rows={3}
                              placeholder="Tell others about yourself, your background, and what you're looking for…"
                              className={`${inputClass("bio")} resize-none`} />
                    {errors.bio
                        ? <p className="mt-1 text-xs text-red-500">{errors.bio}</p>
                        : charCount(form.bio, 1000)
                    }
                </div>

                {/* Location */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">Location</label>
                    <input value={form.location || ""} onChange={set("location")}
                           placeholder="e.g. Pune, Maharashtra" className={inputClass("location")} />
                    {errors.location && <p className="mt-1.5 text-xs text-red-500">{errors.location}</p>}
                </div>

                {/* Availability */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">Availability</label>
                    <input value={form.availability || ""} onChange={set("availability")}
                           placeholder="e.g. Weekday evenings 7–10 PM IST, Weekends"
                           className={inputClass("availability")} />
                    {errors.availability
                        ? <p className="mt-1 text-xs text-red-500">{errors.availability}</p>
                        : charCount(form.availability, 200)
                    }
                </div>

                {/* Preferred mode */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                        Preferred Learning Mode
                    </label>
                    <div className="flex gap-2">
                        {PREFERRED_MODE_OPTIONS.map(({ value, label }) => (
                            <button key={value} type="button"
                                    onClick={() => setForm((f) => ({
                                        ...f,
                                        preferredMode: f.preferredMode === value ? "" : value,
                                    }))}
                                    className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors
                  ${form.preferredMode === value
                                        ? "bg-primary-600 text-white border-primary-600"
                                        : "bg-white text-ink/60 border-border hover:border-primary-400"
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* LinkedIn */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">LinkedIn URL</label>
                    <input value={form.linkedinUrl || ""} onChange={set("linkedinUrl")}
                           placeholder="https://linkedin.com/in/username" className={inputClass("linkedinUrl")} />
                    {errors.linkedinUrl && <p className="mt-1.5 text-xs text-red-500">{errors.linkedinUrl}</p>}
                </div>

                {/* GitHub */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">GitHub URL</label>
                    <input value={form.githubUrl || ""} onChange={set("githubUrl")}
                           placeholder="https://github.com/username" className={inputClass("githubUrl")} />
                    {errors.githubUrl && <p className="mt-1.5 text-xs text-red-500">{errors.githubUrl}</p>}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2 sticky bottom-0 bg-white pb-1">
                    <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
                    <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function Profile() {
    const { user: authUser }   = useAuth();
    const { id: paramId }      = useParams();           // undefined on /profile, set on /profile/:id
    const navigate             = useNavigate();

    const isOwnProfile = !paramId || String(paramId) === String(authUser?.id);

    const [profile, setProfile]   = useState(null);
    const [loading, setLoading]   = useState(true);
    const [editOpen, setEditOpen] = useState(false);
    const [tradeOpen, setTradeOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState(null);

    // Load profile — own or another user's
    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const data = isOwnProfile
                    ? await profileService.getMe()
                    : await profileService.getUser(paramId);
                setProfile(data);
                setImageUrl(data.profileImageUrl || null);
            } catch {
                toast.error("Failed to load profile.");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [paramId, isOwnProfile]);

    function handleProfileSaved(updated) {
        setProfile(updated);
        setImageUrl(updated.profileImageUrl || null);
    }

    if (loading) return <AppLayout><ProfileSkeleton /></AppLayout>;
    if (!profile) return (
        <AppLayout>
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="font-semibold text-ink/75">Profile not found.</p>
                <Button variant="secondary" size="sm" className="mt-4" onClick={() => navigate(-1)}>
                    Go back
                </Button>
            </div>
        </AppLayout>
    );

    const { pct, checks } = getCompletion(isOwnProfile ? { ...profile, profileImageUrl: imageUrl } : profile);
    const hasRating = profile.totalRatings > 0;

    return (
        <AppLayout>

            {/* ── Completion bar (own profile only) ─────────────────────────────── */}
            {isOwnProfile && <CompletionBar pct={pct} checks={checks} />}

            {/* ── Header card ───────────────────────────────────────────────────── */}
            <Card className="mb-4 p-0 overflow-hidden">
                {/* Cover */}
                <div className="h-28 bg-gradient-to-r from-primary-700 via-primary-800 to-ink" />

                <div className="px-6 pb-6">
                    {/* Avatar row */}
                    <div className="flex items-end justify-between -mt-10 mb-4">
                        {isOwnProfile ? (
                            <ProfileImageUpload
                                name={profile.fullName}
                                currentUrl={imageUrl}
                                onUpload={(url) => {
                                    setImageUrl(url);
                                    setProfile((p) => ({ ...p, profileImageUrl: url }));
                                }}
                            />
                        ) : (
                            imageUrl ? (
                                <img src={imageUrl} alt={profile.fullName}
                                     className="h-20 w-20 rounded-full object-cover ring-4 ring-white" />
                            ) : (
                                <div className="flex h-20 w-20 items-center justify-center rounded-full
                  ring-4 ring-white bg-primary-100 text-primary-700 text-2xl font-bold">
                                    {profile.fullName?.charAt(0).toUpperCase()}
                                </div>
                            )
                        )}

                        <div className="flex gap-2 pb-1">
                            {isOwnProfile && (
                                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                                    <Pencil className="h-3.5 w-3.5" />
                                    Edit Profile
                                </Button>
                            )}
                            {!isOwnProfile && (
                                <Button variant="primary" size="sm" onClick={() => setTradeOpen(true)}>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                    Request Trade
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Name + bio */}
                    <h1 className="text-xl font-bold text-ink">{profile.fullName}</h1>
                    {profile.bio && (
                        <p className="text-ink/60 text-sm mt-1.5 max-w-xl leading-relaxed">{profile.bio}</p>
                    )}

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                        {profile.location && (
                            <span className="flex items-center gap-1.5 text-sm text-ink/50">
                <MapPin className="h-3.5 w-3.5 text-ink/35" />
                                {profile.location}
              </span>
                        )}
                        {profile.availability && (
                            <span className="flex items-center gap-1.5 text-sm text-ink/50">
                <Clock className="h-3.5 w-3.5 text-ink/35" />
                                {profile.availability}
              </span>
                        )}
                        {profile.preferredMode && (
                            <Badge variant={MODE_VARIANT[profile.preferredMode] || "gray"}>
                                <Monitor className="h-3 w-3 mr-1" />
                                {profile.preferredMode === "BOTH"
                                    ? "Online & Offline"
                                    : profile.preferredMode.charAt(0) + profile.preferredMode.slice(1).toLowerCase()}
                            </Badge>
                        )}
                        {profile.linkedinUrl && (
                            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
                                <Link2 className="h-3.5 w-3.5" />LinkedIn
                            </a>
                        )}
                        {profile.githubUrl && (
                            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
                                <Link2 className="h-3.5 w-3.5" />GitHub
                            </a>
                        )}
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-3 mt-5">
                        <StatPill
                            icon={Star}
                            label="Rating"
                            color="amber"
                            value={hasRating
                                ? `${profile.averageRating.toFixed(1)} (${profile.totalRatings})`
                                : "No ratings yet"}
                        />
                        <StatPill
                            icon={RefreshCw}
                            label="Completed Trades"
                            color="green"
                            value={profile.completedTradesCount ?? 0}
                        />
                        <StatPill
                            icon={Zap}
                            label="Skills Offered"
                            color="brand"
                            value={profile.teachSkills?.length ?? 0}
                        />
                    </div>
                </div>
            </Card>

            {/* ── Rating display ─────────────────────────────────────────────────── */}
            {hasRating && (
                <Card className="mb-4">
                    <div className="flex items-center gap-4">
                        <div className="text-center flex-shrink-0">
                            <p className="text-3xl font-bold text-ink">
                                {profile.averageRating.toFixed(1)}
                            </p>
                            <Stars value={profile.averageRating} size="lg" />
                            <p className="text-xs text-ink/35 mt-1">
                                {profile.totalRatings} review{profile.totalRatings !== 1 ? "s" : ""}
                            </p>
                        </div>
                        <div className="flex-1 space-y-1.5">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = profile.ratingBreakdown?.[star] ?? 0;
                                const pct = profile.totalRatings > 0
                                    ? (count / profile.totalRatings) * 100
                                    : 0;
                                return (
                                    <div key={star} className="flex items-center gap-2">
                                        <span className="text-xs text-ink/50 w-2">{star}</span>
                                        <svg className="h-3 w-3 text-ember-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                        <div className="flex-1 h-1.5 rounded-full bg-primary-50 overflow-hidden">
                                            <div className="h-1.5 rounded-full bg-ember-400 transition-all duration-500"
                                                 style={{ width: `${pct}%` }} />
                                        </div>
                                        <span className="text-xs text-ink/35 w-4 text-right tabular-nums">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </Card>
            )}

            {/* ── Teach skills ───────────────────────────────────────────────────── */}
            <Card className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary-600">
                        <Zap className="h-3.5 w-3.5 text-white" />
                    </div>
                    <h2 className="text-sm font-semibold text-ink">Skills I Can Teach</h2>
                    <span className="text-xs text-ink/35">({profile.teachSkills?.length ?? 0})</span>
                </div>
                <SkillList skills={profile.teachSkills} type="teach" />
            </Card>

            {/* ── Learn skills ───────────────────────────────────────────────────── */}
            <Card>
                <div className="flex items-center gap-2 mb-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-600">
                        <BookOpen className="h-3.5 w-3.5 text-white" />
                    </div>
                    <h2 className="text-sm font-semibold text-ink">Skills I Want to Learn</h2>
                    <span className="text-xs text-ink/35">({profile.learnSkills?.length ?? 0})</span>
                </div>
                <SkillList skills={profile.learnSkills} type="learn" />
            </Card>

            {/* ── Edit modal ─────────────────────────────────────────────────────── */}
            {isOwnProfile && (
                <EditProfileModal
                    isOpen={editOpen}
                    onClose={() => setEditOpen(false)}
                    profile={profile}
                    onSaved={handleProfileSaved}
                />
            )}

            {/* ── Request trade modal ───────────────────────────────────────────── */}
            {!isOwnProfile && (
                <RequestTradeModal
                    isOpen={tradeOpen}
                    onClose={() => setTradeOpen(false)}
                    receiver={profile}
                    onSent={() => navigate("/trades")}
                />
            )}
        </AppLayout>
    );
}
