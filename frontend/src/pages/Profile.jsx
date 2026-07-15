import { useState, useEffect } from "react";
import {
  FiMapPin,
  FiLinkedin,
  FiGithub,
  FiEdit2,
  FiCheckCircle,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import ProfileImageUpload from "../components/ProfileImageUpload";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { profileService, ratingsService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Star display ──────────────────────────────────────────────────────────────
function StarRow({ value }) {
  return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
            <svg
                key={i}
                className={`h-4 w-4 ${i <= Math.round(value) ? "text-amber-400" : "text-slate-200"}`}
                fill="currentColor"
                viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
      </div>
  );
}

// ── Profile completion calculator ──────────────────────────────────────────────
function getCompletion(profile, skills) {
  const checks = [
    { label: "Full name",       done: !!profile?.fullName },
    { label: "Bio",             done: !!profile?.bio },
    { label: "Location",        done: !!profile?.location },
    { label: "Profile photo",   done: !!profile?.profileImageUrl },
    { label: "LinkedIn URL",    done: !!profile?.linkedinUrl },
    { label: "GitHub URL",      done: !!profile?.githubUrl },
    { label: "Teach skill",     done: skills.some((s) => s.skillType === "TEACH") },
    { label: "Learn skill",     done: skills.some((s) => s.skillType === "LEARN") },
  ];
  const done = checks.filter((c) => c.done).length;
  return { pct: Math.round((done / checks.length) * 100), checks };
}

// ── Completion bar ─────────────────────────────────────────────────────────────
function CompletionBar({ pct, checks }) {
  const [open, setOpen] = useState(false);
  const color = pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-brand-500" : "bg-amber-500";

  return (
      <Card className="mb-4">
        <button
            onClick={() => setOpen((v) => !v)}
            className="w-full text-left"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">Profile completion</span>
            <span className="text-sm font-bold text-slate-900">{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
                className={`h-2 rounded-full transition-all duration-500 ${color}`}
                style={{ width: `${pct}%` }}
            />
          </div>
        </button>

        {open && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {checks.map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-xs">
                    <FiCheckCircle
                        className={`h-3.5 w-3.5 flex-shrink-0 ${
                            c.done ? "text-green-500" : "text-slate-300"
                        }`}
                    />
                    <span className={c.done ? "text-slate-700" : "text-slate-400"}>{c.label}</span>
                  </div>
              ))}
            </div>
        )}
      </Card>
  );
}

// ── Skeleton ───────────────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-white overflow-hidden">
          <Skeleton className="h-28 w-full rounded-none" />
          <div className="px-6 pb-6 pt-2">
            <Skeleton className="h-20 w-20 rounded-full -mt-10 mb-4 ring-4 ring-white" />
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Profile() {
  const { user: authUser } = useAuth();

  const [profile, setProfile]     = useState(null);
  const [skills, setSkills]       = useState([]);
  const [rating, setRating]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [editOpen, setEditOpen]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [form, setForm]           = useState({});
  const [imageUrl, setImageUrl]   = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [p, s] = await Promise.all([
          profileService.getMe(),
          skillsService.getMySkills(),
        ]);
        setProfile(p);
        setSkills(s);
        setImageUrl(p.profileImageUrl || null);
        setForm({
          fullName:    p.fullName,
          bio:         p.bio         || "",
          location:    p.location    || "",
          linkedinUrl: p.linkedinUrl || "",
          githubUrl:   p.githubUrl   || "",
        });
        if (p.id) {
          ratingsService.getAvgRating(p.id).then(setRating).catch(() => {});
        }
      } catch {
        toast.error("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await profileService.updateMe(form);
      setProfile(updated);
      setEditOpen(false);
      toast.success("Profile updated.");
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <AppLayout><ProfileSkeleton /></AppLayout>;

  const teach = skills.filter((s) => s.skillType === "TEACH");
  const learn = skills.filter((s) => s.skillType === "LEARN");
  const { pct, checks } = getCompletion({ ...profile, profileImageUrl: imageUrl }, skills);

  return (
      <AppLayout>
        {/* Profile completion */}
        <CompletionBar pct={pct} checks={checks} />

        {/* Header card */}
        <Card className="mb-4 p-0 overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-brand-600 to-brand-700" />
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-10 mb-4">
              <ProfileImageUpload
                  name={profile?.fullName}
                  currentUrl={imageUrl}
                  onUpload={(url) => {
                    setImageUrl(url);
                    setProfile((p) => ({ ...p, profileImageUrl: url }));
                  }}
              />
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <FiEdit2 className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </div>

            <h1 className="text-xl font-bold text-slate-900">{profile?.fullName}</h1>

            {profile?.bio && (
                <p className="text-slate-600 text-sm mt-1 max-w-xl leading-relaxed">
                  {profile.bio}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-3">
              {profile?.location && (
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                <FiMapPin className="h-3.5 w-3.5 text-slate-400" />
                    {profile.location}
              </span>
              )}
              {profile?.linkedinUrl && (
                  <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-brand-600 hover:underline"
                  >
                    <FiLinkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
              )}
              {profile?.githubUrl && (
                  <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-brand-600 hover:underline"
                  >
                    <FiGithub className="h-3.5 w-3.5" />
                    GitHub
                  </a>
              )}
            </div>

            {rating?.totalRatings > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <StarRow value={rating.averageRating} />
                  <span className="text-sm font-semibold text-slate-700">
                {rating.averageRating.toFixed(1)}
              </span>
                  <span className="text-sm text-slate-400">
                ({rating.totalRatings} review{rating.totalRatings !== 1 ? "s" : ""})
              </span>
                </div>
            )}
          </div>
        </Card>

        {/* Teach skills */}
        <Card className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Skills I Can Teach</h2>
          {teach.length === 0 ? (
              <p className="text-sm text-slate-400">No teach skills added yet.</p>
          ) : (
              <div className="flex flex-wrap gap-2">
                {teach.map((s) => (
                    <Badge key={s.id} variant="blue">{s.name}</Badge>
                ))}
              </div>
          )}
        </Card>

        {/* Learn skills */}
        <Card>
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Skills I Want to Learn</h2>
          {learn.length === 0 ? (
              <p className="text-sm text-slate-400">No learn skills added yet.</p>
          ) : (
              <div className="flex flex-wrap gap-2">
                {learn.map((s) => (
                    <Badge key={s.id} variant="amber">{s.name}</Badge>
                ))}
              </div>
          )}
        </Card>

        {/* Edit modal */}
        <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
          <div className="space-y-4">
            {[
              { key: "fullName",    label: "Full Name",    placeholder: "" },
              { key: "location",    label: "Location",     placeholder: "Pune, Maharashtra" },
              { key: "linkedinUrl", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/..." },
              { key: "githubUrl",   label: "GitHub URL",   placeholder: "https://github.com/..." },
            ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
                  <input
                      value={form[key] || ""}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                  focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  />
                </div>
            ))}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                  value={form.bio || ""}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  placeholder="Tell others about yourself…"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" fullWidth onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>Save Changes</Button>
            </div>
          </div>
        </Modal>
      </AppLayout>
  );
}
