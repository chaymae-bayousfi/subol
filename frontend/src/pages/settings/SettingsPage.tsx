import PersonalInformation from "./components/PersonalInformation";

export default function SettingsPage() {
    return (
        <div className="mx-auto w-full max-w-5xl space-y-8">
            <div className="border-b border-white/10 pb-6">
                <h1 className="text-3xl font-semibold text-white">
                    Settings
                </h1>
                <p className="mt-2 text-sm text-white/50">
                    Manage your account credentials, email, and security settings.
                </p>
            </div>

            <PersonalInformation />
        </div>
    );
}