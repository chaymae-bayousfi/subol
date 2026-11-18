import { useState } from "react";
import { Search , X , ChevronDown} from "lucide-react";

export default function SearchUser() {
    const [search, setSearch] = useState("");
    return(< section className="mt-7 space-y-4 overflow-hidden">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:max-w-md">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"/>
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by name, username, email..." className="w-full bg-[#101612] border border-[#1F2624] text-white text-sm rounded-xl pl-10 pr-10 py-2.5 placeholder-neutral-500 
                        focus:outline-none focus:ring-2 focus:ring-[#D9A477]/50 focus:border-[#D9A477] transition-all"/>
                        {search && (<button type="button" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white" aria-label="Clear search"> <X size={16} />
                            </button> )}
                    </div>
            <div className="relative flex w-40 items-center ">
            <select className=" w-full bg-[#101612] border border-[#1F2624] text-white rounded-xl py-2.5 outline-none "> 
                    <option value="">All Roles</option>
                    <option value="North">Admin</option>
                    <option value="South">User</option>
            </select>
            </div>
            <div className="relative flex w-40 items-center ">
            <select className=" w-full bg-[#101612] border border-[#1F2624] text-white rounded-xl py-2.5 outline-none"> 
                    <option value="">All Status</option>
                    <option value="North">Active</option>
                    <option value="South">Offline</option>
                    <option value="South">Banned</option>
            </select>
            </div>
            </div>
    </section>);
}