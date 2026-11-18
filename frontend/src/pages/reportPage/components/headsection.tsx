import { Flag, ShieldCheck } from "lucide-react";

export default function HeadSection() {
    return (
        <section className="mb-7">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A211D]">
                    <Flag size={22} className="text-[#FF6262]" />
                </div>
                <div>
                    <h1 className="text-2xl font-semibold text-white">
                        Reports
                    </h1>
                    <p className="mt-1 text-sm text-stone-400">
                        Review and manage reports submitted by the community.
                    </p>
                </div>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#315C45]/30 bg-[#123B2A]/30 px-4 py-2">
                <ShieldCheck size={18} className="text-[#19D98B]" />
                <p className="text-xs text-stone-300">
                    Keep Subol safe by reviewing reported content and user activity.
                </p>
            </div>
        </section>
    );
}
