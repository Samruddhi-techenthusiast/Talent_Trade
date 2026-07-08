import { useState, useEffect } from "react";
import AppLayout from "../components/shared/AppLayout";
import SkillCard from "../components/shared/SkillCard";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { PageLoader } from "../components/ui/Loader";
import { skillsService } from "../services/apiService";
import { toast } from "react-toastify";

const EMPTY = { name:"", category:"", level:"BEGINNER", skillType:"TEACH", experienceInYears:0, description:"" };

function Section({ title, icon, skills, onEdit, onDelete, deletingId }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
        <span>{icon}</span>{title} <span className="font-normal">({skills.length})</span>
      </h2>
      {skills.length === 0
        ? <div className="rounded-xl border border-dashed border-border bg-white p-6 text-center text-sm text-slate-400">No {title.toLowerCase()} added yet.</div>
        : <div className="space-y-3">{skills.map(s=><SkillCard key={s.id} skill={s} onEdit={onEdit} onDelete={onDelete} loading={deletingId===s.id} />)}</div>
      }
    </div>
  );
}

export default function Skills() {
  const [skills, setSkills]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [form, setForm]             = useState(EMPTY);
  const [editId, setEditId]         = useState(null);
  const [saving, setSaving]         = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetch(); }, []);

  async function fetch() {
    try { setSkills(await skillsService.getMySkills()); }
    catch { toast.error("Failed to load skills."); }
    finally { setLoading(false); }
  }

  function openAdd() { setForm(EMPTY); setEditId(null); setModalOpen(true); }
  function openEdit(s) { setForm({ name:s.name, category:s.category||"", level:s.level, skillType:s.skillType, experienceInYears:s.experienceInYears, description:s.description||"" }); setEditId(s.id); setModalOpen(true); }

  async function handleSave() {
    if (!form.name.trim()) { toast.error("Skill name is required."); return; }
    setSaving(true);
    try {
      if (editId) { await skillsService.updateSkill(editId, form); toast.success("Skill updated."); }
      else         { await skillsService.addSkill(form);            toast.success("Skill added."); }
      setModalOpen(false); await fetch();
    } catch (e) { toast.error(e.response?.data?.message || "Failed to save."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try { await skillsService.deleteSkill(id); toast.success("Skill deleted."); setSkills(p=>p.filter(s=>s.id!==id)); }
    catch { toast.error("Failed to delete."); }
    finally { setDeletingId(null); }
  }

  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  return (
    <AppLayout>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Skills</h1>
          <p className="text-sm text-slate-500 mt-0.5">{skills.length} skill{skills.length!==1?"s":""} registered</p>
        </div>
        <Button variant="primary" onClick={openAdd}>+ Add Skill</Button>
      </div>

      {loading ? <PageLoader /> : (
        <div className="space-y-6">
          <Section title="Skills I Can Teach" icon="⚡" skills={skills.filter(s=>s.skillType==="TEACH")} onEdit={openEdit} onDelete={handleDelete} deletingId={deletingId} />
          <Section title="Skills I Want to Learn" icon="📖" skills={skills.filter(s=>s.skillType==="LEARN")} onEdit={openEdit} onDelete={handleDelete} deletingId={deletingId} />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title={editId?"Edit Skill":"Add Skill"}>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Skill Name *</label>
            <input value={form.name} onChange={set("name")} placeholder="e.g. React, Python, Guitar"
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
            <input value={form.category} onChange={set("category")} placeholder="e.g. Programming, Design, Music"
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Type</label>
              <select value={form.skillType} onChange={set("skillType")}
                className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30">
                <option value="TEACH">I Can Teach</option>
                <option value="LEARN">I Want to Learn</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Level</label>
              <select value={form.level} onChange={set("level")}
                className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Years of Experience</label>
            <input type="number" min={0} max={50} value={form.experienceInYears} onChange={e=>setForm(f=>({...f,experienceInYears:parseInt(e.target.value)||0}))}
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" fullWidth onClick={()=>setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>{editId?"Save Changes":"Add Skill"}</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
