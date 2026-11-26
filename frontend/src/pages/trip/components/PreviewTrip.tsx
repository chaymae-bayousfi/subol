// import { useEffect, useState } from "react";
// import { useFormContext } from "react-hook-form";
// import {
//   CalendarDays,
//   Clock3,
//   Compass,
//   MapPin,
//   Mountain,
//   Users,
//   Route,
//   Sparkles,
//   ArrowUpRight,
// } from "lucide-react";

// import { useAuth } from "@/context/useAuth";
// import type { CreateTripFormData } from "../types/trip";
// import type { Destination } from "./TripInformationForm";
// import TripCoverPreviewForm from "./TripCoverPreviewForm";

// const API_URL = "http://localhost:3000";

// function formatDate(date: string) {
// 	if (!date) return "";

// 	return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
// 		weekday: "long",
// 		day: "numeric",
// 		month: "long",
// 		year: "numeric",
// 	});
// }

// function formatShortDate(date: string) {
// 	if (!date) return "";

// 	return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
// 		day: "numeric",
// 		month: "short",
// 	});
// }

// function formatTime(dateTime: string) {
// 	return dateTime.split("T")[1]?.slice(0, 5) ?? "";
// }

// export default function PreviewTrip() {

// 	const { watch } = useFormContext<CreateTripFormData>();
// 	const { accessToken, isInitializing } = useAuth();

// 	const [destinations, setDestinations] = useState<Destination[]>([]);
// 	const [loading, setLoading] = useState(true);
// 	const [error, setError] = useState("");

// 	const title = watch("title");
// 	const description = watch("description");
// 	const mainDestinationId = watch("mainDestinationId");
// 	const startDate = watch("startDate");
// 	const endDate = watch("endDate");
// 	const difficulty = watch("difficulty");
// 	const maxParticipants = watch("maxParticipants");
// 	const itineraryItems = watch("itineraryItems") ?? [];
// 	const [selectedCard, setSelectedCard] = useState<string | null>(null);



// 	const getCardClass = (cardId: string) =>
// 		`rounded-2xl border transition-all duration-200 cursor-pointer ${
// 		  selectedCard === cardId
// 			? "border-[#D9A477] shadow-[0_0_0_1px_#D9A477]"
// 			: "border-[#424843] hover:border-[#8c928c]"
// 		}`;

// 	useEffect(() => {

// 		if (isInitializing) return;

// 		if (!accessToken) {
// 			setError("Please log in to review destination information.");
// 			setLoading(false);
// 			return;
// 		}

// 		let cancelled = false;

// 		async function fetchDestinations() {
// 			try {
// 				setLoading(true);
// 				setError("");

// 				const response = await fetch(`${API_URL}/destinations`, {
// 					headers: {
// 					Authorization: `Bearer ${accessToken}`,
// 					},
// 				});

// 				if (!response.ok) {
// 					throw new Error(`Request failed: ${response.status}`);
// 				}

// 					const data = await response.json();
// 					const destinationList = Array.isArray(data) ? data : data.data;

// 					if (!Array.isArray(destinationList)) {
// 						throw new Error("Unexpected destination response.");
// 					}

// 				if (!cancelled) {
// 					setDestinations(destinationList);
// 			}
// 		} catch (err) {
// 				if (!cancelled) {
// 					setError(
// 						err instanceof Error ? err.message : "Something went wrong."
// 					);
// 				}
// 			} finally {
// 				if (!cancelled) {
// 				  setLoading(false);
// 			  }
// 			}
// 	}

// 	fetchDestinations();

// 	return () => {
// 		cancelled = true;
// 	};
// 	}, [accessToken, isInitializing]);

// 	const mainDestination = destinations.find(
// 		(destination) => destination.id === mainDestinationId
// 	);

// 	const groupedItems = itineraryItems.reduce< Record<string, typeof itineraryItems> >((groups, item) => {

// 		const day = item.startAt.split("T")[0];

// 		if (!day)
// 			return groups;

// 		if (!groups[day]) {
// 			groups[day] = [];
// 		}

// 		groups[day].push(item);

// 		return groups;
// 	}, {});

// 	const itineraryDays = Object.entries(groupedItems).sort(
// 		([dateA], [dateB]) => dateA.localeCompare(dateB)
// 	);

