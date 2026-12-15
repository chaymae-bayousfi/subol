
import {useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { useAuth } from "@/context/useAuth";
import type { Post } from "../types/post";

import PostCard from "./PostCard";
import { getPost } from "../services/post.service";

export default function PostDetailsPage() {
	const { postId } = useParams<{ postId: string }>();
	const { accessToken } = useAuth();
	const navigate = useNavigate();

	const [post, setPost] = useState<Post | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshTrigger, setRefreshTrigger] = useState(0);
	const {apiFetch} = useAuth();

	useEffect(() => {
		let isActive = true;

		const loadPost = async () => {
			if (!postId || !accessToken) {
				if (isActive) {
					setError("You must be logged in to view this post.");
					setIsLoading(false);
				}
				return;
			}

			try {
				setIsLoading(true);
				setError(null);

				const result = await getPost(postId, apiFetch);

				if (isActive) {
					setPost(result);
				}
			} catch (error) {
				if (isActive) {
					setError(error instanceof Error? error.message: "Could not load this post.");
				}
			} finally {
				if (isActive) {
					setIsLoading(false);
				}
			}
		};

		loadPost();

		return () => {
			isActive = false;
		};
	}, [postId, accessToken, refreshTrigger, apiFetch]);

	if (isLoading) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-[#111413]">
				<p className="text-[#8c928c]">Loading post...</p>
			</div>
		);
	}

	if (error || !post || !accessToken) {
		return (
			<div className="min-h-screen bg-[#111413] px-4 py-20">
				<div className="mx-auto max-w-xl text-center">
					<h2 className="font-serif text-xl text-[#e1e3e1]">
						Post unavailable
					</h2>

					<p className="mt-2 text-sm text-[#8c928c]">
						{error || "This post could not be found."}
					</p>

					<button
						type="button"
						onClick={() => navigate(-1)}
						className="mt-6 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm
    					text-[#accfb6] transition-colors hover:text-[#D9A477]"
					>
					← go Back
				</button>
				</div>
			</div>
		);
	}

	return (
		<main className="min-h-screen w-full min-w-0 bg-[#111413] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
			<button
				type="button"
				onClick={() => navigate(-1)}
				className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm
				text-[#accfb6] transition-colors hover:text-[#D9A477] sm:mb-8"
			>
				← go Back
			</button>

			<div className="mx-auto w-full min-w-0 max-w-3xl">
				<PostCard
					key={post.id}
					post={post}
					accessToken={accessToken}
					onPostUpdated={() => setRefreshTrigger((prev) => prev + 1)}
					tripCreatorId={post.trip?.creatorId}
					showFriendButton={false}
					friendshipUpdates={{}}
					onFriendshipUpdated={() => {}}
					detailPage={true}
				/>
			</div>

		</main>
	);
}
