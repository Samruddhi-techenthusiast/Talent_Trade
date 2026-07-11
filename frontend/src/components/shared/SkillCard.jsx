import { useRef, useState } from "react";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { useSkillImageUpload } from "../../hooks/useSkillImageUpload";

const levelVariant = { BEGINNER: "green", INTERMEDIATE: "blue", ADVANCED: "purple" };

/**
 * SkillCard — displays a single skill with optional image.
 *
 * Props:
 *   skill    {object}   - skill data from the API
 *   onEdit   {function} - opens the edit modal for this skill
 *   onDelete {function} - triggers deletion of this skill
 *   loading  {boolean}  - true while delete is in progress
 */
export default function SkillCard({ skill, onEdit, onDelete, loading }) {
    const { id, name, level, skillType, experienceInYears, category } = skill;
    const fileInputRef = useRef(null);

    // Track image URL in local state so the card updates immediately
    // after upload without triggering a full skills list refetch
    const [imageUrl, setImageUrl] = useState(skill.imageUrl || null);

    const { uploading, uploadSkillImage } = useSkillImageUpload(id, (newUrl) => {
        setImageUrl(newUrl);
    });

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) uploadSkillImage(file);
        // Reset so selecting the same file again fires onChange
        e.target.value = "";
    }

    return (
        <Card hover className="overflow-hidden">
            {/* ── Skill image area ─────────────────────────────────────────────── */}
            <div className="relative -mx-5 -mt-5 mb-4 h-32 bg-slate-100">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={`${name} skill`}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    /* Placeholder shown when no image has been uploaded */
                    <div className="flex h-full w-full items-center justify-center">
                        <span className="text-4xl opacity-20">⚡</span>
                    </div>
                )}

                {/* Camera button overlay — always visible in corner */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    title="Upload skill image"
                    aria-label="Upload skill image"
                    className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center
            rounded-full bg-white/90 shadow-md backdrop-blur-sm
            hover:bg-white transition-colors disabled:opacity-50"
                >
                    {uploading ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
                    ) : (
                        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24"
                             stroke="currentColor" strokeWidth={1.75}>
                            <path strokeLinecap="round" strokeLinejoin="round"
                                  d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                            <path strokeLinecap="round" strokeLinejoin="round"
                                  d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
                        </svg>
                    )}
                </button>

                {/* Hidden file input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFileChange}
                    aria-label="Select skill image"
                />
            </div>

            {/* ── Card body (unchanged from original) ────────────────────────── */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <p className="font-semibold text-slate-900 truncate">{name}</p>
                        <Badge variant={levelVariant[level] || "gray"}>{level}</Badge>
                        <Badge variant={skillType === "TEACH" ? "blue" : "amber"}>
                            {skillType === "TEACH" ? "Can Teach" : "Wants to Learn"}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                        {category && <span>{category}</span>}
                        {category && experienceInYears !== undefined && <span>·</span>}
                        {experienceInYears !== undefined && (
                            <span>{experienceInYears} yr{experienceInYears !== 1 ? "s" : ""} exp</span>
                        )}
                    </div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                    <Button variant="ghost"  size="sm" onClick={() => onEdit(skill)}>Edit</Button>
                    <Button variant="danger" size="sm" loading={loading} onClick={() => onDelete(id)}>Delete</Button>
                </div>
            </div>
        </Card>
    );
}
