import type { Post,CreatePostData, CreatedPost, UpdatePostData, PaginatedPostsResponse, CreateCommentResponse, PaginatedCommentsResponse} from "../types/post";

const API_URL = "http://localhost:3000";


export async function createPost(
		data: CreatePostData,
		accessToken: string ): Promise<CreatedPost>
{
	const response = await fetch(`${API_URL}/posts`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify({
			content: data.content,
			tripId: data.tripId || undefined,
			fileIds : data.fileIds || [],
		}),
	});

	const result  = await response.json();

	if (!response.ok) {
		const errorMessage = Array.isArray(result.message)
		? result.message.join(", ")
		: result.message || "Could not create post.";

		throw new Error(errorMessage);
	}

	return result as CreatedPost;
}


function buildPaginationQuery(cursor?: string, limit: number = 10)
{
	const params = new URLSearchParams({limit: String(limit),});

	if (cursor)
	{
		params.set("cursor", cursor);
	}

	return params.toString();
}

export async function getPostFile(postId: string, fileId: string, accessToken: string): Promise<Blob> {
	const response = await fetch(`${API_URL}/posts/${postId}/files/${fileId}`,
	{
		method: "GET",
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	}
	);

	if (!response.ok) {
		throw new Error("Could not retrieve post attachment.");
	}

	return response.blob();
}



export async function getTripPosts(tripId: string, accessToken: string, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);

	const response = await fetch(`${API_URL}/posts/trip/${tripId}?${query}`,
		{
			method: "GET",
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	const result = await response.json();

	if (!response.ok) {
		const errorMessage = Array.isArray(result.message) ? result.message.join(", ") : result.message || "Could not retrieve trip posts.";
		throw new Error(errorMessage);
		}

	return result;
}


export async function getPersonalPosts(accessToken: string, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);

	const response = await fetch(`${API_URL}/posts/personnal?${query}`, {
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(
			result.message || "Could not retrieve personal posts."
		);
	}

	return result;
}



export async function likePost(postId: string,accessToken: string)
{
	const response = await fetch(`${API_URL}/post-likes/${postId}/like`,
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	if (!response.ok) {
		throw new Error("Could not like this post.");
	}

	return response.json();
}

export async function unlikePost(postId: string, accessToken: string)
{
	const response = await fetch(`${API_URL}/post-likes/${postId}/like`,
	{
		method: "DELETE",
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	}
	);

	if (!response.ok)
	{
		throw new Error("Could not unlike this post.");
	}

	return response.json();
}



export async function getPostComments(postId: string,accessToken: string ,cursor? : string, limit : number= 10): Promise<PaginatedCommentsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await fetch(`${API_URL}/posts/${postId}/comments?${query}`,
	{
		method: "GET",
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	}
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve comments.");
	}
	return result;
}


export async function createPostComment(
	postId: string,
	content: string,
	accessToken: string
) : Promise<CreateCommentResponse>{
	const response = await fetch(`${API_URL}/posts/${postId}/comments`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${accessToken}`,
			},
			body: JSON.stringify({content}),
		}
	);

	const result = await response.json();

	if (!response.ok) {
		const errorMessage = Array.isArray(result.message) ? result.message.join(", ") : result.message || "Could not create comment.";
		throw new Error(errorMessage);
	}

	return result;
}


export async function updatePostComment(
	postId: string,
	commentId: string,
	content: string,
	accessToken: string,
) {
	const response = await fetch(`${API_URL}/posts/${postId}/comments/${commentId}`,
	{
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify({ content }),
	},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(
			Array.isArray(result.message)
			? result.message.join(", ")
			: result.message || "Could not update comment.",
		);
	}
	return result;
}

export async function deletePostComment(
	postId: string,
	commentId: string,
	accessToken: string,
) {
	const response = await fetch(`${API_URL}/posts/${postId}/comments/${commentId}`,
		{
			method: "DELETE",
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not delete comment.");
	}

	return result;
}



export async  function updatePost(postId : string,
	data : UpdatePostData,
	accessToken: string,)
{

	const response = await fetch(`${API_URL}/posts/${postId}`,
		{
			method : "PATCH",
			headers : {
				"Content-Type" : "application/json",
				Authorization : `Bearer ${accessToken}`,
			},
			body: JSON.stringify({
			content: data.content,
			fileIds : data.fileIds || [],
			removeFileIds : data.removeFileIds || [],
			}),
		});

		const result = await response.json();

		if (!response.ok)
		{
			const errorMessage = Array.isArray(result.message) ? result.message.join(", ")  : result.message || "Could not update post.";
			throw new Error(errorMessage)
		}

		return result;
}


export async function deletePost(postId : string, accessToken: string,)
{
	const response = await fetch(`${API_URL}/posts/${postId}`,
		{
			method : "DELETE",
			headers : {
				Authorization : `Bearer ${accessToken}`,
			},
		});

		const result = await response.json();
		if (!response.ok)
		{
			throw new Error(result.message || "Could not delete post.");
		}
		return result;
}


export async function getFeedPosts(accessToken: string, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse> {

	const query = buildPaginationQuery(cursor, limit);
	const response = await fetch(`${API_URL}/posts?${query}`,
		{
			method: "GET",
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	const result = await response.json();

	if (!response.ok)
	{
		throw new Error(
			result.message || "Could not retrieve feed posts.");
	}

	return result;
}


export async function getUserPosts(userId: string, accessToken: string, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await fetch(`${API_URL}/posts/user/${userId}?${query}`,
		{
			method: "GET",
			headers: {
			Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve user posts.");
	}

	return result;
}


export async function getUserPostTrip(tripId : string, userId: string, accessToken: string, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await fetch(`${API_URL}/posts/trip/${tripId}/${userId}?${query}`,
		{
			method: "GET",
			headers: {
			Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve user posts in trip.");
	}

	return result;
}


export async function getPost(postId : string, accessToken : string) : Promise<Post>
{
	const response = await fetch(`${API_URL}/posts/${postId}`,
		{
			method: "GET",
			headers: {
			Authorization: `Bearer ${accessToken}`,
			},
		}
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve this post");
	}

	return result;
}
