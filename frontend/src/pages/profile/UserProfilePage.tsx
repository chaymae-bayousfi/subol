import { useParams, useSearchParams } from "react-router-dom";
import type { ProfileData, ProfileStats } from "./ProfilePage";
import ProfileHeader from "./components/ProfileHeader";
import { useSocket } from "@/context/useSocket";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react";
import {
	MessageCircle,
	UserPlus,
	UserMinus,
	Clock3,
	Check,
	X,
	ArrowLeft
} from "lucide-react";
import ProfilePosts from "./ProfilePosts";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";

type FriendshipInfo = {
	friendshipId: string | null;
	status: "SELF" | "NONE" | "PENDING" | "ACCEPTED";
	direction: "NONE" | "SENT" | "RECEIVED";
};
type UserProfileData = ProfileData & {
	id: string;
	friendship: FriendshipInfo;
};

export default function UserProfilePage(){

	const socket = useSocket();

	const navigate = useNavigate();
	const {userId} = useParams<{userId: string}>();
	const {accessToken, apiFetch} = useAuth();

	const [profile, setProfile] = useState<UserProfileData | null>(null);
	const [stats, setStats] = useState<ProfileStats | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [actionLoading, setActionLoading] = useState(false);
	const [profileRefresh, setProfileRefresh] = useState(0);


	const [searchParams] = useSearchParams();
	const tripId = searchParams.get("tripId");

	const [liveStatus, setLiveStatus] = useState<{ userId: string; online: boolean } | null>(null);
	const location = useLocation();
	useEffect(() => {
		if (!socket) return;
		const onOnline = ({ userId: id }: { userId: string }) => setLiveStatus({ userId: id, online: true });
		const onOffline = ({ userId: id }: { userId: string }) => setLiveStatus({ userId: id, online: false });
		socket.on("friend:online", onOnline);
		socket.on("friend:offline", onOffline);
		return () => {
			socket.off("friend:online", onOnline);
			socket.off("friend:offline", onOffline);
		};
	}, [socket]);

	const isOnline = liveStatus && liveStatus.userId === userId ? liveStatus.online : profile?.isOnline ?? false;

	async function handleFriendAction(action: "add" | "accept" | "decline" | "remove" | "cancel"){
		if(!userId || !accessToken || actionLoading) return;

		const friendshipId = profile?.friendship.friendshipId;

		if(action !== "add" && !friendshipId){
			toast.error("Friendship ID is missing.");
			return;
		}

		const successMessages = {
			add: "Friend request sent successfully!",
			accept: "Friend request accepted!",
			decline: "Friend request declined.",
			remove: "Friend removed successfully.",
			cancel: "Friend request cancelled.",
		};

		try{
			setActionLoading(true);

			if(action === "add" || action === "cancel"){
				if(!socket || !socket.connected){
					throw new Error("Socket connection unavailable.");
				}
				if(action === "add")
				{
					const response = await socket.timeout(5000).emitWithAck("request_friendship", userId);

					if(!response.ok)
						throw new Error(response.error || "Friend request failed.");
				}
				else
				{
					const response = await socket.timeout(5000).emitWithAck("cancel_friendship", friendshipId);

					if(!response.ok)
						throw new Error(response.error || "Canceling friend request failed.");
				}
			} else {
				const endpoints = {
					accept: `/friends/${friendshipId}/accept`,
					decline: `/friends/${friendshipId}/decline`,
					remove: `/friends/${friendshipId}/remove`,
				};

				const response = await apiFetch(endpoints[action], {
					method: "POST",
				});

				const data = await response.json();

				if(!response.ok)
					throw new Error(data.message || "Friend action failed.");
			}

			toast.success(successMessages[action]);
			setProfileRefresh((previous) => previous + 1);

		} catch(error){
			const message = error instanceof Error ? error.message : "Something went wrong.";
			toast.error(message);
			setProfileRefresh((previous) => previous + 1);
		} finally {
			setActionLoading(false);
		}
	}

	useEffect(()=> {
		const controller = new AbortController();

		async function fetchUserProfile(){
			setLoading(true);
			setError("");
			setProfile(null);
			setStats(null);

			if (!userId) {
				setError("User ID is missing.");
				setLoading(false);
				return;
			}

			if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId)) {
				setError("The user ID is invalid.");
				setLoading(false);
				return;
			}

			if (!accessToken) {
				setError("You must be logged in.");
				setLoading(false);
				return;
			}

			try{

				const [profileResponse, statsResponse] = await Promise.all([
					apiFetch(`/profile/${userId}`,
						{
							signal: controller.signal
						}
					),

					apiFetch(`/profile/${userId}/stats`,
						{
							signal: controller.signal,
						}
					),
				]);

				if (profileResponse.status === 404) {
					throw new Error("User profile not found.");
				}

				if (
					profileResponse.status === 401 ||
					statsResponse.status === 401
				) {
					throw new Error("Session expired. Please log in again.");
				}

				if (!profileResponse.ok || !statsResponse.ok) {
					throw new Error("Failed to load user profile.");
				}

				const profileData: UserProfileData = await profileResponse.json();
				if (!profileData.friendship) {
					throw new Error("Friendship information is missing from the API.");
				}

				const statsData: ProfileStats = await statsResponse.json();

				if(controller.signal.aborted)
					return;


				setProfile(profileData);
				setStats(statsData);
			}catch(error) {
				if(controller.signal.aborted)
					return;

				setError(error instanceof Error ? error.message : "Something went wrong.");
			} finally {
				if(!controller.signal.aborted)
					setLoading(false);
			}
		}

		fetchUserProfile();

		return ()=> controller.abort();
	}, [userId, accessToken, profileRefresh, apiFetch]);

	if (loading) {
		return (
			<div className="py-20 text-center text-white/60">
				Loading user profile...
			</div>
		);
	}

	if (error || !profile || !stats) {
		return (
			<div className="py-20 text-center text-[#D9A477]">
				{error || "Unable to load profile."}
			</div>
		);
	}


	if (!accessToken || !userId) {
		return <p className="p-8 text-center text-[#ffb68c]">Please log in to view the feed.</p>;
	}

	return (
		<div>
			<button
				type="button"
				onClick={() => {
					const from = location.state?.from;

					if (from) {
						navigate(from);
					} else if (window.history.state?.idx > 0) {
						navigate(-1);
					} else {
						navigate("/feed");
					}
				}}
				className="inline-flex items-center gap-2 text-sm text-[#8c928c] transition hover:text-[#accfb6]"
			>
				<ArrowLeft size={16} />
				Back
			</button>
			<ProfileHeader
				profile={profile}
				stats={stats}
				isOnline={profile.friendship.status === "ACCEPTED" ? isOnline : null}
				actions={
					<div className="flex flex-wrap items-center gap-3">
						{profile.friendship.status === "NONE" && (
							<button
								type="button"
								disabled={actionLoading}
								onClick={()=> handleFriendAction("add")}
								className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
							>
								<UserPlus size={18} />
								{actionLoading ? "Loading..." : "Add Friend"}
							</button>
						)}

						{profile.friendship.status === "ACCEPTED" && (
							<button
								type="button"
								disabled={actionLoading}
								onClick={() => handleFriendAction("remove")}
								className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
							>
								<UserMinus size={18} />
								Remove Friend
							</button>
						)}

						{profile.friendship.status === "PENDING" &&
							profile.friendship.direction === "RECEIVED" && (
								<>
									<button
										type="button"
										disabled={actionLoading}
										onClick={()=> handleFriendAction("accept")}
										className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] disabled:cursor-not-allowed disabled:opacity-60"
									>
										<Check size={18} />
										Accept Request
									</button>

									<button
										type="button"
										disabled={actionLoading}
										onClick={() => handleFriendAction("decline")}
										className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
									>
										<X size={18} />
										Decline
									</button>
								</>
							)}

						{profile.friendship.status === "PENDING" &&
							profile.friendship.direction === "SENT" && (
								<button
									type="button"
									disabled={actionLoading}
									onClick={() => handleFriendAction("cancel")}
									className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white/70 disabled:cursor-not-allowed"
								>
									<Clock3 size={18} />
									Cancel Request
								</button>
							)}

						{profile.friendship.status !== "SELF" && (
								<button
									type="button"
									onClick={()=> navigate(`/chat?userId=${userId}`)}
									className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] disabled:cursor-not-allowed disabled:opacity-60"
								>
									<MessageCircle size={18} />
									Message
								</button>
							)}
						{/* {profile.friendship.status !== "SELF" && (
							<button type="button"
									disabled
									title="Report this user"
									className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
							>
								<Flag size={18} />
								Report
							</button>
						)} */}
					</div>
				}
			/>

			<section className="w-full min-w-0 px-2 py-4 sm:px-4 sm:py-6 md:px-8">
					<div className="flex items-center justify-between">
						<ProfilePosts
							contex={
									tripId ?  { type: "UserInTrip", id: tripId }
											: {type: "otherUser"}
									}
							accessToken={accessToken}
							userId={userId}
							profile={profile}
							refreshTrigger={0}
							showComposer={false}
						/>
					</div>

			</section>
		</div>
	);
}
