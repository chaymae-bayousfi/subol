import { createContext } from "react";

export interface User {
  id: string;
  email: string;
  isActive: boolean;
  role: {
    name: string;
  };
  profile: {
    firstName: string;
    lastName: string;
    userName: string;
    avatarUrl: string | null;
  } | null;
}

export type AuthContextType = {
  accessToken: string | null;
  user: User | null;
  isInitializing: boolean;
  login: (token: string) => Promise<User>;
  logout: () => Promise<void>;
  apiFetch: (input: string, init?: RequestInit) => Promise<Response>;
  updateUser: (updatedUser: User) => void;
};

export const AuthContext = createContext<AuthContextType | null>(null);
