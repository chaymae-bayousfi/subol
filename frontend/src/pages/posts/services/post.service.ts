import type { Post,CreatePostData, CreatedPost, UpdatePostData, PaginatedPostsResponse, CreateCommentResponse, PaginatedCommentsResponse} from "../types/post";


type ApiFetch = (input: string,init?: RequestInit,) => Promise<Response>;

export async function createPost(
		data: CreatePostData,
		apiFetch : ApiFetch ): Promise<CreatedPost>
{
	const response = await apiFetch(`/posts`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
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

export async function getPostFile(postId: string, fileId: string, apiFetch : ApiFetch): Promise<Blob> {
	const response = await apiFetch(`/posts/${postId}/files/${fileId}`,
	{
		method: "GET",
	});

	if (!response.ok) {
		throw new Error("Could not retrieve post attachment.");
	}

	return response.blob();
}



export async function getTripPosts(tripId: string,apiFetch : ApiFetch, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);

	const response = await apiFetch(`/posts/trip/${tripId}?${query}`,
		{
			method: "GET",
		}
	);

	const result = await response.json();

	if (!response.ok) {
		const errorMessage = Array.isArray(result.message) ? result.message.join(", ") : result.message || "Could not retrieve trip posts.";
		throw new Error(errorMessage);
		}

	return result;
}


export async function getPersonalPosts(apiFetch : ApiFetch, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);

	const response = await apiFetch(`/posts/personnal?${query}`);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(
			result.message || "Could not retrieve personal posts."
		);
	}

	return result;
}



export async function likePost(postId: string,apiFetch : ApiFetch)
{
	const response = await apiFetch(`/post-likes/${postId}/like`,
		{
			method: "POST",
		}
	);

	if (!response.ok) {
		throw new Error("Could not like this post.");
	}

	return response.json();
}

export async function unlikePost(postId: string, apiFetch: ApiFetch)
{
	const response = await apiFetch(`/post-likes/${postId}/like`,
	{
		method: "DELETE",
	});

	if (!response.ok)
	{
		throw new Error("Could not unlike this post.");
	}

	return response.json();
}



export async function getPostComments(postId: string,apiFetch : ApiFetch ,cursor? : string, limit : number= 10): Promise<PaginatedCommentsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await apiFetch(`/posts/${postId}/comments?${query}`,
	{
		method: "GET",
	});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve comments.");
	}
	return result;
}


export async function createPostComment(
	postId: string,
	content: string,
	apiFetch : ApiFetch
) : Promise<CreateCommentResponse>{
	const response = await apiFetch(`/posts/${postId}/comments`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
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
	apiFetch : ApiFetch
) {
	const response = await apiFetch(`/posts/${postId}/comments/${commentId}`,
	{
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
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
	apiFetch : ApiFetch
) {
	const response = await apiFetch(`/posts/${postId}/comments/${commentId}`,
		{
			method: "DELETE",
		},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not delete comment.");
	}

	return result;
}



export async  function updatePost(postId : string,data : UpdatePostData,apiFetch : ApiFetch)
{

	const response = await apiFetch(`/posts/${postId}`,
		{
			method : "PATCH",
			headers : {
				"Content-Type" : "application/json",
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


export async function deletePost(postId : string,apiFetch : ApiFetch)
{
	const response = await apiFetch(`/posts/${postId}`,
		{
			method : "DELETE",
		});

		const result = await response.json();
		if (!response.ok)
		{
			throw new Error(result.message || "Could not delete post.");
		}
		return result;
}


export async function getFeedPosts(apiFetch : ApiFetch, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse> {

	const query = buildPaginationQuery(cursor, limit);
	const response = await apiFetch(`/posts?${query}`,
		{
			method: "GET",
		});

	const result = await response.json();

	if (!response.ok)
	{
		throw new Error(
			result.message || "Could not retrieve feed posts.");
	}

	return result;
}


export async function getUserPosts(userId: string, apiFetch : ApiFetch, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await apiFetch(`/posts/user/${userId}?${query}`,
		{
			method: "GET",
		});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve user posts.");
	}

	return result;
}


export async function getUserPostTrip(tripId : string, userId: string, apiFetch : ApiFetch, cursor? : string, limit : number= 10): Promise<PaginatedPostsResponse>
{
	const query = buildPaginationQuery(cursor, limit);
	const response = await apiFetch(`/posts/trip/${tripId}/${userId}?${query}`,
		{
			method: "GET",
		}
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve user posts in trip.");
	}

	return result;
}


export async function getPost(postId : string, apiFetch : ApiFetch) : Promise<Post>
{
	const response = await apiFetch(`/posts/${postId}`,
		{
			method: "GET",
		});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Could not retrieve this post");
	}

	return result;
}
