import { useRef, useState } from "react";
import { FiCamera, FiZap, FiEdit2, FiTrash2 } from "react-icons/fi";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { useSkillImageUpload } from "../../hooks/useSkillImageUpload";

const levelVariant = {
    BEGINNER:     "green",
    INTERMEDIATE: "blue",
    ADVANCED:     "purple",
};

export default function SkillCard({ skill, onEdit, onDelete, loading }) {
    const { id, name, level, skillType, experienceInYears, category } = skill;
    const fileInputRef = useRef(null);

    const [imageUrl, setImageUrl] = useState(skill.imageUrl || null);

    const { uploading, uploadSkillImage } = useSkillImageUpload(id, (newUrl) => {
        setImageUrl(newUrl);
    });

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) uploadSkillImage(file);
        e.target.value = "";
    }

    return (
        <Card hover className="overflow-hidden p-0">

            {/* ── Image area ──────────────────────────────────────────────────────── */}
            <div className="relative h-28 bg-slate-50 border-b border-border">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={`${name} skill`}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center">
                        <FiZap className="h-8 w-8 text-slate-200" />
                    </div>
                )}

                {/* Camera upload button */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    title="Upload skill image"
                    aria-label="Upload skill image"
                    className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center
            rounded-full bg-white shadow-sm border border-border
            hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                    {uploading ? (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
                    ) : (
                        <FiCamera className="h-3.5 w-3.5 text-slate-500" />
                    )}
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFileChange}
                    aria-label="Select skill image"
                />
            </div>

            {/* ── Card body ───────────────────────────────────────────────────────── */}
            <div className="p-4 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">

                    {/* Name + badges */}
                    <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                        <p className="font-semibold text-slate-900 truncate text-sm">{name}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge variant={levelVariant[level] || "gray"}>
                            {level.charAt(0) + level.slice(1).toLowerCase()}
                        </Badge>
                        <Badge variant={skillType === "TEACH" ? "blue" : "amber"}>
                            {skillType === "TEACH" ? "Teaching" : "Learning"}
                        </Badge>
                    </div>

                    {/* Meta */}
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                        {category && <span>{category}</span>}
                        {category && experienceInYears !== undefined && (
                            <span className="text-slate-300">·</span>
                        )}
                        {experienceInYears !== undefined && (
                            <span>{experienceInYears} yr{experienceInYears !== 1 ? "s" : ""} exp</span>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <button
                        onClick={() => onEdit(skill)}
                        className="flex items-center justify-center h-7 w-7 rounded-lg
              text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        title="Edit skill"
                    >
                        <FiEdit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                        onClick={() => onDelete(id)}
                        disabled={loading}
                        className="flex items-center justify-center h-7 w-7 rounded-lg
              text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors
              disabled:opacity-40"
                        title="Delete skill"
                    >
                        {loading ? (
                            <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-300 border-t-red-500" />
                        ) : (
                            <FiTrash2 className="h-3.5 w-3.5" />
                        )}
                    </button>
                </div>
            </div>
        </Card>
    );
}
