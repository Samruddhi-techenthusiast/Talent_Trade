import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
const levelVariant = { BEGINNER:"green", INTERMEDIATE:"blue", ADVANCED:"purple" };
export default function SkillCard({ skill, onEdit, onDelete, loading }) {
  const { id, name, level, skillType, experienceInYears, category } = skill;
  return (
    <Card hover className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <p className="font-semibold text-slate-900 truncate">{name}</p>
          <Badge variant={levelVariant[level]||"gray"}>{level}</Badge>
          <Badge variant={skillType==="TEACH"?"blue":"amber"}>{skillType==="TEACH"?"Can Teach":"Wants to Learn"}</Badge>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          {category && <span>{category}</span>}
          {category && experienceInYears !== undefined && <span>·</span>}
          {experienceInYears !== undefined && <span>{experienceInYears} yr{experienceInYears!==1?"s":""} exp</span>}
        </div>
      </div>
      <div className="flex gap-1.5 flex-shrink-0">
        <Button variant="ghost"  size="sm" onClick={()=>onEdit(skill)}>Edit</Button>
        <Button variant="danger" size="sm" loading={loading} onClick={()=>onDelete(id)}>Delete</Button>
      </div>
    </Card>
  );
}
