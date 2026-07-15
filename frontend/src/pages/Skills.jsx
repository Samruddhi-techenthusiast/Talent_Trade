import { useState, useEffect } from "react";
import { FiZap, FiBook, FiPlus, FiX } from "react-icons/fi";
import AppLayout from "../components/shared/AppLayout";
import SkillCard from "../components/shared/SkillCard";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { skillsService } from "../services/apiService";
import { toast } from "react-toastify";

const EMPTY_FORM = {
  name: "",
  category: "",
  level: "BEGINNER",
  skillType: "TEACH",
  experienceInYears: 0,
  description: "",
};

// ── Skill section ─────────────────────────────────────────────────────────────
function SkillSection({ title, icon: Icon, iconColor, skills, onEdit, onDelete, deletingId }) {
  return (
      <div>
        <div className="mb-3 flex items-center gap-2">
          <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconColor}`}>
            <Icon className="h-3.5 w-3.5 text-white" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <span className="ml-1 text-xs text-slate-400">({skills.length})</span>
        </div>

        {skills.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white py-8 px-6 text-center">
              <Icon className="mx-auto h-6 w-6 text-slate-300 mb-2" />
              <p className="text-sm text-slate-400">No {title.toLowerCase()} added yet.</p>
            </div>
        ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((s) => (
                  <SkillCard
                      key={s.id}
                      skill={s}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      loading={deletingId === s.id}
                  />
              ))}
            </div>
        )}
      </div>
  );
}

// ── Skeleton loader ────────────────────────────────────────────────────────────
function SkillsSkeleton() {
  return (
      <div className="space-y-6">
        {[1, 2].map((section) => (
            <div key={section}>
              <div className="flex items-center gap-2 mb-3">
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-xl border border-border bg-white overflow-hidden">
                      <Skeleton className="h-28 w-full rounded-none" />
                      <div className="p-4 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                ))}
              </div>
            </div>
        ))}
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Skills() {
  const [skills, setSkills]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editId, setEditId]         = useState(null);
  const [saving, setSaving]         = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetchSkills(); }, []);

  async function fetchSkills() {
    try {
      setSkills(await skillsService.getMySkills());
    } catch {
      toast.error("Failed to load skills.");
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModalOpen(true);
  }

  function openEdit(skill) {
    setForm({
      name: skill.name,
      category: skill.category || "",
      level: skill.level,
      skillType: skill.skillType,
      experienceInYears: skill.experienceInYears,
      description: skill.description || "",
    });
    setEditId(skill.id);
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error("Skill name is required."); return; }
    setSaving(true);
    try {
      if (editId) {
        await skillsService.updateSkill(editId, form);
        toast.success("Skill updated.");
      } else {
        await skillsService.addSkill(form);
        toast.success("Skill added.");
      }
      setModalOpen(false);
      await fetchSkills();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to save skill.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await skillsService.deleteSkill(id);
      toast.success("Skill removed.");
      setSkills((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error("Failed to delete skill.");
    } finally {
      setDeletingId(null);
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const teachSkills = skills.filter((s) => s.skillType === "TEACH");
  const learnSkills = skills.filter((s) => s.skillType === "LEARN");

  return (
      <AppLayout>
        {/* Page header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">My Skills</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {skills.length} skill{skills.length !== 1 ? "s" : ""} registered
            </p>
          </div>
          <Button variant="primary" onClick={openAdd}>
            <FiPlus className="h-4 w-4" />
            Add Skill
          </Button>
        </div>

        {/* Content */}
        {loading ? (
            <SkillsSkeleton />
        ) : (
            <div className="space-y-8">
              <SkillSection
                  title="Skills I Can Teach"
                  icon={FiZap}
                  iconColor="bg-brand-600"
                  skills={teachSkills}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  deletingId={deletingId}
              />
              <SkillSection
                  title="Skills I Want to Learn"
                  icon={FiBook}
                  iconColor="bg-purple-600"
                  skills={learnSkills}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  deletingId={deletingId}
              />
            </div>
        )}

        {/* Add / Edit modal */}
        <Modal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title={editId ? "Edit Skill" : "Add a New Skill"}
        >
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Skill Name <span className="text-red-500">*</span>
              </label>
              <input
                  value={form.name}
                  onChange={set("name")}
                  placeholder="e.g. React, Guitar, Photography"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
              <input
                  value={form.category}
                  onChange={set("category")}
                  placeholder="e.g. Programming, Music, Design"
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            {/* Type + Level */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Type</label>
                <select
                    value={form.skillType}
                    onChange={set("skillType")}
                    className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                  bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                >
                  <option value="TEACH">I Can Teach</option>
                  <option value="LEARN">I Want to Learn</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Level</label>
                <select
                    value={form.level}
                    onChange={set("level")}
                    className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                  bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
            </div>

            {/* Experience */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Years of Experience
              </label>
              <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.experienceInYears}
                  onChange={(e) =>
                      setForm((f) => ({ ...f, experienceInYears: parseInt(e.target.value) || 0 }))
                  }
                  className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" fullWidth onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>
                {editId ? "Save Changes" : "Add Skill"}
              </Button>
            </div>
          </div>
        </Modal>
      </AppLayout>
  );
}
