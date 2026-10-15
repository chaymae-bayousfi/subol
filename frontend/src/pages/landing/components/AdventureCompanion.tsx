import adventureImage from "../../../assets/morocco-adventure.jpg";
import { MapPin, ListChecks, MessageCircle, ArrowRight, Check } from "lucide-react";

const features = [
  {
    title: "Stay on Track",
    description:
      "Keep destination location information close at hand, so you can review where you are planning to go before your trip.",
    icon: MapPin,
  },
  {
    title: "Don't Forget the Essentials",
    description:
      "Use practical packing checklists and safety information to prepare before leaving, so you can focus on enjoying your adventure.",
    icon: ListChecks,
  },
  {
    title: "Real Stories. Honest Reviews.",
    description:
      "Share your outdoor moments through posts and photos, review destinations you've visited, and learn from other travelers.",
    icon: MessageCircle,
  },
];
export default function(){
    return(
        <section className="bg=[#0d100e] px-6 py-20 text-white md:px-12 lg:px-16"> 
            <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
                <div className="relative min-h-[420px] overflow-hidden roundes-3xl bg-[#202521] md:min-h-[560px]">
                    <img src={adventureImage}
                        alt="A peaceful outdoor landscape in Morocco"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/10 bg-[#171a18]/95 p-5 backdrop-blur-sm sm:bottom-7 sm:left-7 sm:right-7 sm:flex sm:items-center sm:gap-4">
                        <div className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#70401f] text-[#ffc39d] sm:mb-0">
                            <MapPin size={22} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="font-medium text-[#eeeeea]">your next escape</p>
                            <p className="mt-1 text-sm text-[#b8bcb9]">
                                discover Mororocco with subol
                            </p>
                        </div>
                        <span className="mt-3 inline-flex rounded-full border border-[#454943] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#d8c5b4] sm:ml-auto sm:mt-0">
                            OUTDOOR ADVENTERE
                        </span>
                    </div>
                </div>

                <div>
                    <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#e9a77f]">
                        <span className="h-2 w-2 rounded-full bg-[#e9a77f]" />
                        YOUR ADVENTURE COMPANION
                    </p>
                    <h2 className="mb-5 font-serif text-4xl font-medium leading-tight text-[#e5e5e0] md:text-5xl">
                        Adventure Freely. 
                        <span className="block text-[#b5d8c0]">
                            We've Got the Details Covered.
                        </span>
                    </h2>
                    <p className="mb-8 text-base leading-7 text-[#b8bcb9] md:text-lg md:leading-8">
                        The best adventures come with unforgettable memories, 
                        not forgotten essentials. Subol helps you prepare for the unexpected, 
                        keep important trip information close, and learn from other travelers. 
                        From safety checklists to real experiences shared by the community, 
                        enjoy the outdoors with greater confidence.
                    </p>
                </div>

                <div>
                    {features.map((feature)=>{
                        const Icon = feature.icon;
                        return (
                            <article>
                                <div>
                                    <Check size={18} aria-hidden="true" />
                                </div>

                                <div>
                                    <div>
                                        <Icon size={18} className="text-[#d9a17b]" aria-hidden="true" />
                                        <h3>
                                            {feature.title}
                                        </h3>
                                    </div>
                                    <p>
                                        {feature.description}
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                    <a href="/destination">
                        PREPARE FOR YOUR NEXT ADVENTURE
                        <ArrowRight size={18} aria-hidden="true" />
                    </a>
                </div>
            </div>
        </section>
    );
}