import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiSearch, FiFilter, FiX, FiMapPin, FiStar,
    FiClock, FiMonitor, FiUsers, FiChevronLeft,
    FiChevronRight, FiArrowRight, FiSliders,
} from "react-icons/fi";
import AppLayout from "../components/shared/AppLayout";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Avatar from "../components/ui/Avatar";
import { Skeleton } from "../components/ui/Loader";
import { searchService } from "../services/apiService";
import { toast } from "react-toastify";

// ── Constants ──────────────────────────────────────────────────────────────────

const CATEGORIES = [
    "Programming", "Design", "Marketing", "Communication",
    "Business", "Data Science", "Music", "Photography",
    "Language", "Fitness", "Cooking", "Other",
];

const LEVELS = [
    { value: "BEGINNER",     label: "Beginner"     },
    { value: "INTERMEDIATE", label: "Intermediate" },
    { value: "ADVANCED",     label: "Advanced"     },
];

const MODES = [
    { value: "ONLINE",  label: "Online"  },
    { value: "OFFLINE", label: "Offline" },
    { value: "BOTH",    label: "Both"    },
];

const EXP_OPTIONS = [
    { value: "",  label: "Any experience" },
    { value: "1", label: "1+ year"        },
    { value: "2", label: "2+ years"       },
    { value: "3", label: "3+ years"       },
    { value: "5", label: "5+ years"       },
];

const SORT_OPTIONS = [
    { value: "createdAt",        label: "Newest first"      },
    { value: "name",             label: "Skill name (A-Z)"  },
    { value: "experienceInYears",label: "Most experienced"  },
];

const MODE_VARIANT = { ONLINE: "green", OFFLINE: "blue", BOTH: "purple" };
const LEVEL_VARIANT = { BEGINNER: "green", INTERMEDIATE: "blue", ADVANCED: "purple" };

const DEFAULT_FILTERS = {
    keyword: "", category: "", proficiencyLevel: "",
    minExperience: "", preferredMode: "", sortBy: "createdAt",
};

// ── Star display ───────────────────────────────────────────────────────────────
function Stars({ value }) {
    if (!value) return null;
    return (
        <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
          <svg key={i} className={`h-3 w-3 ${i <= Math.round(value) ? "text-amber-400" : "text-slate-200"}`}
               fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
      ))}
            <span className="ml-1 text-xs font-medium text-slate-600">{value.toFixed(1)}</span>
    </span>
    );
}

// ── Skill card skeleton ────────────────────────────────────────────────────────
function SkillCardSkeleton() {
    return (
        <div className="rounded-xl border border-border bg-white p-5 space-y-4">
            <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3 w-20" />
                </div>
            </div>
            <Skeleton className="h-5 w-40" />
            <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
            </div>
            <Skeleton className="h-8 w-full rounded-lg" />
        </div>
    );
}

