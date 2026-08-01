import { useState, useEffect, useCallback } from "react";
import { FiSearch, FiTrash2 } from "react-icons/fi";
import AdminLayout from "../../components/shared/AdminLayout";
import AdminTabs from "../../components/admin/AdminTabs";
import Pager from "../../components/admin/Pager";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import { PageLoader } from "../../components/ui/Loader";
import { adminService } from "../../services/apiService";
import { toast } from "react-toastify";

export default function AdminSkills() {
  const [keyword, setKeyword] = useState("");
  const [skillType, setSkillType] = useState(""); // "" | TEACH | LEARN
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (skillType) params.skillType = skillType;
      setData(await adminService.searchSkills(params));
    } catch {
      toast.error("Failed to load skills.");
    } finally {
      setLoading(false);
    }
  }, [keyword, skillType, page]);

  useEffect(() => { load(); }, [load]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    load();
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await adminService.deleteSkill(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" was deleted.`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      // 409 = skill still referenced by a trade — surface that clearly
      toast.error(err.response?.data?.message || "Failed to delete skill.");
    } finally {
      setDeleting(false);
    }
  }

  return (
      <AdminLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">Search and remove fake or inappropriate skill listings.</p>
        </div>

        <AdminTabs />

        <form onSubmit={handleSearchSubmit} className="mb-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by skill name or description…"
                className="w-full rounded-lg border border-border bg-white py-2.5 pl-9 pr-3 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
          </div>
          <select
              value={skillType}
              onChange={(e) => { setSkillType(e.target.value); setPage(0); }}
              className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          >
            <option value="">All types</option>
            <option value="TEACH">Teach</option>
            <option value="LEARN">Learn</option>
          </select>
          <Button type="submit" variant="secondary" size="sm">Search</Button>
        </form>

        {loading ? <PageLoader /> : !data || data.content.length === 0 ? (
            <Card className="py-16 text-center text-sm text-slate-400">No skills found.</Card>
        ) : (
            <Card padding={false} className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                  <tr className="border-b border-border bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                    <th className="px-4 py-3">Skill</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                  {data.content.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{s.name}</p>
                          {s.description && (
                              <p className="max-w-xs truncate text-xs text-slate-400">{s.description}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={s.skillType === "TEACH" ? "blue" : "amber"}>{s.skillType}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{s.category || "—"}</td>
                        <td className="px-4 py-3">
                          <p className="text-slate-700">{s.ownerName}</p>
                          <p className="text-xs text-slate-400">{s.ownerEmail}</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(s)}>
                            <FiTrash2 className="h-3.5 w-3.5" /> Delete
                          </Button>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>

              <Pager
                  pageNumber={data.pageNumber}
                  totalPages={data.totalPages}
                  totalElements={data.totalElements}
                  onChange={setPage}
              />
            </Card>
        )}

        <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete this skill?">
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              This permanently removes <strong>"{deleteTarget?.name}"</strong> (owned by {deleteTarget?.ownerName}).
              This can't be undone. If the skill is currently part of an active trade, deletion will be blocked.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="danger" fullWidth loading={deleting} onClick={confirmDelete}>Delete</Button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
  );
}