// 	const tripDuration =
// 		startDate && endDate
// 		? Math.max(
// 			1,
// 			Math.ceil(
// 			  (new Date(`${endDate}T12:00:00`).getTime() -
// 				new Date(`${startDate}T12:00:00`).getTime()) /
// 				(1000 * 60 * 60 * 24)
// 			) + 1
// 		  )
// 		: null;

// 	return (
// 	  <div className="space-y-10">

// 		{/* TRIP OVERVIEW */}
// 		<section className="relative overflow-hidden rounded-2xl border border-[#424843] bg-[#191c1b]">

// 		  {/* Subtle decorative background */}
// 		  <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#accfb6]/[0.06] blur-3xl" />
// 		  <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-[#D9A477]/[0.04] blur-3xl" />

// 		  <div className="relative p-6 sm:p-9">

// 			<div className="mb-6 flex items-center gap-3">
// 			  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/10 text-[#accfb6]">
// 				<Compass size={19} />
// 			  </span>

// 			  <div>
// 				<p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9A477]">
// 				  Your next adventure
// 				</p>
// 				<p className="mt-1 text-xs text-[#8c928c]">
// 				  Expedition overview
// 				</p>
// 			  </div>
// 			</div>

// 			<h2 className="max-w-2xl font-serif text-3xl leading-tight tracking-tight text-[#e1e3e1] sm:text-4xl">
// 			  {title || "Untitled expedition"}
// 			</h2>

// 			<div className="mt-4 h-px w-16 bg-[#accfb6]/60" />

// 			{description ? (
// 			  <p className="mt-5 max-w-2xl text-sm leading-7 text-[#b5bdb5]">
// 				{description}
// 			  </p>
// 			) : (
// 			  <p className="mt-5 text-sm italic text-[#737b74]">
// 				No description added yet.
// 			  </p>
// 			)}

// 			<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#c2c8c1]">

// 			  <div className="flex items-center gap-2">
// 				<MapPin size={15} className="text-[#accfb6]" />
// 				{loading
// 				  ? "Loading destination..."
// 				  : mainDestination?.name || "Destination not selected"}
// 			  </div>

// 			  {tripDuration && (
// 				<div className="flex items-center gap-2">
// 				  <CalendarDays size={15} className="text-[#accfb6]" />
// 				  {tripDuration} {tripDuration === 1 ? "day" : "days"}
// 				</div>
// 			  )}

// 			  {itineraryItems.length > 0 && (
// 				<div className="flex items-center gap-2">
// 				  <Route size={15} className="text-[#accfb6]" />
// 				  {itineraryItems.length} planned activities
// 				</div>
// 			  )}

// 			</div>
// 		  </div>

// 		  {/* OVERVIEW DETAILS */}
// 		  <div className="relative grid grid-cols-2 border-t border-[#424843] bg-[#111413]/40 sm:grid-cols-4">

// 			<div className="border-b border-r border-[#424843] p-5 sm:border-b-0">
// 			  <CalendarDays size={17} className="mb-4 text-[#accfb6]" />
// 			  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8c928c]">
// 				Departure
// 			  </p>
// 			  <p className="mt-2 text-sm font-medium text-[#e1e3e1]">
// 				{startDate ? formatShortDate(startDate) : "Not selected"}
// 			  </p>
// 			</div>

// 			<div className="border-b border-[#424843] p-5 sm:border-b-0 sm:border-r">
// 			  <CalendarDays size={17} className="mb-4 text-[#accfb6]" />
// 			  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8c928c]">
// 				Return
// 			  </p>
// 			  <p className="mt-2 text-sm font-medium text-[#e1e3e1]">
// 				{endDate ? formatShortDate(endDate) : "Not selected"}
// 			  </p>
// 			</div>

// 			<div className="border-r border-[#424843] p-5">
// 			  <Mountain size={17} className="mb-4 text-[#accfb6]" />
// 			  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8c928c]">
// 				Difficulty
// 			  </p>
// 			  <p className="mt-2 text-sm font-medium capitalize text-[#e1e3e1]">
// 				{difficulty?.toLowerCase() || "Not selected"}
// 			  </p>
// 			</div>

// 			<div className="p-5">
// 			  <Users size={17} className="mb-4 text-[#accfb6]" />
// 			  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8c928c]">
// 				Group limit
// 			  </p>
// 			  <p className="mt-2 text-sm font-medium text-[#e1e3e1]">
// 				{maxParticipants ?? "Not selected"} participants
// 			  </p>
// 			</div>

