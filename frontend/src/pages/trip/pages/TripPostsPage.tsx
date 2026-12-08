import { useState } from "react";

import { useAuth } from "@/context/useAuth";

import PostFeed from "../../posts/components/PostFeed";
import PostComposer from "../../posts/components/composer/PostComposer";
import { useParams, Link, useOutletContext } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";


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
  const {trip} = useOutletContext<TripPostsOutletContext>();

  const { accessToken, user, isInitializing } = useAuth();

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  if (isInitializing) {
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
	const isCreator = user?.id === trip.creator.id;

	const isAcceptedParticipant = trip.participants.some(
	(participant) =>
		participant.userId === user?.id &&
		participant.status === "ACCEPTED"
	);

	const canAccessPosts = isCreator || isAcceptedParticipant;

	return (
		<div
			className={
			!canAccessPosts
				? "flex flex-1 w-full items-center justify-center px-6"
				: "mx-auto w-full max-w-6xl px-6 pb-8"
			}
		>
			{!canAccessPosts ? (
			// Access denied: fill available space
			<div className="w-full max-w-8xl rounded-2xl border border-[#323534] bg-[#191c1b] px-12 py-14 text-center shadow-xl">
				<div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#282b29]">
				<Lock size={34} className="text-[#accfb6]" />
				</div>

				<h2 className="text-2xl font-serif">
				Trip posts are private
				</h2>

				<p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#8c928c]">
				You need to be an accepted participant of this trip to view its posts.
				</p>

				<Link
				to={`/trips/${id}`}
				className="mt-8 inline-flex items-center justify-center rounded-full bg-[#accfb6] px-7 py-3 text-sm font-medium text-[#111413] transition hover:bg-[#bdddc5]"
				>
				Back to trip
				</Link>
			</div>
			) : (
			// Authorized users: normal posts layout
			<div className="w-full space-y-4">
				<div className="px-6 py-8">
					<Link
					to={`/trips/${id}`}
					className="mb-6 inline-flex items-center gap-1 text-sm text-[#8c928c] hover:text-[#accfb6]"
					>
					<ArrowLeft size={16} />
					Back to trip overview
					</Link>
				</div>
				<PostComposer
					context={{ type: "trip", id }}
					accessToken={accessToken}
					onPostCreated={() => {
					setRefreshTrigger((previous) => previous + 1);
					}}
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
		)}
		</div>
	);
	}
