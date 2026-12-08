
import { useAuth } from "@/context/useAuth";
import { useState, useEffect } from "react";
import PostFeed from "../components/PostFeed";
import PostComposer from "../components/composer/PostComposer";
import type {ProfileData} from "../../profile/ProfilePage";


const API_URL = "http://localhost:3000";


	export default function FeedPage() {
	const { accessToken, user, isInitializing } = useAuth();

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
					const response = await fetch(
						"http://localhost:3000/profile/me",
						{
							headers: {
								Authorization: `Bearer ${accessToken}`,
							},
							signal: controller.signal,
						}
					);

					if(!response.ok)
						throw new Error("faild to fetch profile data");

					const data: ProfileData = await response.json();
					setProfile(data);
				} catch(error){
					if(!controller.signal.aborted)
						console.error(error);
				}
			}

			fetchProfile();

			return ()=> controller.abort();
		}, [accessToken]);




	if (isInitializing) {
		return <p className="p-8 text-center text-[#8c928c]">Loading...</p>;
	}

	if (!accessToken || !user) {
		return <p className="p-8 text-center text-[#ffb68c]">Please log in to view the feed.</p>;
	}



	if (isComposing) {
		return (
			<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">
					<div className="px-6 py-8">

					<button
						onClick={() => setIsComposing(false)}
						className="mb-8 text-sm text-[#8c928c] hover:text-[#accfb6]"
					>
						← Back to feed
					</button>

					</div>

				<div className="mx-auto w-full max-w-6xl px-6 py-8">


					<h1 className="mb-2 text-2xl font-semibold">
						Create a post
					</h1>

					<p className="mb-8 text-sm text-[#8c928c]">
						Share a moment from your journey with the community.
					</p>

				<PostComposer
						context={{ type: "feed" }}
						accessToken={accessToken}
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
			<div className="w-full px-6 py-8 lg:px-10">


				<section className="mb-6 flex w-full max-w-xl items-center gap-2">

					{profile.avatarUrl ? (
					<img
						src={`${API_URL}${profile.avatarUrl}`}
						alt="Your avatar"
						className="h-15 w-15 shrink-0 rounded-full border border-[#323534] object-cover"
						onError={(event) => {
						event.currentTarget.style.display = "none";
						}}
					/>
					) : (
					<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#282b29] text-sm font-medium text-[#accfb6]">
						{profile.userName?.charAt(0).toUpperCase() || "U"}
					</div>
					)}

					<button
						onClick={() => setIsComposing(true)}
						className="flex-1 rounded-full border border-[#323534] bg-[#191c1b] px-5 py-3 text-left text-sm text-[#8c928c] transition hover:border-[#accfb6] hover:bg-[#1d201f]"
					>
						What's on your mind?
					</button>

				</section>

				<section className="w-full">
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
