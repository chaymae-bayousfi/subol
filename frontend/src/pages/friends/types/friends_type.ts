
export interface Friend {
    friendshipId: string;
    userId: string;
    userName: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
    isOnline: boolean;
}

export interface FriendRequest {
    friendshipId: string;
    fromUserId: string;
    userName: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
    createdAt: string;
}

export interface Suggestion {
    userId: string;
    userName: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
}

