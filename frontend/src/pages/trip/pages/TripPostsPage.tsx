
// import { useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { ArrowLeft } from "lucide-react";

// import { useAuth } from "@/context/useAuth";


// import PostFeed from "../../posts/components/PostFeed";
// import PostComposer from "../../posts/components/composer/PostComposer";


// export default function TripPostsPage() {
// 	const { id } = useParams<{ id: string }>();

// 	const { accessToken, user ,isInitializing } = useAuth();

// 	const [refreshTrigger, setRefreshTrigger] = useState(0);

// 	if (isInitializing) {
// 		return <p className="text-[#8c928c]">Loading...</p>;
// 	}

// 	if (!id || !accessToken) {
// 		return <p className="text-[#ffb68c]">Unable to load posts.</p>;
// 	}

// 	return (
// 		<div className="min-h-screen bg-[#0c0f0e] text-[#e1e3e1]">
// 			 <div className="px-6 py-8">

// 				<Link
// 					to={`/trips/${id}`}
// 					className="mb-6 inline-flex items-center gap-2 text-sm text-[#8c928c] hover:text-[#accfb6]"
// 				>
// 					<ArrowLeft size={16} />
// 					Back to trip overview
// 				</Link>

// 			</div>
// 			<div className="mx-auto w-full max-w-6xl px-6 pb-8">


// 				<div className="mb-8">
// 					<h1 className="text-3xl font-serif">
// 						Trip posts
// 					</h1>

// 					<p className="mt-2 text-sm text-[#8c928c]">
// 					Share your experiences and moments from this expedition.
// 					</p>
// 				</div>

// 				<div className="space-y-6">

// 					<PostComposer
// 						context={{ type: "trip", id }}
// 						accessToken={accessToken}
// 						onPostCreated={() => {
// 							setRefreshTrigger((previous) => previous + 1);
// 						}}
// 					/>

// 					<PostFeed
// 						context={{ type: "trip", id }}
// 						accessToken={accessToken}
// 						refreshTrigger={refreshTrigger}
// 						userId={user!.id}
// 						tripCreatorId={id}
// 					/>

// 				</div>
// 			</div>
// 		</div>
// 		);
// }



import { useState } from "react";

import { useAuth } from "@/context/useAuth";

import PostFeed from "../../posts/components/PostFeed";
import PostComposer from "../../posts/components/composer/PostComposer";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";


export default function PostsTrip() {
  const { id } = useParams<{ id: string }>();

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

return (
		<div className="min-h-screen bg-[#0c0f0e] text-[#e1e3e1]">
			 <div className="px-6 py-8">

				<Link
					to={`/trips/${id}`}
					className="mb-6 inline-flex items-center gap-2 text-sm text-[#8c928c] hover:text-[#accfb6]"
				>
					<ArrowLeft size={16} />
					Back to trip overview
				</Link>

			</div>
			<div className="mx-auto w-full max-w-6xl px-6 pb-8">


				<div className="mb-8">
					<h1 className="text-3xl font-serif">
						Trip posts
					</h1>

					<p className="mt-2 text-sm text-[#8c928c]">
					Share your experiences and moments from this expedition.
					</p>
				</div>

				<div className="space-y-6">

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
						userId={user!.id}
						tripCreatorId={id}
						showFriendButton={true}
					/>

				</div>
			</div>
		</div>
		);
}
