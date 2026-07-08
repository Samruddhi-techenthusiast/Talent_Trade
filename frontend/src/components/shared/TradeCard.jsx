import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
const statusCfg = {
  PENDING:   { label:"Pending",   variant:"amber" },
  ACCEPTED:  { label:"Accepted",  variant:"green" },
  REJECTED:  { label:"Rejected",  variant:"red"   },
  COMPLETED: { label:"Completed", variant:"blue"  },
  CANCELLED: { label:"Cancelled", variant:"gray"  },
};
export default function TradeCard({ trade, currentUserId, onAccept, onReject, onComplete, loading }) {
  const { tradeId, senderName, senderId, receiverName, receiverId, offeredSkill, requestedSkill, status, message, createdAt } = trade;
  const cfg = statusCfg[status] || { label:status, variant:"gray" };
  const isSender = senderId === currentUserId;
  const isReceiver = receiverId === currentUserId;
  const otherName = isSender ? receiverName : senderName;
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={otherName} size="sm" />
          <div>
            <p className="text-sm font-semibold text-slate-900">{otherName}</p>
            <p className="text-xs text-slate-400">{isSender?"You sent":"Received"} · {createdAt ? new Date(createdAt).toLocaleDateString() : ""}</p>
          </div>
        </div>
        <Badge variant={cfg.variant}>{cfg.label}</Badge>
      </div>
      <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm">
        <div className="text-center flex-1"><p className="text-xs text-slate-400 mb-0.5">Offering</p><p className="font-medium text-slate-800">{offeredSkill}</p></div>
        <div className="text-slate-300 font-bold">⇄</div>
        <div className="text-center flex-1"><p className="text-xs text-slate-400 mb-0.5">For</p><p className="font-medium text-slate-800">{requestedSkill}</p></div>
      </div>
      {message && <p className="text-sm text-slate-500 italic">"{message}"</p>}
      {status === "PENDING" && isReceiver && (
        <div className="flex gap-2">
          <Button variant="primary" size="sm" fullWidth loading={loading} onClick={()=>onAccept(tradeId)}>Accept</Button>
          <Button variant="danger"  size="sm" fullWidth loading={loading} onClick={()=>onReject(tradeId)}>Reject</Button>
        </div>
      )}
      {status === "ACCEPTED" && (isSender||isReceiver) && (
        <Button variant="secondary" size="sm" fullWidth loading={loading} onClick={()=>onComplete(tradeId)}>Mark as Completed</Button>
      )}
    </Card>
  );
}