// 		  </div>
// 		</section>

// 		{/* MAIN DESTINATION */}
// 		<section className="space-y-5">

// 		  <div className="flex items-center gap-3">
// 			<span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#424843] bg-[#191c1b] text-[#accfb6]">
// 			  <MapPin size={18} />
// 			</span>

// 			<div>
// 			  <h3 className="font-serif text-xl text-[#e1e3e1]">
// 				Main destination
// 			  </h3>
// 			  <p className="mt-1 text-xs text-[#8c928c]">
// 				The place where your journey begins
// 			  </p>
// 			</div>
// 		  </div>

// 		  {loading ? (
// 			<div className="animate-pulse rounded-2xl border border-[#424843] bg-[#191c1b] p-6">
// 			  <div className="h-4 w-40 rounded bg-[#323534]" />
// 			  <div className="mt-3 h-3 w-24 rounded bg-[#282b29]" />
// 			</div>
// 		  ) : error ? (
// 			<p className="rounded-xl border border-red-900/40 bg-red-950/20 p-4 text-sm text-red-400">
// 			  {error}
// 			</p>
// 		  ) : (
// 			<div className="group relative overflow-hidden rounded-2xl border border-[#424843] bg-[#191c1b] p-6 transition-all duration-300 hover:border-[#accfb6]/30">

// 			  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#accfb6]/[0.04] blur-2xl transition-colors group-hover:bg-[#accfb6]/[0.08]" />

// 			  <div className="relative flex items-start justify-between gap-4">

// 				<div>
// 				  <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9A477]/20 bg-[#D9A477]/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#D9A477]">
// 					<Sparkles size={12} />
// 					Selected destination
// 				  </span>

// 				  <h4 className="font-serif text-2xl text-[#e1e3e1]">
// 					{mainDestination?.name ?? "Destination not found"}
// 				  </h4>

// 				  {mainDestination?.region && (
// 					<p className="mt-2 flex items-center gap-2 text-sm text-[#accfb6]">
// 					  <MapPin size={13} />
// 					  {mainDestination.region}
// 					</p>
// 				  )}

// 				  {mainDestination?.description && (
// 					<p className="mt-4 max-w-xl text-sm leading-7 text-[#8c928c]">
// 					  {mainDestination.description}
// 					</p>
// 				  )}
// 				</div>

// 				<span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#accfb6]/20 bg-[#accfb6]/10 text-[#accfb6] sm:flex">
// 				  <Compass size={22} />
// 				</span>

// 			  </div>
// 			</div>
// 		  )}
// 		</section>

// 		{/* ITINERARY */}
// 		<section className="space-y-6">

// 		  <div className="flex items-center justify-between gap-3">

// 			<div className="flex items-center gap-3">
// 			  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#424843] bg-[#191c1b] text-[#accfb6]">
// 				<Route size={18} />
// 			  </span>

// 			  <div>
// 				<h3 className="font-serif text-xl text-[#e1e3e1]">
// 				  Your itinerary
// 				</h3>
// 				<p className="mt-1 text-xs text-[#8c928c]">
// 				  Every moment of the journey
// 				</p>
// 			  </div>
// 			</div>

// 			<span className="rounded-full border border-[#accfb6]/20 bg-[#accfb6]/[0.07] px-3 py-1.5 text-xs font-medium text-[#accfb6]">
// 			  {itineraryItems.length} activities
// 			</span>

// 		  </div>

// 		  {itineraryDays.length === 0 ? (
// 			<div className="rounded-2xl border border-dashed border-[#424843] bg-[#191c1b]/60 px-5 py-12 text-center">
// 			  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#accfb6]/10 text-[#accfb6]">
// 				<Route size={22} />
// 			  </span>
// 			  <p className="mt-4 text-sm font-medium text-[#e1e3e1]">
// 				No activities planned yet
// 			  </p>
// 			  <p className="mt-2 text-xs text-[#8c928c]">
// 				Return to the itinerary step to add activities to your expedition.
// 			  </p>
// 			</div>
// 		  ) : (
// 			<div className="space-y-8">

// 			  {itineraryDays.map(([day, items], index) => (

// 				<div key={day}>

