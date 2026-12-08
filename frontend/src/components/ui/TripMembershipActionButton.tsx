
import { Link } from "react-router-dom";
import { Pencil, CheckCircle2, Clock, Users,UserPlus } from "lucide-react";
interface TripMembershipActionProps {
	tripId: string;
	isCreator: boolean;
	isMember: boolean;
	isPending: boolean;
	isFull: boolean;
	onJoin?: (tripId: string) => void;
	isJoining: boolean;
	isCompleted : boolean;
}

function TripMembershipActionButton({
	tripId,
	isCreator,
	isMember,
	isPending,
	isFull,
	onJoin,
	isJoining,
	isCompleted,
}: TripMembershipActionProps) {
		const buttonClass =
		  "flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#accfb6]/60 px-3 py-3 text-sm font-semibold text-[#fffff] transition hover:bg-[#accfb6]/10"

		const disabledClass =
		  "bg-[#282b29] cursor-not-allowed";

		if (isCreator) {
		  return (
			<Link
			to={`/trips/${tripId}/edit`}
			className={`${buttonClass} bg-[#accfb6] text-[#111413] hover:bg-[#bddbc5]`}
			>
			<Pencil size={17} />
			Edit Trip
			</Link>
		  );
		}

		if (isMember) {
			return (
				<button
				type="button"
				disabled
				className={`${buttonClass} ${disabledClass} text-[#accfb6]`}
				>
				<CheckCircle2 size={17} />
				Joined
				</button>
			);
		}

		if (isPending) {
		  return (
			<button
			  type="button"
			  disabled
			  className={`${buttonClass} ${disabledClass} text-[#c2c8c1]`}
			>
				<Clock size={17} />
				Request Pending
			</button>
		  );
		}

		if (isFull) {
		  return (
			<button
			  type="button"
			  disabled
			  className={`${buttonClass} ${disabledClass} text-[#8c928c]`}
			>
				<Users size={17} />
				Trip Full
			</button>
		  );
		}

		return (
			<button
				type="button"
				onClick={() => onJoin?.(tripId)}
				disabled={!onJoin || isJoining || isCompleted}
				className={`${buttonClass} ${
				isCompleted
					? "cursor-not-allowed border-[#323534] bg-[#282b29] text-[#8c928c] opacity-100"
					: "bg-[#accfb6] text-[#111413] hover:bg-[#bddbc5] disabled:cursor-not-allowed disabled:opacity-40"
				}`}
			>
				<UserPlus size={17} />
				Join Trip
			</button>
			);
		}

export default TripMembershipActionButton;
