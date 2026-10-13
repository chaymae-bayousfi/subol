import React from "react";

const plans = [
  {
    number: "01",
    title: "Discover",
    description: "Find curated destinations, hidden canyons, and high-altitude bivouac locations filtered by season and skill level.",
    badge: "BROWSE 400+ SPOTS",
  },
  {
    number: "02",
    title: "Plan",
    description: "Build your customized itinerary, download offline topo maps, inspect seasonal water sources, and invite expedition companions.",
    badge: "OFFLINE GPS READY",
  },
  {
    number: "03",
    title: "Explore",
    description: "Head into the wilderness, pitch under pristine skies, practice Leave No Trace ethics, and share your field notes.",
    badge: "LEAVE NO TRACE CERTIFIED",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#121413] px-6 py-24 text-white md:px-12 lg:px-16 font-sans">
      <div className="mx-auto max-w-7xl">
        
        {/* Header Section */}
        <div className="mx-auto max-w-3xl text-center mb-20">
          <p className="text-[#d99c75] text-xs font-semibold tracking-[0.2em] uppercase mb-4">
            Three Simple Steps
          </p>
          <h2 className="text-4xl md:text-5xl font-serif font-medium text-white mb-6">
            Your Adventure Starts Here
          </h2>
          <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl mx-auto">
            From first spark of inspiration to starlight over your camp, here is how our explorers journey.
          </p>
        </div>

        {/* Cards Section */}
        <div className="relative">
          {/* Horizontal Connecting Line (Desktop Only) */}
          <div className="hidden md:block absolute top-[4.5rem] left-[15%] right-[15%] h-[1px] bg-zinc-700/50 z-0"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {plans.map((plan) => (
              <article
                key={plan.number}
                className="bg-[#1b1d1c] border border-zinc-800/80 rounded-2xl p-10 flex flex-col items-center text-center shadow-lg"
              >
                {/* Number Circle */}
                <div className="w-16 h-16 rounded-full bg-[#272a29] border border-zinc-700/50 flex items-center justify-center text-2xl font-serif font-bold text-[#d4dad8] mb-8 relative z-10 shadow-inner">
                  {plan.number}
                </div>
                
                {/* Content */}
                <h3 className="text-2xl font-medium text-white mb-4">
                  {plan.title}
                </h3>
                <p className="text-zinc-400 leading-relaxed mb-10 flex-grow">
                  {plan.description}
                </p>
                
                {/* Badge/Button */}
                <span className="px-5 py-2.5 rounded-full border border-zinc-700/80 text-zinc-300 text-[10px] font-medium tracking-widest uppercase bg-[#222423] hover:bg-zinc-700 transition-colors cursor-pointer">
                  {plan.badge}
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}