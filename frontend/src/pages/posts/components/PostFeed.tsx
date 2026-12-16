import { useCallback, useEffect, useRef, useState } from "react";
import PostCard from "./PostCard";

import {
	getFeedPosts,
	getPersonalPosts,
	getTripPosts,
	getUserPosts,
	getUserPostTrip,
} from "../services/post.service";

import type { Post, PostContext } from "../types/post";
import { useAuth } from "@/context/useAuth";

export interface PostFeedProps {
	context: PostContext;
	accessToken: string;
	refreshTrigger?: number;
	userId: string;
	tripCreatorId?: string;
	showFriendButton?: boolean;
}

export default function PostFeed({
	context,
	accessToken,
	refreshTrigger,
	userId,
	tripCreatorId,
	showFriendButton = false,
}: PostFeedProps) {
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const [nextCursor, setNextCursor] = useState<string | null>(null);
	const [hasNextPage, setHasNextPage] = useState(false);
	const [localRefreshTrigger, setLocalRefreshTrigger] = useState(0);
	const [friendshipUpdates, setFriendshipUpdates] = useState<Record<string, { status: string; direction: string }>>({});
	const observerTarget = useRef<HTMLDivElement | null>(null);

	const contextId = context.type === "trip" || context.type === "UserInTrip"
						? context.id : "";
	const {apiFetch} = useAuth();

	const fetchPosts = useCallback(async (cursor?: string) => {

		if (context.type === "personal") {
			return getPersonalPosts(apiFetch, cursor);
		}
		if (context.type === "trip") {
			return getTripPosts(contextId, apiFetch, cursor);
		}
		if (context.type === "otherUser") {
			return getUserPosts(userId, apiFetch, cursor);
		}
		if (context.type === "UserInTrip")
		{
			return getUserPostTrip(contextId,userId,apiFetch, cursor)
		}
		return getFeedPosts(apiFetch, cursor);
	},

		[apiFetch,context.type, contextId, userId],
	);




	const loadMorePosts = useCallback(async () => {
		if (!hasNextPage || !nextCursor || loadingMore || loading)
		{
			return;
		}

		try {
			setLoadingMore(true);

			const result = await fetchPosts(nextCursor);

			setPosts((previousPosts) => [
				...previousPosts,
				...result.data,
			]);

			setNextCursor(result.pagination.nextCursor);
			setHasNextPage(result.pagination.hasNextPage);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not load more posts.",);
		} finally {
			setLoadingMore(false);
		}
	}, [fetchPosts, hasNextPage, nextCursor, loadingMore, loading]);

	useEffect(() => {
		let cancelled = false;

		async function fetchInitialPosts() {
			try {
					setLoading(true);
					setError(null);

					const result = await fetchPosts();

					if (cancelled) return;

					setPosts(result.data);
					setNextCursor(result.pagination.nextCursor);
					setHasNextPage(result.pagination.hasNextPage);
			} catch (err) {
					if (cancelled)
						return;
			setError(err instanceof Error ? err.message : "Could not load posts.");
			} finally {
			if (!cancelled) {
				setLoading(false);
				}
			}
		}

		fetchInitialPosts();

		return () => {
			cancelled = true;
		};
}, [fetchPosts, refreshTrigger, localRefreshTrigger]);


	useEffect(() => {
		const target = observerTarget.current;

		if (!target || !hasNextPage || loading || loadingMore)
		{
			return;
		}

		const observer = new IntersectionObserver(
		(entries) => {
			if (entries[0].isIntersecting)
			{
				loadMorePosts();
			}
		},
		{
			root: null,
			rootMargin: "200px",
			threshold: 0,
		},
		);

		observer.observe(target);

		return () => {
		observer.disconnect();
		};
	}, [hasNextPage, loading, loadingMore, loadMorePosts]);

	if (loading) {
		return <p>Loading posts...</p>;
	}

	if (error && posts.length === 0) {
		return <p>{error}</p>;
	}

	if (posts.length === 0) {
		return (
		<p className="py-10 text-center text-sm text-[#8c928c]">
			No posts yet...
		</p>
    );
	}

	return (
			<div className="flex w-full min-w-0 flex-col gap-4 gap-4 overflow-x-clip">
			{posts.map((post) => (
				<PostCard
					key={post.id}
					post={post}
					accessToken={accessToken}
					onPostUpdated={ () => setLocalRefreshTrigger((previous) => previous + 1)}
					tripCreatorId={tripCreatorId}
					showFriendButton={showFriendButton}
					friendshipUpdates={friendshipUpdates}
					onFriendshipUpdated={(authorId, friendship) => {
						setFriendshipUpdates(previous => ({
							...previous,
							[authorId]: friendship,
						}));
					}}
				/>
			))}

			<div ref={observerTarget} className="h-4" />

			{loadingMore && (
				<p className="break-words px-3 py-3 text-center text-sm text-[#c2c8c1]">
				Loading more posts...
				</p>
			)}

			{error && (
				<p className="py-3 text-center text-sm text-red-400">
				{error}
				</p>
			)}

			{!hasNextPage && (
				<p className="px-3 py-3 text-center text-sm text-[#8c928c]">
				You've reached the end.
				</p>
			)}
			</div>
	);
}
