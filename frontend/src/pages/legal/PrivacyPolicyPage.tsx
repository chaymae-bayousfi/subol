import AuthHeader from "../auth/components/AuthHeader";

import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Database,
  Eye,
  Lock,
  Users,
  MessageCircle,
  Bell,
  Cookie,
  Mail,
  FileText,
} from "lucide-react";


const sections = [
  {
    number: "01",
    title: "Information We Collect",
    icon: Database,
    paragraphs: [
      "When you use Subol, we may collect information that you give us when you create or use your account.",
      "This information may include:",
    ],
    bullets: [
      "Your name, username, and email address.",
      "Your profile photo and other profile details.",
      "Information about the trips you create or join.",
      "Your posts, comments, and reviews.",
      "Messages and information about your friends.",
    ],
  },
  {
    number: "02",
    title: "How We Use Your Information",
    icon: Eye,
    paragraphs: [
      "We use your information to make Subol work and give you a better experience.",
      "We may use it to:",
    ],
    bullets: [
      "Create and manage your account.",
      "Show your profile to other members.",
      "Help you find and join outdoor trips.",
      "Connect you with friends and other members.",
      "Send messages and notifications.",
      "Improve the platform and fix problems.",
      "Protect Subol and its community.",
    ],
  },
  {
    number: "03",
    title: "Your Profile and Shared Information",
    icon: User,
    paragraphs: [
      "Some information on your profile may be visible to other Subol members.",
      "Your posts, comments, reviews, and other content may also be seen by people who can access these features.",
      "Please think carefully before sharing personal information. Do not share private details that you do not want other people to see.",
    ],
  },
  {
    number: "04",
    title: "Messages and Friends",
    icon: MessageCircle,
    paragraphs: [
      "Subol lets you connect with other members through friends and messages.",
      "Your messages are used to provide the chat feature. Please do not share passwords or other private information in chat.",
      "Other members may keep information that you have shared with them, even if you later remove it from your account.",
    ],
  },
  {
    number: "05",
    title: "Sharing Your Information",
    icon: Users,
    paragraphs: [
      "We do not sell your personal information.",
      "We may share information only when needed to run Subol, protect users, or follow the law.",
      "For example:",
    ],
    bullets: [
      "Other members can see information that you choose to share on Subol.",
      "Service providers may help us run and protect the platform.",
      "We may share information if the law requires us to do so.",
    ],
  },
  {
    number: "06",
    title: "Keeping Your Information Safe",
    icon: Lock,
    paragraphs: [
      "We work to keep your personal information safe.",
      "We use security measures to help protect accounts and information from unauthorized access, loss, or misuse.",
      "However, no website or online service can promise complete security.",
      "Please keep your password private and contact us if you notice unusual activity on your account.",
    ],
  },
  {
    number: "07",
    title: "Notifications",
    icon: Bell,
    paragraphs: [
      "Subol may send notifications about messages, friend requests, trips, and other activity on the platform.",
      "These notifications help you stay updated.",
      "You can manage notification settings when these options are available in your account.",
    ],
  },
  {
    number: "08",
    title: "Cookies and Technical Information",
    icon: Cookie,
    paragraphs: [
      "Subol may use cookies or similar tools to help the platform work.",
      "These tools may help remember your session, keep your account connected, and improve your experience.",
      "We may also collect basic technical information, such as your browser or device details, when needed to keep the platform working and safe.",
    ],
  },
  {
    number: "09",
    title: "Your Choices and Rights",
    icon: ShieldCheck,
    paragraphs: [
      "Your personal information belongs to you. You can ask to:",
    ],
    bullets: [
      "See the personal information linked to your account.",
      "Correct information that is not correct.",
      "Update your profile details.",
      "Ask us to delete your account and personal information.",
      "Ask questions about how we use your information.",
    ],
    extra:
      "Some information may need to be kept when the law requires it or when it is needed to protect the platform.",
  },
  {
    number: "10",
    title: "How Long We Keep Your Information",
    icon: Database,
    paragraphs: [
      "We keep your information for as long as needed to provide our services and manage your account.",
      "If you ask us to delete your account, we will review your request and handle your information according to our rules and the law.",
      "Some information may stay for a longer time when we have a legal reason to keep it.",
    ],
  },
  {
    number: "11",
    title: "Children's Privacy",
    icon: Users,
    paragraphs: [
      "Subol is not made for children under 18.",
      "We do not want to collect personal information from children under 18.",
      "If we learn that a child under 18 has created an account, we will review the account and take the right steps.",
    ],
  },
  {
    number: "12",
    title: "Changes to This Policy",
    icon: FileText,
    paragraphs: [
      "We may update this Privacy Policy when needed.",
      "If we make changes, we will update this page and the date at the top.",
      "Please check this page from time to time to see the latest version.",
    ],
  },
  {
    number: "13",
    title: "Contact Us",
    icon: Mail,
    paragraphs: [
      "Do you have a question about your privacy or your personal information?",
      "Please contact us through the support option available on Subol.",
      "We will do our best to help you.",
    ],
    links: true,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#101412] text-[#E8E8E5]">
      
      <AuthHeader />
      <main className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
        <div className="mb-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9A477]/25 bg-[#D9A477]/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#D9A477]">
            <ShieldCheck size={15} />
            Your privacy matters
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-[#F0EEE8] sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#A6AEA7] sm:text-base">
            We care about your privacy. This page explains what information
            we collect, how we use it, and how we help keep it safe.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#89938B]">
            <span className="rounded-md border border-[#303A33] bg-[#1B221E] px-3 py-2">
              Last updated: December 3, 2026
            </span>
            <span className="rounded-md border border-[#303A33] bg-[#1B221E] px-3 py-2">
              13 sections
            </span>
          </div>
        </div>

        <div className="relative mb-10 overflow-hidden rounded-2xl border border-[#D9A477]/20 bg-[#1C211F] p-7 sm:p-9">
          <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#D9A477]/10 blur-3xl" />

          <div className="relative">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A477]/15 text-[#D9A477]">
              <Lock size={23} />
            </div>

            <h2 className="mb-3 text-xl font-semibold text-[#E8D2BC]">
              Your privacy is important to us
            </h2>

            <p className="max-w-3xl text-sm leading-7 text-[#B0B8B0]">
              When you use Subol, you trust us with some of your information.
              We want you to understand how it is used. Our goal is to make
              Subol a safe and friendly place for everyone.
            </p>
          </div>
        </div>

        {/* Sections */}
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
                        <ShieldCheck size={15} />
                        Important
                      </div>
                      {section.extra}
                    </div>
                  )}

                  {section.links && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <Link
                        to="/terms"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D9A477]/20 bg-[#D9A477]/5 px-4 py-3 text-sm font-medium text-[#D9A477] transition hover:bg-[#D9A477]/10"
                      >
                        <FileText size={16} />
                        Terms of Service
                      </Link>

                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom card */}
        <div className="mt-10 rounded-2xl border border-[#D9A477]/20 bg-[#1C211F] px-6 py-9 text-center sm:px-10">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A477]/10 text-[#D9A477]">
            <ShieldCheck size={23} />
          </div>

          <h2 className="text-xl font-semibold text-[#E8D2BC]">
            Thank you for trusting Subol!
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#A6AEA7]">
            Your privacy matters. We want you to enjoy every moment
            and every adventure with peace of mind.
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
          <p>© 2026 Subol. Explore more, leave no trace.</p>

          <div className="flex gap-5">
            <Link
              to="/terms"
              className="transition hover:text-[#D9A477]"
            >
              Terms
            </Link>
            <Link
              to="/privacy"
              className="transition hover:text-[#D9A477]"
            >
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
