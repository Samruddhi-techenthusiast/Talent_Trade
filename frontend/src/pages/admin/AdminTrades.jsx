import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/shared/AdminLayout";
import AdminTabs from "../../components/admin/AdminTabs";
import Pager from "../../components/admin/Pager";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import { PageLoader } from "../../components/ui/Loader";
import { adminService } from "../../services/apiService";
import { toast } from "react-toastify";

const STATUS_VARIANT = {
  PENDING: "amber", ACCEPTED: "blue", REJECTED: "red",
  CANCELLED: "gray", COMPLETED: "green",
};

export default function AdminTrades() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      if (status) params.status = status;
      setData(await adminService.monitorTrades(params));
    } catch {
      toast.error("Failed to load trades.");
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  return (
      <AdminLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">Monitor every trade happening on the platform.</p>
        </div>

        <AdminTabs />

        <div className="mb-4">
          <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          >
            <option value="">All statuses</option>
            {Object.keys(STATUS_VARIANT).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? <PageLoader /> : !data || data.content.length === 0 ? (
            <Card className="py-16 text-center text-sm text-slate-400">No trades found.</Card>
        ) : (
            <Card padding={false} className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                  <tr className="border-b border-border bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                    <th className="px-4 py-3">Sender</th>
                    <th className="px-4 py-3">Receiver</th>
                    <th className="px-4 py-3">Offered</th>
                    <th className="px-4 py-3">Requested</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                  {data.content.map((t) => (
                      <tr key={t.tradeId}>
                        <td className="px-4 py-3 text-slate-700">{t.senderName}</td>
                        <td className="px-4 py-3 text-slate-700">{t.receiverName}</td>
                        <td className="px-4 py-3 text-slate-600">{t.offeredSkill}</td>
                        <td className="px-4 py-3 text-slate-600">{t.requestedSkill}</td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_VARIANT[t.status] || "gray"}>{t.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {new Date(t.createdAt).toLocaleDateString()}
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
      </AdminLayout>
  );
}
