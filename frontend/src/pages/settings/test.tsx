
import { useAuth } from "@/context/useAuth";
import { Contact } from "lucide-react";

export default function PersonalInformation() {
    const { user, isInitializing } = useAuth();

    if (isInitializing) {
        return (
            <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-6">
                <p className="text-sm text-white/50">
                    Loading account information...
                </p>
            </section>
        );
    }

    if (!user) {
        return null;
    }

    const fullName = user.profile
        ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
        : "User";

    const initials = user.profile
        ? `${user.profile.firstName.charAt(0)}${user.profile.lastName.charAt(0)}`.toUpperCase()
        : "U";

    const avatarUrl = user.profile?.avatarUrl
        ? user.profile.avatarUrl.startsWith("http")
            ? user.profile.avatarUrl
            : `http://localhost:3000${user.profile.avatarUrl}`
        : null;

    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-6 md:p-10">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#252E29]">
                        <Contact size={21} className="text-[#A8CBB4]" />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-white">
                            Personal Information
                        </h2>
                        <p className="mt-1 text-sm text-white/50">
                            Your account information and identity.
                        </p>
                    </div>
                </div>

                <span className="rounded-full border border-[#A8CBB4]/30 bg-[#A8CBB4]/10 px-3 py-1 text-xs font-medium text-[#A8CBB4]">
                    Account Details
                </span>
            </div>

            {/* User Information */}
            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#1D2420] p-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#A8CBB4]/40 bg-[#203B2C]">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={fullName}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <span className="text-xl font-semibold text-[#A8CBB4]">
                            {initials}
                        </span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-white">
                        {fullName}
                    </h3>
                    <p className="mt-1 break-all text-sm text-white/60">
                        {user.email}
                    </p>
                </div>

                <div className="sm:text-right">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                        Account Status
                    </p>

                    <div className="mt-1 flex items-center gap-2 text-sm text-[#A8CBB4] sm:justify-end">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                user.isActive ? "bg-[#A8CBB4]" : "bg-red-400"
                            }`}
                        />
                        {user.isActive ? "Active" : "Inactive"}
                    </div>
                </div>
            </div>
        </section>
    );
}
