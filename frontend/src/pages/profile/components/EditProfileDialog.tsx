import { useEffect, useState, type ChangeEvent } from "react";
import type { ProfileData } from "../ProfilePage";
import { Camera, Check, X } from "lucide-react";
type EditProfileDialogProps = {
    open: boolean,
    onClose: () => void,
    profile: ProfileData
};

export default function EditProfileDialog({open, onClose, profile}: EditProfileDialogProps){

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        userName: "",
        bio: "",
        location: "",
    });
    const [avatarFile, setAvatarFile]= useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);

    const currentAvatar = profile.avatarUrl 
        ? profile.avatarUrl.startsWith("http")
            ? profile.avatarUrl
            : `http://localhost:3000${profile.avatarUrl}`
        : null;

    const [localPreview, setLocalPreview] = useState<string | null>(null);
    useEffect(()=>{
        if(!avatarFile){
            setLocalPreview(null);
            return;
        }
        const url = URL.createObjectURL(avatarFile);
        setLocalPreview(url);

        return () => URL.revokeObjectURL(url);
   }, [avatarFile]);

   const avatarPreview = removeAvatar ? null : localPreview ?? currentAvatar;

    useEffect(()=> {
        if(!open)
            return;
        setForm({
            firstName: profile.firstName,
            lastName: profile.lastName,
            userName: profile.userName,
            bio: profile.bio ?? "",
            location: profile.location ?? "",
        });

        setAvatarFile(null);
        setRemoveAvatar(false);

    }, [open, profile]);

    function handlePhotoChange(event: ChangeEvent<HTMLInputElement>){
        
    }

    if(!open)
        return null;
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151A17] p-6 text-white shadow-2xl sm:p-8">

                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="mb-4 text-2xl font-semibold">
                                Edit Profile
                            </h2>

                            <span className="rounded-full border border-[#D9A477] bg-[#D9A477]/10 px-2 py-1 text-[#D9A477]">
                                Subol
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-white/45">
                           Update your personal details, public bio, and profile photo. 
                        </p>
                    </div>

                    <button type="button" onClick={onClose} className="text-white/50 transition hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="my-5 border-t border-white/10"/>

                <div>
                    <div>
                        <div>

                        </div>

                        <button type="button"
                            
                        >
                            <Camera size={17} />
                        </button>
                    </div>

                    <input />

                    <div>
                        <button>
                            Change Photo
                        </button>

                        <span>•</span>

                        <button>
                            Remove Photo
                        </button>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 ">
                        <div>
                            <label htmlFor="edit-first-name" className="mb-2 block text-sm text-white/70">
                                First Name
                            </label>
                            <input
                                id="edit-first-name"
                                value={form.firstName}
                                onChange={(e)=> setForm({...form, firstName: e.target.value})}
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div>
                            <label htmlFor="edit-last-name" className="mb-2 block text-sm text-white/70">
                                Last Name
                            </label>
                            <input
                                id="edit-last-name"
                                value={form.lastName}
                                onChange={(e)=> setForm({...form, lastName: e.target.value})}
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div>
                            <label htmlFor="edit-user-name" className="mb-2 block text-sm text-white/70">
                                Username
                            </label>
                            <input
                                id="edit-user-name"
                                value={form.userName}
                                onChange={(e)=> setForm({...form, userName: e.target.value})}
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div>
                            <label htmlFor="edit-location" className="mb-2 block text-sm text-white/70">
                                Location
                            </label>
                            <input
                                id="edit-location"
                                value={form.location}
                                onChange={(e)=> setForm({...form, location: e.target.value})}
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between">
                                <label htmlFor="edit-bio" className="mb-2 block text-sm text-white/70">
                                    Bio
                                </label>
                                
                                <span className="text-sm text-white/40">
                                    {form.bio.length}/200 characters
                                </span>
                            </div>
                            <textarea
                                id="edit-bio"
                                value={form.bio}
                                onChange={(e)=> setForm({...form, bio: e.target.value})}
                                maxLength={200}
                                rows={4}
                                className="w-full resize-none rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                    <button type="button" onClick={onClose} className="rounded-lg bg-[#A8CBB4] px-5 py-2 text-[#193526]">
                        Close
                    </button>

                    <button  className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-5 py-3 text-sm font-semibold text-[#193526] disabled:opacity-50">
                        <Check size={17} />
                        Save Change
                    </button>

                </div>
            </div>
        </div>
    )
}