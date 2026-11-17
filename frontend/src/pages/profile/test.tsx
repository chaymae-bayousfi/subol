
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MessageCircle, UserPlus } from "lucide-react";

import { useAuth } from "@/context/useAuth";
import ProfileHeader from "./components/ProfileHeader";
import type { ProfileData, ProfileStats } from "@/types/profile";

export default function UserProfilePage() {
    const { userId } = useParams<{ userId: string }>();
    const { accessToken } = useAuth();

    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [stats, setStats] = useState<ProfileStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function fetchUserProfile() {
            setLoading(true);
            setError("");
            setProfile(null);
            setStats(null);

            if (!userId) {
                setError("User ID is missing.");
                setLoading(false);
                return;
            }

            if (!accessToken) {
                setError("You must be logged in.");
                setLoading(false);
                return;
            }

            try {
                const headers = {
                    Authorization: `Bearer ${accessToken}`,
                };

                const [profileResponse, statsResponse] =
                    await Promise.all([
                        fetch(
                            `http://localhost:3000/profile/${userId}`,
                            {
                                headers,
                                signal: controller.signal,
                            }
                        ),

                        fetch(
                            `http://localhost:3000/profile/${userId}/stats`,
                            {
                                headers,
                                signal: controller.signal,
                            }
                        ),
                    ]);

                if (profileResponse.status === 404) {
                    throw new Error("User profile not found.");
                }

                if (
                    profileResponse.status === 401 ||
                    statsResponse.status === 401
                ) {
                    throw new Error("Session expired. Please log in again.");
                }

                if (!profileResponse.ok || !statsResponse.ok) {
                    throw new Error("Failed to load user profile.");
                }

                const profileData: ProfileData =
                    await profileResponse.json();

                const statsData: ProfileStats =
                    await statsResponse.json();

                if (controller.signal.aborted) return;

                setProfile(profileData);
                setStats(statsData);
            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchUserProfile();

        return () => controller.abort();
    }, [userId, accessToken]);

    if (loading) {
        return (
            <div className="py-20 text-center text-white/60">
                Loading user profile...
            </div>
        );
    }

    if (error || !profile || !stats) {
        return (
            <div className="py-20 text-center text-[#D9A477]">
                {error || "Unable to load profile."}
            </div>
        );
    }

    return (
        <div>
            <ProfileHeader
                profile={profile}
                stats={stats}
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            disabled
                            title="Friend requests coming soon"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <UserPlus size={18} />
                            Add Friend
                        </button>

                        <button
                            type="button"
                            disabled
                            title="Messaging integration coming soon"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <MessageCircle size={18} />
                            Message
                        </button>
                    </div>
                }
            />

            <section className="px-4 py-8 md:px-8">
                <h2 className="text-xl font-semibold text-white">
                    Posts
                </h2>

                <div className="mt-6 rounded-2xl border border-white/10 bg-[#202523] p-10 text-center">
                    <p className="text-sm text-white/60">
                        Posts will appear here soon.
                    </p>
                </div>
            </section>
        </div>
    );
}
