import { Crown, Eye, Mail, CalendarDays, UserRound, Trash2, CheckCircle, AlertTriangle } from "lucide-react";
import type { User } from "./fakedata";
import { LiaUserEditSolid } from "react-icons/lia";

interface Props {
  user: User;
  onProfile?: (user: User) => void;
    onedit?: (user: User) => void;
  onDelete?: (user: User) => void;
}

export default function UserProfileCard({ user, onProfile, onedit, onDelete }: Props) {
  const admin = user.role === "Admin";
  const buttonStyle ="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-sm text-white hover:bg-white/10";
  return (
    <div className={`relative rounded-2xl border p-5 ${
      admin ? "border-emerald-500/40 bg-emerald-950/20" :
      "border-white/10 bg-white/[0.03]"
    }`}>
      {admin ? (
        <Crown className="absolute right-4 top-4 text-emerald-400" />
      ) : (
        <span className={`absolute right-4 top-4 rounded-full px-3 py-1 text-sm ${
          user.warnings === 3 ? "bg-red-500/20 text-red-400" :
          user.warnings > 0 ? "bg-amber-500/20 text-amber-400" :
          "bg-emerald-500/20 text-emerald-400"}`}>
          {user.warnings === 0 ? <CheckCircle size={14} className="inline mr-1" /> :
            <AlertTriangle size={14} className="inline mr-1" />}
          {user.warnings}/3
        </span>
      )}
      <div className="flex items-center gap-4">
        <img
          src={user.avatar}
          alt={user.name}
          className="h-16 w-16 rounded-full object-cover"/>
        <div className="min-w-0">
          <h3 className="font-semibold text-white">{user.name}</h3>
          <p className="text-sm text-gray-400">{user.username}</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-300">
            <Mail size={14} />
            <span className="truncate">{user.email}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
          {admin ? <Crown size={14} /> : <UserRound size={14} />}
          {user.role}
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-gray-300">
        <CalendarDays size={15} />
        Joined: {user.joinedAt}
      </p>
      <div className="mt-5 flex gap-2">
        <button onClick={() => onProfile?.(user)} className={buttonStyle}>
          <Eye size={16} /> Profile
        </button>
        <button
          onClick={() => onedit?.(user)}
          className={`${buttonStyle}`}>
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
