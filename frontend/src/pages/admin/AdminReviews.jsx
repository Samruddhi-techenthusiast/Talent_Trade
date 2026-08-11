import { useState, useEffect, useCallback } from "react";
import { Star, Trash2 } from "lucide-react";
import AdminLayout from "../../components/shared/AdminLayout";
import Pager from "../../components/admin/Pager";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import { PageLoader } from "../../components/ui/Loader";
import { adminService } from "../../services/apiService";
import { toast } from "react-toastify";

function Stars({ count }) {
    return (
        <span className="flex items-center gap-0.5 text-ember-400">
      {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className="h-3.5 w-3.5" fill={i < count ? "currentColor" : "none"} />
      ))}
    </span>
    );
}

export default function AdminReviews() {
    const [minStars, setMinStars] = useState("");
    const [maxStars, setMaxStars] = useState("");
    const [page, setPage] = useState(0);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, size: 10 };
            if (minStars) params.minStars = minStars;
            if (maxStars) params.maxStars = maxStars;
            setData(await adminService.listReviews(params));
        } catch {
            toast.error("Failed to load reviews.");
        } finally {
            setLoading(false);
        }
    }, [minStars, maxStars, page]);

    useEffect(() => { load(); }, [load]);

    async function confirmDelete() {
        setDeleting(true);
        try {
            await adminService.deleteReview(deleteTarget.id);
            toast.success("Review removed.");
            setDeleteTarget(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to delete review.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <AdminLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-ink">Admin Console</h1>
                <p className="mt-1 text-sm text-ink/50">Moderate reviews across the platform.</p>
            </div>


            <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink/50">Star range:</span>
                <select
                    value={minStars}
                    onChange={(e) => { setMinStars(e.target.value); setPage(0); }}
                    className="rounded-xl border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                >
                    <option value="">Min</option>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}★</option>)}
                </select>
                <span className="text-ink/25">–</span>
                <select
                    value={maxStars}
                    onChange={(e) => { setMaxStars(e.target.value); setPage(0); }}
                    className="rounded-xl border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                >
                    <option value="">Max</option>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}★</option>)}
                </select>
            </div>

            {loading ? <PageLoader /> : !data || data.content.length === 0 ? (
                <Card className="py-16 text-center text-sm text-ink/35">No reviews found.</Card>
            ) : (
                <Card padding={false} className="overflow-hidden">
                    <div className="divide-y divide-border">
                        {data.content.map((r) => (
                            <div key={r.id} className="flex items-start justify-between gap-4 px-4 py-4">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <Stars count={r.stars} />
                                        <span className="text-xs text-ink/35">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                                    </div>
                                    <p className="mt-1.5 text-sm text-ink/75">
                                        {r.comment || <span className="text-ink/35 italic">No comment left.</span>}
                                    </p>
                                    <p className="mt-1.5 text-xs text-ink/35">
                                        {r.raterName} → {r.ratedName} · Trade #{r.tradeId}
                                    </p>
                                </div>
                                <Button variant="danger" size="sm" onClick={() => setDeleteTarget(r)}>
                                    <Trash2 className="h-3.5 w-3.5" /> Remove
                                </Button>
                            </div>
                        ))}
                    </div>

                    <Pager
                        pageNumber={data.pageNumber}
                        totalPages={data.totalPages}
                        totalElements={data.totalElements}
                        onChange={setPage}
                    />
                </Card>
            )}

            <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove this review?">
                <div className="space-y-4">
                    <p className="text-sm text-ink/50">
                        This permanently removes the review left by {deleteTarget?.raterName} for {deleteTarget?.ratedName}.
                        The rated user's average rating will update immediately. This can't be undone.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="secondary" fullWidth onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button variant="danger" fullWidth loading={deleting} onClick={confirmDelete}>Remove</Button>
                    </div>
                </div>
            </Modal>
        </AdminLayout>
    );
}
