import { Mountain, MapPinned, Users, Images } from "lucide-react";

const benefits = [
  {
    number: "01",
    label: "FIND YOUR NEXT DESTINATION",
    title: "Discover",
    description:
      "Explore camping and bivouac destinations across Morocco. Search by region, difficulty, and activity to find places that match your interests and the kind of adventure you want.",
    icon: MapPinned,
  },
  {
    number: "02",
    label: "CHOOSE YOUR ACTIVITY",
    title: "Outdoor Activities",
    description:
      "Find activities for your next trip, such as hiking and other outdoor experiences. Explore the activities available at each destination and choose what you would like to do.",
    icon: Mountain,
  },
  {
    number: "03",
    label: "PLAN WITH FRIENDS",
    title: "Plan Together",
    description:
      " Create your trip, choose dates, add activities, and prepare your plan in one place. Invite your friends and work together to organize your next camping or bivouac adventure.",
    icon: Users,
  },
  {
    number: "04",
    label: "SHARE YOUR EXPERIENCE",
    title: "Share Memories",
    description:
      "Description: Share posts and photos from your outdoor trips with the Subol community. Talk about your experiences and read reviews to help you discover places for your next adventure.",
    icon: Images,
  },
];

export default function WhyChooseSubol() {
  return (
    <section
      id="experiences"
      className="bg-[#0b100d] px-6 py-20 text-white md:px-12 lg:px-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a8c9b2]">
            why choose subol?
          </p>

          <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
            Your Next Adventure, All in One Place
          </h2>

          <p className="mt-5 text-base leading-7 text-stone-400 sm:text-lg">
            Discover new places in Morocco, choose outdoor activities, plan
            trips with friends, and share your best moments. Subol brings
            everything together to make your next outdoor adventure easier and
            more enjoyable.
          </p>
        </div>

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

                <h3 className="mt-2 text-2xl font-medium">{benefit.title}</h3>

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
