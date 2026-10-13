
import { Mountain, Map, MessagesCircle, TentTree} from "lucide-react";

const benefits = [
  {
    number: "01",
    label: "find new places",
    title: "Discover",
    description:
      "Find great places to camp, walk, and enjoy nature in Morocco.",
    icon: Mountain,
  },
  {
    number: "02",
    label: "plan your trip",
    title: "Plan",
    description:
      "Plan your trip, prepare your things, and learn about the weather",
    icon: Map,
  },
  {
    number: "03",
    label: "meet people",
    title: "Connect",
    description:
      "Meet other travelers and plan trips together.",
    icon: MessagesCircle,
  },
  {
    number: "04",
    label: "enjoy nature",
    title: "Experience",
    description:
      "Explore mountains, forests, and deserts. Enjoy the fresh air and beautiful views.",
    icon: TentTree,
  },
];

export default function WhyChooseSubol() {
  return (
    <section className="bg-[#0b100d] px-6 py-20 text-white md:px-12 lg:px-16">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a8c9b2]">
            why choose subol?
          </p>

          <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
            Everything You Need for Your Next Adventure
          </h2>

          <p className="mt-5 text-base leading-7 text-stone-400 sm:text-lg">
                Find new places, plan your trips,
                and meet people who love the outdoors
          </p>
        </div>

        {/* Benefit cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.number}
                className="rounded-2xl border border-white/[0.04] bg-[#181d19] p-7 transition duration-300 hover:-translate-y-1 hover:bg-[#202720]"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#282e29] text-[#a8c9b2]">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                <p className="mt-5 text-sm font-medium uppercase tracking-wide text-orange-200">
                  {benefit.number} / {benefit.label}
                </p>

                <h3 className="mt-2 text-2xl font-medium">
                  {benefit.title}
                </h3>

                <p className="mt-3 leading-7 text-stone-400">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
