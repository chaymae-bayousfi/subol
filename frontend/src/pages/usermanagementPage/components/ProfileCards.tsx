import { Crown, Eye, Mail, CalendarDays, UserRound, Trash2 } from "lucide-react";
import { LiaUserEditSolid } from "react-icons/lia";
import { useState } from "react";
import DeleteConfirm from "./deleteconfirm";

interface profile{
  id: string;
  firstName: string;
  lastName: string;
  userName: string;
  avatarUrl: string;
}

export interface User {
  id: string;
  profile: profile;
  email: string;
  role: {
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Props {
  user: User;
  onProfile?: (user: User) => void;
  onEdit?: (user: User) => void;
}

export default function UserProfileCard({ user, onProfile, onEdit }: Props) {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const admin = user.role.name === "ADMIN";
  const roleLabel = user.role.name;
  const username = user.profile.userName;
  const displayName = user.profile.firstName + ' ' + user.profile.lastName;
  const buttonStyle = "flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-sm text-white hover:bg-white/10";
  return (
    <div className={`relative rounded-2xl border p-5 ${
        admin ? "border-emerald-500/40 bg-emerald-950/20" : "border-white/10 bg-white/[0.03]"
      }`} >
      <div className="flex items-center gap-4">
        <img
          src={user.profile.avatarUrl || `https://ui-avatars.com{encodeURIComponent(displayName)}`}
          alt={displayName}
          className="h-16 w-16 rounded-full object-cover" />
        <div className="min-w-0">
          <h3 className="font-semibold text-white">{username}</h3>
          <p className="text-sm text-gray-400">{displayName}</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-300">
            <Mail size={14} />
            <span className="truncate">{user.email}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
          {admin ? <Crown size={14} /> : <UserRound size={14} />}
          {roleLabel}
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-gray-300">
        <CalendarDays size={15} />
        Joined: {new Date(user.createdAt).toLocaleDateString()}
      </p>
      <div className="mt-5 flex gap-2">
        <button onClick={() => onProfile?.(user)} className={buttonStyle}>
          <Eye size={16} /> Profile
        </button>
        <button onClick={() => onEdit?.(user)} className={buttonStyle}>
          <LiaUserEditSolid size={16} /> edit
        </button>
        <button disabled={admin}
            onClick={() => setSelectedUser(user)}
            className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 
            disabled:cursor-not-allowed disabled:opacity-40">
            <Trash2 size={17} />
        </button>
        {selectedUser && (<DeleteConfirm
            username={selectedUser.profile.userName}
            onCancel={() => setSelectedUser(null)}
            onConfirm={async () => {
              try {
                const response = await fetch(
                  `http://localhost:3000/admin/users/${selectedUser.id}`,
                  {
                    method: "DELETE",
                  }
                );
                if (!response.ok) {
                  const error = await response.text();
                  throw new Error(error);
                }
                setSelectedUser(null);
                window.location.reload();
              } catch (error) {
                console.error("Error deleting user:", error);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
