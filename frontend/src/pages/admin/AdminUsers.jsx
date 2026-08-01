import { useState, useEffect, useCallback } from "react";
import { FiSearch, FiLock, FiUnlock } from "react-icons/fi";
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

export default function AdminUsers() {
  const [keyword, setKeyword] = useState("");
  const [enabledFilter, setEnabledFilter] = useState(""); // "" | "true" | "false"
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [blockTarget, setBlockTarget] = useState(null);
  const [blockReason, setBlockReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (enabledFilter !== "") params.enabled = enabledFilter;
      const result = await adminService.searchUsers(params);
      setData(result);
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [keyword, enabledFilter, page]);

  useEffect(() => { load(); }, [load]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    load();
  }

  async function handleUnblock(user) {
    setBusyId(user.id);
    try {
      await adminService.unblockUser(user.id);
      toast.success(`${user.fullName} has been unblocked.`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to unblock user.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmBlock() {
    setBusyId(blockTarget.id);
    try {
      await adminService.blockUser(blockTarget.id, blockReason.trim() || undefined);
      toast.success(`${blockTarget.fullName} has been blocked.`);
      setBlockTarget(null);
      setBlockReason("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to block user.");
    } finally {
      setBusyId(null);
    }
  }

  return (
      <AdminLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">Search, review, and moderate platform users.</p>
        </div>

        <AdminTabs />

        <form onSubmit={handleSearchSubmit} className="mb-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by name or email…"
                className="w-full rounded-lg border border-border bg-white py-2.5 pl-9 pr-3 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
          </div>
          <select
              value={enabledFilter}
              onChange={(e) => { setEnabledFilter(e.target.value); setPage(0); }}
              className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          >
            <option value="">All statuses</option>
            <option value="true">Active only</option>
            <option value="false">Blocked only</option>
          </select>
          <Button type="submit" variant="secondary" size="sm">Search</Button>
        </form>

        {loading ? <PageLoader /> : !data || data.content.length === 0 ? (
            <Card className="py-16 text-center text-sm text-slate-400">No users found.</Card>
        ) : (
            <Card padding={false} className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                  <tr className="border-b border-border bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Skills</th>
                    <th className="px-4 py-3">Completed trades</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                  {data.content.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{u.fullName}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={u.role === "ROLE_ADMIN" ? "purple" : "gray"}>
                            {u.role === "ROLE_ADMIN" ? "Admin" : "User"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {u.enabled ? (
                              <Badge variant="green">Active</Badge>
                          ) : (
                              <div>
                                <Badge variant="red">Blocked</Badge>
                                {u.blockedReason && (
                                    <p className="mt-1 max-w-[180px] truncate text-xs text-slate-400" title={u.blockedReason}>
                                      {u.blockedReason}
                                    </p>
                                )}
                              </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{u.skillsCount}</td>
                        <td className="px-4 py-3 text-slate-600">{u.completedTradesCount}</td>
                        <td className="px-4 py-3 text-right">
                          {u.role === "ROLE_ADMIN" ? (
                              <span className="text-xs text-slate-300">—</span>
                          ) : u.enabled ? (
                              <Button
                                  variant="danger" size="sm" loading={busyId === u.id}
                                  onClick={() => setBlockTarget(u)}
                              >
                                <FiLock className="h-3.5 w-3.5" /> Block
                              </Button>
                          ) : (
                              <Button
                                  variant="secondary" size="sm" loading={busyId === u.id}
                                  onClick={() => handleUnblock(u)}
                              >
                                <FiUnlock className="h-3.5 w-3.5" /> Unblock
                              </Button>
                          )}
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

        {/* Block confirmation modal */}
        <Modal isOpen={!!blockTarget} onClose={() => setBlockTarget(null)} title={`Block ${blockTarget?.fullName || ""}`}>
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              This immediately revokes {blockTarget?.fullName}'s access — including any session they currently have open.
            </p>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Reason (optional)</label>
              <textarea
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="e.g. Fake skill listings, spam messages, abusive behavior…"
                  className="w-full resize-none rounded-lg border border-border px-3.5 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <Button variant="secondary" fullWidth onClick={() => setBlockTarget(null)}>Cancel</Button>
              <Button variant="danger" fullWidth loading={busyId === blockTarget?.id} onClick={confirmBlock}>
                Block User
              </Button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
  );
}
