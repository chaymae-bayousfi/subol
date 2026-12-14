
import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
	Users,
	Crown,
	UserRound,
	Check,
	X,
	LoaderCircle,
	RefreshCw,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";
import type { TripDetails } from "../types/trip";
import { getAvatarUrl } from "@/utils/getAvatarUrl";




interface Participant {
	userId: string;
	tripId: string;
	status: "ACCEPTED" | "PENDING" | "REJECTED";
	requestedAt: string;

	user: {
		id: string;
		profile: {
		userName: string | null;
		firstName: string | null;
		lastName: string | null;
		avatarUrl: string | null;
		} | null;
	};
}

interface TripOutletContext {
	trip: TripDetails;
	refreshTrip: () => Promise<void> | void;
}

type ParticipantStatus = "ACCEPTED" | "REJECTED";

function getPersonName(person: Participant["user"] | TripDetails["creator"]) {
	const profile = person.profile;

	if (!profile)
		return "Unknown user";

	const fullName = [profile.firstName, profile.lastName]
		.filter(Boolean)
		.join(" ");

	return fullName || profile.userName || "Unknown user";
}


async function getTripParticipants(
	tripId: string,
	apiFetch: (input: string, init?: RequestInit) => Promise<Response>,
	isCreator: boolean
): Promise<{participants: Participant[];pendingRequests: Participant[];}>
	{
		const participantsResponse = await apiFetch(`/trips/${tripId}/participants`);

		const participantsData = await participantsResponse.json().catch(()=> null);

		if (!participantsResponse.ok)
		{
			throw new Error(participantsData?.message || "Unable to load participants.");
		}

		let pendingRequests: Participant[] = [];

		if (isCreator)
		{
			const requestsResponse = await apiFetch(`/trips/${tripId}/participants/requests`);

			const requestsData = await requestsResponse.json().catch(()=> null);

			if (!requestsResponse.ok)
			{
				throw new Error(requestsData?.message || "Unable to load pending requests.");
			}
			pendingRequests = requestsData;
		}

		return {
			participants: participantsData,
			pendingRequests,
		};
}

	export default function ParticipantsTrips() {
	const { trip, refreshTrip } = useOutletContext<TripOutletContext>();
	const { user, accessToken , apiFetch} = useAuth();

	const isCreator = user?.id === trip.creator.id;

	const [participants, setParticipants] = useState<Participant[]>([]);
	const [pendingRequests, setPendingRequests] = useState<Participant[]>([]);

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const [processingUserId, setProcessingUserId] = useState<string | null>(null);


	const [participantToRemove, setParticipantToRemove] = useState<Participant | null>(null);

	const [isRemoving, setIsRemoving] = useState(false);
	const [removeError, setRemoveError] = useState<string | null>(null);

	const [successMessage, setSuccessMessage] = useState("");



	const refreshParticipants = useCallback(async () => {
		if (!accessToken)
			return;

		try {
			const result = await getTripParticipants(
				trip.id,
				apiFetch,
				isCreator
			);

			setParticipants(result.participants);
			setPendingRequests(result.pendingRequests);
			setError(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setLoading(false);
		}
	}, [trip.id, accessToken, isCreator, apiFetch]);

	useEffect(() => {
		if (!accessToken)
			return;

		let cancelled = false;

		getTripParticipants(trip.id, apiFetch, isCreator)
		.then((result) => {
			if (cancelled)
				return;

			setParticipants(result.participants);
			setPendingRequests(result.pendingRequests);
			setError(null);
		})
		.catch((err: unknown) => {
			if (cancelled)
				return;

			setError(err instanceof Error ? err.message : "Something went wrong.");
		})
		.finally(() => {
			if (!cancelled) {
			setLoading(false);
			}
		});

		return () => {
			cancelled = true;
		};
	}, [trip.id, accessToken,apiFetch, isCreator]);


	const handleRequest = async (userId: string,status: ParticipantStatus) => {
		if (!accessToken)
			return;

		try {
				setProcessingUserId(userId);
				setError(null);
				setSuccessMessage("");

				const response = await apiFetch(`/trips/${trip.id}/participants/${userId}`,
					{
					method: "PATCH",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ status }),
					}
				);

				const data = await response.json().catch(() => null);
				if (!response.ok)
				{
					throw new Error(data?.message || "Unable to update request.");
				}

				await refreshParticipants();
				await refreshTrip();

				setSuccessMessage(
					status === "ACCEPTED"
					? "Join request approved successfully."
					: "Join request rejected successfully."
				);
		} catch (err) {
		setError(
			err instanceof Error ? err.message : "Something went wrong."
		);
		} finally {
		setProcessingUserId(null);
		}
	};

	const handleRemoveParticipant = async () => {
		if (!participantToRemove || !accessToken)
			return;

		try {
				setIsRemoving(true);
				setRemoveError(null);
				setSuccessMessage("");
				const response = await apiFetch(`/trips/${trip.id}/participants/${participantToRemove.userId}`,
					{
						method: "DELETE",
					}
				);

				const data = await response.json().catch(() => null);

				if (!response.ok)
				{
					throw new Error(data?.message || "Unable to remove participant.");
				}

				setParticipantToRemove(null);
				setSuccessMessage("Participant removed successfully.");

				await refreshParticipants();
				await refreshTrip();
			} catch (err) {
			setRemoveError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setIsRemoving(false);
		}
	};

	const creatorName = getPersonName(trip.creator);
	const creatorAvatar = getAvatarUrl(trip.creator.profile?.avatarUrl);

	if (!accessToken)
	{
		return (
			<div className="py-20 text-center text-sm text-[#8c928c]">
				Please log in to view trip participants.
			</div>
		);
	}

	if (loading)
	{
		return (
			<div className="flex items-center justify-center py-20 text-[#accfb6]">
				<LoaderCircle size={28} className="animate-spin" />
				<span className="ml-3 text-sm text-[#8c928c]">
				Loading participants...
				</span>
			</div>
		);
	}

	if (error && participants.length === 0)
	{
		return (
			<div className="rounded-2xl border border-red-500/20 bg-[#191c1b] p-6 text-center">
				<p className="text-sm text-red-400">{error}</p>

				<button
				onClick={() => {
					setLoading(true);
					setError(null);
					refreshParticipants();
				}}
				className="mt-4 inline-flex items-center gap-2 text-sm text-[#accfb6]"
				>
				<RefreshCw size={15} />
				Try again
				</button>
			</div>
		);
	}

	return (
			<div className="space-y-8">

			{/* Page heading */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
				<h2 className="text-2xl font-serif text-[#e1e3e1]">
					Trip participants
				</h2>

				<p className="mt-2 text-sm text-[#8c928c]">
					Meet the people joining this adventure.
				</p>
				</div>

			<div className="flex w-fit items-center gap-2 rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/10 px-4 py-2">
				<Users size={17} className="text-[#accfb6]" />

				<span className="text-sm text-[#accfb6]">
					{participants.length + 1} / {trip.maxParticipants} members
				</span>
				</div>
			</div>

			{/* Error and success messages */}
			{error && (
				<p className="break-words rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
				{error}
				</p>
			)}

			{successMessage && (
				<p className="break-words rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/10 p-3 text-sm text-[#accfb6]">
				{successMessage}
				</p>
			)}

			{/* Trip creator */}
			<section>
				<h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
				Trip organizer
				</h3>

				<div className="flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border border-[#accfb6]/30 bg-[#191c1b] p-4 sm:flex-nowrap sm:gap-4 sm:p-5">
				<div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#accfb6]/30 bg-[#282b29]">
					<img
						src={creatorAvatar}
						alt={creatorName}
						onError={(event) => {
							event.currentTarget.src = "/default-avatar.png";
						}}
						className="h-full w-full object-cover"
					/>
				</div>

				<div className="min-w-0 flex-1">
					<Link
					to={`/users/${trip.creator.id}`}
					className="break-words font-medium text-[#e1e3e1] transition hover:text-[#accfb6]"
					>
					{creatorName}

					{isCreator && (
						<span className="ml-2 text-xs text-[#8c928c]">
						(You)
						</span>
					)}
					</Link>

					<p className="mt-1 text-xs text-[#8c928c]">
					Trip creator
					</p>
				</div>

				<span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#ffb68c]/20 bg-[#ffb68c]/10 px-3 py-1.5 text-xs text-[#ffb68c]">
					<Crown size={13} />
					Organizer
				</span>
				</div>
			</section>

			{/* Accepted participants */}
			<section>
				<div className="mb-4 flex items-center justify-between">
				<h3 className="text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
					Members ({participants.length})
				</h3>
				</div>

				{participants.length === 0 ? (
				<div className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5 text-center sm:p-8">
					<Users size={30} className="mx-auto mb-3 text-[#8c928c]" />

					<p className="text-sm text-[#e1e3e1]">
					No participants have joined yet.
					</p>

					<p className="mt-1 text-xs text-[#8c928c]">
					Accepted members will appear here.
					</p>
				</div>
				) : (
				<div className="flex flex-col gap-3">
					{participants.map((participant) => {
					const name = getPersonName(participant.user);

					const avatar = getAvatarUrl(participant.user.profile?.avatarUrl);

					return (
						<div
							key={participant.userId}
							className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#191c1b] p-3 sm:p-4"
						>
						<div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#282b29]">
							<img
								src={avatar}
								alt={name}
								onError={(event) => {
									event.currentTarget.src = "/default-avatar.png";
								}}
								className="h-full w-full object-cover"
							/>
						</div>

						<div className="min-w-0 flex-1">
							<Link
							to={`/users/${participant.userId}`}
							className="block truncate text-sm font-medium text-[#e1e3e1] transition hover:text-[#accfb6]"
							>
							{name}
							</Link>

							<p className="mt-1 text-xs text-[#8c928c]">
							@{participant.user.profile?.userName || "member"}
							</p>
						</div>

						<div className="flex shrink-0 items-center">
							{isCreator &&
							participant.userId !== trip.creator.id &&
							participant.userId !== user?.id && (
								<button
								onClick={() => {
									setRemoveError(null);
									setParticipantToRemove(participant);
								}}
								className="rounded-lg border border-red-500/20
											bg-red-500/10 px-3 py-2 text-xs text-red-400
											transition hover:bg-red-500/20"
								>
								Remove
								</button>
							)}
						</div>
						</div>
					);
					})}
				</div>
				)}
			</section>

			{/* Pending requests - creator only */}
			{isCreator && (
				<section>
				<div className="mb-4 flex items-center justify-between">
					<h3 className="text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
					Pending requests ({pendingRequests.length})
					</h3>
				</div>

				{pendingRequests.length === 0 ? (
					<div className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5 text-center sm:p-6">
						<UserRound
							size={28}
							className="mx-auto mb-3 text-[#8c928c]"
					/>

					<p className="text-sm text-[#e1e3e1]">
						No pending join requests.
					</p>

					<p className="mt-1 text-xs text-[#8c928c]">
						New requests will appear here.
					</p>
					</div>
				) : (
					<div className="space-y-3">
					{pendingRequests.map((request) => {
						const name = getPersonName(request.user);

						const avatar = getAvatarUrl(request.user.profile?.avatarUrl);

						const isProcessing =
						processingUserId === request.userId;

						return (
						<div
							key={request.userId}
							className="flex min-w-0 flex-wrap items-center gap-3
										rounded-2xl border border-[#282b29]
										bg-[#191c1b] p-3 sm:p-4"
						>
							<div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#282b29]">
								<img
									src={avatar}
									alt={name}
									className="h-full w-full object-cover"
								/>
							</div>

							<div className="min-w-0 flex-1">
							<p className="truncate text-sm font-medium text-[#e1e3e1]">
								{name}
							</p>

							<p className="mt-1 text-xs text-[#8c928c]">
								Requested to join this trip
							</p>
							</div>

							<div className="flex w-full gap-2 sm:w-auto">
							<button
								disabled={isProcessing}
								onClick={() =>
								handleRequest(request.userId, "ACCEPTED")
								}
								className="inline-flex flex-1 items-center justify-center gap-1.5
											rounded-lg bg-[#accfb6] px-3 py-2 text-xs font-medium
											text-[#111413] transition hover:bg-[#c1dfc8]
											disabled:opacity-50 sm:flex-none"
							>
								{isProcessing ? (
								<LoaderCircle
									size={14}
									className="animate-spin"
								/>
								) : (
								<Check size={14} />
								)}
								Approve
							</button>

							<button
								disabled={isProcessing}
								onClick={() =>
								handleRequest(request.userId, "REJECTED")
								}
								className="inline-flex flex-1 items-center justify-center gap-1.5
											rounded-lg border border-red-500/20 bg-red-500/10
											px-3 py-2 text-xs text-red-400 transition
											hover:bg-red-500/20 disabled:opacity-50 sm:flex-none"
								>
								<X size={14} />
								Reject
							</button>
							</div>
						</div>
						);
					})}
					</div>
				)}
				</section>
			)}

			{/* Remove participant confirmation */}
			{participantToRemove && (
				<ConfirmDeleteModal
				title="Remove participant?"
				message={`Are you sure you want to remove ${getPersonName(participantToRemove.user)} from this trip?`}
				isDeleting={isRemoving}
				error={removeError}
				onConfirm={handleRemoveParticipant}
				onCancel={() => {
					if (!isRemoving) {
					setParticipantToRemove(null);
					setRemoveError(null);
					}
				}}
				/>
			)}
			</div>
		);
}
