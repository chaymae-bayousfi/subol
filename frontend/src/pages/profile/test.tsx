
async function handelSaveChanges() {
    if (isSaving) return;

    setIsSaving(true);
    setSaveError("");

    try {
        if (!accessToken) {
            throw new Error("You are not authenticated.");
        }

        // 1. Save profile text fields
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

        // 2. Upload new avatar
        if (avatarFile) {
            const formData = new FormData();
            formData.append("file", avatarFile);

            const avatarResponse = await fetch(
                "http://localhost:3000/profile/me/avatar",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: formData,
                }
            );

            if (!avatarResponse.ok) {
                throw new Error("Failed to upload profile photo.");
            }

            const avatarResult = await avatarResponse.json();

            updatedProfile = {
                ...updatedProfile,
                avatarUrl: avatarResult.updateAvatar.avatarUrl,
            };
        }

        // 3. Remove avatar
        else if (removeAvatar && profile.avatarUrl) {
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

        // 4. Update React UI
        onProfileUpdated(updatedProfile);
        onClose();

    } catch (error) {
        setSaveError(
            error instanceof Error
                ? error.message
                : "Something went wrong."
        );
    } finally {
        setIsSaving(false);
    }
}
