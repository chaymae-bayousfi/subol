import { Users } from "lucide-react";
export default function HeadSection() {
    return (
        <section className="mb-7">
            <div className="flex items-center gap-3">
                <div className="flex h-15 w-15 items-center justify-center rounded-xl bg-[#123B2A]">
                    <Users size={33} className="text-[#19D98B]" />
                </div>
                <div>
                    <h1 className="text-2xl font-semibold text-white">
                        User Management
                    </h1>
                    <p className="mt-1 text-sm text-stone-400">
                        Manage community members and their accounts.
                    </p>
                </div>
            </div>
        </section>
    );
}