// ── Single skill marketplace card ──────────────────────────────────────────────
function SkillCard({ skill, onViewProfile }) {
    return (
        <Card hover className="flex flex-col gap-4">

            {/* Skill image */}
            {skill.skillImageUrl && (
                <div className="-mx-5 -mt-5 mb-0 h-28 overflow-hidden rounded-t-xl">
                    <img
                        src={skill.skillImageUrl}
                        alt={skill.skillName}
                        className="h-full w-full object-cover"
                    />
                </div>
            )}

            {/* Owner row */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    {skill.ownerProfileImageUrl ? (
                        <img
                            src={skill.ownerProfileImageUrl}
                            alt={skill.ownerName}
                            className="h-9 w-9 rounded-full object-cover flex-shrink-0"
                        />
                    ) : (
                        <Avatar name={skill.ownerName} size="sm" />
                    )}
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{skill.ownerName}</p>
                        {skill.ownerLocation && (
                            <p className="flex items-center gap-1 text-xs text-slate-400">
                                <FiMapPin className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">{skill.ownerLocation}</span>
                            </p>
                        )}
                    </div>
                </div>

                {skill.ownerRating && <Stars value={skill.ownerRating} />}
            </div>

            {/* Skill name */}
            <div>
                <h3 className="font-bold text-slate-900 text-base leading-tight">
                    {skill.skillName}
                </h3>
                {skill.category && (
                    <p className="text-xs text-slate-400 mt-0.5">{skill.category}</p>
                )}
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
                {skill.proficiencyLevel && (
                    <Badge variant={LEVEL_VARIANT[skill.proficiencyLevel] || "gray"}>
                        {skill.proficiencyLevel.charAt(0) + skill.proficiencyLevel.slice(1).toLowerCase()}
                    </Badge>
                )}
                {skill.ownerPreferredMode && (
                    <Badge variant={MODE_VARIANT[skill.ownerPreferredMode] || "gray"}>
                        <FiMonitor className="h-2.5 w-2.5 mr-0.5" />
                        {skill.ownerPreferredMode.charAt(0) + skill.ownerPreferredMode.slice(1).toLowerCase()}
                    </Badge>
                )}
                {skill.experienceInYears !== undefined && skill.experienceInYears !== null && (
                    <Badge variant="gray">
                        {skill.experienceInYears} yr{skill.experienceInYears !== 1 ? "s" : ""} exp
                    </Badge>
                )}
            </div>

            {/* Description */}
            {skill.description && (
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {skill.description}
                </p>
            )}

            {/* Availability */}
            {skill.ownerAvailability && (
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <FiClock className="h-3 w-3 text-slate-400 flex-shrink-0" />
                    {skill.ownerAvailability}
                </p>
            )}

            {/* View Profile CTA */}
            <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onViewProfile(skill.ownerId)}
            >
                View Profile
                <FiArrowRight className="h-3.5 w-3.5" />
            </Button>
        </Card>
    );
}

