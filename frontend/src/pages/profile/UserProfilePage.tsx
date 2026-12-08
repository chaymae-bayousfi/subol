import {  useParams } from "react-router-dom";
import type { ProfileData, ProfileStats } from "./ProfilePage";
import ProfileHeader from "./components/ProfileHeader";
import { useSocket } from "@/context/SocketProvider";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react";
import {
	MessageCircle,
	UserPlus,
	UserMinus,
	Clock3,
	Check,
	X,
	Flag,
} from "lucide-react";
import PostComposer from "../posts/components/composer/PostComposer";
import ProfilePosts from "./ProfilePosts";
import { useNavigate } from "react-router-dom";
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
	const {accessToken} = useAuth();

	const [profile, setProfile] = useState<UserProfileData | null>(null);
	const [stats, setStats] = useState<ProfileStats | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [isComposing, setIsComposing] = useState(false);
	const [refreshTrigger, setRefreshTrigger] = useState(0);
	const [actionLoading, setActionLoading] = useState(false);
	const [profileRefresh, setProfileRefresh] = useState(0);

	async function handleFriendAction(action: "add" | "accept" | "decline" | "remove"){
		if(!userId || !accessToken || actionLoading) return;

		const friendshipId = profile?.friendship.friendshipId;

		if(action !== "add" && !friendshipId){
			setError("Friendship ID is missing.");
			return;
		}

		const successMessages = {
			add: "Friend request sent successfully!",
			accept: "Friend request accepted!",
			decline: "Friend request declined.",
			remove: "Friend removed successfully.",
		};

		try{
			setActionLoading(true);

			if(action === "add"){
				if(!socket || !socket.connected){
					throw new Error("Socket connection unavailable.");
				}

				const response = await socket.timeout(5000).emitWithAck("request_friendship", userId);

				if(!response.ok)
					throw new Error(response.error || "Friend request failed.");
			} else {
				const endpoints = {
					accept: `http://localhost:3000/friends/${friendshipId}/accept`,
					decline: `http://localhost:3000/friends/${friendshipId}/decline`,
					remove: `http://localhost:3000/friends/${friendshipId}/remove`,
				};

				const response = await fetch(endpoints[action], {
					method: "POST",
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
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

			if (!accessToken) {
				setError("You must be logged in.");
				setLoading(false);
				return;
			}

			try{
				const headers = {
					Authorization: `Bearer ${accessToken}`,
				};

				const [profileResponse, statsResponse] = await Promise.all([
					fetch(`http://localhost:3000/profile/${userId}`,
						{
							headers,
							signal: controller.signal
						}
					),

					fetch(`http://localhost:3000/profile/${userId}/stats`,
						{
							headers,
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
	}, [userId, accessToken, profileRefresh]);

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

	if (isComposing) {
		return (
			<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">

				<div className="px-6 py-8">
					<button
					type="button"
					onClick={() => setIsComposing(false)}
					className="text-sm text-[#8c928c] hover:text-[#accfb6]"
					>
					← Back to profile
					</button>
				</div>

				<div className="mx-auto w-full max-w-6xl px-6 pb-8">

					<h1 className="mb-2 text-2xl font-semibold">
					Create a post
					</h1>

					<p className="mb-8 text-sm text-[#8c928c]">
					Share a moment from your journey with the community.
					</p>

					<PostComposer
						context={{ type: "otherUser" }}
						accessToken={accessToken}
						initiallyExpanded={true}
						onPostCreated={() => {
							setRefreshTrigger((previous) => previous + 1);
							setIsComposing(false);
						}}
					/>

				</div>
			</main>
		);}

	return (
		<div>
			<ProfileHeader
				profile={profile}
				stats={stats}
				isOnline={profile.isOnline}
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
									disabled
									className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white/70 disabled:cursor-not-allowed"
								>
									<Clock3 size={18} />
									Request Sent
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
						{profile.friendship.status !== "SELF" && (
							<button type="button"
									disabled
									title="Report this user"
									className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
							>
								<Flag size={18} />
								Report
							</button>
						)}
					</div>
				}
			/>

			<section className="px-4 py-8 md:px-8">
					<div className="flex items-center justify-between">
						<ProfilePosts
							contex={{type: "otherUser"}}
							accessToken={accessToken}
							userId={userId}
							profile={profile}
							setIsComposing={setIsComposing}
							refreshTrigger={refreshTrigger}
						/>
					</div>

			</section>
		</div>
	);
}
