export function getAvatarUrl(avatarUrl: string | null | undefined): string {
    if (!avatarUrl) {
        return "/default-avatar.png";
    }

    if (avatarUrl.startsWith("http")) {
        return avatarUrl;
    }

    return avatarUrl.startsWith("/")
        ? avatarUrl
        : `/${avatarUrl}`;
}

export function getImageUrl(imageUrl: string | null | undefined): string | undefined {
    if (!imageUrl)
        return "/destinatio-placeholder.png";

    if (imageUrl.startsWith("http")) {
        return imageUrl;
    }

    return imageUrl.startsWith("/")
        ? imageUrl
        : `/${imageUrl}`;
}