// ── Filter panel ───────────────────────────────────────────────────────────────
function FilterPanel({ filters, onChange, onReset, activeCount }) {
    return (
        <div className="rounded-xl border border-border bg-white p-5 space-y-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FiSliders className="h-4 w-4 text-slate-500" />
                    <span className="text-sm font-semibold text-slate-900">Filters</span>
                    {activeCount > 0 && (
                        <span className="rounded-full bg-brand-100 text-brand-700 px-1.5 py-0.5 text-xs font-semibold">
              {activeCount}
            </span>
                    )}
                </div>
                {activeCount > 0 && (
                    <button
                        onClick={onReset}
                        className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        Reset all
                    </button>
                )}
            </div>

            {/* Category */}
            <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Category
                </label>
                <select
                    value={filters.category}
                    onChange={(e) => onChange("category", e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white
            focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                >
                    <option value="">All categories</option>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </div>

            {/* Level */}
            <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Proficiency Level
                </label>
                <div className="space-y-1.5">
                    {LEVELS.map(({ value, label }) => (
                        <label key={value} className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="proficiencyLevel"
                                value={value}
                                checked={filters.proficiencyLevel === value}
                                onChange={() => onChange("proficiencyLevel",
                                    filters.proficiencyLevel === value ? "" : value)}
                                className="accent-brand-600"
                            />
                            <span className="text-sm text-slate-700">{label}</span>
                        </label>
                    ))}
                    {filters.proficiencyLevel && (
                        <button
                            onClick={() => onChange("proficiencyLevel", "")}
                            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Experience */}
            <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Experience
                </label>
                <select
                    value={filters.minExperience}
                    onChange={(e) => onChange("minExperience", e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white
            focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                >
                    {EXP_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            {/* Mode */}
            <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Learning Mode
                </label>
                <div className="flex gap-2 flex-wrap">
                    {MODES.map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => onChange("preferredMode",
                                filters.preferredMode === value ? "" : value)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors
                ${filters.preferredMode === value
                                ? "bg-brand-600 text-white border-brand-600"
                                : "bg-white text-slate-600 border-border hover:border-brand-400"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sort */}
            <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Sort By
                </label>
                <select
                    value={filters.sortBy}
                    onChange={(e) => onChange("sortBy", e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white
            focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                >
                    {SORT_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}

// ── Pagination controls ────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = [];
    const start = Math.max(0, page - 2);
    const end   = Math.min(totalPages - 1, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);

    return (
        <div className="flex items-center justify-center gap-1 mt-8">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 0}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border
          text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                <FiChevronLeft className="h-4 w-4" />
            </button>

            {start > 0 && (
                <>
                    <button onClick={() => onPageChange(0)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-sm text-slate-600 hover:bg-slate-50">
                        1
                    </button>
                    {start > 1 && <span className="text-slate-400 text-sm px-1">…</span>}
                </>
            )}

            {pages.map((p) => (
                <button
                    key={p}
                    onClick={() => onPageChange(p)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm
            transition-colors
            ${p === page
                        ? "bg-brand-600 text-white border-brand-600 font-semibold"
                        : "border-border text-slate-600 hover:bg-slate-50"
                    }`}
                >
                    {p + 1}
                </button>
            ))}

            {end < totalPages - 1 && (
                <>
                    {end < totalPages - 2 && <span className="text-slate-400 text-sm px-1">…</span>}
                    <button onClick={() => onPageChange(totalPages - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-sm text-slate-600 hover:bg-slate-50">
                        {totalPages}
                    </button>
                </>
            )}

            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border
          text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                <FiChevronRight className="h-4 w-4" />
            </button>
        </div>
    );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Marketplace() {
    const navigate = useNavigate();

    const [filters, setFilters]         = useState(DEFAULT_FILTERS);
    const [searchInput, setSearchInput] = useState("");
    const [results, setResults]         = useState(null);
    const [loading, setLoading]         = useState(false);
    const [page, setPage]               = useState(0);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const debounceRef                   = useRef(null);

    // Count active non-keyword filters for the badge
    const activeFilterCount = [
        filters.category,
        filters.proficiencyLevel,
        filters.minExperience,
        filters.preferredMode,
    ].filter(Boolean).length;

    // ── Fetch results ──────────────────────────────────────────────────────────
    const fetchResults = useCallback(async (currentFilters, currentPage) => {
        setLoading(true);
        try {
            const params = {
                keyword:          currentFilters.keyword    || undefined,
                category:         currentFilters.category   || undefined,
                proficiencyLevel: currentFilters.proficiencyLevel || undefined,
                minExperience:    currentFilters.minExperience    || undefined,
                preferredMode:    currentFilters.preferredMode    || undefined,
                sortBy:           currentFilters.sortBy     || undefined,
                page:             currentPage,
                size:             12,
            };
            const data = await searchService.searchSkills(params);
            setResults(data);
        } catch {
            toast.error("Failed to load marketplace. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial load and filter changes
    useEffect(() => {
        fetchResults(filters, page);
    }, [filters, page, fetchResults]);

    // Debounced keyword search
    function handleKeywordChange(e) {
        const val = e.target.value;
        setSearchInput(val);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            setPage(0);
            setFilters((f) => ({ ...f, keyword: val }));
        }, 400);
    }

    function handleFilterChange(key, value) {
        setPage(0);
        setFilters((f) => ({ ...f, [key]: value }));
    }

    function handleReset() {
        setSearchInput("");
        setPage(0);
        setFilters(DEFAULT_FILTERS);
    }

    function handlePageChange(newPage) {
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handleViewProfile(ownerId) {
        navigate(`/profile/${ownerId}`);
    }

    const skills     = results?.content || [];
    const totalPages = results?.totalPages || 0;
    const totalItems = results?.totalElements || 0;

    return (
        <AppLayout>
            {/* ── Page header ──────────────────────────────────────────────────── */}
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-900">Skill Marketplace</h1>
                <p className="mt-0.5 text-sm text-slate-500">
                    Discover people who can teach you something new
                </p>
            </div>

            {/* ── Search bar ───────────────────────────────────────────────────── */}
            <div className="mb-5 flex gap-3">
                <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                        <FiSearch className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                        type="search"
                        value={searchInput}
                        onChange={handleKeywordChange}
                        placeholder="Search by skill name, e.g. React, Guitar, Python…"
                        className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4
              text-sm text-slate-900 placeholder:text-slate-400 shadow-sm
              focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
              transition-colors"
                    />
                    {searchInput && (
                        <button
                            onClick={() => { setSearchInput(""); setFilters((f) => ({ ...f, keyword: "" })); }}
                            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                        >
                            <FiX className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Mobile filter toggle */}
                <button
                    onClick={() => setFiltersOpen((v) => !v)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium
            transition-colors lg:hidden
            ${filtersOpen
                        ? "bg-brand-600 text-white border-brand-600"
                        : "bg-white text-slate-700 border-border hover:bg-slate-50"
                    }`}
                >
                    <FiFilter className="h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                        <span className="rounded-full bg-white/20 px-1.5 text-xs font-bold">
              {activeFilterCount}
            </span>
                    )}
                </button>
            </div>

            {/* ── Results count + sort ─────────────────────────────────────────── */}
            {!loading && results && (
                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        <span className="font-semibold text-slate-700">{totalItems}</span>{" "}
                        skill{totalItems !== 1 ? "s" : ""} found
                        {filters.keyword && (
                            <> for <span className="font-medium text-slate-700">"{filters.keyword}"</span></>
                        )}
                    </p>
                    {/* Active filter chips */}
                    <div className="hidden sm:flex flex-wrap gap-1.5">
                        {filters.category && (
                            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {filters.category}
                                <button onClick={() => handleFilterChange("category", "")} className="hover:text-slate-900">
                  <FiX className="h-3 w-3" />
                </button>
              </span>
                        )}
                        {filters.proficiencyLevel && (
                            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {filters.proficiencyLevel.charAt(0) + filters.proficiencyLevel.slice(1).toLowerCase()}
                                <button onClick={() => handleFilterChange("proficiencyLevel", "")} className="hover:text-slate-900">
                  <FiX className="h-3 w-3" />
                </button>
              </span>
                        )}
                        {filters.minExperience && (
                            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {filters.minExperience}+ yrs exp
                <button onClick={() => handleFilterChange("minExperience", "")} className="hover:text-slate-900">
                  <FiX className="h-3 w-3" />
                </button>
              </span>
                        )}
                        {filters.preferredMode && (
                            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {filters.preferredMode.charAt(0) + filters.preferredMode.slice(1).toLowerCase()}
                                <button onClick={() => handleFilterChange("preferredMode", "")} className="hover:text-slate-900">
                  <FiX className="h-3 w-3" />
                </button>
              </span>
                        )}
                    </div>
                </div>
            )}

            {/* ── Two-column layout ─────────────────────────────────────────────── */}
            <div className="flex gap-6">

                {/* Filter sidebar — desktop always visible, mobile toggled */}
                <div className={`w-60 flex-shrink-0 ${filtersOpen ? "block" : "hidden"} lg:block`}>
                    <FilterPanel
                        filters={filters}
                        onChange={handleFilterChange}
                        onReset={handleReset}
                        activeCount={activeFilterCount}
                    />
                </div>

                {/* Results grid */}
                <div className="flex-1 min-w-0">
                    {loading ? (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 9 }).map((_, i) => (
                                <SkillCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : skills.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl
              border border-dashed border-border bg-white py-16 px-6 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                                <FiUsers className="h-6 w-6 text-slate-400" />
                            </div>
                            <p className="font-semibold text-slate-700">No skills found</p>
                            <p className="text-sm text-slate-400 mt-1 max-w-xs">
                                {filters.keyword
                                    ? `No results for "${filters.keyword}". Try different keywords or remove some filters.`
                                    : "No skills match the selected filters. Try resetting them."}
                            </p>
                            {(filters.keyword || activeFilterCount > 0) && (
                                <Button variant="secondary" size="sm" className="mt-4" onClick={handleReset}>
                                    Reset filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {skills.map((skill) => (
                                    <SkillCard
                                        key={skill.skillId}
                                        skill={skill}
                                        onViewProfile={handleViewProfile}
                                    />
                                ))}
                            </div>
                            <Pagination
                                page={page}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
