
import {MapPin} from "lucide-react";

import TripCardActions from "@/components/ui/TripCardActions";

import type {trip} from "../pages/TripPage";
import { getImageUrl } from "@/utils/getAvatarUrl";

interface TripCardProps {
	trip: trip;
	userId?: string;
	onJoin?: (tripId: string) => void;
	membershipStatus: Record<string, "PENDING" | "ACCEPTED">;
	isJoining: boolean;
	isCompleted? : boolean;
}



function TripCard({ userId, trip, onJoin, membershipStatus, isJoining, isCompleted = false} : TripCardProps) 
{

	const isCreator = trip.creator.id === userId;

	const myParticipation = trip.participants?.find(
		(participant) => participant.userId === userId
		);

	const isMember = myParticipation?.status === "ACCEPTED";

	const isPending = membershipStatus[trip.id] === "PENDING" || myParticipation?.status === "PENDING";

	const acceptedParticipantCount = trip._count.participants;

	const totalParticipantCount = acceptedParticipantCount + 1;
	
	const isFull = totalParticipantCount >= trip.maxParticipants;


	return (	
		<article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#323534] bg-[#1d201f] transition duration-300 hover:border-[#accfb6]/50 sm:hover:-translate-y-1">
		{/* Cover image */}
		<div className="relative h-44 w-full overflow-hidden bg-[#191c1b] sm:h-52">
			<img
				src={getImageUrl(trip.coverImageUrl)}
				alt={`${trip.title} cover`}
				className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
				onError={(event) => {
					event.currentTarget.onerror = null;
					event.currentTarget.src = "/destination-placeholder.png";
				}}
			/>

		  {/* Difficulty badge */}
		<span className="absolute left-4 top-4 rounded-full border border-[#accfb6]/30 bg-[#111413]/85 px-3 py-1 text-xs font-semibold text-[#D9A477] backdrop-blur-sm">
			{trip.difficulty}
		</span>
		</div>

		{/* Trip information */}
		<div className="min-w-0 flex-1 space-y-4 p-4 sm:p-5">

		  {/* Title and destination */}
		  <div>
			<h2 className="break-words text-lg font-semibold text-[#e1e3e1] sm:text-xl">
			  {trip.title}
			</h2>

			<div className="mt-2 flex min-w-0 items-start gap-2 text-sm text-[#8c928c]">
				<MapPin
					size={15}
					className="mt-0.5 shrink-0 text-[#D9A477]"
				/>
				<span className="min-w-0 break-words">
					{trip.mainDestination?.name}
					{trip.mainDestination?.region &&
						`, ${trip.mainDestination.region}`}
				</span>
			</div>
		</div>

		{/* Description */}
		<p className="line-clamp-2 min-h-10 break-words text-sm leading-relaxed text-[#c2c8c1]">
			{trip.description || "No description provided."}
		</p>


		<TripCardActions
			tripId={trip.id}
			isFull={isFull}
			isCreator={isCreator}
			isMember={isMember}
			onJoin={onJoin}
			isPending={isPending}
			isJoining={isJoining}
			isCompleted={isCompleted}
		/>

		</div>
	</article>
	);
	}

export default TripCard;
