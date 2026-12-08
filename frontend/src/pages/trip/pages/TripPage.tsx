import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Compass } from "lucide-react";

import TripCard from "../components/TripCard";
import { useAuth } from "@/context/useAuth";
import SectionBadge from "../../../components/ui/sectionBadge";
import { Tent } from "lucide-react";
import CreateButton from "@/components/ui/CreationButton";
import loginimage from "../../../images/loginImage.png";
import SearchBar from "@/components/ui/SearchBar";









const API_URL = "http://localhost:3000";


export interface trip {

    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;

	creator: {
		id : string;
		profile? : {
			username : string;
		} | null
	};


	coverImageUrl?: string;
	difficulty: "BEGINNER" | "INTERMEDIATE" | "EXPERT";
	maxParticipants: number;

	participants?: {
		id: string;
		userId : string;
		status : "PENDING" | "ACCEPTED" | "REJECTED";
	}[];

	mainDestination?: {
		name: string;
		region?: string;
	};

	status: "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED";
}

function TripsPage() {

const { accessToken, isInitializing, user } = useAuth();

const [trips, setTrips] = useState<trip[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [activeTab, setActiveTab] = useState<"all" | "upcoming" |"completed">("all");

const [searchQuery, setSearchQuery] = useState("");
const [membershipStatus, setMembershipStatus] = useState<Record<string, "PENDING" | "ACCEPTED">>({});
const [joiningTripId, setJoiningTripId] = useState<string | null>(null);
const [joinError, setJoinError] = useState("");

	useEffect(() => {

		if (isInitializing) return;


		if (!accessToken) {
				setLoading(false);
		return;
				}

		const controller = new AbortController();

		async function fetchTrips() {
			try {
					setLoading(true);
					setError("");

					const response = await fetch(`${API_URL}/trips`, {
						method: "GET",
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
						signal: controller.signal,
					});

					if (!response.ok) {
					throw new Error("Failed to load trips. Please try again.");
					}

					const data = await response.json();

					setTrips(data);
			}
			catch (err) {
				if (err instanceof Error )
				{
					if (err.name !== "AbortError") {
						setError(err.message);
					}
				}
				else {
					setError("An unexpected error occured.");
				}
			} finally {
				if (!controller.signal.aborted) {
					setLoading(false);
				}
			}
			}

			fetchTrips();



			return () => {
			controller.abort();
			};
		}, [accessToken, isInitializing]);
		// Wait for authentication restoration.
		if (isInitializing) {
		return (
		   <main className="min-h-screen bg-[#111413] p-8">
			 <p className="text-[#c2c8c1]">Restoring your session...</p>
		   </main>
		 );
		}

		// User must be authenticated.
		if (!accessToken) {
		return (
		   <main className="min-h-screen bg-[#111413] p-8">
			 <p className="text-[#c2c8c1]">
			   Please log in to explore trips.
			 </p>
		   </main>
		 );
	}




	const today = new Date();
			today.setHours(0, 0, 0, 0);

	const filteredTrips = trips.filter((curr_trip) =>
		{
			const endDate = new Date(curr_trip.endDate);
						endDate.setHours(0, 0, 0, 0);

			// Check which tab is selected
			const matchesTab =
								activeTab === "all" ||
								(activeTab === "upcoming" && endDate >= today) ||
								(activeTab === "completed" && endDate < today);

			// Search by curr_trip title or destination
			const search = searchQuery.toLowerCase().trim();

			const matchesSearch = curr_trip.title.toLowerCase().includes(search) ||
								curr_trip.mainDestination?.name?.toLowerCase().includes(search) ||
								curr_trip.mainDestination?.region?.toLowerCase().includes(search);

			return matchesTab && matchesSearch;
	});

		const handleJoinRequest = async (tripId: string) =>
		{
			if (!accessToken) {
				setJoinError("Please log in to request to join this trip.");
				return;
			}

			try {
				setJoiningTripId(tripId);
				setJoinError("");

				const response = await fetch(
				`${API_URL}/trips/${tripId}/participants`,
				{
					method: "POST",
					headers: {
					Authorization: `Bearer ${accessToken}`,
					},
				}
				);

				const data = await response.json();

				if (!response.ok) {
				throw new Error(
					data.message || "Unable to send your join request."
				);
				}

				setMembershipStatus((previous) => ({
				...previous,
				[tripId]: "PENDING",
				}));
			} catch (error) {
				setJoinError(
				error instanceof Error
					? error.message
					: "Something went wrong. Please try again."
				);
			} finally {
				setJoiningTripId(null);
			}
	};


	return (
		<main className="min-h-screen bg-[#111413] px-6 py-10">

			<section className="mx-auto max-w-7xl">

		<div className="group relative isolate mb-12 min-h-105 overflow-hidden rounded-4xl border border-white/10">

			{/* Background image */}
			<img
				src={loginimage}
				alt="Mountain landscape and outdoor expedition"
				className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.03]"
			/>

			{/* Dark overlay - lighter so the image stays visible */}
			<div className="absolute inset-0 -z-10 bg-[#111413]/20" />

			{/* Left gradient for text readability */}
			<div className="absolute inset-0 -z-10 bg-linear-to-r from-[#111413]/90 via-[#111413]/45 to-transparent" />

			{/* Bottom gradient */}
			<div className="absolute inset-0 -z-10 bg-linear-to-t from-[#111413]/75 via-transparent to-[#111413]/10" />

			{/* Header content */}
			<div className="relative flex min-h-105 flex-col justify-between p-7 sm:p-10 lg:p-14">

				{/* Top decorative label */}
				<div className="flex items-center justify-between">

					<div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e1e3e1] backdrop-blur-md">
						<span className="h-1.5 w-1.5 rounded-full bg-[#D9A477]" />
						Explore beyond the ordinary
					</div>

					<Compass
						size={28}
						className="hidden text-white/70 sm:block"
						strokeWidth={1.2}
					/>

				</div>

				{/* Main content */}
				<div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">

					<div className="max-w-2xl">

						<SectionBadge
							label="DISCOVER YOUR NEXT ADVENTURE"
							icon={Tent}
						/>

						<h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
							Find your next
							<span className="block text-[#D9A477]">
								great escape.
							</span>
						</h1>

						<p className="mt-5 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
							Discover breathtaking destinations, experience
							unforgettable adventures, and connect with people
							who share your passion for exploring.
						</p>

					</div>

					<div className="shrink-0 pb-1">
						<CreateButton
							to="/trips/create"
							label="Create a Trip"
							icon={Plus}
							classStyle={1}
						/>
					</div>

				</div>

			</div>

		</div>
				{/* Loading state */}
				{loading && (
					<div className="py-20 text-center">
						<p className="text-[#8c928c]">
							Loading available trips...
						</p>
					</div>
				)}

				{/* Error state */}
				{!loading && error && (
					<div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5">
						<p className="text-sm text-red-400">
							{error}
						</p>
					</div>
				)}

				{/* Empty state */}
				{!loading && !error && trips.length === 0 && (
					<div className="rounded-2xl border border-[#323534] bg-[#1d201f] px-6 py-16 text-center">

						<Compass
							size={36}
							className="mx-auto mb-4 text-[#accfb6]"
						/>

						<h2 className="text-xl font-semibold text-[#e1e3e1]">
							No trips available yet
						</h2>

						<p className="mx-auto mt-2 max-w-md text-sm text-[#8c928c]">
							There are no published trips at the moment.
							Why not create the first adventure?
						</p>

						<Link
							to="/trips/create"
							className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#accfb6] px-5 py-3 text-sm font-semibold text-[#111413] transition hover:bg-[#bddbc5]"
						>
							<Plus size={17} />
							Create your first trip
						</Link>

					</div>
				)}


                {/* Trips navigation and search */}
            <div className="mb-8 flex flex-col gap-5">

                {/* Tabs */}
                <div className="flex flex-wrap items-center gap-3">

                    <button
                        onClick={() => setActiveTab("all")}
                        className={`rounded-full px-6 py-2.5 text-sm font-medium transition-all ${
										activeTab === "all"
								? "bg-[#accfb6] text-[#111413]"
								: "border border-white/10 bg-[#191c1b] text-[#a5aaa5] hover:bg-[#282b29]"
									}`}
							>
                        All Trips
                    </button>

                    <button
                        onClick={() => setActiveTab("upcoming")}
                        className={`rounded-full px-6 py-2.5 text-sm font-medium transition-all ${
                            activeTab === "upcoming"
							? "bg-[#accfb6] text-[#111413]"
							: "border border-white/10 bg-[#191c1b] text-[#a5aaa5] hover:bg-[#282b29]"
													}`}
                    >
                        Upcoming
                    </button>

                    <button
                        onClick={() => setActiveTab("completed")}
                        className={`rounded-full px-6 py-2.5 text-sm font-medium transition-all ${
									activeTab === "completed"
								? "bg-[#accfb6] text-[#111413]"
								: "border border-white/10 bg-[#191c1b] text-[#a5aaa5] hover:bg-[#282b29]"
														}`}
                    >
                        Completed
                    </button>

                </div>

                {/* Search bar */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div className="relative w-full sm:max-w-sm">
                        <SearchBar placeHolder="Search trips or destinations..."
                                    searchedValue={searchQuery}
                                    setSearch={setSearchQuery}
                    />
                </div>

                    <p className="text-sm text-[#e1e3e1]">
                        {filteredTrips.length} {filteredTrips.length === 1 ? "trip" : "trips"} found
                    </p>

                </div>
            </div>


			{/* Loading state */}
			{loading && (
				<div className="py-20 text-center">
					<p className="text-[#8c928c]">
						Loading available trips...
					</p>
				</div>
			)}

			{/* Error state */}
			{!loading && error && (
				<div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5">
					<p className="text-sm text-red-400">{error}</p>
				</div>
			)}

			{/* No trips at all */}
			{!loading && !error && trips.length === 0 && (
				<div className="rounded-2xl border border-[#323534] bg-[#1d201f] px-6 py-16 text-center">
					<Compass size={36} className="mx-auto mb-4 text-[#accfb6]" />
					<h2 className="text-xl font-semibold text-[#e1e3e1]">
						No trips available yet
					</h2>
					<p className="mt-2 text-sm text-[#8c928c]">
						There are no published trips at the moment.
					</p>
				</div>
			)}

			{/* Search and tabs */}
			{!loading && !error && trips.length > 0 && (
				<>

					{/* No matching results */}
					{filteredTrips.length === 0 ? (
						<div className="rounded-2xl border border-[#323534] bg-[#1d201f] px-6 py-16 text-center">
							<Compass size={36} className="mx-auto mb-4 text-[#accfb6]" />
							<h2 className="text-xl font-semibold text-[#e1e3e1]">
								No matching trips
							</h2>
							<p className="mt-2 text-sm text-[#8c928c]">
								Try changing your search or selecting another category.
						</p>
					</div>
				) : (
					<>
						<div className="mb-6 flex items-center justify-between">
							<h2 className="text-lg font-semibold text-[#e1e3e1]">
								Available Adventures
							</h2>

							<span className="text-sm text-[#8c928c]">
								{filteredTrips.length} {filteredTrips.length === 1 ? "trip" : "trips"}
							</span>
						</div>

						{joinError && (
							<p className="mb-4 text-sm text-red-400">
								{joinError}
							</p>
						)}

						<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
							{filteredTrips.map((trip) => {
								const today = new Date();
								today.setHours(0, 0, 0, 0);

								const tripEndDate = new Date(trip.endDate);
								tripEndDate.setHours(0, 0, 0, 0);

								const isCompleted =
									trip.status === "COMPLETED" || tripEndDate < today;

								return (
									<TripCard
										userId={user?.id}
										key={trip.id}
										trip={trip}
										onJoin={() => handleJoinRequest(trip.id)}
										membershipStatus={membershipStatus}
										isJoining={joiningTripId === trip.id}
										isCompleted={isCompleted}
									/>
								);
								})}
						</div>
					</>
				)}
			</>
		)}

	</section>
	</main>
);

}

export default TripsPage;
