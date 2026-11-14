
export type ProfileData = {
    firstName: string;
    lastName: string;
    userName: string;
    bio: string | null;
    avatarUrl: string | null;
    location: string | null;
};

export type ProfileStats = {
    myTrips: number;
    upcomingTrips: number;
    myFriends: number;
    sharedMemories: number;
};
