
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Camera, Check, UserRound, X } from "lucide-react";
import type { ProfileData } from "../ProfilePage";

type EditProfileDialogProps = {
    open: boolean;
    onClose: () => void;
    profile: ProfileData;
};

export default function EditProfileDialog({
    open,
    onClose,
    profile,
}: EditProfileDialogProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        userName: "",
        bio: "",
        location: "",
    });

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);

    const currentAvatar = profile.avatarUrl
        ? profile.avatarUrl.startsWith("http")
            ? profile.avatarUrl
            : `http://localhost:3000${profile.avatarUrl}`
        : null;

    // Create a temporary preview for a newly selected photo.
    useEffect(() => {
        if (!avatarFile) return;

        const url = URL.createObjectURL(avatarFile);

        return () => URL.revokeObjectURL(url);
    }, [avatarFile]);

    const [localPreview, setLocalPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!avatarFile) {
            setLocalPreview(null);
            return;
        }

        const url = URL.createObjectURL(avatarFile);
        setLocalPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [avatarFile]);

    const avatarPreview = removeAvatar
        ? null
        : localPreview ?? currentAvatar;

    // Reset form whenever the modal opens.
    useEffect(() => {
        if (!open) return;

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

    function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WebP image.");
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

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151A17] p-6 text-white shadow-2xl sm:p-8">

                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-semibold">
                                Edit Profile
                            </h2>

                            <span className="rounded-full border border-[#D9A477]/30 bg-[#D9A477]/10 px-2 py-1 text-xs text-[#D9A477]">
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

                {/* Avatar */}
                <div className="flex flex-col items-center gap-3 py-2">
                    <div className="relative">
                        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[#A8CBB4]/70 bg-[#203B2C] p-1">
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt="Profile avatar"
                                    className="h-full w-full rounded-full object-cover"
                                />
                            ) : (
                                <UserRound
                                    size={40}
                                    className="text-[#A8CBB4]"
                                />
                            )}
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
                            className="text-[#D9A477] hover:underline disabled:opacity-40"
                        >
                            Remove Photo
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                    setForm({
                                        ...form,
                                        firstName: e.target.value,
                                    })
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
                                    setForm({
                                        ...form,
                                        lastName: e.target.value,
                                    })
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="edit-username"
                            className="mb-2 block text-sm text-white/70"
                        >
                            Username
                        </label>

                        <input
                            id="edit-username"
                            value={form.userName}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    userName: e.target.value,
                                })
                            }
                            className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                        />
                    </div>

                    <div>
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
                                setForm({
                                    ...form,
                                    location: e.target.value,
                                })
                            }
                            className="w-full rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                        />
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                htmlFor="edit-bio"
                                className="text-sm text-white/70"
                            >
                                Bio
                            </label>

                            <span className="text-xs text-white/40">
                                {form.bio.length}/200 characters
                            </span>
                        </div>

                        <textarea
                            id="edit-bio"
                            value={form.bio}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    bio: e.target.value,
                                })
                            }
                            maxLength={200}
                            rows={3}
                            className="w-full resize-none rounded-xl border border-white/10 bg-[#0D1210] p-3 text-white outline-none focus:border-[#A8CBB4]"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/80 transition hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled
                        className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-5 py-3 text-sm font-semibold text-[#193526] disabled:opacity-50"
                    >
                        <Check size={17} />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
