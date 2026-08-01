import { useRef, useState } from "react";
import { Camera, Sparkles, Pencil, Trash2 } from "lucide-react";
import Badge from "../ui/Badge";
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
      <div className="relative h-28 bg-gradient-to-br from-primary-50 to-primary-100/50 border-b border-border">
        {imageUrl ? (
          <img src={imageUrl} alt={`${name} skill`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Sparkles className="h-8 w-8 text-primary-200" strokeWidth={1.75} />
          </div>
        )}

        {/* Skill type ribbon */}
        <span
          className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide
            ${skillType === "TEACH" ? "bg-ember-500 text-white" : "bg-primary-600 text-white"}`}
        >
          {skillType === "TEACH" ? "Offering" : "Wanted"}
        </span>

        {/* Camera upload button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="Upload skill image"
          aria-label="Upload skill image"
          className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center
            rounded-full bg-white shadow-sm border border-border
            hover:bg-primary-50 transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
          ) : (
            <Camera className="h-3.5 w-3.5 text-ink/55" strokeWidth={2} />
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
          <p className="font-semibold text-ink truncate text-sm mb-1.5">{name}</p>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant={levelVariant[level] || "gray"}>
              {level.charAt(0) + level.slice(1).toLowerCase()}
            </Badge>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-2 mt-2 text-xs text-ink/40">
            {category && <span>{category}</span>}
            {category && experienceInYears !== undefined && <span className="text-ink/20">·</span>}
            {experienceInYears !== undefined && (
              <span>{experienceInYears} yr{experienceInYears !== 1 ? "s" : ""} exp</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1.5 flex-shrink-0">
          <button
            onClick={() => onEdit(skill)}
            className="flex items-center justify-center h-7 w-7 rounded-full
              text-ink/35 hover:text-primary-600 hover:bg-primary-50 transition-colors"
            title="Edit skill"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <button
            onClick={() => onDelete(id)}
            disabled={loading}
            className="flex items-center justify-center h-7 w-7 rounded-full
              text-ink/35 hover:text-red-500 hover:bg-red-50 transition-colors
              disabled:opacity-40"
            title="Delete skill"
          >
            {loading ? (
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-300 border-t-red-500" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </Card>
  );
}
