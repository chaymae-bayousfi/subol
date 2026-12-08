import { useAuth } from "@/context/useAuth"
// import ProfileAvatar from "@/pages/profile/components/ProfileAvatar";

export default function PersonalInformation()
{
    const {user} = useAuth();
    if(!user)
        return null;

    // const fullName = user.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : "User";

    
    return (
        <div>

        </div>
    )
}