// 				  {/* DAY HEADING */}
// 				  <div className="mb-5 flex items-center gap-4">

// 					<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#accfb6]/25 bg-[#accfb6]/10 font-serif text-lg text-[#accfb6]">
// 					  {String(index + 1).padStart(2, "0")}
// 					</div>

// 					<div>
// 					  <p className="font-serif text-lg text-[#e1e3e1]">
// 						Day {index + 1}
// 					  </p>
// 					  <p className="mt-0.5 text-xs text-[#8c928c]">
// 						{formatDate(day)}
// 					  </p>
// 					</div>

// 					<div className="ml-auto text-right">
// 					  <p className="text-xs font-medium text-[#c2c8c1]">
// 						{items.length} {items.length === 1 ? "activity" : "activities"}
// 					  </p>
// 					  <p className="mt-1 text-[10px] uppercase tracking-wider text-[#737b74]">
// 						Planned
// 					  </p>
// 					</div>

// 				  </div>

// 				  {/* ACTIVITY TIMELINE */}
// 				  <div className="ml-5 space-y-3 border-l border-[#accfb6]/20 pl-7">

// 					{items
// 					  .slice()
// 					  .sort((a, b) => a.startAt.localeCompare(b.startAt))
// 					  .map((item) => {

// 						const destination = destinations.find(
// 						  (dest) => dest.id === item.destinationId
// 						);

// 						const activity = destination?.activities?.find(
// 						  (act) => act.id === item.activityId
// 						);

// 						return (
// 						  <div
// 							key={`${item.order}-${item.startAt}-${item.title}`}
// 							className="group relative rounded-xl border border-[#424843] bg-[#191c1b] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#accfb6]/30 hover:bg-[#1d201f]"
// 						  >

// 							{/* TIMELINE DOT */}
// 							<span className="absolute -left-[34px] top-6 h-3 w-3 rounded-full border-2 border-[#accfb6] bg-[#111413] transition-colors group-hover:bg-[#accfb6]" />

// 							<div className="flex flex-wrap items-start justify-between gap-3">

// 							  <div className="min-w-0">
// 								<h4 className="font-medium text-[#e1e3e1] transition-colors group-hover:text-[#accfb6]">
// 								  {item.title || "Untitled activity"}
// 								</h4>

// 								<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8c928c]">

// 								  <span className="flex items-center gap-1.5">
// 									<MapPin size={13} className="text-[#accfb6]" />
// 									{destination?.name ?? "Unknown destination"}
// 								  </span>

// 								  {activity && (
// 									<span className="flex items-center gap-1.5">
// 									  <Sparkles size={13} className="text-[#D9A477]" />
// 									  {activity.name}
// 									</span>
// 								  )}

// 								</div>
// 							  </div>

// 							  <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D9A477]/20 bg-[#D9A477]/[0.07] px-3 py-2 text-xs font-medium text-[#D9A477]">
// 								<Clock3 size={13} />
// 								{formatTime(item.startAt)}
// 								{item.endAt && ` – ${formatTime(item.endAt)}`}
// 							  </span>

// 							</div>

// 							{item.description && (
// 							  <p className="mt-4 border-t border-[#323534] pt-3 text-sm leading-6 text-[#8c928c]">
// 								{item.description}
// 							  </p>
// 							)}

// 						  </div>
// 						);
// 					  })}

// 				  </div>
// 				</div>
// 			  ))}

// 			</div>
// 		  )}
// 		</section>

// 		{/* COVER IMAGE */}
// 		<section className="space-y-5 border-t border-[#424843] pt-9">

// 		  <div className="flex items-center gap-3">
// 			<span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#424843] bg-[#191c1b] text-[#accfb6]">
// 			  <Sparkles size={18} />
// 			</span>

// 			<div>
// 			  <h3 className="font-serif text-xl text-[#e1e3e1]">
// 				Set the scene
// 			  </h3>
// 			  <p className="mt-1 text-xs text-[#8c928c]">
// 				Give your expedition its own identity
// 			  </p>
// 			</div>
// 		  </div>

// 		  <div className="rounded-2xl border border-[#424843] bg-[#191c1b] p-4 transition-colors duration-300 hover:border-[#accfb6]/30 sm:p-6">
// 			<TripCoverPreviewForm />
// 		  </div>

// 		</section>

// 	  </div>
// 	);
// }
