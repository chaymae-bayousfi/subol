
import { useState } from "react";

import { useAuth } from "@/context/useAuth";

import PostFeed from "../../posts/components/PostFeed";
import PostComposer from "../../posts/components/composer/PostComposer";
import { useParams,  useOutletContext } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PrivateAccessCard from "@/components/ui/PrivateInTrip";

type TripPostsOutletContext = {
	trip: {
		creator: {
			id: string;
		};
		participants: {
			userId: string;
			status: string;
		}[];
	};
};

export default function PostsTrip() {
	const { id } = useParams<{ id: string }>();
	const { trip } = useOutletContext<TripPostsOutletContext>();
	const { accessToken, user, isInitializing } = useAuth();

	const [refreshTrigger, setRefreshTrigger] = useState(0);
	const [isComposing, setIsComposing] = useState(false);

	if (isInitializing)
	{
		return (
			<div className="flex min-h-[200px] items-center justify-center px-4">
				<p className="text-center text-sm text-[#8c928c]">
					Loading posts...
				</p>
			</div>
		);
	}

	if (!id || !accessToken || !user) {
		return (
		<div className="flex min-h-[200px] items-center justify-center px-4">
				<p className="text-center text-sm text-[#ffb68c]">
					Unable to load posts.
				</p>
			</div>
		);
	}

	const isCreator = user.id === trip.creator.id;

	const isAcceptedParticipant = trip.participants.some(
		(participant) =>
			participant.userId === user.id &&
			participant.status === "ACCEPTED"
	);

	const canAccessPosts = isCreator || isAcceptedParticipant;

	if (!canAccessPosts) {
		return (
			<PrivateAccessCard

			title="Trip posts are private"
			description="You need to be an accepted participant of this trip to view its posts."
			backTo={`/trips/${id}`}
			backLabel="Back to trip"
			/>
		);
	}


	if (isComposing) {
		return (
			<main className="min-h-screen w-full bg-[#0c0f0e] px-3 text-[#e1e3e1] sm:px-6">

				<div className="py-5 sm:py-8">
					<button
						type="button"
						onClick={() => setIsComposing(false)}
						className="inline-flex min-h-10 items-center gap-2 text-sm text-[#8c928c] transition hover:text-[#accfb6]"
					>
						<ArrowLeft size={17} />
						Back to trip
					</button>
				</div>

				<div className="mx-auto w-full min-w-0 max-w-6xl pb-6 sm:pb-8">
					<h1 className="mb-2 text-xl font-semibold sm:text-2xl">
						Create a post
					</h1>

					<p className="mb-6 text-sm leading-6 text-[#8c928c] sm:mb-8">
						Share a moment from this trip.
					</p>

					<PostComposer
						context={{ type: "trip", id }}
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
		<div className="mx-auto w-full min-w-0 max-w-6xl px-3 pb-6 sm:px-6 sm:pb-8">
			<div className="w-full min-w-0 space-y-4 sm:space-y-6">

				<PostComposer
					context={{ type: "trip", id }}
					onPostCreated={() => {
						setRefreshTrigger((previous) => previous + 1);
					}}
					onExpand={() => setIsComposing(true)}
					avatarUrl={user.profile?.avatarUrl}

				/>

				<PostFeed
					context={{ type: "trip", id }}
					accessToken={accessToken}
					refreshTrigger={refreshTrigger}
					userId={user.id}
					tripCreatorId={trip.creator.id}
					showFriendButton={true}
				/>

			</div>
		</div>
	);
}
