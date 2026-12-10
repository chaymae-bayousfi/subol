import { Crown, Eye, Mail, CalendarDays, UserRound, Trash2 , Ban, CheckCircle} from "lucide-react";
import { LiaUserEditSolid } from "react-icons/lia";
import { useState } from "react";
import DeleteConfirm from "./deleteconfirm";
import BanConfirm from "./banUser";
import { MdOutlineManageAccounts } from "react-icons/md";
import { useAuth } from "@/context/useAuth";
import EditProfileDialog from "@/components/ui/editProfileDialog";
import { Link } from "react-router-dom";
import type { ProfileData } from "../../profile/ProfilePage";
import { toast } from "sonner";

export interface User {
  id: string;
  profile: ProfileData;
  email: string;
  role: {
    name: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  err: string;
  user: User;
  onProfile?: (user: User) => void;
  onRolechange?: (id: string, newRole: string) => void;
  onEdit?: (user: User) => void;
  onBan?: (id: string, isActive: boolean) => void;
  onDelete?: (id: string) => void;
}
export default function UserProfileCard({ err, user, onProfile, onRolechange, onEdit, onBan, onDelete }: Props) {
  const { accessToken, user: currentUser } = useAuth();
  const [saveError, setSaveError] = useState("");
  const [banError, setBanError] = useState("");

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUserDelete, setSelectedUserDelete] = useState<User | null>(null);
  const [selectedUserBan, setSelectedUserBan] = useState<User | null>(null);
  const isCurrentAdmin = currentUser?.role?.name === "ADMIN";
  const isSelf = currentUser?.id === user.id;
  const admin = user.role.name === "ADMIN";
  const moderator = user.role.name === "MODERATOR";
  const roleLabel = user.role.name;
  const username = user.profile?.userName || user.email.split("@")[0];
  const status = user.isActive ? "Active" : "Banned";
  const action = !user.isActive ? "Activate" : "Suspend";
  const displayName = user.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
    : username;
  const avatarSrc = user.profile?.avatarUrl
    ? user.profile.avatarUrl.startsWith("http")
      ? user.profile.avatarUrl
      : `http://localhost:3000${user.profile.avatarUrl}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}`;
  const buttonStyle ="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-2.5 text-xs font-medium text-gray-300 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white";
  return (
    <div className="group relative overflow-hidden rounded-2xl border p-5  transition-all border-white/10 
     bg-gradient-to-br from-[#092B24]/20 to-[#092B24]/60 hover:border-white/20">
      <div className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl ${
          admin ? "bg-emerald-500/10" : "bg-blue-500/10"}`}/>
      <div className="relative flex items-center gap-4">
        <div className="relative shrink-0">
          <img src={avatarSrc}
            alt={displayName}
            className="h-16 w-16 rounded-full border-2 border-white/10 object-cover shadow-lg"/>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-white">
            {username}
          </h3>
          <p className="truncate text-sm text-gray-400">{displayName}</p>
          <p className="mt-2 flex min-w-0 items-center gap-2 text-xs text-gray-400">
            <Mail size={14} className="shrink-0 text-gray-500" />
            <span className="truncate">{user.email}</span>
          </p>
        </div>
      </div>
      <div className="relative px-9 mt-5 flex flex-nowrap items-center gap-2">
        <div className="flex flex-col items-start gap-2">
        <div className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
          admin ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-blue-500/20 bg-blue-500/10 text-blue-400"}`}>
          {admin || moderator ? <Crown size={14} /> : <UserRound size={14} />}
          {admin || !isCurrentAdmin ? (<span>{roleLabel}</span>) 
          :(<select value={roleLabel} onChange={(e) => onRolechange?.(user.id, e.target.value)}
          className="cursor-pointer bg-transparent outline-none disabled:cursor-not-allowed">
            <option value="MODERATOR" className="bg-[#17202e] text-white">MODERATOR</option>
            <option value="USER" className="bg-[#17202e] text-white">USER</option>
        </select>)}
        </div>
        </div>
        <span className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
          status === "Banned" ? "border-red-500/20 bg-red-500/10 text-red-400"
          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"}`}>
          {status === "Banned" ? (<Ban size={14} />) : (<CheckCircle size={14} />)}
          {status}
        </span>
      </div>
      {err && (
        <p className=" pl-14 max-w-40 break-words text-xs font-normal text-red-400">
          {err}
        </p>
      )}
      <div className="relative mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-4 text-xs text-gray-400">
        <CalendarDays size={15} className="text-gray-500" />
        <span>
          Joined: {new Date(user.createdAt).toLocaleDateString()}
        </span>
      </div>
      <div className="relative mt-5 flex gap-2">
        <Link to={`/users/${user.id}`} onClick={() => onProfile?.(user)}
          className={buttonStyle}>
          <Eye size={15} />
          Profile
        </Link>
        <button disabled={!user.profile || (admin && !isSelf)}
          onClick={() => setIsEditOpen(true)}
          className={`${buttonStyle} disabled:cursor-not-allowed disabled:opacity-30`}>
          <LiaUserEditSolid size={17} />
          Edit
        </button>
        <button disabled={admin || moderator || isSelf}
          onClick={() => {
            setBanError("");
            setSelectedUserBan(user);
          }}
          className={`${buttonStyle} disabled:cursor-not-allowed disabled:opacity-30`}>
          <MdOutlineManageAccounts size={17} />
          {action}
        </button>
        <button disabled={!isCurrentAdmin || admin || moderator || isSelf}
          onClick={() => {
            setSaveError("");
            setSelectedUserDelete(user);
          }}
          className="rounded-xl border border-red-500/20 bg-red-500/10 p-2.5 text-red-400 transition-all hover:border-red-500/40 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-30"
          title="Delete user">
          <Trash2 size={16} />
        </button>
        {selectedUserDelete && (
          <DeleteConfirm
            username={selectedUserDelete.profile?.userName || selectedUserDelete.email.split("@")[0]}
            error={saveError}
            onCancel={() => {
              setSelectedUserDelete(null);
              setSaveError("");
            }}
            onConfirm={async () => {
              try {
                setSaveError("");
                if (!accessToken) {
                  throw new Error("No access token available");
                }
                const response = await fetch(
                  `http://localhost:3000/admin/users/${selectedUserDelete.id}`,
                  {
                    method: "DELETE",
                    headers: {
                      Authorization: `Bearer ${accessToken}`,
                    },
                  }
                );
                if (!response.ok) {
                  const errData = await response.json().catch(() => null);
                  const msg = Array.isArray(errData?.message)
                    ? errData.message.join(", ")
                    : errData?.message;
                  throw new Error(msg || `Request failed (${response.status})`);
                }
                onDelete?.(selectedUserDelete.id);
                setSelectedUserDelete(null);
              } catch (error) {
                setSaveError(
                  error instanceof Error
                    ? error.message
                    : "Something went wrong while deleting the user."
                );
                toast.error(saveError);
              }
              toast.success("User deleted successfully!");
            }}
          />
        )}
        {selectedUserBan && (<BanConfirm 
            action = {action}
            username={selectedUserBan.profile?.userName || selectedUserBan.email.split("@")[0]}
            error={banError}
            onCancel={() => {
              setSelectedUserBan(null);
              setBanError("");
            }}
            onConfirm={async () => {
              try {
                setBanError("");
                if (!accessToken) throw new Error("No access token available");
                const response = await fetch(
                  `http://localhost:3000/admin/users/${selectedUserBan.id}`,
                  {
                    method: "PATCH",
                    headers: {
                      Authorization: `Bearer ${accessToken}`,
                    },
                  }
                );
                if (!response.ok) {
                  const errData = await response.json().catch(() => null);
                  const msg = Array.isArray(errData?.message)
                      ? errData.message.join(", ")
                      : errData?.message;
                  throw new Error(msg || `Error ${response.status}: Failed to update status.`);
                }
                onBan?.(selectedUserBan.id, !selectedUserBan.isActive);
                setSelectedUserBan(null);
              } catch (error) {
                setBanError(
                  error instanceof Error
                    ? error.message
                    : "Something went wrong while updating user status."
                );
                toast.error(banError);
              }
              toast.success("updated user status successfully!");
            }}
          />
        )}{isEditOpen && user.profile && (<EditProfileDialog
            path={`admin/updateUser/${user.id}`}
            path2={`admin/updateUser/avatar/${user.id}`}
            open={isEditOpen}
            onClose={()=> setIsEditOpen(false)}
            profile={user.profile}
            onProfileUpdated={(updatedProfile) => {
              const next = { ...user.profile!, ...updatedProfile };
              onEdit?.({ ...user, profile: next });
              setIsEditOpen(false);
              setSaveError("");
              toast.success("Profile updated successfully!");
            }}
          />
        )}
      </div>
    </div>
  );
}
