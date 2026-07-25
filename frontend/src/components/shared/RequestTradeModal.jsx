import { useState, useEffect } from "react";
import { LuArrowLeftRight } from "react-icons/lu"cd;
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { skillsService, tradesService } from "../../services/apiService";
import { toast } from "react-toastify";

/**
 * Modal used from a user's public profile ("Request Trade" button) to
 * create a new TradeRequest.
 *
 * Sender chooses:
 *  - offeredSkillId   — one of THEIR OWN "Teach" skills
 *  - requestedSkillId — one of the RECEIVER's "Teach" skills (i.e. the skill
 *                       the sender wants to learn from them)
 *  - message          — optional note
 *  - preferredSchedule — optional free-form scheduling preference
 *
 * All hard validation (self-trade, duplicates, ownership, skill type) is
 * enforced server-side; this component focuses on guiding the user to a
 * valid request and surfacing server errors clearly.
 */
export default function RequestTradeModal({ isOpen, onClose, receiver, onSent }) {
    const [mySkills, setMySkills] = useState([]);
    const [loadingSkills, setLoadingSkills] = useState(true);
    const [offeredSkillId, setOfferedSkillId] = useState("");
    const [requestedSkillId, setRequestedSkillId] = useState("");
    const [message, setMessage] = useState("");
    const [preferredSchedule, setPreferredSchedule] = useState("");
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const receiverTeachSkills = receiver?.teachSkills || [];

    // Load the current user's own "Teach" skills whenever the modal opens.
    useEffect(() => {
        if (!isOpen) return;

        setOfferedSkillId("");
        setRequestedSkillId("");
        setMessage("");
        setPreferredSchedule("");
        setErrors({});

        let cancelled = false;
        async function load() {
            setLoadingSkills(true);
            try {
                const all = await skillsService.getMySkills();
                const teach = (all || []).filter((s) => s.skillType === "TEACH");
                if (!cancelled) setMySkills(teach);
            } catch {
                if (!cancelled) toast.error("Failed to load your skills.");
            } finally {
                if (!cancelled) setLoadingSkills(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [isOpen]);

    function validate() {
        const e = {};
        if (!offeredSkillId) e.offeredSkillId = "Choose a skill you're offering.";
        if (!requestedSkillId) e.requestedSkillId = "Choose a skill you want to learn.";
        if (message.length > 1000) e.message = "Message must not exceed 1000 characters.";
        if (preferredSchedule.length > 200) e.preferredSchedule = "Preferred schedule must not exceed 200 characters.";
        return e;
    }

    async function handleSubmit() {
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setSubmitting(true);
        try {
            const created = await tradesService.sendTrade({
                receiverId: receiver.id,
                offeredSkillId: Number(offeredSkillId),
                requestedSkillId: Number(requestedSkillId),
                message: message.trim() || undefined,
                preferredSchedule: preferredSchedule.trim() || undefined,
            });
            toast.success(`Trade request sent to ${receiver.fullName}.`);
            onSent?.(created);
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to send trade request.");
        } finally {
            setSubmitting(false);
        }
    }

    const inputClass = (key) =>
        `w-full rounded-lg border px-3.5 py-2.5 text-sm
     focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-colors
     ${errors[key] ? "border-red-400 bg-red-50" : "border-border bg-white"}`;

    const noOwnTeachSkills = !loadingSkills && mySkills.length === 0;
    const noReceiverTeachSkills = receiverTeachSkills.length === 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Request a Trade with ${receiver?.fullName || ""}`} size="lg">
            <div className="space-y-4">

                {noOwnTeachSkills && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-700">
                        You don't have any "Teach" skills yet. Add one on your Skills page before sending a trade request.
                    </div>
                )}
                {noReceiverTeachSkills && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-700">
                        {receiver?.fullName} hasn't listed any "Teach" skills yet, so there's nothing to request.
                    </div>
                )}

                {/* Skill swap preview */}
                {(offeredSkillId || requestedSkillId) && (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                        <div className="flex-1 text-center">
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1">Offering</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">
                                {mySkills.find((s) => String(s.id) === String(offeredSkillId))?.name || "—"}
                            </p>
                        </div>
                        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-white border border-border shadow-sm">
                            <LuArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
                        </div>
                        <div className="flex-1 text-center">
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1">For</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">
                                {receiverTeachSkills.find((s) => String(s.id) === String(requestedSkillId))?.name || "—"}
                            </p>
                        </div>
                    </div>
                )}

                {/* Skill you're offering */}
                <div>
                    <Select
                        label="Skill you're offering"
                        value={offeredSkillId}
                        onChange={(e) => { setOfferedSkillId(e.target.value); setErrors((er) => ({ ...er, offeredSkillId: undefined })); }}
                        error={errors.offeredSkillId}
                        disabled={loadingSkills || noOwnTeachSkills}
                    >
                        <option value="">
                            {loadingSkills ? "Loading your skills…" : "Select a skill you can teach"}
                        </option>
                        {mySkills.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}{s.level ? ` (${s.level})` : ""}</option>
                        ))}
                    </Select>
                </div>

                {/* Skill to learn */}
                <div>
                    <Select
                        label="Skill you want to learn"
                        value={requestedSkillId}
                        onChange={(e) => { setRequestedSkillId(e.target.value); setErrors((er) => ({ ...er, requestedSkillId: undefined })); }}
                        error={errors.requestedSkillId}
                        disabled={noReceiverTeachSkills}
                    >
                        <option value="">
                            {`Select a skill ${receiver?.fullName || "they"} can teach`}
                        </option>
                        {receiverTeachSkills.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}{s.level ? ` (${s.level})` : ""}</option>
                        ))}
                    </Select>
                </div>

                {/* Message */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Message (optional)</label>
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={3}
                        placeholder="Say hi, and explain what you'd like to trade…"
                        className={`${inputClass("message")} resize-none`}
                    />
                    <p className={`mt-1 text-xs text-right ${message.length > 1000 ? "text-red-500" : "text-slate-400"}`}>
                        {message.length}/1000
                    </p>
                    {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message}</p>}
                </div>

                {/* Preferred schedule */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Preferred schedule (optional)</label>
                    <input
                        value={preferredSchedule}
                        onChange={(e) => setPreferredSchedule(e.target.value)}
                        placeholder="e.g. Weekday evenings 7–9 PM IST, or Saturday mornings"
                        className={inputClass("preferredSchedule")}
                    />
                    {errors.preferredSchedule && <p className="mt-1.5 text-xs text-red-500">{errors.preferredSchedule}</p>}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                    <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
                    <Button
                        variant="primary"
                        fullWidth
                        loading={submitting}
                        disabled={noOwnTeachSkills || noReceiverTeachSkills}
                        onClick={handleSubmit}
                    >
                        Send Trade Request
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
