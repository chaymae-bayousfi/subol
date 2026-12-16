
import { useAuth } from "@/context/useAuth";
import { useState, useEffect } from "react";
import PostFeed from "../components/PostFeed";
import PostComposer from "../components/composer/PostComposer";
import type {ProfileData} from "../../profile/ProfilePage";
import { getAvatarUrl } from "@/utils/getAvatarUrl";
import {toast} from "sonner";

	export default function FeedPage() {
	const { accessToken, user, isInitializing, apiFetch } = useAuth();

	const [refreshTrigger, setRefreshTrigger] = useState(0);
	const [isComposing, setIsComposing] = useState(false);
	const [profile, setProfile]=useState<ProfileData>({
		firstName: "",
		lastName: "",
		userName: "",
		bio: "",
		avatarUrl: null,
		location: "",
		isOnline: false,
	});

	useEffect(()=> {
			if(!accessToken)
				return;

			const controller = new  AbortController();

			async function fetchProfile(){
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
						toast.error("Could not load your profile information.");
				}
			}

			fetchProfile();

			return ()=> controller.abort();
		}, [accessToken, apiFetch]);




	if (isInitializing) {
		return <p className="p-8 text-center text-[#8c928c]">Loading...</p>;
	}

	if (!accessToken || !user) {
		return <p className="p-8 text-center text-[#ffb68c]">Please log in to view the feed.</p>;
	}



	if (isComposing) {
		return (
			<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">
					<div className="px-3 py-4 sm:px-6 sm:py-6">

					<button
						onClick={() => setIsComposing(false)}
						className="mb-8 text-sm text-[#8c928c] hover:text-[#accfb6]"
					>
						← Back to feed
					</button>

					</div>

					<div className="mx-auto w-full min-w-0 max-w-3xl px-3 py-5 sm:px-6 sm:py-8">

					<h1 className="mb-2 text-xl font-semibold sm:text-2xl">
						Create a post
					</h1>

					<p className="mb-6 text-sm leading-relaxed text-[#8c928c] sm:mb-8">
						Share a moment from your journey with the community.
					</p>

				<PostComposer
						context={{ type: "feed" }}
						initiallyExpanded={true}
						onPostCreated={() => {
							setRefreshTrigger(previous => previous + 1);
							setIsComposing(false);
						}}
					/>

				</div>
			</main>
		);
	}


	return (
		<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">
			<div className="mx-auto w-full min-w-0 max-w-3xl px-3 py-5 sm:px-6 sm:py-8">
				<section className="mb-5 flex w-full min-w-0 items-center gap-3 sm:mb-6">

					<img
						src={getAvatarUrl(profile.avatarUrl)}
						alt="Your avatar"
						className="h-10 w-10 shrink-0 rounded-full border border-[#323534] object-cover sm:h-12 sm:w-12"
						onError={(event) => {
						event.currentTarget.style.display = "none";
						}}
					/>

					<button
						onClick={() => setIsComposing(true)}
						className="min-w-0 flex-1 rounded-full border border-[#323534] bg-[#191c1b] px-3 py-3 text-left text-sm text-[#8c928c] transition hover:border-[#accfb6] hover:bg-[#1d201f] sm:px-5"
					>
						What's on your mind?
					</button>

				</section>

				<section className="w-full min-w-0">
					<PostFeed
						context={{ type: "feed" }}
						accessToken={accessToken}
						refreshTrigger={refreshTrigger}
						userId={user.id}
						showFriendButton={true}
					/>
				</section>

			</div>
		</main>
	);
}
