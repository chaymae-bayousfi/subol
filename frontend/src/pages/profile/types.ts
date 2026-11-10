export type ProfileData = {
    firstName: string;
    lastName: string;
    userName: string;
    bio: string;
    avatarUrl: string;
    location: string;
};

export type ProfileStats = {
    myTrips: number,
    upcomingTrips: number,
    myFriends: number,
    sharedMemories: number,
}