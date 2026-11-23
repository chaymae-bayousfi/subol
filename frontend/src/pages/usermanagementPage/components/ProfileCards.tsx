import { Crown, Eye, Mail, CalendarDays, UserRound, Trash2 } from "lucide-react";
import { LiaUserEditSolid } from "react-icons/lia";
export interface User {
  id: number;
  email: string;
  roleId: number;
  createdAt: string;
  name?: string;
  username?: string;
  avatar?: string;
}

interface Props {
  user: User;
  onProfile?: (user: User) => void;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
}

export default function UserProfileCard({ user, onProfile, onEdit, onDelete }: Props) {
  const admin = user.roleId === 1;
  const roleLabel = admin ? "ADMIN" : "USER";
  const displayName = user.name || user.email.split("@")[0];
  const buttonStyle = "flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-sm text-white hover:bg-white/10";
  return (
    <div className={`relative rounded-2xl border p-5 ${
        admin ? "border-emerald-500/40 bg-emerald-950/20" : "border-white/10 bg-white/[0.03]"
      }`} >
      <div className="flex items-center gap-4">
        <img
          src={user.avatar || `https://ui-avatars.com{encodeURIComponent(displayName)}`}
          alt={displayName}
          className="h-16 w-16 rounded-full object-cover" />
        <div className="min-w-0">
          <h3 className="font-semibold text-white">{displayName}</h3>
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
        <button
          disabled={admin}
          onClick={() => onDelete?.(user)}
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40">
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}
