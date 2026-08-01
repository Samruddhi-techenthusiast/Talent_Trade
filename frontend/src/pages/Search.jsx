import { useState } from "react";
import { Search as SearchIcon, MapPin, User } from "lucide-react";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Avatar from "../components/ui/Avatar";
import { PageLoader } from "../components/ui/Loader";
import { searchService } from "../services/apiService";
import { toast } from "react-toastify";

const TABS   = ["Skills", "People"];
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const LEVEL_VARIANT = { BEGINNER: "green", INTERMEDIATE: "blue", ADVANCED: "purple" };

// ── Skill result card ──────────────────────────────────────────────────────────
function SkillResult({ skill }) {
  return (
      <Card hover className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <p className="font-semibold text-ink text-sm">{skill.skillName}</p>
            {skill.proficiencyLevel && (
                <Badge variant={LEVEL_VARIANT[skill.proficiencyLevel] || "gray"}>
                  {skill.proficiencyLevel.charAt(0) + skill.proficiencyLevel.slice(1).toLowerCase()}
                </Badge>
            )}
            {skill.category && <Badge variant="gray">{skill.category}</Badge>}
          </div>
          {skill.description && (
              <p className="text-xs text-ink/50 mb-2 line-clamp-2">{skill.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <Avatar name={skill.ownerName} size="sm" />
            <span className="text-sm text-ink/75 font-medium">{skill.ownerName}</span>
            {skill.ownerRating != null && (
                <span className="text-xs text-ember-600 font-medium">
              {Number(skill.ownerRating).toFixed(1)} ★
            </span>
            )}
          </div>
        </div>
      </Card>
  );
}

// ── User result card ───────────────────────────────────────────────────────────
function UserResult({ user }) {
  return (
      <Card hover className="flex items-start gap-4">
        <Avatar name={user.fullName} size="md" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-ink text-sm">{user.fullName}</p>
          {user.location && (
              <p className="flex items-center gap-1 text-xs text-ink/35 mt-0.5">
                <MapPin className="h-3 w-3" />
                {user.location}
              </p>
          )}
          <div className="flex items-center gap-4 mt-2">
          <span className="text-xs text-ink/50">
            {user.skillsCount} skill{user.skillsCount !== 1 ? "s" : ""}
          </span>
            {user.averageRating != null && (
                <span className="text-xs text-ember-600 font-medium">
              {Number(user.averageRating).toFixed(1)} ★
            </span>
            )}
          </div>
        </div>
      </Card>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Search() {
  const [tab, setTab]         = useState("Skills");
  const [query, setQuery]     = useState("");
  const [filters, setFilters] = useState({
    category: "", proficiencyLevel: "", location: "", minRating: "",
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  function switchTab(t) {
    setTab(t);
    setQuery("");
    setFilters({ category: "", proficiencyLevel: "", location: "", minRating: "" });
    setResults(null);
  }

  async function handleSearch(e) {
    e?.preventDefault();
    setLoading(true);
    setResults(null);
    try {
      if (tab === "Skills") {
        const params = {
          keyword:          query || undefined,
          category:         filters.category || undefined,
          proficiencyLevel: filters.proficiencyLevel || undefined,
        };
        const res = await searchService.searchSkills(params);
        setResults({ type: "skills", data: res.content || [], total: res.totalElements || 0 });
      } else {
        const params = {
          keyword:   query || undefined,
          location:  filters.location || undefined,
          minRating: filters.minRating || undefined,
        };
        const res = await searchService.searchUsers(params);
        setResults({ type: "users", data: res.content || [], total: res.totalElements || 0 });
      }
    } catch {
      toast.error("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
      <AppLayout>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink">Search</h1>
          <p className="mt-0.5 text-sm text-ink/50">Find skills and people to trade with</p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 rounded-xl bg-primary-50 p-1 mb-5 w-fit">
          {TABS.map((t) => (
              <button
                  key={t}
                  onClick={() => switchTab(t)}
                  className={`rounded-xl px-5 py-1.5 text-sm font-medium transition-colors
              ${tab === t
                      ? "bg-white text-ink shadow-sm"
                      : "text-ink/50 hover:text-ink/75"
                  }`}
              >
                {t}
              </button>
          ))}
        </div>

        {/* Search form */}
        <Card className="mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            {/* Query input */}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <SearchIcon className="h-4 w-4 text-ink/35" />
              </div>
              <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    tab === "Skills"
                        ? "Search by skill name or description…"
                        : "Search by person's name…"
                  }
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4
                text-sm text-ink placeholder:text-ink/35
                focus:outline-none focus:ring-2 focus:ring-primary-500/30
                focus:border-primary-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Skill filters */}
            {tab === "Skills" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink/50 uppercase tracking-wide">
                      Category
                    </label>
                    <input
                        value={filters.category}
                        onChange={setFilter("category")}
                        placeholder="e.g. Programming, Design"
                        className="w-full rounded-xl border border-border px-3.5 py-2 text-sm
                    focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink/50 uppercase tracking-wide">
                      Level
                    </label>
                    <select
                        value={filters.proficiencyLevel}
                        onChange={setFilter("proficiencyLevel")}
                        className="w-full rounded-xl border border-border px-3.5 py-2 text-sm
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    >
                      <option value="">Any level</option>
                      {LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {l.charAt(0) + l.slice(1).toLowerCase()}
                          </option>
                      ))}
                    </select>
                  </div>
                </div>
            )}

            {/* People filters */}
            {tab === "People" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink/50 uppercase tracking-wide">
                      Location
                    </label>
                    <input
                        value={filters.location}
                        onChange={setFilter("location")}
                        placeholder="e.g. Pune, Mumbai"
                        className="w-full rounded-xl border border-border px-3.5 py-2 text-sm
                    focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink/50 uppercase tracking-wide">
                      Min Rating
                    </label>
                    <select
                        value={filters.minRating}
                        onChange={setFilter("minRating")}
                        className="w-full rounded-xl border border-border px-3.5 py-2 text-sm
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    >
                      <option value="">Any rating</option>
                      {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} stars & above</option>
                      ))}
                    </select>
                  </div>
                </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={loading}>
              <SearchIcon className="h-3.5 w-3.5" />
              Search {tab}
            </Button>
          </form>
        </Card>

        {/* Results */}
        {loading && <PageLoader />}

        {results && !loading && (
            <div>
              <p className="text-sm text-ink/50 mb-4">
                <span className="font-semibold text-ink/75">{results.total}</span>{" "}
                result{results.total !== 1 ? "s" : ""} found
              </p>

              {results.data.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white py-12 px-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 mb-3">
                      {tab === "Skills" ? (
                          <SearchIcon className="h-5 w-5 text-ink/35" />
                      ) : (
                          <User className="h-5 w-5 text-ink/35" />
                      )}
                    </div>
                    <p className="font-medium text-ink/75 text-sm">No results found</p>
                    <p className="text-xs text-ink/35 mt-1">
                      Try different keywords or remove some filters.
                    </p>
                  </div>
              ) : results.type === "skills" ? (
                  <div className="space-y-3">
                    {results.data.map((s) => (
                        <SkillResult key={s.skillId || s.id} skill={s} />
                    ))}
                  </div>
              ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {results.data.map((u) => (
                        <UserResult key={u.userId || u.id} user={u} />
                    ))}
                  </div>
              )}
            </div>
        )}
      </AppLayout>
  );
}
