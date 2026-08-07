import { MapPin, ArrowRight } from "lucide-react";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";

export default function UserCard({ user, onSendTrade, loading }) {
    const {
        userName,
        matchingScore,
        matchedTeachSkills = [],
        matchedLearnSkills = [],
        location,
    } = user;

    const scoreVariant = matchingScore >= 100 ? "green" : matchingScore >= 50 ? "blue" : "gray";

    return (
        <Card hover className="flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Avatar name={userName} size="md" />
                    <div>
                        <p className="font-semibold text-ink leading-tight">{userName}</p>
                        {location && (
                            <p className="flex items-center gap-1 text-xs text-ink/40 mt-0.5">
                                <MapPin className="h-3 w-3 flex-shrink-0" strokeWidth={2} />
                                {location}
                            </p>
                        )}
                    </div>
                </div>

                {matchingScore !== undefined && (
                    <Badge variant={scoreVariant} className="flex-shrink-0 font-mono">
                        {matchingScore} pts
                    </Badge>
                )}
            </div>

            {/* Skills they can teach you */}
            {matchedTeachSkills.length > 0 && (
                <div>
                    <p className="text-[11px] font-semibold text-ink/35 mb-1.5 uppercase tracking-wider">
                        Can teach you
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {matchedTeachSkills.slice(0, 3).map((s) => (
                            <Badge key={s.id} variant="green">{s.name}</Badge>
                        ))}
                        {matchedTeachSkills.length > 3 && (
                            <Badge variant="gray">+{matchedTeachSkills.length - 3} more</Badge>
                        )}
                    </div>
                </div>
            )}

            {/* Skills they want to learn */}
            {matchedLearnSkills.length > 0 && (
                <div>
                    <p className="text-[11px] font-semibold text-ink/35 mb-1.5 uppercase tracking-wider">
                        Wants to learn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {matchedLearnSkills.slice(0, 3).map((s) => (
                            <Badge key={s.id} variant="blue">{s.name}</Badge>
                        ))}
                        {matchedLearnSkills.length > 3 && (
                            <Badge variant="gray">+{matchedLearnSkills.length - 3} more</Badge>
                        )}
                    </div>
                </div>
            )}

            <Button
                variant="primary"
                size="sm"
                fullWidth
                loading={loading}
                onClick={() => onSendTrade(user)}
                className="mt-auto"
            >
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                Send Trade Request
            </Button>
        </Card>
    );
}
