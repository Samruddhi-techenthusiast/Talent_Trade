import { useState, useEffect } from "react";
import AppLayout from "../components/shared/AppLayout";
import UserCard from "../components/shared/UserCard";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { PageLoader } from "../components/ui/Loader";
import { matchesService, tradesService, skillsService } from "../services/apiService";
import { toast } from "react-toastify";

export default function Matches() {
  const [matches, setMatches]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [mySkills, setMySkills] = useState([]);
  const [modal, setModal]       = useState(false);
  const [selected, setSelected] = useState(null);
  const [sending, setSending]   = useState(false);
  const [form, setForm]         = useState({ offeredSkillId:"", requestedSkillName:"", message:"" });

  useEffect(() => {
    async function load() {
      try {
        const [m, s] = await Promise.all([matchesService.getRecommendations(), skillsService.getMySkills()]);
        setMatches(m);
        setMySkills(s.filter(sk=>sk.skillType==="TEACH"));
      } catch { toast.error("Failed to load matches."); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  function openModal(user) { setSelected(user); setForm({ offeredSkillId:"", requestedSkillName:"", message:"" }); setModal(true); }

  async function handleSend() {
    if (!form.offeredSkillId) { toast.error("Please select a skill to offer."); return; }
    setSending(true);
    try {
      await tradesService.sendTrade({
        receiverId: selected.userId,
        offeredSkillId: Number(form.offeredSkillId),
        requestedSkillId: Number(form.requestedSkillId || form.offeredSkillId),
        message: form.message,
      });
      toast.success("Trade request sent!");
      setModal(false);
    } catch (e) { toast.error(e.response?.data?.message || "Failed to send request."); }
    finally { setSending(false); }
  }

  return (
    <AppLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900">Skill Matches</h1>
        <p className="text-sm text-slate-500 mt-0.5">{matches.length} people matched with your skills</p>
      </div>

      {loading ? <PageLoader /> : matches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <p className="text-4xl mb-3">✦</p>
          <p className="font-semibold text-slate-700">No matches yet</p>
          <p className="text-sm text-slate-400 mt-1">Add teach and learn skills to find trade partners.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map(m=><UserCard key={m.userId} user={m} onSendTrade={openModal} />)}
        </div>
      )}

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={`Send Trade to ${selected?.userName}`}>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">I'll offer (my skill) *</label>
            <select value={form.offeredSkillId} onChange={e=>setForm(f=>({...f,offeredSkillId:e.target.value}))}
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30">
              <option value="">Select a skill you teach</option>
              {mySkills.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Message (optional)</label>
            <textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} rows={3}
              placeholder="Introduce yourself and explain the trade…"
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
          </div>
          {selected?.matchedTeachSkills?.length > 0 && (
            <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              <p className="font-medium mb-1">They can teach:</p>
              <p className="text-slate-500">{selected.matchedTeachSkills.join(", ")}</p>
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" fullWidth onClick={()=>setModal(false)}>Cancel</Button>
            <Button variant="primary" fullWidth loading={sending} onClick={handleSend}>Send Request</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
