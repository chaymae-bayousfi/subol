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