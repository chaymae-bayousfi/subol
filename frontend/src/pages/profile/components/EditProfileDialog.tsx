
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { ProfileData } from "../ProfilePage";
import { Camera, Check, UserRound, X } from "lucide-react";
import { useAuth } from "@/context/useAuth";
import axios from "axios";

type EditProfileDialogProps = {
    open: boolean;
    onClose: () => void;
    profile: ProfileData;
    onProfileUpdated: (updatedProfile: ProfileData) => void;
};

export default function EditProfileDialog({
    open,
    onClose,
    profile,
    onProfileUpdated,
}: EditProfileDialogProps) {
    const { accessToken } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState({
        firstName: profile.firstName,
        lastName: profile.lastName,
        userName: profile.userName,
        bio: profile.bio ?? "",
        location: profile.location ?? "",
    });

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveErroe, setSaveError] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);
    const [localPreview, setLocalPreview] = useState<string | null>(null);

    const currentAvatar = profile.avatarUrl
        ? profile.avatarUrl.startsWith("http")
            ? profile.avatarUrl
            : `http://localhost:3000${profile.avatarUrl}`
        : null;

    useEffect(() => {
        if (!avatarFile) {
            setLocalPreview(null);
            return;
        }

        const url = URL.createObjectURL(avatarFile);
        setLocalPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [avatarFile]);

    const avatarPreview = removeAvatar ? null : localPreview ?? currentAvatar;

    function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Only JPG, PNG and WebP are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }

        setAvatarFile(file);
        setRemoveAvatar(false);
    }

    function handleRemovePhoto() {
        setAvatarFile(null);
        setRemoveAvatar(true);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    async function handelSaveChanges() {
        if (isSaving) return;

        setIsSaving(true);
        setSaveError("");

        try {
            if (!accessToken) {
                return;
            }

            const response = await fetch("http://localhost:3000/profile/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    userName: form.userName.trim(),
                    location: form.location,
                    bio: form.bio,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to update profile.");
            }

            let updatedProfile: ProfileData = await response.json();

            if (avatarFile) {
                const formData = new FormData();
                formData.append("file", avatarFile);

                const avatarResponse = await axios.post(
                    "http://localhost:3000/profile/me/avatar",
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        onUploadProgress: (progressEvent) => {
                            if (progressEvent.total) {
                                const percentage = Math.round(
                                    (progressEvent.loaded * 100) / progressEvent.total
                                );

                                setUploadProgress(percentage);
                            }
                        },
                    }
                );

                const avatarResult = avatarResponse.data;
                updatedProfile.avatarUrl = avatarResult.updateAvatar.avatarUrl;
            } else if (removeAvatar && profile.avatarUrl) {
                const deleteResponse = await fetch(
                    "http://localhost:3000/profile/me/avatar",
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );

                if (!deleteResponse.ok) {
                    throw new Error("Failed to remove profile photo.");
                }

                updatedProfile = {
                    ...updatedProfile,
                    avatarUrl: null,
                };
            }

            onProfileUpdated(updatedProfile);
            onClose();
        } catch (error) {
            setSaveError(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setIsSaving(false);
        }
    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151A17] p-6 text-white shadow-2xl sm:p-8">

                <div className="flex items-start justify-between gap-4 sm:grid-cols-2">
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

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-white/50 transition hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="my-5 border-t border-white/10" />

                <div className="flex flex-col items-center gap-3 py-2">
                    <div className="relative">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[conic-gradient(from_45deg,#A8CBB4_0%,#A8CBB4_55%,#D9A477_78%,#A8CBB4_100%)] p-[2px] shadow-[0_0_15px_rgba(168,203,180,0.18)]">
                            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[3px] border-[#151A17] bg-[#203B2C]">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt="Profile avatar"
                                        className="h-full w-full rounded-full object-cover"
                                    />
                                ) : (
                                    <UserRound
                                        size={36}
                                        className="text-[#A8CBB4]"
                                    />
                                )}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#151A17] bg-[#A8CBB4] text-[#193526]"
                        >
                            <Camera size={17} />
                        </button>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoChange}
                        className="hidden"
                    />

                    <div className="flex items-center gap-3 text-sm">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-[#A8CBB4] hover:underline"
                        >
                            Change Photo
                        </button>

                        <span className="text-white/25">•</span>

                        <button
                            type="button"
                            onClick={handleRemovePhoto}
                            disabled={!avatarPreview}
                            className="text-[#D9A477] hover:underline"
                        >
                            Remove Photo
                        </button>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label
                                htmlFor="edit-first-name"
                                className="mb-2 block text-sm text-white/70"
                            >
                                First Name
                            </label>
                            <input
                                id="edit-first-name"
                                value={form.firstName}
                                onChange={(e) =>
                                    setForm({ ...form, firstName: e.target.value })
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="edit-last-name"
                                className="mb-2 block text-sm text-white/70"
                            >
                                Last Name
                            </label>
                            <input
                                id="edit-last-name"
                                value={form.lastName}
                                onChange={(e) =>
                                    setForm({ ...form, lastName: e.target.value })
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="edit-user-name"
                                className="mb-2 block text-sm text-white/70"
                            >
                                Username
                            </label>
                            <input
                                id="edit-user-name"
                                value={form.userName}
                                onChange={(e) =>
                                    setForm({ ...form, userName: e.target.value })
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="edit-location"
                                className="mb-2 block text-sm text-white/70"
                            >
                                Location
                            </label>
                            <input
                                id="edit-location"
                                value={form.location}
                                onChange={(e) =>
                                    setForm({ ...form, location: e.target.value })
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <div className="mb-2 flex items-center justify-between">
                                <label
                                    htmlFor="edit-bio"
                                    className="mb-2 block text-sm text-white/70"
                                >
                                    Bio
                                </label>

                                <span className="text-sm text-white/40">
                                    {form.bio.length}/200 characters
                                </span>
                            </div>
                            <textarea
                                id="edit-bio"
                                value={form.bio}
                                onChange={(e) =>
                                    setForm({ ...form, bio: e.target.value })
                                }
                                maxLength={200}
                                rows={4}
                                className="w-full resize-none rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/80 transition hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    {saveErroe && (
                        <p className="text-sm text-red-400">
                            {saveErroe}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handelSaveChanges}
                        disabled={isSaving}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-5 py-3 text-sm font-semibold text-[#193526] disabled:opacity-50"
                    >
                        <Check size={17} />
                        {isSaving ? "Saving..." : "Save Changes"}
                    </button>

                    {avatarFile && uploadProgress > 0 && uploadProgress < 100 && (
                        <p className="text-sm text-[#accfb6]">
                            Uploading avatar: {uploadProgress}%
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
