export type TripPreview = {
    id: string;
    creatorId: string;
    title: string;
    location: string;
    startDate: string;
    endDate: string;
    status: "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

    participants: {
      userId: string;
      status: "PENDING" | "ACCEPTED" | "REJECTED";
    }[];
};

export const fakeTrips: TripPreview[] = [
  {
    id: "1",
    creatorId: "user-1",
    title: "Atlas Weekend",
    location: "Atlas Mountains",
    startDate: "2026-11-12",
    endDate: "2026-11-14",
    status: "PLANNED",
    participants: [
      {
        userId: "user-1",
        status: "ACCEPTED",
      },
    ],
  },
  {
    id: "2",
    creatorId: "user-1",
    title: "Sahara Adventure",
    location: "Merzouga",
    startDate: "2026-11-20",
    endDate: "2026-11-23",
    status: "PLANNED",
    participants: [
      {
        userId: "user-2",
        status: "ACCEPTED",
      },
    ],
  },
  {
    id: "3",
    creatorId: "user-1",
    title: "Akchour Hiking",
    location: "Chefchaouen",
    startDate: "2026-12-05",
    endDate: "2026-12-07",
    status: "PLANNED",
    participants: [
      {
        userId: "user-3",
        status: "ACCEPTED",
      },
    ],
  },
  {
    id: "4",
    creatorId: "user-1",
    title: "Old Trip",
    location: "Ifrane",
    startDate: "2026-10-10",
    endDate: "2026-10-12",
    status: "COMPLETED",
    participants: [
      {
        userId: "user-4",
        status: "ACCEPTED",
      },
    ],
  },
  {
    id: "5",
    creatorId: "user-2",
    title: "Agadir Escape",
    location: "Agadir",
    startDate: "2026-12-15",
    endDate: "2026-12-17",
    status: "PLANNED",
    participants: [
      {
        userId: "user-5",
        status: "ACCEPTED",
      },
    ],
  },
];