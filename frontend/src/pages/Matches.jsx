import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiArrowRight } from "react-icons/fi";
import AppLayout from "../components/shared/AppLayout";
import UserCard from "../components/shared/UserCard";
import { PageLoader, Skeleton } from "../components/ui/Loader";
import { matchesService } from "../services/apiService";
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
  const navigate = useNavigate();
  const [matches, setMatches]     = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const m = await matchesService.getRecommendations();
        setMatches(m);
      } catch {
        toast.error("Failed to load matches.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Trade requests are created from the user's profile page, where both
  // the sender's "Teach" skills and the receiver's "Teach" skills (with
  // their ids) are available to build a valid request.
  function goToProfile(user) {
    navigate(`/profile/${user.userId}`);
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
                  <UserCard key={m.userId} user={m} onSendTrade={goToProfile} />
              ))}
            </div>
        )}
      </AppLayout>
  );
}
