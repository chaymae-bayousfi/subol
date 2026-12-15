import { useEffect, useState , useCallback} from "react";
import {
  Link,
  NavLink,
  Outlet,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
	ArrowLeft,
	CalendarDays,
	MapPin,
	Users,
	Mountain,
	Compass,
	Share2,
	Pencil,
	Trash2,
} from "lucide-react";


import { useAuth } from "@/context/useAuth";
import type { TripDetails } from "../types/trip";
import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";


function formatDate(date: string) {
	return new Date(date).toLocaleDateString("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	});
}

function getImageUrl(path: string | null) 
{
	if (!path) 
		return null;

	if (/^https?:\/\//i.test(path)) 
		return path;

	return path.startsWith("/") ? path : `/${path}`;
}

export default function TripDetailsLayout() {
	const { id } = useParams<{ id: string }>();
	const { accessToken, user, isInitializing, apiFetch } = useAuth();

	const [trip, setTrip] = useState<TripDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [shareMessage, setShareMessage] = useState("");
	const [showLeaveModal, setShowLeaveModal] = useState(false);
	const [isLeaving, setIsLeaving] = useState(false);
	const [leaveError, setLeaveError] = useState<string | null>(null);

	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);
	const navigate = useNavigate();

	const [isJoining, setIsJoining] = useState(false);
	const [joinMessage, setJoinMessage] = useState("");
	const [joinError, setJoinError] = useState<string | null>(null);


	const handleLeaveTrip = async () => {
		if (!user?.id || !accessToken || !trip)
		return;

		try {
			setIsLeaving(true);
			setLeaveError(null);

			const response = await apiFetch(`/trips/${trip.id}/participants/${user.id}`,
			{
				method: "DELETE",
			}
			);

			const data = await response.json().catch(() => null);

			if (!response.ok) {
			throw new Error(data?.message || "Unable to leave this trip.");
			}

			setShowLeaveModal(false);
			navigate("/trips");

		} catch (error) {
			setLeaveError(error instanceof Error ? error.message : "Something went wrong."
		);
		} finally {
			setIsLeaving(false);
		}
	};

	const fetchTrip = useCallback(async (signal?: AbortSignal) => {
		if (!id || !accessToken)
			return;

		const response = await apiFetch(`/trips/${id}`, {
			signal,
		});

		if (!response.ok) {
			throw new Error("Unable to load this trip.");
		}

		const data: TripDetails = await response.json();
		setTrip(data);
	}, [id, accessToken, apiFetch]);

	useEffect(() => {
		if (isInitializing || !accessToken || !id) return;

		const controller = new AbortController();

		async function loadTrip() {
			try {
			setLoading(true);
			setError(null);
			await fetchTrip(controller.signal);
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

		loadTrip();

		return () => controller.abort();
	}, [fetchTrip, isInitializing, accessToken, id]);


	if (isInitializing || loading) {
	return (
		<div className="min-h-screen bg-[#0c0f0e] flex items-center justify-center">
		<div className="text-center">
			<Compass
			size={32}
			className="mx-auto mb-3 text-[#accfb6] animate-pulse"
			/>
			<p className="text-sm text-[#8c928c]">Loading trip...</p>
		</div>
		</div>
	);
	}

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

	const acceptedParticipants = trip.participants.filter(
		(participant) => participant.status === "ACCEPTED");


	const isCreator = trip.creator.id === user?.id;

	const isAcceptedParticipant = acceptedParticipants.some(
		(participant) => participant.userId === user?.id);

	const currentParticipant = trip.participants.find(
		(participant) => participant.userId === user?.id);

	const isPending = currentParticipant?.status === "PENDING";


	const totalParticipants = acceptedParticipants.length + 1;

	const isFull = totalParticipants >= trip.maxParticipants;

	const remainingSpots = Math.max(0, trip.maxParticipants - totalParticipants);

	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const tripEndDate = new Date(trip.endDate);
	tripEndDate.setHours(0, 0, 0, 0);

	const isCompleted = trip.status === "COMPLETED" || tripEndDate < today;

	const isJoinable =
    trip.status === "PLANNED" ||
    trip.status === "IN_PROGRESS";

	const showJoinButton =
		!isCreator &&
		!isAcceptedParticipant &&
		!isPending &&
		!isFull;

	const canAccessChat = isCreator || isAcceptedParticipant;
	const coverImage = getImageUrl(trip.coverImageUrl);

	const difficultyLabel =
	trip.difficulty.charAt(0) +
	trip.difficulty.slice(1).toLowerCase();

  const tabs = [
    { label: "Overview", path: `/trips/${trip.id}`, end: true },
    { label: "Itinerary", path: `/trips/${trip.id}/itinerary` },
    { label: "Participants", path: `/trips/${trip.id}/participants` },
    { label: "Posts", path: `/trips/${trip.id}/posts` },
	
	...(canAccessChat
	? [{ label: "CheckLists", path: `/trips/${trip.id}/checkList` }]
	: []),
   ...(canAccessChat && trip.conversation
    ? [{ label: "Chat", path: `/chat?c=${trip.conversation.id}&tab=GROUP` }]
    : []),
  ];


	const handleJoinTrip = async () => {
		if (!accessToken ||
			!trip ||
			isJoining ||
			isCompleted ||
			!isJoinable ||
			isFull ||
			isCreator ||
			isAcceptedParticipant ||
			isPending) 
		{
			return;
		}

		try {
				setIsJoining(true);
				setJoinError(null);
				setJoinMessage("");

				const response = await apiFetch(`/trips/${trip.id}/participants`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
				}
				);

				const data = await response.json().catch(() => null);

				if (!response.ok) {
				throw new Error(data?.message || "Unable to request to join this trip.");
				}

				setJoinMessage("Your request has been sent!");

				await fetchTrip();
		} catch (error) {
				setJoinError(
				error instanceof Error ? error.message : "Something went wrong."
				);
		} finally {
			setIsJoining(false);
		}
		};


	const handleShare = async () => {
		const tripUrl = `${window.location.origin}/trips/${trip.id}`;

		try {
			if (navigator.share) {
				await navigator.share({
					title: trip.title,
					text: `Check out this trip: ${trip.title}`,
					url: tripUrl,
				});
			} else {
				await navigator.clipboard.writeText(tripUrl);
				setShareMessage("Trip link copied!");
			}
		} catch (error) {
			if (error instanceof Error && error.name !== "AbortError") {
			setShareMessage("Unable to share trip.");}
		}
	};

	const handleEditTrip = () => {
			navigate(`/trips/${trip.id}/edit`);
	};

	const handleDeleteTrip = async () => {
		if (!trip || !accessToken)
			return;

		try {
				setIsDeleting(true);
				setDeleteError(null);

				const response = await apiFetch(`/trips/${trip.id}`,
				{
					method: "DELETE",
				});

				const data = await response.json().catch(() => null);

				if (!response.ok)
				{
					throw new Error(data?.message || "Unable to delete this trip.");
				}

				setShowDeleteModal(false);
				navigate("/trips");

		} catch (error)
		{
			setDeleteError(error instanceof Error ? error.message : "Something went wrong while deleting the trip."
			);
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<div className="min-h-screen bg-[#0c0f0e] text-[#e1e3e1]">
			<div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

				<div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

					<Link
					to="/trips"
					className="inline-flex items-center gap-2 text-sm text-[#8c928c] transition hover:text-[#accfb6]"
					>
					<ArrowLeft size={16} />
					Back to Trips
					</Link>

					{trip.creator.id === user?.id && (
					<button
						type="button"
						onClick={() => {
						setDeleteError(null);
						setShowDeleteModal(true);
						}}
						className="inline-flex w-full items-center justify-center gap-2
							rounded-lg border border-red-500/30 bg-red-500/10
							px-4 py-2 text-xs font-medium text-red-400
							transition hover:border-red-500/50 hover:bg-red-500/20
							sm:w-auto"
						>
						<Trash2 size={16} />
						Delete trip
					</button>
					)}
				</div>

				{/* Hero section */}
			<section className="relative min-h-[420px] overflow-hidden rounded-2xl border border-[#282b29] sm:min-h-[480px] sm:rounded-3xl lg:min-h-[520px]">

					{coverImage ? (
					<img
						src={coverImage}
						alt={trip.title}
						className="absolute inset-0 w-full h-full object-cover"
					/>
					) : (
					<div className="absolute inset-0 bg-linear-to-b from-[#323534] to-[#111413]" />
					)}

					<div className="absolute inset-0 bg-linear-to-t from-[#0c0f0e] via-[#0c0f0e]/45 to-black/10" />

					<div className="relative z-10 flex min-h-[420px] flex-col justify-end p-4 sm:min-h-[480px] sm:p-8 lg:min-h-[520px] lg:p-10">
					{/* Status */}
					<div className="mb-5">
						<span className="inline-flex items-center gap-2 rounded-full border border-[#accfb6]/30 bg-[#111413]/70 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#accfb6] backdrop-blur-md">
						<span className="w-1.5 h-1.5 rounded-full bg-[#ee710b]" />
						{trip.status.replaceAll("_", " ")}
						</span>
					</div>

					{/* Title */}
					<h1 className="max-w-3xl break-words font-serif text-2xl leading-tight sm:text-4xl lg:text-5xl">
						{trip.title}
					</h1>

					{/* Destination */}
					<div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#d0d4ce]">
						<MapPin size={16} className="text-[#ffb68c]" />
						{trip.mainDestination.name}

						{trip.mainDestination.region && (
						<span className="text-[#8c928c]">
							· {trip.mainDestination.region}
						</span>
						)}
					</div>

					{/* Trip metadata */}
					<div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

						{/* Dates */}
						<div className="flex min-w-0 items-center gap-3 rounded-xl
    									border border-white/10 bg-[#111413]/80
   										px-3 py-3 backdrop-blur-md sm:px-4">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#accfb6]/10">
							<CalendarDays size={18} className="text-[#accfb6]" />
						</div>
						<div className="min-w-0">
							<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
							Dates
							</p>
							<p className="text-sm font-semibold text-[#e1e3e1]">
							{formatDate(trip.startDate)} – {formatDate(trip.endDate)}
							</p>
						</div>
						</div>

						{/* Destination */}
						<div className="flex min-w-0 items-center gap-3 rounded-xl
										border border-white/10 bg-[#111413]/80
										px-3 py-3 backdrop-blur-md sm:px-4">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffb68c]/10">
							<MapPin size={18} className="text-[#ffb68c]" />
						</div>
						<div className="min-w-0">
							<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
							Destination
							</p>
							<p className="text-sm font-semibold text-[#e1e3e1]">
							{trip.mainDestination.name}
							</p>
						</div>
						</div>

						{/* Difficulty */}
						<div className="flex min-w-0 items-center gap-3 rounded-xl
										border border-white/10 bg-[#111413]/80
										px-3 py-3 backdrop-blur-md sm:px-4">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#accfb6]/10">
							<Mountain size={18} className="text-[#accfb6]" />
						</div>
						<div className="min-w-0">
							<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
							Difficulty
							</p>
							<p className="text-sm font-semibold text-[#e1e3e1]">
							{difficultyLabel}
							</p>
						</div>
						</div>

						{/* Participants */}
						<div className="flex min-w-0 items-center gap-3 rounded-xl
										border border-white/10 bg-[#111413]/80
										px-3 py-3 backdrop-blur-md sm:px-4">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffb68c]/10">
							<Users size={18} className="text-[#ffb68c]" />
						</div>
						<div>
							<p className="text-[9px] uppercase tracking-[0.18em] text-[#8c928c]">
							Participants
							</p>
							<p className="text-sm font-semibold text-[#e1e3e1]">
							{totalParticipants} / {trip.maxParticipants} spots
							</p>
							<p className="text-xs text-[#8c928c]">
								{isFull ? "No spots available" : `${remainingSpots} spots remaining`}
							</p>
						</div>
						</div>
					</div>

					<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
   
						<button
						onClick={handleShare}
							className="inline-flex w-full items-center justify-center gap-2 rounded-xl
							border border-[#accfb6]/30 bg-[#accfb6]/10
							px-5 py-3 text-sm font-medium text-[#accfb6]
							transition hover:bg-[#accfb6]/20 hover:border-[#accfb6]/50
							sm:w-auto"
							>
						<Share2 size={18} />
						Share trip
						</button>
						{showJoinButton && (
							<button
								type="button"
								onClick={handleJoinTrip}
								disabled={isCompleted || !isJoinable || isJoining}
								className={`inline-flex w-full items-center justify-center gap-2 rounded-xl
									border px-5 py-3 text-sm font-medium transition sm:w-auto
									${
										isCompleted || !isJoinable
											? "cursor-not-allowed border-[#323534] bg-[#323534] text-[#8c928c]"
											: "border-[#accfb6]/30 bg-[#accfb6] text-[#111413] hover:bg-[#c0ddc8] disabled:cursor-not-allowed disabled:opacity-40"
									}`}
							>
								{isJoining ? "Sending..." : "Join Trip"}
							</button>
						)}

						{/* Pending request */}
						{isPending && (
						<span className="w-full rounded-xl border border-[#D9A477]/30
							bg-[#D9A477]/10 px-5 py-3 text-center text-sm text-[#D9A477]
							sm:w-auto">
							Request pending
						</span>
						)}

						{/* Full trip */}
						{!isCreator &&
							!isAcceptedParticipant &&
							!isPending &&
							isFull && (
								<button
									type="button"
									disabled
									className="w-full cursor-not-allowed rounded-xl border border-red-500/30
										bg-red-500/10 px-5 py-3 text-center text-sm font-medium
										text-red-400 opacity-80 sm:w-auto"
								>
									Trip Full
								</button>
						)}
											
						{/* Creator actions */}
						{isCreator && !isCompleted && (
						<>
							<button
								type="button"
								onClick={handleEditTrip}
							className="inline-flex w-full items-center justify-center gap-2 rounded-xl
								border border-[#accfb6]/30 bg-[#accfb6]/10
								px-5 py-3 text-sm font-medium text-[#accfb6]
								transition hover:bg-[#accfb6]/20 sm:w-auto"
							>
							<Pencil size={17} />
							Edit trip
							</button>

							<button
								type="button"
								onClick={() => {
									setLeaveError(null);
									setShowLeaveModal(true);
								}}
							className="inline-flex w-full items-center justify-center gap-2 rounded-xl
								border border-red-500/30 bg-red-500/10
								px-5 py-3 text-sm font-medium text-red-400
								transition hover:bg-red-500/20 sm:w-auto"
							>
							Leave trip
							</button>
						</>
						)}

					{/* Participant action */}
					{trip.creator.id !== user?.id &&
					acceptedParticipants.some(
						(participant) => participant.userId === user?.id
					) && (
						<button
						type="button"
						onClick={() => {
							setLeaveError(null);
							setShowLeaveModal(true);
						}}
						className="inline-flex w-full items-center justify-center gap-2 rounded-xl
							border border-red-500/30 bg-red-500/10
							px-5 py-3 text-sm font-medium text-red-400
							transition hover:bg-red-500/20 sm:w-auto"
						>
						Leave trip
						</button>
					)}
					</div>
				</div>
			</section>

			{/* Navigation */}
			<nav className="mt-8 mb-8 flex gap-5 overflow-x-auto border-b border-[#282b29] px-1 sm:gap-6">
				{tabs.map((tab) => (
				<NavLink
					key={tab.label}
					to={tab.path}
					end={tab.end}
					className={({ isActive }) =>
						`shrink-0 whitespace-nowrap border-b-2 pb-3 text-sm transition sm:pb-4 ${
							isActive
								? "border-[#accfb6] font-medium text-[#accfb6]"
								: "border-transparent text-[#8c928c] hover:text-[#e1e3e1]"
						}`
					}
				>
					{tab.label}
				</NavLink>
				))}
			</nav>

			<Outlet
				context={{
					trip,
					refreshTrip: () => fetchTrip(),
				}}
			/>
			{shareMessage && (
				<div
					className="fixed bottom-4 left-4 right-4 z-50
					flex items-center justify-between gap-3
					rounded-xl border border-[#accfb6]/20
					bg-[#1d201f] px-4 py-3
					text-sm text-[#e1e3e1] shadow-xl
					sm:bottom-6 sm:left-auto sm:right-6 sm:w-auto"
				>
					<Share2 size={18} className="text-[#accfb6]" />
					{shareMessage}
					<button
					onClick={() => setShareMessage("")}
					className="ml-2 text-[#8c928c] hover:text-white"
					>
					×
					</button>
				</div>
			)}

		{showLeaveModal && (
			<ConfirmDeleteModal
				title="Leave this trip?"
				message={
					isCreator
					? acceptedParticipants.length > 0
					 ? "You are the trip creator. If you leave, ownership will be transferred to the oldest accepted participant. You will lose access to the trip and its group chat."
						: "You are the only member of this trip. Leaving will permanently delete the trip and its associated data. This action cannot be undone."
						: "Are you sure you want to leave this trip? You will lose access to its itinerary, group chat, and members-only content."
				}
				isDeleting={isLeaving}
				error={leaveError}
				onConfirm={handleLeaveTrip}
				confirmLabel="Leave"
				onCancel={() => {
					if (!isLeaving) {
					setShowLeaveModal(false);
					setLeaveError(null);
					}
				}}
			/>
		)}

				{showDeleteModal && (
				<ConfirmDeleteModal
					title="Delete this trip?"
					message="Are you sure you want to permanently delete this trip? Its itinerary, participants, posts, and associated data may also be deleted. This action cannot be undone."
					isDeleting={isDeleting}
					error={deleteError}
					onConfirm={handleDeleteTrip}
					onCancel={() => {
					if (!isDeleting) {
						setShowDeleteModal(false);
						setDeleteError(null);
					}
					}}
				/>
			)}

			{joinMessage && (
				<p className="text-sm text-[#accfb6]">
					{joinMessage}
				</p>
				)}

				{joinError && (
				<p className="text-sm text-red-400">
					{joinError}
				</p>
			)}
			</div>
		</div>
		);
}
