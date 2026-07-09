import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import ProfileImageUpload from "../components/ProfileImageUpload";   // ← NEW
import { PageLoader } from "../components/ui/Loader";
import { profileService, ratingsService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

function Stars({ value }) {
  return (
      <span className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
          <span key={i} className={i <= Math.round(value) ? "text-amber-400" : "text-slate-200"}>★</span>
      ))}
    </span>
  );
}

export default function Profile() {
  const { user: authUser } = useAuth();
  const [profile, setProfile]     = useState(null);
  const [skills, setSkills]       = useState([]);
  const [rating, setRating]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [editOpen, setEditOpen]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [form, setForm]           = useState({});

  // Track profile image URL locally so the avatar updates immediately
  // after upload without waiting for a full profile refetch.
  const [profileImageUrl, setProfileImageUrl] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [p, s] = await Promise.all([profileService.getMe(), skillsService.getMySkills()]);
        setProfile(p);
        setProfileImageUrl(p.profileImageUrl || null);   // ← initialise local image state
        setSkills(s);
        setForm({ fullName: p.fullName, bio: p.bio || "", location: p.location || "", linkedinUrl: p.linkedinUrl || "", githubUrl: p.githubUrl || "" });
        if (p.id) ratingsService.getAvgRating(p.id).then(setRating).catch(() => {});
      } catch { toast.error("Failed to load profile."); }
      finally { setLoading(false); }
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
    } catch { toast.error("Failed to update profile."); }
    finally { setSaving(false); }
  }

  if (loading) return <AppLayout><PageLoader /></AppLayout>;

  const teach = skills.filter(s => s.skillType === "TEACH");
  const learn  = skills.filter(s => s.skillType === "LEARN");

  return (
      <AppLayout>
        {/* Header card */}
        <Card className="mb-5 p-0 overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-brand-600 to-brand-700" />
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-10 mb-4">
              {/* ── UPDATED: replaced static Avatar with upload-capable component ── */}
              <ProfileImageUpload
                  name={profile?.fullName}
                  currentUrl={profileImageUrl}
                  onUpload={(newUrl) => setProfileImageUrl(newUrl)}
              />
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                Edit Profile
              </Button>
            </div>

            <h1 className="text-xl font-bold text-slate-900">{profile?.fullName}</h1>
            {profile?.bio && <p className="text-slate-600 text-sm mt-1 max-w-xl">{profile.bio}</p>}

            <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
              {profile?.location   && <span>📍 {profile.location}</span>}
              {profile?.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">LinkedIn ↗</a>}
              {profile?.githubUrl  && <a href={profile.githubUrl}   target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">GitHub ↗</a>}
            </div>

            {rating?.totalRatings > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <Stars value={rating.averageRating} />
                  <span className="text-sm font-medium text-slate-700">{rating.averageRating.toFixed(1)}</span>
                  <span className="text-sm text-slate-400">({rating.totalRatings} review{rating.totalRatings !== 1 ? "s" : ""})</span>
                </div>
            )}
          </div>
        </Card>

        {/* Skills sections */}
        <Card className="mb-4">
          <h2 className="font-semibold text-slate-900 mb-3">Skills I Can Teach</h2>
          {teach.length === 0
              ? <p className="text-sm text-slate-400">No teach skills added yet.</p>
              : <div className="flex flex-wrap gap-2">{teach.map(s => <Badge key={s.id} variant="blue">{s.name}</Badge>)}</div>
          }
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-900 mb-3">Skills I Want to Learn</h2>
          {learn.length === 0
              ? <p className="text-sm text-slate-400">No learn skills added yet.</p>
              : <div className="flex flex-wrap gap-2">{learn.map(s => <Badge key={s.id} variant="amber">{s.name}</Badge>)}</div>
          }
        </Card>

        {/* Edit modal */}
        <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
          <div className="space-y-4">
            {[
              { key: "fullName",    label: "Full Name"    },
              { key: "location",    label: "Location",    placeholder: "Pune, Maharashtra" },
              { key: "linkedinUrl", label: "LinkedIn URL" },
              { key: "githubUrl",   label: "GitHub URL"  },
            ].map(({ key, label, placeholder = "" }) => (
                <div key={key}>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
                  <input
                      value={form[key] || ""}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  />
                </div>
            ))}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                  value={form.bio || ""}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" fullWidth onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button variant="primary"   fullWidth loading={saving} onClick={handleSave}>Save Changes</Button>
            </div>
          </div>
        </Modal>
      </AppLayout>
  );
}
