import { useState } from "react";
import type { Post } from "../types/post";
import PostAttachments from "./PostAttachments";
import { Heart } from "lucide-react";
import { likePost, unlikePost, deletePost } from "../services/post.service";
import { MessageCircle , Pencil, MoreVertical, Trash2, UserPlus} from "lucide-react";
import PostComments from "./PostComments/PostComment";
import EditPostForm from "./EditPostForm";
import  ConfirmDeleteModal from "../../../components/ui/DeleteConfirm";
import { Link , useLocation} from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { useSocket } from "@/context/SocketProvider";
import { toast } from "sonner";

const API_URL = "http://localhost:3000";


interface PostCardProps{
	post: Post;
	accessToken : string;
	onPostUpdated : () => void | Promise<void>;
	tripCreatorId? : string;
	showFriendButton?: boolean;
	friendshipUpdates: Record<string, { status: string; direction: string }>;

	onFriendshipUpdated: (authorId: string, friendship: { status: string; direction: string }) => void;

	detailPage?: boolean;
}




export default function PostCard({
	post,
	accessToken,
	onPostUpdated,
	tripCreatorId,
	showFriendButton = false,
	friendshipUpdates,
	onFriendshipUpdated,
	detailPage = false,
	} : PostCardProps)
{
	const [isLiked, setIsLiked] = useState(post.likedByMe);
	const [likesCount, setLikesCount] = useState(post._count.likes);
	const [isLiking, setIsLiking] = useState(false);
	const [likeError, setLikeError] = useState<string | null>(null);
	const [showComments, setShowComments] = useState(detailPage);
	const [commentsCount, setCommentsCount] = useState(post._count.comments);

	const [showMenu, setShowMenu] = useState(false);
	const [isEditing, setIsEditing] = useState(false);

	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);

	const [isSendingRequest, setIsSendingRequest] = useState(false);
	const [friendRequestError, setFriendRequestError] = useState<string | null>(null);

	const { user } = useAuth();

	const isAuthor = user?.id === post.authorId;
	const isTripCreator = tripCreatorId !== undefined && user?.id === tripCreatorId;
	const canDelete = isAuthor || isTripCreator;

	const socket = useSocket();


	const friendshipUpdate = friendshipUpdates[post.author.id];

	const friendshipStatus = friendshipUpdate?.status ?? post.author.friendship?.status ?? "NONE";

	const friendshipDirection = friendshipUpdate?.direction ?? post.author.friendship?.direction ?? "NONE";

	const location = useLocation();
	const isPostDetailsPage = location.pathname === `/posts/${post.id}`;

	async function handleLike()
	{
		if (isLiking)
			return;

		setIsLiking(true);
		setLikeError(null);

		try {
				if (isLiked) {
						await unlikePost(post.id, accessToken);
						setIsLiked(false);
						setLikesCount((previous) => previous - 1);
				} else{
						await likePost(post.id, accessToken);
						setIsLiked(true);
						setLikesCount((previous) => previous + 1);
				}
		} catch (error) {
				setLikeError(error instanceof Error? error.message : "Something went wrong.");
		} finally {
			setIsLiking(false);
		}
}

	async function handleDeletePost()
	{
		setIsDeleting(true);
		setDeleteError(null);

		try {
				await deletePost(post.id, accessToken);

				setShowDeleteModal(false);
				toast.success("Post deleted successfully!");
				await onPostUpdated();
			} catch (error) {
				const message = error instanceof Error
					? error.message
					: "Could not delete post.";

				setDeleteError(message);
				toast.error(message);
			} finally {
				setIsDeleting(false);
			}
	}

	async function handleAddFriend()
	{
		if (isSendingRequest)
			return;

		if (!socket || !socket.connected) {
			setFriendRequestError("Connection unavailable. Please try again.");
			return;
		}

		setIsSendingRequest(true);
		setFriendRequestError(null);

		try {
			const response = await socket
				.timeout(5000)
				.emitWithAck("request_friendship", post.author.id);

			if (!response.ok) {
				throw new Error(response.error || "Failed to send friend request.");
			}

			onFriendshipUpdated(post.author.id, {status: "PENDING", direction: "SENT",});
			toast.success("Friend request sent successfully!");

		} catch (error) {
			const message =
				error instanceof Error
					? error.message
					: "Could not send friend request.";
			setFriendRequestError(message);
			toast.error(message);

		} finally {
			setIsSendingRequest(false);
		}
	}


	return (
		<article
			className={`min-w-0 w-full rounded-2xl border border-[#323534] bg-[#1d201f] shadow-lg
				${detailPage ? "p-6 sm:p-8" : "p-4"}
			`}
		>

				{isEditing ? (
				<EditPostForm
					post={post}
					accessToken={accessToken}
					onCancel={() => setIsEditing(false)}
					onSuccess={async () => {
						setIsEditing(false);
						await onPostUpdated();
					}}
				/>
			) : (

			<>



			{/* info of the creator of the post */}
			{/* the avatar of the creator and its name */}
			<div className="flex items-center justify-between">
				{/* Left side: avatar and user information */}
				<div className="flex items-center gap-3">
					<div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#323534]">
						{post.author.profile?.avatarUrl ? (
							<img
								src={post.author.profile?.avatarUrl.startsWith("http")
									? post.author.profile?.avatarUrl
									: `${API_URL}${post.author.profile.avatarUrl}`
								}



								alt={`${post.author.profile.userName}'s avatar`}
								className="h-full w-full object-cover"
							/>
						) : (
							<div className="flex h-full w-full items-center justify-center text-[#accfb6]">
								{post.author.profile?.userName?.charAt(0).toUpperCase() || "U"}
							</div>
						)}
					</div>


					<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
					{/* Username link */}
					<Link
						 to={
							post.author.id === user?.id
								? post.tripId
									? `/profile?tripId=${post.tripId}`
									: "/profile"
								: post.tripId
									? `/users/${post.author.id}?tripId=${post.tripId}`
									: `/users/${post.author.id}`
						}
						className="group inline-flex items-center
							text-sm font-semibold tracking-wide
							text-[#e1e3e1]
							transition-colors duration-200
							hover:text-[#accfb6]
							focus-visible:outline-none
							focus-visible:ring-2 focus-visible:ring-[#accfb6]/60
							rounded-sm"
					>
						<span className="relative">
						{post.author.profile?.userName || "Unknown user"}
						</span>


					</Link>
					{showFriendButton && user?.id !== post.author.id && (
					<>
						{friendshipStatus === "NONE" && (
						<button
							type="button"
							onClick={handleAddFriend}
							disabled={isSendingRequest}
							className="inline-flex items-center gap-1.5 rounded-full
							border border-[#accfb6]/30 bg-[#accfb6]/5
							px-3 py-1.5 text-xs font-medium text-[#accfb6]
							hover:bg-[#accfb6]/15 disabled:opacity-50"
						>
							<UserPlus size={14} />
							{isSendingRequest ? "Sending..." : "Add Friend"}
						</button>
						)}

						{friendshipStatus === "PENDING" &&
							friendshipDirection === "SENT" && (
								<span className="rounded-full border border-[#323534]
								bg-[#282b29] px-3 py-1.5 text-xs text-[#8c928c]">
								Request Sent
								</span>
						)}
						{friendshipStatus === "PENDING" &&
						friendshipDirection === "RECEIVED" && (
							<span className="rounded-full border border-[#323534]
								bg-[#282b29] px-3 py-1.5 text-xs text-[#8c928c]">
								Request Received
							</span>
						)}
					</>
					)}

				{friendRequestError && (
					<p className="text-xs text-[#ffb68c]">
						{friendRequestError}
					</p>
				)}
					</div>


					{/* Post date */}
					<p className="mt-1 text-xs text-[#8c928c]">
						{new Date(post.createdAt).toLocaleString()}
					</p>
					</div>
				{canDelete && (
					<div className="relative">
						<button
							type="button"
							onClick={() => setShowMenu(previous => !previous)}
							className="rounded-full p-2 text-[#8c928c] hover:bg-[#282b29] hover:text-[#87d587]"
							aria-label="Post options"
						>
							<MoreVertical size={20} />
						</button>

						{showMenu && (
							<div className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-[#323534] bg-[#1d201f] p-1 shadow-lg">

								{isAuthor && (
									<button
										type="button"
										onClick={() => {
											setShowMenu(false);
											setIsEditing(true);
										}}
										className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#e1e3e1] hover:bg-[#282b29]"
									>
										<Pencil size={16} />
										Edit post
									</button>
								)}

								<button
									type="button"
									onClick={() => {
										setShowMenu(false);
										setDeleteError(null);
										setShowDeleteModal(true);
									}}
									className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-[#282b29]"
								>
									<Trash2 size={16} />
									Delete post
								</button>


							</div>
						)}
					</div>
				)}
			</div>
			{showDeleteModal && (
				<ConfirmDeleteModal
					title="Delete post?"
					message="Are you sure you want to delete this post? This action cannot be undone."
					isDeleting={isDeleting}
					error={deleteError}
					onConfirm={handleDeletePost}
					onCancel={() => {
						if (!isDeleting) {
							setShowDeleteModal(false);
							setDeleteError(null);
						}
					}}
				/>
			)}

			{/* post text content  */}
			<div className="mt-5 min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] text-base leading-7 text-[#e1e3e1]">
				{post.content}
			</div>

			{/* dispaly post attachment */}
			<PostAttachments  postId={post.id}
								files={post.files}
								accessToken={accessToken}
			/>
			{/* Open individual post details */}
		{!isPostDetailsPage && (
			<Link
				to={`/posts/${post.id}`}
				className="mt-3 inline-flex items-center gap-1 text-sm
				font-medium text-[#accfb6] transition-colors
				hover:text-[#D9A477]"
			>
				View post
			</Link>
		)}

			{/* dispaly the count of comments and likes */}

			<div className="mt-2 flex w-fit items-center gap-5">
				<button
					type="button"
					onClick={handleLike}
					disabled={isLiking}
					className={`inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm transition hover:bg-[#282b29] ${
						isLiked
							? "text-[#ffb68c]"
							: "text-[#8c928c] hover:text-[#ffb68c]"
					}`}
				>
					<Heart size={18} fill={isLiked ? "currentColor" : "none"} />
					<span>{likesCount} likes</span>
				</button>

				<button
					type="button"
					onClick={() => setShowComments(previous => !previous)}
					className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-[#c2c8c1] transition hover:bg-[#282b29]"
				>
					<MessageCircle size={18} />
					<span>{commentsCount} comments</span>
				</button>
			</div>

			{likeError && (
				<p className="mt-2 text-sm text-red-400">
					{likeError}
				</p>
			)}

			{showComments && (
				<div className={detailPage ? "mt-6" : "mt-4"}>
					<PostComments
						postId={post.id}
						post={post}
						accessToken={accessToken}
						onCommentAdded={() => {
							setCommentsCount((previous) => previous + 1);
						}}
						currentUserId={user?.id ?? ""}
						onCommentRemoved={() => {
							setCommentsCount((previous) => Math.max(0, previous - 1));
						}}
					/>
				</div>
			)}

		</>
		)}

		</article>
	)

}
