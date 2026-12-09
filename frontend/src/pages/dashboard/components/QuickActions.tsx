import CreateButton from "@/components/ui/CreationButton";
import {  CalendarDays, Compass, Plus, Zap } from "lucide-react";


export default function QuickActions() {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5 mt-4">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#416D50] bg-[#203B2C]">
                        <Zap size={22} className="text-[#A5CFB2]"/>
                    </div>

                    <div>
                        <h2  className="text-base font-semibold text-white">
                            Ready for departure?
                        </h2>

                        <p className="mt-1 text-sm text-white/50">
                           Your next adventure is just a click away.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">

                    <CreateButton to="/explore" label="Explore Destinations" icon={Compass} classStyle={2} iconColor={0}/>
                    <CreateButton to="/trips/create" label="Create a Trip"  classStyle={1} icon={Plus}/>
                    <CreateButton to="/trips" label="View My Trips" icon={CalendarDays} classStyle={0} iconColor={1} />

                </div>
            </div>
        </section>
    );
}
