export type FriendPreview = {
    id: string;
    name: string;
    avatarUrl: string | null;
    isOnline: boolean;
    friendshipStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED";
};

export const fakeFriends: FriendPreview[] = [
  {
    id: "friend-1",
    name: "Yassine",
    avatarUrl: null,
    isOnline: true,
    friendshipStatus: "ACCEPTED",
  },
  {
    id: "friend-2",
    name: "Sara",
    avatarUrl: null,
    isOnline: false,
    friendshipStatus: "ACCEPTED",
  },
  {
    id: "friend-3",
    name: "Omar",
    avatarUrl: null,
    isOnline: true,
    friendshipStatus: "ACCEPTED",
  },
  {
    id: "friend-4",
    name: "Lina",
    avatarUrl: null,
    isOnline: false,
    friendshipStatus: "ACCEPTED",
  },
  {
    id: "friend-5",
    name: "Amine",
    avatarUrl: null,
    isOnline: true,
    friendshipStatus: "ACCEPTED",
  },
  {
    id: "friend-6",
    name: "Nadia",
    avatarUrl: null,
    isOnline: false,
    friendshipStatus: "PENDING",
  },
];


export const fakeRequests: FriendPreview[] = [
    {
        id: "request-1",
        name: "Nadia",
        avatarUrl: null,
        isOnline: true,
        friendshipStatus: "PENDING",
    },
    {
        id: "request-2",
        name: "Mehdi",
        avatarUrl: null,
        isOnline: false,
        friendshipStatus: "PENDING",
    },
    {
        id: "request-3",
        name: "Salma",
        avatarUrl: null,
        isOnline: true,
        friendshipStatus: "PENDING",
    },
];

export const fakeSuggestions: FriendPreview[] = [
    {
        id: "suggestion-1",
        name: "Adam",
        avatarUrl: null,
        isOnline: true,
        friendshipStatus: "REJECTED",
    },
    {
        id: "suggestion-2",
        name: "Meryem",
        avatarUrl: null,
        isOnline: false,
        friendshipStatus: "REJECTED",
    },
    {
        id: "suggestion-3",
        name: "Anas",
        avatarUrl: null,
        isOnline: true,
        friendshipStatus: "REJECTED",
    },
    {
        id: "suggestion-4",
        name: "Aya",
        avatarUrl: null,
        isOnline: false,
        friendshipStatus: "REJECTED",
    },
];


