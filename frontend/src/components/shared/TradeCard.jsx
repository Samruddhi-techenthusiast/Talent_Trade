import { Clock, CheckCircle2, XCircle, Ban, CalendarDays, ArrowLeftRight } from "lucide-react";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";

const statusConfig = {
  PENDING:   { label: "Pending",   variant: "amber", Icon: Clock       },
  ACCEPTED:  { label: "Accepted",  variant: "green",  Icon: CheckCircle2 },
  REJECTED:  { label: "Rejected",  variant: "red",   Icon: XCircle     },
  COMPLETED: { label: "Completed", variant: "blue",  Icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", variant: "gray",  Icon: Ban         },
};

export default function TradeCard({
  trade,
  currentUserId,
  onAccept,
  onReject,
  onComplete,
  onCancel,
  loading,
}) {
  const {
    tradeId,
    senderName,
    senderId,
    receiverName,
    receiverId,
    offeredSkill,
    requestedSkill,
    status,
    message,
    preferredSchedule,
    createdAt,
  } = trade;

  const cfg = statusConfig[status] || { label: status, variant: "gray", Icon: Clock };
  const isSender = senderId === currentUserId;
  const isReceiver = receiverId === currentUserId;
  const otherName = isSender ? receiverName : senderName;
  const StatusIcon = cfg.Icon;

  return (
    <Card className="flex flex-col gap-4">
      {/* Header — avatar + name + status */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={otherName} size="sm" />
          <div>
            <p className="text-sm font-semibold text-ink">{otherName}</p>
            <p className="text-xs text-ink/40">
              {isSender ? "You sent" : "Received from them"} ·{" "}
              {createdAt ? new Date(createdAt).toLocaleDateString() : ""}
            </p>
          </div>
        </div>

        <Badge variant={cfg.variant} className="flex items-center gap-1.5">
          <StatusIcon className="h-3 w-3" strokeWidth={2.5} />
          {cfg.label}
        </Badge>
      </div>

      {/* Skill swap row — the exchange signature moment of the whole product */}
      <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary-50 via-white to-ember-50 border border-border px-4 py-3">
        <div className="flex-1 text-center">
          <p className="text-[10px] font-semibold text-primary-600/70 uppercase tracking-wider mb-1">
            Offering
          </p>
          <p className="text-sm font-semibold text-ink truncate">{offeredSkill}</p>
        </div>

        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white border border-border shadow-sm">
          <ArrowLeftRight className="h-3.5 w-3.5 text-primary-500" strokeWidth={2.25} />
        </div>

        <div className="flex-1 text-center">
          <p className="text-[10px] font-semibold text-ember-600/80 uppercase tracking-wider mb-1">
            For
          </p>
          <p className="text-sm font-semibold text-ink truncate">{requestedSkill}</p>
        </div>
      </div>

      {/* Optional message */}
      {message && (
        <p className="text-sm text-ink/55 italic border-l-2 border-primary-200 pl-3">
          "{message}"
        </p>
      )}

      {/* Optional preferred schedule */}
      {preferredSchedule && (
        <p className="flex items-center gap-1.5 text-xs text-ink/55">
          <CalendarDays className="h-3.5 w-3.5 text-ink/35 flex-shrink-0" strokeWidth={2} />
          {preferredSchedule}
        </p>
      )}

      {/* Actions — only shown when relevant */}
      {status === "PENDING" && isReceiver && (
        <div className="flex gap-2">
          <Button variant="primary" size="sm" fullWidth loading={loading} onClick={() => onAccept(tradeId)}>
            Accept
          </Button>
          <Button variant="danger" size="sm" fullWidth loading={loading} onClick={() => onReject(tradeId)}>
            Decline
          </Button>
        </div>
      )}

      {status === "PENDING" && isSender && (
        <Button variant="secondary" size="sm" fullWidth loading={loading} onClick={() => onCancel(tradeId)}>
          Cancel Request
        </Button>
      )}

      {status === "ACCEPTED" && (isSender || isReceiver) && (
        <Button variant="secondary" size="sm" fullWidth loading={loading} onClick={() => onComplete(tradeId)}>
          Mark as Completed
        </Button>
      )}
    </Card>
  );
}
