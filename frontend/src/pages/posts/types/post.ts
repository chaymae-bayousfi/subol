export type PostContext =
	| { type: "personal" }
	| { type: "trip"; id: string }
	| {type: "UserInTrip", id : string}
	| {type : "otherUser"}
	| { type: "feed"};

export type FriendshipInfo = {
	status: "SELF" | "NONE" | "PENDING" | "ACCEPTED";
	direction: "NONE" | "SENT" | "RECEIVED";
};

export interface CreatePostData {
	content: string;
	tripId?: string | null;
	fileIds?: string[];
}

export interface PostFile {
	id: string;
	originalName: string;
	fileSize: number;
	mimeType: string;
	postId: string;
	uploaderId: string;
}


export interface CreatedPost {
	id: string;
	content: string;
	authorId: string;
	createdAt: string;
	files?: PostFile[];
}


export interface UpdatePostData {
	content: string;
	fileIds: string[];
	removeFileIds: string[];
}


export type UploadStatus =
  | "pending"
  | "uploading"
  | "uploaded"
  | "failed";

export interface UploadedPostFile {
	id: string;
	originalName: string;
	fileSize: number;
	postId: string | null;
	messageId: string | null;
	uploaderId: string;
}

export interface PostFileUpload {
	localId: string;
	file: File;
	progress: number;
	status: UploadStatus;
	uploadedFile?: UploadedPostFile;
	error?: string;
}



export type UploadProgress = Record<string, number>;


export interface PostAuthor {
	id: string;
	profile: {
		userName: string;
		avatarUrl: string | null;
	} | null;
	friendship ?: FriendshipInfo;
}

export interface PostAttachment {
	id: string;
	originalName: string;
	mimeType: string;
	fileSize: number;
	category: "IMAGE" | "DOCUMENT" | "OTHER";
	createdAt: string;
}



export interface PostComment {
	id: string;
	content: string;
	createdAt: string;
	userId : string;
	user: {
		id?: string;
		profile:{
				userName: string;
				avatarUrl: string | null;
		} | null;
	};
}

export interface PaginatedCommentsResponse {
	data: PostComment[];
	pagination: PostPagination;
}

export interface CreateCommentResponse {
	message: string;
	comment: PostComment;
}

export interface Post {
	id: string;
	content: string;
	authorId: string;
	createdAt: string;

	author: PostAuthor;
	files: PostAttachment[];

	_count: {
		likes: number;
		comments: number;
	};

	likedByMe : boolean;

	tripId : string | null;


	trip?: {
		creatorId: string;
	} | null;
}

export interface PostPagination {
	limit: number;
	hasNextPage: boolean;
	nextCursor: string | null;
}

export interface PaginatedPostsResponse {
	data: Post[];
	pagination: PostPagination;
}
