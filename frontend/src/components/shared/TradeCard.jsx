import { FiClock, FiCheckCircle, FiXCircle, FiSlash, FiCalendar } from "react-icons/fi";
import { LuArrowLeftRight } from "react-icons/lu";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";

const statusConfig = {
  PENDING:   { label: "Pending",   variant: "amber", Icon: FiClock        },
  ACCEPTED:  { label: "Accepted",  variant: "green", Icon: FiCheckCircle  },
  REJECTED:  { label: "Rejected",  variant: "red",   Icon: FiXCircle      },
  COMPLETED: { label: "Completed", variant: "blue",  Icon: FiCheckCircle  },
  CANCELLED: { label: "Cancelled", variant: "gray",  Icon: FiSlash        },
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

  const cfg       = statusConfig[status] || { label: status, variant: "gray", Icon: FiClock };
  const isSender   = senderId   === currentUserId;
  const isReceiver = receiverId === currentUserId;
  const otherName  = isSender ? receiverName : senderName;
  const StatusIcon = cfg.Icon;

  return (
      <Card className="flex flex-col gap-4">

        {/* Header — avatar + name + status */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar name={otherName} size="sm" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{otherName}</p>
              <p className="text-xs text-slate-400">
                {isSender ? "You sent" : "Received from them"} ·{" "}
                {createdAt ? new Date(createdAt).toLocaleDateString() : ""}
              </p>
            </div>
          </div>

          <Badge variant={cfg.variant} className="flex items-center gap-1.5">
            <StatusIcon className="h-3 w-3" />
            {cfg.label}
          </Badge>
        </div>

        {/* Skill swap row */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
          <div className="flex-1 text-center">
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1">
              Offering
            </p>
            <p className="text-sm font-semibold text-slate-800 truncate">{offeredSkill}</p>
          </div>

          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-white border border-border shadow-sm">
            <LuArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
          </div>

          <div className="flex-1 text-center">
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1">
              For
            </p>
            <p className="text-sm font-semibold text-slate-800 truncate">{requestedSkill}</p>
          </div>
        </div>

        {/* Optional message */}
        {message && (
            <p className="text-sm text-slate-500 italic border-l-2 border-slate-200 pl-3">
              "{message}"
            </p>
        )}

        {/* Optional preferred schedule */}
        {preferredSchedule && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <FiCalendar className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
              {preferredSchedule}
            </p>
        )}

        {/* Actions — only shown when relevant */}
        {status === "PENDING" && isReceiver && (
            <div className="flex gap-2">
              <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  loading={loading}
                  onClick={() => onAccept(tradeId)}
              >
                Accept
              </Button>
              <Button
                  variant="danger"
                  size="sm"
                  fullWidth
                  loading={loading}
                  onClick={() => onReject(tradeId)}
              >
                Decline
              </Button>
            </div>
        )}

        {status === "PENDING" && isSender && (
            <Button
                variant="secondary"
                size="sm"
                fullWidth
                loading={loading}
                onClick={() => onCancel(tradeId)}
            >
              Cancel Request
            </Button>
        )}

        {status === "ACCEPTED" && (isSender || isReceiver) && (
            <Button
                variant="secondary"
                size="sm"
                fullWidth
                loading={loading}
                onClick={() => onComplete(tradeId)}
            >
              Mark as Completed
            </Button>
        )}
      </Card>
  );
}
