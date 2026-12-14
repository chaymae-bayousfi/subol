import { useEffect, useState } from "react";
import ProfileHeader from "./components/ProfileHeader";
import { useAuth } from "@/context/useAuth";
import EditProfileDialog from "@/components/ui/editProfileDialog";
import { Link } from "react-router-dom";
import { Pencil, Plus, ArrowLeft } from "lucide-react";
import ProfilePosts from "./ProfilePosts";
import PostComposer from "../posts/components/composer/PostComposer";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";


export type ProfileData = {
	firstName: string;
	lastName: string;
	userName: string;
	bio: string | null;
	avatarUrl: string | null;
	location: string | null;
	isOnline: boolean;
};

export type ProfileStats = {
	myTrips: number;
	upcomingTrips: number;
	myFriends: number;
	sharedMemories: number;
};


export default function ProfilePage(){
	const {accessToken, user, updateUser, apiFetch}=useAuth();

	const [profile, setProfile]=useState<ProfileData>({
		firstName: "",
		lastName: "",
		userName: "",
		bio: "",
		avatarUrl: null,
		location: "",
		isOnline: false,
	});

	const [stats, setStats] = useState<ProfileStats>({
		myTrips: 0,
		upcomingTrips: 0,
		myFriends: 0,
		sharedMemories: 0,
	});
	const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
	const [statsLoadError, setStatsLoadError] = useState<string | null>(null);

	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isComposing, setIsComposing] = useState(false);
	const [refreshTrigger, setRefreshTrigger] = useState(0);
	const [searchParams] = useSearchParams();
	const tripId = searchParams.get("tripId");


	useEffect(()=>{
		if(!accessToken)
		{
			return;
		}
		const controller = new AbortController();
		async function fetchStats(){
			setStatsLoadError(null);
			try{
				const response = await apiFetch("/dashboard/stats",
					{
						signal: controller.signal
					}
				);

				if(!response.ok)
					throw new Error("Failed to fetch Profile stats");

				const data: ProfileStats = await response.json();
				setStats(data);
			}catch(error){
				if(!controller.signal.aborted)
					setStatsLoadError(error instanceof Error ? error.message : "Unable to load profile statistics.");
			}
		}

		fetchStats();

		return ()=> controller.abort();
	},[accessToken]);

	useEffect(()=> {
		if(!accessToken)
			return;

		const controller = new  AbortController();

		async function fetchProfile(){
			setProfileLoadError(null);
			try{
				const response = await apiFetch("/profile/me",
					{
						signal: controller.signal,
					}
				);

				if(!response.ok)
					throw new Error("faild to fetch profile data");

				const data: ProfileData = await response.json();
				setProfile(data);
			} catch(error){
				if(!controller.signal.aborted)
					setProfileLoadError(error instanceof Error ? error.message : "Unable to load your profile.");
			}
		}

		fetchProfile();

		return ()=> controller.abort();
	}, [accessToken]);




	if (!accessToken || !user?.id) {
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
				{tripId ? "Share with this trip" : "Create a post"}
				</h1>

				<p className="mb-8 text-sm text-[#8c928c]">
				{tripId
					? "Share a moment with the participants of this trip."
					: "Share a moment from your journey with the community."
				}
				</p>

				<PostComposer
					context={	tripId
								? { type: "trip", id: tripId }
								: { type: "personal" }}
					initiallyExpanded={true}
					onPostCreated={() => {
						setRefreshTrigger((previous) => previous + 1);
						setIsComposing(false);
				}}
				/>

			</div>
			</main>
		);
	}
	return (
		<div className="w-full">
			{tripId && (
				<div className="mb-6 px-4 pt-6 md:px-8">
					<Link
						to={`/trips/${tripId}/posts`}
						className="inline-flex items-center gap-2 text-sm text-[#8c928c] transition hover:text-[#accfb6]"
					>
						<ArrowLeft size={16} />
						Back to Trip
					</Link>
				</div>
			)}
			{profileLoadError && (
				<p role="alert" className="mx-4 mt-4 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-sm text-red-300 md:mx-8">
					{profileLoadError}
				</p>
			)}
			{statsLoadError && (
				<p role="alert" className="mx-4 mt-4 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-sm text-red-300 md:mx-8">
					{statsLoadError}
				</p>
			)}
			<ProfileHeader
				profile={profile}
				stats={stats}
				isOnline={true}
				actions={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => setIsEditOpen(true)}
							className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E]"
						>
							<Pencil size={17} />
							Edit Profile
						</button>

						<button
							type="button"
							onClick={() => setIsComposing(true)}
							className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8]"
							>
							<Plus size={18} />
							{tripId ? "Share to Trip" : "Create Post"}
						</button>

						{/* <Link
							to="/settings"
							className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#202523] text-white transition hover:bg-[#2B322E]"
						>
							<Settings size={19} />
						</Link> */}

					</div>
				}
			/>
			{isEditOpen && (
				<EditProfileDialog
					path={"profile/me"}
					path2={"profile/me/avatar"}
					open={isEditOpen}
					onClose={() => setIsEditOpen(false)}
					profile={profile}
					onProfileUpdated={(updatedProfile) => {
						setProfile((previous) => ({
							...previous,
							...updatedProfile,
						}));

						if (user) {
							updateUser({
								...user,
								profile: {
									...user.profile,
									...updatedProfile,
								},
							});
						}

						toast.success("Profile updated successfully!");
					}}
				/>
			)}

			<section className="px-4 py-8 md:px-8">
				<div className="flex items-center justify-between">
					<ProfilePosts
						contex={
								tripId
									? { type: "UserInTrip", id: tripId }
									: { type: "personal" }}
						accessToken={accessToken}
						userId={user.id}
						profile={profile}
						setIsComposing={setIsComposing}
						refreshTrigger={refreshTrigger}
					/>
				</div>

			</section>
		</div>
	)
}
