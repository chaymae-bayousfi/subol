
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

const API_URL = "http://localhost:3000";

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

function getAvatarUrl(path: string | null) {
	if (!path)
		return null;
	if (path.startsWith("http"))
		return path;

	return `${API_URL}${path}`;
}

function getImageUrl(path: string | null) {
	if (!path)
		return null;

	if (path.startsWith("http")) {
		return path;
	}

	return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}




export default function OverviewTrip() {
	const {trip} = useOutletContext<TripOutletContext>();

	const acceptedParticipants = trip.participants.filter(
		(participant) => participant.status === "ACCEPTED"
	);

	const duration = getDuration(trip.startDate, trip.endDate);

	const organizer = trip.creator.profile;

	const avatarUrl = getAvatarUrl(organizer?.avatarUrl ?? null);
	const destinationImage = getImageUrl(trip.mainDestination.mainImageUrl);


	return (
		<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

		{/* MAIN COLUMN */}
		<div className="lg:col-span-2 space-y-6">

			{/* About */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-6">

			<div className="flex items-center gap-2 mb-4">
				<Compass size={18} className="text-[#accfb6]" />

				<h2 className="text-lg font-serif">
				About this expedition
				</h2>
			</div>

			<p className="text-sm text-[#b4bbb4] leading-7 whitespace-pre-line">
				{trip.description || "No description has been added yet."}
			</p>
			</section>

			{/* Destination */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-6">

			<div className="flex items-center gap-2 mb-4">
				<MapPin size={18} className="text-[#ffb68c]" />

				<h2 className="text-lg font-serif">
				Main destination
				</h2>
			</div>

			{destinationImage ? (
				<img
					src={destinationImage}
					alt={trip.mainDestination.name}
					className="w-full h-48 object-cover rounded-xl mb-4"
					onError={(event) => {
						console.error("Destination image failed to load:", destinationImage);
						event.currentTarget.style.display = "none";
					}}
				/>
				) : (
				<div className="w-full h-48 rounded-xl mb-4 bg-[#282b29] flex items-center justify-center">
					<MapPin size={28} className="text-[#8c928c]" />
					<span className="text-sm text-[#8c928c] ml-2">
					No destination image available
					</span>
				</div>
			)}

			<h3 className="text-base font-medium">
				{trip.mainDestination.name}
			</h3>

			{trip.mainDestination.region && (
				<p className="text-sm text-[#8c928c] mt-1">
				{trip.mainDestination.region}
				</p>
			)}

			</section>

			{/* Itinerary preview */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-6">

			<div className="flex items-center justify-between mb-5">

				<div className="flex items-center gap-2">
				<Route size={18} className="text-[#accfb6]" />

				<h2 className="text-lg font-serif">
					Itinerary preview
				</h2>
				</div>

				<Link
				to={`/trips/${trip.id}/itinerary`}
				className="inline-flex items-center gap-2 text-xs text-[#accfb6] hover:text-[#e1e3e1]"
				>
				View all
				<ArrowRight size={14} />
				</Link>

			</div>

			{trip.itineraryItems.length > 0 ? (

				<div className="space-y-4">

				{trip.itineraryItems.slice(0, 3).map((item, index) => (

					<div
					key={`${item.title}-${index}`}
					className="flex gap-4"
					>

					<div className="flex flex-col items-center">
						<div className="w-8 h-8 rounded-full bg-[#282b29] flex items-center justify-center text-xs text-[#accfb6]">
						{index + 1}
						</div>

						{index !== Math.min(trip.itineraryItems.length, 3) - 1 && (
						<div className="w-px flex-1 bg-[#323534] mt-2" />
						)}
					</div>

					<div className="flex-1 pb-3">
						<h3 className="text-sm font-medium">
						{item.title}
						</h3>

						{item.description && (
						<p className="text-xs text-[#8c928c] mt-1 leading-5">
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
		<aside className="space-y-6">

			{/* Trip at a glance */}
			<section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5">

			<h3 className="text-sm font-semibold mb-5">
				Trip at a glance
			</h3>

			<div className="space-y-5">

				<div className="flex items-center gap-3">
				<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					<MapPin size={16} className="text-[#ffb68c]" />
				</div>

				<div>
					<p className="text-[10px] text-[#8c928c]">
					Destination
					</p>

					<p className="text-sm">
					{trip.mainDestination.name}
					</p>
				</div>
				</div>

				<div className="flex items-center gap-3">
				<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					<CalendarDays size={16} className="text-[#ffb68c]" />
				</div>

				<div>
					<p className="text-[10px] text-[#8c928c]">
					Departure
					</p>

					<p className="text-sm">
					{formatDate(trip.startDate)}
					</p>
				</div>
				</div>

				<div className="flex items-center gap-3">
				<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					<Clock size={16} className="text-[#accfb6]" />
				</div>

				<div>
					<p className="text-[10px] text-[#8c928c]">
					Duration
					</p>

					<p className="text-sm">
					{duration} {duration === 1 ? "day" : "days"}
					</p>
				</div>
				</div>

				<div className="flex items-center gap-3">
				<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					<Mountain size={16} className="text-[#accfb6]" />
				</div>

				<div>
					<p className="text-[10px] text-[#8c928c]">
					Difficulty
					</p>

					<p className="text-sm">
					{trip.difficulty.charAt(0) +
						trip.difficulty.slice(1).toLowerCase()}
					</p>
				</div>
				</div>

				<div className="flex items-center gap-3">
				<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					<Users size={16} className="text-[#ffb68c]" />
				</div>

				<div>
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

			<h3 className="text-sm font-semibold mb-4">
				Trip organizer
			</h3>

			<div className="flex items-center gap-3">

				{avatarUrl ? (
				<img
					src={avatarUrl}
					alt={organizer?.userName ?? "Organizer"}
					className="w-11 h-11 rounded-full object-cover"
				/>
				) : (
				<div className="w-11 h-11 rounded-full bg-[#282b29] flex items-center justify-center">
					<UserRound size={20} className="text-[#accfb6]" />
				</div>
				)}

				<div>
				<p className="text-sm font-medium">
					{organizer
					? `${organizer.firstName} ${organizer.lastName}`
					: "Trip organizer"}
				</p>

				{organizer?.userName && (
					<p className="text-xs text-[#8c928c]">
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
