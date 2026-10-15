import React from "react";

const plans = [
  {
    number: "01",
    title: "Choose Your Destination",
    description:
      "Browse destinations across Morocco and find the perfect place for your next camping or bivouac trip.",
    badge: "FIND YOUR DESTINATION",
    numberColor: "text-[#b5d8c0]",
  },
  {
    number: "02",
    title: "Organize Your Trip",
    description:
      "Set your trip dates, choose available activities, build your plan, and invite your friends to join you.",
    badge: "MAKE YOUR PLAN",
    numberColor: "text-[#ffb18e]",
  },
  {
    number: "03",
    title: "Get Ready to Go",
    description:
      "Check your trip details, prepare your essentials, and use Subol's safety tips and packing checklists before heading out.",
    badge: "PREPARE YOUR ADVENTURE",
    numberColor: "text-[#b5d8c0]",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#121413] px-6 py-20 text-white md:px-12 lg:px-16">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto mb-20 max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#d99c75]">
            Three Simple Steps
          </p>

          <h2 className="mb-4 font-serif text-4xl font-medium text-[#e5e5e5] md:text-5xl">
            Your Adventure Starts Here
          </h2>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#b8bcb9] md:text-lg">
             Start with an idea, turn it into a plan, and get ready to enjoy the outdoors. 
             Subol makes it easy to organize your next adventure in three simple steps.
          </p>
        </div>

        {/* Cards */}
        <div className="relative">
          {/* Connecting line on desktop */}
          <div className="absolute left-[16%] right-[16%] top-[4.5rem] hidden h-px bg-[#343735] md:block" />

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.number}
                className="flex flex-col items-center rounded-2xl border border-[#242725] bg-[#1a1c1b] px-7 py-8 text-center transition-colors duration-300 hover:bg-[#202321] md:px-8 md:py-8 lg:px-10"
              >
                {/* Number */}
                <div
                  className={`relative z-10 mb-7 flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#272a28] font-serif text-4xl font-bold ${plan.numberColor}`}
                >
                  {plan.number}
                </div>

                {/* Title */}
                <h3 className="mb-2 text-2xl font-medium text-[#e5e5e5]">
                  {plan.title}
                </h3>

                {/* Description */}
                <p className="mb-6 flex-grow text-base leading-[1.7] text-[#b8bcb9]">
                  {plan.description}
                </p>

                {/* Badge */}
                <span className="rounded-full border border-[#292c2a] bg-[#202321] px-3 py-2 text-[10px] font-medium uppercase tracking-wide text-[#d4d5d4]">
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