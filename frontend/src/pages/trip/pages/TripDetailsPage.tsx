import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Mountain,
  Pencil,
  Clock,
  Compass,

} from "lucide-react";

import { useAuth } from "@/context/useAuth";
// import PostsSection from "@/pages/posts/CreatePostForm";
// import type { Post } from "@/pages/posts/postType";


const API_URL = "http://localhost:3000";


interface TripDetails {
	id: string;
	title: string;
	coverImageUrl: string | null;
	description: string | null;
	startDate: string;
	endDate: string;
	difficulty: "BEGINNER" | "INTERMEDIATE" | "EXPERT";
	maxParticipants: number;
	status: string;

	mainDestination: {
		id: string;
		name: string;
		region: string | null;
		mainImageUrl: string | null;
	};

	creator: {
		id: string;
		profile: {
		  userName: string;
		  firstName: string;
		  lastName: string;
		  avatarUrl: string | null;
		} | null;
	};

	participants: {
		userId: string;
		status: string;
	}[];

	itineraryItems: {
		title: string;
		description: string | null;
		startAt: string;
		endAt: string;
	}[];
}



function formatDate(date: string) {
	return new Date(date).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function getImageUrl(path: string | null) {

	if (!path)
		return null;

	if (path.startsWith("http")) {
		return path;
	}

	return `${API_URL}${path}`;
}



export default function TripDetailsPage() {


	const { id } = useParams<{ id: string }>();

	const { accessToken, user, isInitializing } = useAuth();

	const [trip, setTrip] = useState<TripDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);


	// const [posts, setPosts] = useState<Post[]>([]);
	// const [isSubmittingPost, setIsSubmittingPost] = useState(false);

	// Fetch trip information
	useEffect(() => {
		if (isInitializing || !accessToken || !id)
			return;

		const controller = new AbortController();

		async function fetchTrip() {
			try {
				setLoading(true);
				setError(null);

				const response = await fetch(`${API_URL}/trips/${id}`, {
				method: "GET",
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
				signal: controller.signal,
				});

				if (!response.ok) {
				throw new Error("Unable to load this trip.");
				}

				const data: TripDetails = await response.json();

				setTrip(data);
			} catch (err) {
				if (err instanceof Error && err.name !== "AbortError") {
				setError(err.message);
				}
			} finally {
				if (!controller.signal.aborted) {
				setLoading(false);
				}
			}
		}

		fetchTrip();

		return () => {
		  controller.abort();
		};
	}, [id, accessToken, isInitializing]);

	// Loading
	if (isInitializing || loading) {
		return (
		<div className="min-h-screen bg-[#0c0f0e] flex items-center justify-center">
		  <div className="text-center">
			<Compass className="mx-auto mb-3 text-[#accfb6] animate-pulse" size={32} />
			<p className="text-sm text-[#8c928c]">
			  Loading trip...
			</p>
		  </div>
		</div>
		);
	}

	// Error
	if (error || !trip) {
		return (
		<div className="min-h-screen bg-[#0c0f0e] flex flex-col items-center justify-center px-4">
		  <Mountain size={40} className="text-[#accfb6] mb-4" />

		  <h2 className="text-xl font-semibold text-[#e1e3e1]">
			Trip not found
		  </h2>

		  <p className="text-sm text-[#8c928c] mt-2">
			{error || "This trip does not exist."}
		  </p>

		<Link
			to="/trips"
			className="mt-6 text-sm text-[#accfb6] hover:underline"
		>
		Back to trips
		</Link>
		</div>
	);
	}


	const isCreator = trip.creator.id === user?.id;

	const acceptedParticipants = trip.participants.filter(
		(participant) => participant.status === "ACCEPTED"
	);

	const coverImage = getImageUrl(trip.coverImageUrl);

	// const creatorName = trip.creator.profile?.userName || `${trip.creator.profile?.firstName ?? ""} ${trip.creator.profile?.lastName ?? ""}`.trim() ||"Unknown creator";

	// const creatorAvatar = getImageUrl(
	//   trip.creator.profile?.avatarUrl ?? null
	// );

	const difficultyLabel = trip.difficulty.charAt(0) + trip.difficulty.slice(1).toLowerCase();

	// const handleCreatePost = (content: string, images: File[]) => {
	// 	console.log(`${content} ${images[0]}`)
	// }


	// const handleLikedPost= ()=>{

	// }
	// const handleCommentPost= ()=>{

	// }
	// const handleDeletePost= ()=>{

	// }





	return (
		<div className="min-h-screen bg-[#0c0f0e] text-[#e1e3e1]">


		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">


			<Link
				to="/trips"
				className="inline-flex items-center gap-2 text-xs text-[#8c928c] hover:text-[#accfb6] transition mb-5"
			>
			<ArrowLeft size={14} />
			Back to trips
			</Link>

			<section className="relative min-h-105 md:min-h-120 rounded-3xl overflow-hidden border border-[#282b29]">

			{/* Cover image */}
			{ coverImage ? (
			<img
				src={coverImage}
				alt={trip.title}
				className="absolute inset-0 w-full h-full object-cover"
				/>
			) : (
			  <div className="absolute inset-0 bg-linear-to-br from-[#323534] to-[#111413]" />
			)}


			<div className="absolute inset-0 bg-linear-to-t from-[#0c0f0e] via-[#0c0f0e]/45 to-black/10" />


			<div className="relative z-10 min-h-105 md:min-h-120 flex flex-col justify-end p-6 sm:p-10">


			  <div className="mb-5">
				<span className="inline-flex items-center gap-2 rounded-full border border-[#accfb6]/30 bg-[#111413]/70 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#accfb6] backdrop-blur-md">
				  <span className="w-1.5 h-1.5 rounded-full bg-[#ee710b]" />
				  {trip.status.replaceAll("_", " ")}
				</span>
			  </div>

			  {/* Title */}
			  <h1 className="max-w-3xl text-3xl sm:text-4xl md:text-5xl font-serif leading-tight">
				{trip.title}
			  </h1>

			  {/* Destination */}
			  <div className="flex items-center gap-2 mt-3 text-sm text-[#d0d4ce]">
				<MapPin size={16} className="text-[#ffb68c]" />
				{trip.mainDestination.name}
				{trip.mainDestination.region && (
				  <span className="text-[#8c928c]">
					· {trip.mainDestination.region}
				  </span>
				)}
			  </div>

			  {/* Trip metadata */}


			<div className="flex flex-wrap items-center gap-3 mt-6">

			{/* Dates */}
			<div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#111413]/80 px-4 py-2.5 backdrop-blur-md">
				<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#accfb6]/10">
				<CalendarDays size={18} className="text-[#accfb6]" />
				</div>
				<div>
				<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
					Dates
				</p>
				<p className="text-sm font-semibold text-[#e1e3e1]">
					{formatDate(trip.startDate)} – {formatDate(trip.endDate)}
				</p>
				</div>
			</div>

			{/* Destination */}
			<div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#111413]/80 px-4 py-2.5 backdrop-blur-md">
				<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffb68c]/10">
				<MapPin size={18} className="text-[#ffb68c]" />
				</div>
				<div>
				<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
					Destination
				</p>
				<p className="text-sm font-semibold text-[#e1e3e1]">
					{trip.mainDestination.name}
				</p>
				</div>
			</div>

			{/* Difficulty */}
			<div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#111413]/80 px-4 py-2.5 backdrop-blur-md">
				<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#accfb6]/10">
				<Mountain size={18} className="text-[#accfb6]" />
				</div>
				<div>
				<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
					Difficulty
				</p>
				<p className="text-sm font-semibold text-[#e1e3e1]">
					{difficultyLabel}
				</p>
				</div>
			</div>

			{/* Participants */}
			<div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#111413]/80 px-4 py-2.5 backdrop-blur-md">
				<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffb68c]/10">
				<Users size={18} className="text-[#ffb68c]" />
				</div>
				<div>
				<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
					Participants
				</p>
				<p className="text-sm font-semibold text-[#e1e3e1]">
					{acceptedParticipants.length} / {trip.maxParticipants} spots
				</p>
				</div>
			</div>

			</div>


		</div>
	</section>

		  {/* ---------------------------------------- */}
		  {/* NAVIGATION */}
		  {/* ---------------------------------------- */}

		  <nav className="flex items-center gap-6 overflow-x-auto border-b border-[#282b29] mt-8 mb-8">

			<Link
			  to={`/trips/${trip.id}`}
			  className="shrink-0 border-b-2 border-[#accfb6] pb-4 text-sm font-medium text-[#accfb6]"
			>
			  Overview
			</Link>

			<Link
			  to={`/trips/${trip.id}/itinerary`}
			  className="shrink-0 pb-4 text-sm text-[#8c928c] hover:text-[#e1e3e1] transition"
			>
			  Itinerary
			</Link>

			<Link
			  to={`/trips/${trip.id}/participants`}
			  className="shrink-0 pb-4 text-sm text-[#8c928c] hover:text-[#e1e3e1] transition"
			>
			  Participants
			</Link>

			<Link
			  to={`/trips/${trip.id}/posts`}
			  className="shrink-0 pb-4 text-sm text-[#8c928c] hover:text-[#e1e3e1] transition"
			>
			  Posts
			</Link>

			<Link
			  to={`/trips/${trip.id}/safety`}
			  className="shrink-0 pb-4 text-sm text-[#8c928c] hover:text-[#e1e3e1] transition"
			>
			  Safety
			</Link>

		  </nav>

		  {/* ---------------------------------------- */}
		  {/* OVERVIEW CONTENT */}
		  {/* ---------------------------------------- */}

		  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

			{/* Main column */}
			<div className="lg:col-span-2 space-y-6">

			  <section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-6">

				<div className="flex items-center gap-2 mb-4">
				  <Compass size={17} className="text-[#accfb6]" />
				  <h2 className="text-lg font-serif">
					About this expedition
				  </h2>
				</div>

				<p className="text-sm text-[#b4bbb4] leading-7 whitespace-pre-line">
				  {trip.description || "No description has been added yet."}
				</p>

			  </section>

			  {/* We'll add the post composer and feed here next */}

			</div>

			{/* Sidebar */}
			<aside className="space-y-6">

			  <section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5">

				<h3 className="text-sm font-semibold mb-4">
				  Trip at a glance
				</h3>

				<div className="space-y-4">

				  <div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					  <MapPin size={16} className="text-[#ffb68c]" />
					</div>
					<div>
					  <p className="text-[10px] text-[#8c928c]">Destination</p>
					  <p className="text-sm">{trip.mainDestination.name}</p>
					</div>
				  </div>

				  <div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					  <CalendarDays size={16} className="text-[#ffb68c]" />
					</div>
					<div>
					  <p className="text-[10px] text-[#8c928c]">Departure</p>
					  <p className="text-sm">{formatDate(trip.startDate)}</p>
					</div>
				  </div>

				  <div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					  <Clock size={16} className="text-[#accfb6]" />
					</div>
					<div>
					  <p className="text-[10px] text-[#8c928c]">Return</p>
					  <p className="text-sm">{formatDate(trip.endDate)}</p>
					</div>
				  </div>

				  <div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-lg bg-[#282b29] flex items-center justify-center">
					  <Users size={16} className="text-[#accfb6]" />
					</div>
					<div>
					  <p className="text-[10px] text-[#8c928c]">Participants</p>
					  <p className="text-sm">
						{acceptedParticipants.length} / {trip.maxParticipants}
					  </p>
					</div>
				  </div>

				</div>
			  </section>

			</aside>
		  </div>
			{/* <PostsSection posts={posts}
			 			onCreatePost={handleCreatePost}
						isSubmitting={isSubmittingPost}
						onLikePost={handleLikedPost}
						onCommentPost={handleCommentPost}
						onDeletePost={handleDeletePost}
			/> */}
		</div>

	  </div>
	);
}
