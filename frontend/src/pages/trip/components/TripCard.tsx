
import {
	MapPin,
	Mountain,
} from "lucide-react";

import TripCardActions from "@/components/ui/TripCardActions";

import type {trip} from "../pages/TripPage";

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
		<article className="group overflow-hidden rounded-2xl border border-[#323534] bg-[#1d201f] transition duration-300 hover:-translate-y-1 hover:border-[#accfb6]/50">

		{/* Cover image */}
		<div className="relative h-52 overflow-hidden bg-[#191c1b]">
			{trip.coverImageUrl ? (

			<img
				src={
					trip.coverImageUrl.startsWith("http://") ||
					trip.coverImageUrl.startsWith("https://")
						? trip.coverImageUrl
						: `http://localhost:3000${
							trip.coverImageUrl.startsWith("/")
								? ""
								: "/"
						}${trip.coverImageUrl}`
				}
				alt={trip.title}
				className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
				onError={(event) => {
					console.error(
						"Failed to load trip cover:",
						event.currentTarget.src
					);
				}}
			/>
				
		) : (
			<div className="flex h-full items-center justify-center">
			  <Mountain size={42} className="text-[#8c928c]" />
			</div>
		)}

		  {/* Difficulty badge */}
		<span className="absolute left-4 top-4 rounded-full border border-[#accfb6]/30 bg-[#111413]/85 px-3 py-1 text-xs font-semibold text-[#D9A477] backdrop-blur-sm">
			{trip.difficulty}
		</span>
		</div>

		{/* Trip information */}
		<div className="space-y-4 p-5">

		  {/* Title and destination */}
		  <div>
			<h2 className="text-xl font-semibold text-[#e1e3e1]">
			  {trip.title}
			</h2>

			<div className="mt-2 flex items-center gap-2 text-sm text-[#8c928c]">
			<MapPin size={15} className="shrink-0 text-[#D9A477]" />
			<span>
				{trip.mainDestination?.name}
				{trip.mainDestination?.region &&
				`, ${trip.mainDestination.region}`}
			</span>
			</div>
		</div>

		{/* Description */}
		<p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-[#c2c8c1]">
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
