import PostFeed from "../posts/components/PostFeed";
import type { PostContext } from "../posts/types/post";

import type { ProfileData } from "./ProfilePage";


export interface postProps
{
	accessToken : string;
	userId : string;
	profile :ProfileData;
	refreshTrigger : number;
	setIsComposing?: (value: boolean) => void;
	contex : PostContext;
	showFriendButton?: boolean;
	showComposer ? : boolean;

}

const API_URL = "http://localhost:3000";


export default function ProfilePosts(
{
	accessToken,
	userId,
	profile,
	setIsComposing,
	refreshTrigger,
	contex,
	showComposer = true,
} : postProps
) {



	return (
		<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">
			<div className="w-full px-6 py-8 lg:px-10">

			{showComposer && (

				<section className="mb-6 flex w-full max-w-xl items-center gap-3">

					{profile.avatarUrl ? (
					<img
						src={
							profile.avatarUrl.startsWith("http")
								? profile.avatarUrl
								: `${API_URL}${profile.avatarUrl}`
							}
						alt="Your avatar"
						className="h-12 w-12 shrink-0 rounded-full border border-[#323534] object-cover"
						onError={(event) => {
							console.error("Could not load avatar:", profile.avatarUrl);
							event.currentTarget.style.display = "none";
						}}
					/>
				) : (
					<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#282b29] text-[#accfb6]">
						{profile.userName?.charAt(0).toUpperCase() || "U"}
					</div>
				)}

					<button
						onClick={() => setIsComposing?.(true)}
						className="flex-1 rounded-full border border-[#323534] bg-[#191c1b] px-5 py-3 text-left text-sm text-[#8c928c] transition hover:border-[#accfb6] hover:bg-[#1d201f]"
					>
						What's on your mind?
					</button>

				</section>
				)
			}

				{/* Existing posts */}
				<section className="w-full">
					<PostFeed
						context={contex}
						accessToken={accessToken}
						refreshTrigger={refreshTrigger}
						userId={userId}
						showFriendButton={false}
					/>
				</section>

			</div>
		</main>
	);
}
