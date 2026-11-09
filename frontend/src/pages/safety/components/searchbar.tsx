import { Search, X } from "lucide-react"
import type { SafetyGuide } from './FirstAidsData';

export default function searchbar() {
    return (
        <section className="mt-6 mx-6">
                <div className="flex items-center gap-4 rounded-2xl bg-[#191e1b] p-4">
                    <Search size={26} className="shrink-0 text-[#aeb8b0]" />
                    <input
                        type="text"
                        placeholder="search safety..."
                        className="min-w-0 flex-1 bg-transparent text-lg text-white  placeholder:text-[#aeb8b0]" />
                    
                    <button 
                        type="button"
                        className="shrink-0 rounded-3xl bg-[#b9d8b1] px-3 py-3 font-medium text-[#19251d]">
                            <X size={18} />
                        </button>
                </div>
        </section>
    );
}