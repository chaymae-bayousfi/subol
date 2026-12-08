import { Link } from "react-router-dom";
import TripMembershipActionButton from "./TripMembershipActionButton";
import { Eye } from "lucide-react";

interface TripCardActionsProps {
	tripId: string;
	isFull?: boolean;
	onJoin?: (tripId: string) => void;
	isCreator?: boolean;
	isMember? : boolean;
	isPending? : boolean;
	isJoining: boolean;
	isCompleted : boolean;
}

function TripCardActions({

	tripId,
	isFull = false,
	onJoin,
	isCreator= false,
	isMember = false,
	isPending = false,
	isJoining,
	isCompleted,
	}: TripCardActionsProps) {

	return (
		<div className="flex gap-3 pt-1">

			<Link
				to={`/trips/${tripId}`}
				className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#accfb6]/60 px-3 py-3 text-sm font-semibold text-[#accfb6] transition hover:bg-[#accfb6]/10"
			>
				<Eye size={17} />
				View Trip
			</Link>

			<TripMembershipActionButton
				tripId={tripId}
				isCreator={isCreator}
				isMember={isMember}
				isPending={isPending}
				isFull={isFull}
				onJoin={onJoin}
				isJoining={isJoining}
				isCompleted={isCompleted}
			/>


		</div>
	);
}

export default TripCardActions;
