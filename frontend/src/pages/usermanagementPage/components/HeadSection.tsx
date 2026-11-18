import { Users } from "lucide-react";
import { FcInfo } from "react-icons/fc";
export default function HeadSection() {
    return (
        <section className="mb-7">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B2A]">
                    <Users size={22} className="text-[#19D98B]" />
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
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#315C45]/30 bg-[#123B2A]/30 px-4 py-2">
                <FcInfo size={23} />
                <p className="text-xs text-white">
                   Warning System: Users receive up to 3 warnings. At:
                   <i className=" rounded-lg border border-[#FF6262]/90 bg-[#FF6262]/40 px-1 py-1 text-[#FF6262]">
                   3/3
                   </i>
                   , the account is automatically banned. Admin is not subject to warnings.
                </p>
            </div>
        </section>
    );
}
