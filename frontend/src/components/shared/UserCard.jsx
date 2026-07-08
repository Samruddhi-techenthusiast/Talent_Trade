import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
export default function UserCard({ user, onSendTrade, loading }) {
  const { userName, matchingScore, matchedTeachSkills=[], matchedLearnSkills=[], location } = user;
  return (
    <Card hover className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={userName} size="md" />
          <div>
            <p className="font-semibold text-slate-900 leading-tight">{userName}</p>
            {location && <p className="text-xs text-slate-400 mt-0.5">📍 {location}</p>}
          </div>
        </div>
        {matchingScore !== undefined && (
          <Badge variant={matchingScore >= 100 ? "green" : matchingScore >= 50 ? "blue" : "gray"}>{matchingScore} pts</Badge>
        )}
      </div>
      {matchedTeachSkills.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-400 mb-1.5">They can teach you</p>
          <div className="flex flex-wrap gap-1.5">{matchedTeachSkills.slice(0,3).map(s=><Badge key={s} variant="green">{s}</Badge>)}</div>
        </div>
      )}
      {matchedLearnSkills.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-400 mb-1.5">They want to learn</p>
          <div className="flex flex-wrap gap-1.5">{matchedLearnSkills.slice(0,3).map(s=><Badge key={s} variant="blue">{s}</Badge>)}</div>
        </div>
      )}
      <Button variant="primary" size="sm" fullWidth loading={loading} onClick={()=>onSendTrade(user)}>Send Trade Request</Button>
    </Card>
  );
}
