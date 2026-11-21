export type UserRole = "Admin" | "User";
export type UserStatus = "Active" | "offline";

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: UserRole;
  status: UserStatus;
  warnings: number;
  joinedAt: string;
}

export const users: User[] = [
  {
    id: 1,
    name: "Youssef Karim",
    username: "@youssef.k",
    email: "youssef.karim@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=12",
    role: "Admin",
    status: "Active",
    warnings: 0,
    joinedAt: "Nov 10, 2026",
  },
  {
    id: 2,
    name: "Sarah Ahmed",
    username: "@sarah.a",
    email: "sarah.ahmed@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=47",
    role: "User",
    status: "Active",
    warnings: 2,
    joinedAt: "Nov 9, 2026",
  },
  {
    id: 3,
    name: "Meriem Hassan",
    username: "@meriem.h",
    email: "meriem.hassan@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=44",
    role: "User",
    status: "Active",
    warnings: 0,
    joinedAt: "Nov 8, 2026",
  },
  {
    id: 4,
    name: "Omar Ali",
    username: "@omar.ali",
    email: "omar.ali@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=11",
    role: "User",
    status: "offline",
    warnings: 3,
    joinedAt: "Nov 5, 2026",
  },
  {
    id: 5,
    name: "Yassmine Yee",
    username: "@yael-oua",
    email: "yassmine.yee@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=49",
    role: "User",
    status: "Active",
    warnings: 1,
    joinedAt: "Nov 3, 2026",
  },
  {
    id: 6,
    name: "Adam Hassan",
    username: "@adam.h",
    email: "adam.hassan@gmail.com",
    avatar: "https://i.pravatar.cc/150?img=13",
    role: "User",
    status: "Active",
    warnings: 0,
    joinedAt: "Nov 1, 2026",
  },
];
