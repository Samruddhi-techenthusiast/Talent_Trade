import { ArrowLeftRight } from "lucide-react";

/**
 * Signature logomark — two overlapping rounded shapes standing for
 * "offer ⇄ want". Used in both the authenticated app shell (AppLayout)
 * and the public landing page navbar/footer, so it lives here once
 * instead of being copy-pasted in both places.
 */
export default function SwapMark({ className = "" }) {
    return (
        <div className={`relative flex h-8 w-8 items-center justify-center rounded-xl bg-primary-600 ${className}`}>
            <ArrowLeftRight className="h-4 w-4 text-white" strokeWidth={2.5} />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-ember-500 ring-2 ring-white" />
        </div>
    );
}
