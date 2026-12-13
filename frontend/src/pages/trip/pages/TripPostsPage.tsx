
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
			<p className="text-sm text-[#8c928c]">
				Loading posts...
			</p>
		);
	}

	if (!id || !accessToken || !user) {
		return (
			<p className="text-sm text-[#ffb68c]">
				Unable to load posts.
			</p>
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
			<main className="min-h-screen w-full bg-[#0c0f0e] text-[#e1e3e1]">

				<div className="px-6 py-8">
					<button
						type="button"
						onClick={() => setIsComposing(false)}
						className="inline-flex items-center gap-2 text-sm text-[#8c928c] transition hover:text-[#accfb6]"
					>
						<ArrowLeft size={17} />
						Back to trip
					</button>
				</div>

				<div className="mx-auto w-full max-w-6xl px-6 pb-8">

					<h1 className="mb-2 text-2xl font-semibold">
						Create a post
					</h1>

					<p className="mb-8 text-sm text-[#8c928c]">
						Share a moment from this trip.
					</p>

					<PostComposer
						context={{ type: "trip", id }}
						accessToken={accessToken}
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
		<div className="mx-auto w-full max-w-6xl px-6 pb-8">
			<div className="w-full space-y-4">

				<PostComposer
					context={{ type: "trip", id }}
					accessToken={accessToken}
					onPostCreated={() => {
						setRefreshTrigger((previous) => previous + 1);
					}}
					onExpand={() => setIsComposing(true)}
					// userName={user.profile?.userName}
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
