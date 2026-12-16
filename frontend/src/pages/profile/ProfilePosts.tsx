import PostFeed from "../posts/components/PostFeed";
import type { PostContext } from "../posts/types/post";
import { useState, useEffect } from "react";
import type { ProfileData } from "./ProfilePage";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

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

	const [avatarFailed, setAvatarFailed] = useState(false);

	useEffect(() => {
		setAvatarFailed(false);
	}, [profile.avatarUrl]);

	return (
		<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">
			<div className="w-full px-6 py-8 lg:px-10">

			{showComposer && (

				<section className="mb-6 flex w-full max-w-xl items-center gap-3">

					<img
						src={avatarFailed ? "/default-avatar.png" : getAvatarUrl(profile.avatarUrl)}
						alt="Your avatar"
						className="h-12 w-12 shrink-0 rounded-full border border-[#323534] object-cover"
						onError={() => {
							if (!avatarFailed) {
								setAvatarFailed(true);
							}}
						}
					/>
					<button
						onClick={() => setIsComposing?.(true)}
						className="flex-1 rounded-full border border-[#323534] bg-[#191c1b] px-5 py-3 text-left text-sm text-[#8c928c] transition hover:border-[#accfb6] hover:bg-[#1d201f]"
					>
						What's on your mind?
					</button>

				</section>
				)}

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
