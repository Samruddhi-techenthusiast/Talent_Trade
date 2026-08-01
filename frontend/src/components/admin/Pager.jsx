import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/** Simple prev/next pager driven by a backend PagedResponse (0-indexed pageNumber). */
export default function Pager({ pageNumber, totalPages, totalElements, onChange }) {
  if (totalPages <= 1) return null;

  return (
      <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-slate-500">
        <span>
          Page {pageNumber + 1} of {totalPages} · {totalElements} total
        </span>
        <div className="flex gap-2">
          <button
              onClick={() => onChange(pageNumber - 1)}
              disabled={pageNumber === 0}
              className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium
              hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <FiChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
              onClick={() => onChange(pageNumber + 1)}
              disabled={pageNumber >= totalPages - 1}
              className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium
              hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Next <FiChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
  );
}
