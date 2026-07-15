import { useState, useEffect } from "react";
import { FiUsers, FiArrowRight } from "react-icons/fi";
import AppLayout from "../components/shared/AppLayout";
import UserCard from "../components/shared/UserCard";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { matchesService, tradesService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function MatchesSkeleton() {
  return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-white p-5 space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
        ))}
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Matches() {
  const [matches, setMatches]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [mySkills, setMySkills]   = useState([]);
  const [modal, setModal]         = useState(false);
  const [selected, setSelected]   = useState(null);
  const [sending, setSending]     = useState(false);
  const [form, setForm]           = useState({ offeredSkillId: "", message: "" });

  useEffect(() => {
    async function load() {
      try {
        const [m, s] = await Promise.all([
          matchesService.getRecommendations(),
          skillsService.getMySkills(),
        ]);
        setMatches(m);
        setMySkills(s.filter((sk) => sk.skillType === "TEACH"));
      } catch {
        toast.error("Failed to load matches.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function openModal(user) {
    setSelected(user);
    setForm({ offeredSkillId: "", message: "" });
    setModal(true);
  }

  async function handleSend() {
    if (!form.offeredSkillId) {
      toast.error("Please select a skill to offer.");
      return;
    }
    setSending(true);
    try {
      await tradesService.sendTrade({
        receiverId: selected.userId,
        offeredSkillId: Number(form.offeredSkillId),
        requestedSkillId: Number(form.offeredSkillId),
        message: form.message,
      });
      toast.success("Trade request sent.");
      setModal(false);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to send request.");
    } finally {
      setSending(false);
    }
  }

  return (
      <AppLayout>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">Skill Matches</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {matches.length} {matches.length === 1 ? "person" : "people"} matched with your skills
          </p>
        </div>

        {/* Content */}
        {loading ? (
            <MatchesSkeleton />
        ) : matches.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white py-16 px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                <FiUsers className="h-6 w-6 text-slate-400" />
              </div>
              <p className="font-semibold text-slate-700">No matches found</p>
              <p className="text-sm text-slate-400 mt-1 max-w-xs">
                Add teach and learn skills to your profile so we can find people to trade with.
              </p>
              <a
                  href="/skills"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600
              px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
              >
                Add skills
                <FiArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
        ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((m) => (
                  <UserCard key={m.userId} user={m} onSendTrade={openModal} />
              ))}
            </div>
        )}

        {/* Send trade modal */}
        <Modal
            isOpen={modal}
            onClose={() => setModal(false)}
            title={`Send Trade Request to ${selected?.userName}`}
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Skill I'll offer <span className="text-red-500">*</span>
              </label>
              <select
                  value={form.offeredSkillId}
                  onChange={(e) => setForm((f) => ({ ...f, offeredSkillId: e.target.value }))}
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              >
                <option value="">Select one of your teach skills</option>
                {mySkills.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Message <span className="text-slate-400">(optional)</span>
              </label>
              <textarea
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  rows={3}
                  placeholder="Introduce yourself and explain what you'd like to trade…"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            {selected?.matchedTeachSkills?.length > 0 && (
                <div className="rounded-lg bg-slate-50 border border-border px-4 py-3 text-sm">
                  <p className="font-medium text-slate-700 mb-1">They can teach you:</p>
                  <p className="text-slate-500">{selected.matchedTeachSkills.join(", ")}</p>
                </div>
            )}

            <div className="flex gap-3 pt-1">
              <Button variant="secondary" fullWidth onClick={() => setModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" fullWidth loading={sending} onClick={handleSend}>
                Send Request
              </Button>
            </div>
          </div>
        </Modal>
      </AppLayout>
  );
}
