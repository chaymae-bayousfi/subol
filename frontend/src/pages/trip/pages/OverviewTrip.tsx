
import { useOutletContext, Link } from "react-router-dom";

import {
	Compass,
	MapPin,
	CalendarDays,
	Clock,
	Users,
	Mountain,
	ArrowRight,
	UserRound,
	Route,
} from "lucide-react";

import type { TripOutletContext } from "../types/trip";
import { getAvatarUrl } from "@/utils/getAvatarUrl";
import { useState } from "react";

function formatDate(date: string) {
	return new Date(date).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function getDuration(startDate: string, endDate: string) {

	const start = new Date(startDate);
	const end = new Date(endDate);

	const difference = end.getTime() - start.getTime();

	return Math.max(1, Math.ceil(difference / (1000 * 60 * 60 * 24)) + 1);
}

function getImageUrl(path: string | null) 
{
	if (!path) 
		return null;
	if (/^https?:\/\//i.test(path)) 
	{
		return path;
	}
	return path.startsWith("/") ? path : `/${path}`;
}




export default function OverviewTrip() {
	const {trip} = useOutletContext<TripOutletContext>();
	const [failedDestinationImage, setFailedDestinationImage] = useState<string | null>(null);
	const acceptedParticipants = trip.participants.filter(
		(participant) => participant.status === "ACCEPTED"
	);

	const duration = getDuration(trip.startDate, trip.endDate);

	const organizer = trip.creator.profile;

	const avatarUrl = getAvatarUrl(organizer?.avatarUrl ?? null);
	const destinationImage = getImageUrl(trip.mainDestination.mainImageUrl);


	return (
		<div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">

		{/* MAIN COLUMN */}
		<div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-2">

			{/* About */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-4 sm:p-6">

			<div className="mb-4 flex min-w-0 items-center gap-2">
				<Compass size={18} className="shrink-0 text-[#accfb6]" />

				<h2 className="min-w-0 break-words text-lg font-serif">
				About this expedition
				</h2>
			</div>

			<p className="break-words text-sm leading-7 text-[#b4bbb4] whitespace-pre-line">
				{trip.description || "No description has been added yet."}
			</p>
			</section>

			{/* Destination */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-4 sm:p-6">

			<div className="mb-4 flex min-w-0 items-center gap-2">
				<MapPin size={18} className="shrink-0 text-[#ffb68c]" />

				<h2 className="min-w-0 break-words text-lg font-serif">
				Main destination
				</h2>
			</div>

			{destinationImage && failedDestinationImage !== destinationImage ? (
				<img
					src={destinationImage}
					alt={trip.mainDestination.name}
					className="mb-4 h-40 w-full rounded-xl object-cover sm:h-48"
					onError={() => setFailedDestinationImage(destinationImage)}
				/>
			) : (
				<div className="mb-4 flex h-40 w-full flex-wrap items-center justify-center gap-2 rounded-xl bg-[#282b29] px-3 text-center sm:h-48">
					<MapPin size={28} className="text-[#8c928c]" />
					<span className="ml-2 text-sm text-[#8c928c]">
						No destination image available
					</span>
				</div>
			)}

			<h3 className="break-words text-base font-medium">
				{trip.mainDestination.name}
			</h3>

			{trip.mainDestination.region && (
				<p className="mt-1 break-words text-sm text-[#8c928c]">
				{trip.mainDestination.region}
				</p>
			)}

			</section>

			{/* Itinerary preview */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-4 sm:p-6">

			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">

				<div className="flex min-w-0 items-center gap-2">
				<Route size={18} className="shrink-0 text-[#accfb6]" />

				<h2 className="min-w-0 break-words text-lg font-serif">
					Itinerary preview
				</h2>
				</div>

				<Link
				to={`/trips/${trip.id}/itinerary`}
				className="inline-flex shrink-0 items-center gap-2 text-xs text-[#accfb6] hover:text-[#e1e3e1]"
				>
				View all
				<ArrowRight size={14} />
				</Link>

			</div>

			{trip.itineraryItems.length > 0 ? (

				<div className="space-y-4">

				{trip.itineraryItems.slice(0, 3).map((item, index) => (

					<div
					key={item.id}
					className="flex min-w-0 gap-3 sm:gap-4"
					>

					<div className="flex shrink-0 flex-col items-center">
						<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#282b29] text-xs text-[#accfb6]">
						{index + 1}
						</div>

						{index !== Math.min(trip.itineraryItems.length, 3) - 1 && (
						<div className="w-px flex-1 bg-[#323534] mt-2" />
						)}
					</div>

					<div className="min-w-0 flex-1 pb-3">
						<h3 className="break-words text-sm font-medium">
						{item.title}
						</h3>

						{item.description && (
						<p className="mt-1 break-words text-xs leading-5 text-[#8c928c]">
							{item.description}
						</p>
						)}

						<p className="text-xs text-[#accfb6] mt-2">
						{formatDate(item.startAt)}
						</p>
					</div>

					</div>

				))}

				</div>

			) : (

				<p className="text-sm text-[#8c928c]">
				No itinerary has been added yet.
				</p>

			)}

			</section>

		</div>

		{/* SIDEBAR */}
		<aside className="min-w-0 space-y-4 sm:space-y-6">

			{/* Trip at a glance */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5">

			<h3 className="text-sm font-semibold mb-5">
				Trip at a glance
			</h3>

			<div className="space-y-5">

				<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#282b29]">
					<MapPin size={16} className="text-[#ffb68c]" />
				</div>

				<div className="min-w-0 flex-1">
					<p className="text-[10px] text-[#8c928c]">
					Destination
					</p>

					<p className="break-words text-sm">
					{trip.mainDestination.name}
					</p>
				</div>
				</div>

				<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#282b29]">
					<CalendarDays size={16} className="text-[#ffb68c]" />
				</div>

				<div className="min-w-0 flex-1">
					<p className="text-[10px] text-[#8c928c]">
					Departure
					</p>

					<p className="text-sm">
					{formatDate(trip.startDate)}
					</p>
				</div>
				</div>

				<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#282b29]">
					<Clock size={16} className="text-[#accfb6]" />
				</div>

				<div className="min-w-0 flex-1">
					<p className="text-[10px] text-[#8c928c]">
					Duration
					</p>

					<p className="text-sm">
					{duration} {duration === 1 ? "day" : "days"}
					</p>
				</div>
				</div>

				<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#282b29]">
					<Mountain size={16} className="text-[#accfb6]" />
				</div>

				<div className="min-w-0 flex-1">
					<p className="text-[10px] text-[#8c928c]">
					Difficulty
					</p>

					<p className="text-sm">
					{trip.difficulty.charAt(0) +
						trip.difficulty.slice(1).toLowerCase()}
					</p>
				</div>
				</div>

				<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#282b29]">
					<Users size={16} className="text-[#ffb68c]" />
				</div>

				<div className="min-w-0 flex-1">
					<p className="text-[10px] text-[#8c928c]">
					Participants
					</p>

					<p className="text-sm">
					{acceptedParticipants.length} / {trip.maxParticipants}
					</p>
				</div>
				</div>

			</div>

			</section>
			{/* Organizer */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5">

				<h3 className="mb-4 text-sm font-semibold">
					Trip organizer
				</h3>

				<div className="flex min-w-0 items-center gap-3">

					{avatarUrl ? (
						<img
							src={avatarUrl}
							alt={organizer?.userName ?? "Organizer"}
							className="h-11 w-11 shrink-0 rounded-full object-cover"
						/>
					) : (
						<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#282b29]">
							<UserRound size={20} className="text-[#accfb6]" />
						</div>
					)}

					<div className="min-w-0 flex-1">
						<p className="break-words text-sm font-medium">
							{organizer
								? `${organizer.firstName} ${organizer.lastName}`
								: "Trip organizer"}
						</p>

						{organizer?.userName && (
							<p className="break-all text-xs text-[#8c928c]">
								@{organizer.userName}
							</p>
						)}
					</div>

				</div>

</section>
			

		</aside>

		</div>
	);
}
