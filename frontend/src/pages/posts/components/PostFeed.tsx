
import { useCallback, useEffect, useState } from "react";
import PostCard from "./PostCard";
import {
	getFeedPosts,
	getPersonalPosts,
	getTripPosts,
	getUserPosts,
} from "../services/post.service";
import type { Post, PostContext } from "../types/post";



export interface PostFeedProps {
	context: PostContext;
	accessToken: string;
	refreshTrigger? : number;
	userId : string;
	tripCreatorId? : string;
	showFriendButton?: boolean;

}

export default function PostFeed({
	context,
	accessToken,
	refreshTrigger,
	userId,
	tripCreatorId,
	showFriendButton= false,
}: PostFeedProps)
{
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const contextId = context.type === "trip" ? context.id : "";


	const loadPosts = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			let result: Post[];

			if (context.type === "personal") {
				result = await getPersonalPosts(accessToken);
			} else if (context.type === "trip") {
				result = await getTripPosts(contextId, accessToken);
			} else if (context.type === "otherUser") {
				result = await getUserPosts(userId, accessToken);
			} else {
				result = await getFeedPosts(accessToken);
			}

			setPosts(result);
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: "Something went wrong while loading posts."
			);
		} finally {
			setLoading(false);
		}
	}, [context.type, contextId, accessToken, userId]);

	useEffect(() => {
	let cancelled = false;

	async function fetchPosts() {
			try {
				setLoading(true);
				setError(null);

				let result: Post[];

				if (context.type === "personal") {
					result = await getPersonalPosts(accessToken);
				} else if (context.type === "trip") {
					result = await getTripPosts(contextId, accessToken);
				} else if (context.type === "otherUser") {
					result = await getUserPosts(userId, accessToken);
				} else {
					result = await getFeedPosts(accessToken);
				}

				if (!cancelled) {
					setPosts(result);
				}
			} catch (err) {
				if (!cancelled) {
					setError(
						err instanceof Error ? err.message : "Something went wrong while loading posts."
					);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}

		fetchPosts();

		return () => {
			cancelled = true;
		};
	}, [context.type, contextId, accessToken, userId, refreshTrigger]);
	if (loading) {
		return (
			<p className="py-8 text-center text-[#8c928c]">
				Loading posts...
			</p>
		);
	}

	if (error) {
		return (
				<p className="py-8 text-center text-[#ffb68c]">
				{error}
				</p>
		);
	}

	if (posts.length === 0) {
		return (
				<p className="py-8 text-center text-[#8c928c]">
				No posts yet. Be the first to share something!
				</p>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			{posts.map((post) => (
			<PostCard
				key={post.id}
				post={post}
				accessToken={accessToken}
				onPostUpdated={loadPosts}
				tripCreatorId = {tripCreatorId}
				showFriendButton={showFriendButton}
			/>
			))}
		</div>
	);
}
