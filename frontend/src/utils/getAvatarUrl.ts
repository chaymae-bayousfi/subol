const API_URL = "http://localhost:3000";

export function getAvatarUrl(avatarUrl: string | null | undefined) {
    if (!avatarUrl) return undefined;

    if (avatarUrl.startsWith("http")) {
        return avatarUrl;
    }

    return `${API_URL}${avatarUrl}`;
}