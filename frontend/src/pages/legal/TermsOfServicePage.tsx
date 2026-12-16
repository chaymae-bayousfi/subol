
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Users,
  MapPin,
  MessageCircle,
  AlertTriangle,
  Scale,
  Lock,
  FileText,
  Mail,
} from "lucide-react";
import AuthHeader from "../auth/components/AuthHeader";

const sections = [
  {
    number: "01",
    title: "Accepting Our Rules",
    icon: ShieldCheck,
    paragraphs: [
      "Welcome to Subol! By creating an account or using our platform, you agree to follow these rules.",
      "If you do not agree with these rules, please do not use Subol.",
      "These Terms require users to be at least 18 years old. The registration flow does not ask for a date of birth or verify a user's age, so this is a requirement rather than an age check performed by the app.",
    ],
  },
  {
    number: "02",
    title: "Your Account",
    icon: Users,
    paragraphs: [
      "When you create an account, you must give us correct information.",
      "You are responsible for keeping your password safe.",
    ],
    bullets: [
      "Use correct information when you sign up.",
      "Do not share your password with others.",
      "Do not use another person's account.",
      "Tell us if someone uses your account without your permission.",
    ],
  },
  {
    number: "03",
    title: "Trips and Activities",
    icon: MapPin,
    paragraphs: [
      "Subol helps you find, create, and join camping and outdoor trips.",
      "When you create or join a trip, please follow these rules:",
    ],
    bullets: [
      "Give clear and correct trip information.",
      "Respect the trip creator and other members.",
      "Follow the trip plan and agreed rules.",
      "Tell other members if you cannot join a trip.",
      "Choose trips that match your skills and experience.",
    ],
  },
  {
    number: "04",
    title: "Respect Other Members",
    icon: MessageCircle,
    paragraphs: [
      "Subol is a place where people meet and share outdoor experiences. Everyone should feel safe and welcome.",
      "You must not:",
    ],
    bullets: [
      "Insult, threaten, or hurt other people.",
      "Send spam or fake messages.",
      "Share harmful or illegal content.",
      "Use Subol to cheat or trick other members.",
      "Share another person's private information without permission.",
    ],
  },
  {
    number: "05",
    title: "Outdoor Safety",
    icon: AlertTriangle,
    paragraphs: [
      "Camping and outdoor activities can be risky. The weather can change, paths can be difficult, and accidents can happen.",
      "Before joining a trip, you should:",
    ],
    bullets: [
      "Check the weather.",
      "Bring enough food and water.",
      "Take the right clothes and equipment.",
      "Tell someone where you are going.",
      "Follow local rules and respect nature.",
      "Review the Safety & First Aid guides available to signed-in users.",
    ],
    extra:
      "Subol helps people plan trips. It is not an emergency service or a professional guide. You are responsible for making safe choices.",
  },
  {
    number: "06",
    title: "Your Posts and Photos",
    icon: FileText,
    paragraphs: [
      "You are responsible for the content you share on Subol, such as posts, photos and other attachments, comments, and messages.",
      "Only share content that you have the right to use, and do not share another person's private information without permission.",
      "Content may be displayed to other users in the feed, trip pages, profiles, or conversations, depending on the feature and its access rules.",
      "Use the available controls to edit or delete your own content where the feature provides them.",
    ],
  },
  {
    number: "07",
    title: "Account Problems",
    icon: Lock,
    paragraphs: [
      "Administrators and moderators can deactivate accounts. Account deletion is available to administrators through administrative tools; the app does not provide a self-service account-deletion control.",
      "For help with an account, contact the project team using the email address in the section below. The repository does not establish whether the mailbox is monitored or define an account appeal process.",
      "Administrators may take action when an account is misused, subject to the controls available in the application.",
    ],
  },
  {
    number: "08",
    title: "Our Responsibility",
    icon: Scale,
    paragraphs: [
      "Subol helps people connect and plan outdoor trips. We cannot control every trip or every user's actions.",
      "We cannot promise that all information shared by users is correct or that every trip will take place.",
      "We cannot promise that outdoor activities are always safe.",
      "Users must make careful choices and follow safety rules.",
      "These rules do not remove any responsibility that the law does not allow us to remove.",
    ],
  },
  {
    number: "09",
    title: "Changes to These Rules",
    icon: ShieldCheck,
    paragraphs: [
      "We may change these rules when needed.",
      "If we make changes, we will update this page and change the date at the top.",
      "Please check this page from time to time.",
    ],
  },
  {
    number: "10",
    title: "Questions and Other Rules",
    icon: MessageCircle,
    paragraphs: [
      "For questions about these rules, email the project team at contact@subol.ma. This address is listed in the application's footer; the project team should confirm that the mailbox is active and monitored.",
      "You should also read our other important pages:",
    ],
    links: true,
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#101412] text-[#E8E8E5]">
      
      <AuthHeader />
      <main className="mx-auto max-w-5xl px-6 py-12 sm:py-16">

        <div className="mb-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9A477]/25 bg-[#D9A477]/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#D9A477]">
            <ShieldCheck size={15} />
            Legal information
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-[#F0EEE8] sm:text-5xl">
            Terms of Service
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#A6AEA7] sm:text-base">
            Simple rules for a safe and friendly outdoor community.
            Please read them before using Subol.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#89938B]">
            <span className="rounded-md border border-[#303A33] bg-[#1B221E] px-3 py-2">
              Last updated: December 16, 2026
            </span>
            <span className="rounded-md border border-[#303A33] bg-[#1B221E] px-3 py-2">
              10 sections
            </span>
          </div>
        </div>

        <div className="relative mb-10 overflow-hidden rounded-2xl border border-[#D9A477]/20 bg-[#1C211F] p-7 sm:p-9">
          <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#D9A477]/10 blur-3xl" />

          <div className="relative">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A477]/15 text-[#D9A477]">
              <MapPin size={23} />
            </div>

            <h2 className="mb-3 text-xl font-semibold text-[#E8D2BC]">
              Welcome to Subol!
            </h2>

            <p className="max-w-3xl text-sm leading-7 text-[#B0B8B0]">
              Subol brings people together through camping and outdoor
              activities. You can find new places, plan trips, meet people,
              and share your experiences. These rules help everyone enjoy
              the platform in a safe and respectful way.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <section
                key={section.number}
                className="rounded-2xl border border-[#2C342F] bg-[#191F1C] p-6 transition-all duration-200 hover:border-[#D9A477]/35 sm:p-8"
              >
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D9A477]/15 bg-[#D9A477]/10 text-[#D9A477]">
                    <Icon size={21} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-[#C69B76]">
                      SECTION {section.number}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-[#E9E8E1] sm:text-xl">
                      {section.title}
                    </h2>
                  </div>
                </div>

                <div className="space-y-3 text-sm leading-7 text-[#ADB5AD]">
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}

                  {section.bullets && (
                    <ul className="space-y-2.5 pl-1">
                      {section.bullets.map((bullet, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9A477]" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.extra && (
                    <div className="mt-5 rounded-xl border border-[#D9A477]/20 bg-[#D9A477]/5 p-4 text-[#D7C3AD]">
                      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9A477]">
                        <AlertTriangle size={15} />
                        Important
                      </div>
                      {section.extra}
                    </div>
                  )}

                  {section.links && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <a
                        href="subol.official.1337@gmail.com"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D9A477]/20 bg-[#D9A477]/5 px-4 py-3 text-sm font-medium text-[#D9A477] transition hover:bg-[#D9A477]/10"
                      >
                        <Mail size={16} />
                        Email the project team
                      </a>
                      <Link
                        to="/privacy"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D9A477]/20 bg-[#D9A477]/5 px-4 py-3 text-sm font-medium text-[#D9A477] transition hover:bg-[#D9A477]/10"
                      >
                        <ShieldCheck size={16} />
                        Privacy Policy
                      </Link>

                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-[#D9A477]/20 bg-[#1C211F] px-6 py-9 text-center sm:px-10">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A477]/10 text-[#D9A477]">
            <ShieldCheck size={23} />
          </div>

          <h2 className="text-xl font-semibold text-[#E8D2BC]">
            Thank you for being part of Subol!
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#A6AEA7]">
            Let's explore new places, meet new people, and enjoy nature
            together.
          </p>

          <Link
            to="/register"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#D9A477] px-6 py-3 text-sm font-semibold text-[#241D17] transition hover:bg-[#C58F63]"
          >
            Back to sign up
            <ArrowLeft size={16} className="rotate-180" />
          </Link>
        </div>
      </main>

      <footer className="mt-10 border-t border-[#292F2C]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-7 text-xs text-[#89938B] sm:flex-row">
          <p>
            © 2026 Subol. Explore more, leave no trace.
          </p>

          <div className="flex gap-5">
            <Link
              to="/privacy"
              className="transition hover:text-[#D9A477]"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="transition hover:text-[#D9A477]"
            >
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
