import { FiMapPin, FiArrowRight } from "react-icons/fi";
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

    const scoreVariant =
        matchingScore >= 100 ? "green" : matchingScore >= 50 ? "blue" : "gray";

    return (
        <Card hover className="flex flex-col gap-4">

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Avatar name={userName} size="md" />
                    <div>
                        <p className="font-semibold text-slate-900 leading-tight">{userName}</p>
                        {location && (
                            <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                                <FiMapPin className="h-3 w-3 flex-shrink-0" />
                                {location}
                            </p>
                        )}
                    </div>
                </div>

                {matchingScore !== undefined && (
                    <Badge variant={scoreVariant} className="flex-shrink-0">
                        {matchingScore} pts
                    </Badge>
                )}
            </div>

            {/* Skills they can teach you */}
            {matchedTeachSkills.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">
                        Can teach you
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {matchedTeachSkills.slice(0, 3).map((s) => (
                            <Badge key={s} variant="green">{s}</Badge>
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
                    <p className="text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">
                        Wants to learn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {matchedLearnSkills.slice(0, 3).map((s) => (
                            <Badge key={s} variant="blue">{s}</Badge>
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
                <FiArrowRight className="h-3.5 w-3.5" />
                Send Trade Request
            </Button>
        </Card>
    );
}
