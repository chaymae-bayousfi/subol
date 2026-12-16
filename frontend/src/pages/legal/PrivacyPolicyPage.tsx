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

import type { LucideIcon } from "lucide-react";

type PrivacySection = {
  number: string;
  title: string;
  icon: LucideIcon;
  paragraphs: string[];
  bullets?: string[];
  extra?: string;
  links?: boolean;
};

const sections: PrivacySection[] = [
  {
    number: "01",
    title: "Information We Collect",
    icon: Database,
    paragraphs: [
      "Subol processes information that you provide and information created when you use the application's features. The information represented in the application includes:",
    ],
    bullets: [
      "Account details: first and last name, username, email address, and, for password registration, a bcrypt password hash. The application stores the hash, not the original password.",
      "Google sign-in details: verified email address, first and last name when provided by Google, and the Google account identifier used to link the account.",
      "Profile details: biography, location, and profile photo, where provided.",
      "Trip and planning details: trip title and description, selected destination, dates, itinerary, participants, and checklist selections.",
      "Community content: posts, comments, likes, uploaded attachments and their file metadata, friendships, chat messages, and in-app notifications.",
      "Account and session records: account status and role, linked OAuth account identifiers, and hashed session or password-reset tokens with their expiry information.",
      "Online presence: whether an account is currently connected, held in server memory while its connection is active.",
      "Storage: account and feature records are stored in PostgreSQL; uploaded files are stored in the backend's uploads directory. The supplied Docker Compose configuration uses a Docker volume for uploads. The hosting provider and backup arrangements are not specified in the repository.",
    ],
  },
  {
    number: "02",
    title: "How We Use Your Information",
    icon: Eye,
    paragraphs: [
      "The application uses this information to provide the features you request and operate Subol.",
    ],
    bullets: [
      "Create and authenticate accounts, maintain sessions, link Google sign-in, and process password-reset requests.",
      "Display profiles and support trip planning, participation, checklists, posts, comments, likes, friendships, and conversations.",
      "Create and display in-app notifications for supported activity, and show unread/read status.",
      "Enforce account status and permissions, and support administrative user management.",
      "Produce administrative user and trip counts, including account and trip growth summaries.",
    ],
  },
  {
    number: "03",
    title: "Your Profile and Shared Information",
    icon: User,
    paragraphs: [
      "The application requires sign-in for profile and community features. Its profile endpoint returns a member's name, username, biography, location, and avatar to other signed-in members; this information is not limited to accepted friends.",
      "Posts, comments, likes, and attachments are shown in the feed or trip context where the application makes them available. Trip-related content and participant information are associated with the relevant trip.",
      "The profile endpoint also returns current online status to signed-in members, and accepted friends can receive online/offline presence updates. Do not post personal details that you do not want other signed-in members with access to the relevant feature to see.",
    ],
  },
  {
    number: "04",
    title: "Messages and Friends",
    icon: MessageCircle,
    paragraphs: [
      "Subol stores friendship requests and accepted friendships to provide its friends feature. The application also supports direct conversations and trip-related group conversations.",
      "Messages are stored as conversation records and are available through the chat feature to conversation members. The repository does not implement end-to-end message encryption or user notification preferences.",
      "Removing a message or friendship does not necessarily remove information another participant has already seen or retained outside Subol.",
    ],
  },
  {
    number: "05",
    title: "Sharing Your Information",
    icon: Users,
    paragraphs: [
      "The application shares information as needed to provide its features and connect to the external services it uses:",
    ],
    bullets: [
      "Google handles the Google sign-in flow. Subol requests OpenID, email, and basic profile information and receives the verified email, name fields, and Google account identifier used by the application.",
      "A configurable SMTP service sends password-reset emails to the submitted email address. The email contains a password-reset link. The actual SMTP provider is selected through deployment configuration and cannot be identified from the repository alone.",
      "Destination maps load tiles directly from OpenStreetMap's tile service. The tile provider may receive the browser's network address and the requested map-tile coordinates.",
      "The repository verifies the integrations listed above, but cannot establish the project's business-side data-sharing practices. The project team must confirm those practices before publishing any broader statement about selling or sharing personal information.",
    ],
  },
  {
    number: "06",
    title: "Keeping Your Information Safe",
    icon: Lock,
    paragraphs: [
      "The code stores password credentials as bcrypt hashes and stores refresh-token and password-reset-token hashes in the database. Access tokens are JWTs; refresh tokens are sent in an HttpOnly cookie. These implementation details do not guarantee that information is fully secure.",
      "No website or online service can promise complete security. Do not share your password or sensitive personal information in posts or messages.",
    ],
  },
  {
    number: "07",
    title: "Notifications",
    icon: Bell,
    paragraphs: [
      "Subol creates in-app notifications for supported events such as friend requests, trip activity, post likes, and comments. Notifications are stored for their recipient and can be marked as read.",
      "The application does not currently provide notification preference controls. The code reviewed sends email for password reset, not for general in-app notifications.",
    ],
  },
  {
    number: "08",
    title: "Cookies and Technical Information",
    icon: Cookie,
    paragraphs: [
      "Subol uses an HttpOnly refresh-token cookie to maintain a signed-in session. The cookie is configured with SameSite=Lax and a seven-day maximum age; the Secure flag is enabled in production. Google sign-in also uses a short-lived HttpOnly state cookie, configured to expire after five minutes.",
      "The access token is held in application memory rather than localStorage. The trip-creation page saves a trip-form draft in the browser's sessionStorage for the current tab; the cover image itself is not included in that draft.",
      "The code reviewed does not show collection of device identifiers or browser-fingerprinting data. It does initialize backend observability instrumentation, but the repository does not establish whether telemetry is exported, what it contains, or its destination; this depends on deployment configuration and requires confirmation.",
      "The application does not request the device's GPS location in the code reviewed. It uses destination coordinates to display maps through OpenStreetMap tiles, as described above.",
    ],
  },
  {
    number: "09",
    title: "Your Choices and Rights",
    icon: ShieldCheck,
    paragraphs: [
      "You can update profile details and manage some content through the application, including your own posts, comments, trip information, uploaded attachments, and profile photo, where those controls are available.",
      "The application does not provide a self-service account-deletion control. An authorized administrator can delete an account. The database defines cascading deletion for related records, but the user-deletion service does not explicitly remove uploaded files from disk; complete erasure of files or backups is therefore not established by this code.",
      "For access, correction, or account-deletion requests, contact the project team using the address in the Contact section. The repository does not define a separate request-processing workflow or guarantee a particular outcome.",
    ],
  },
  {
    number: "10",
    title: "How Long We Keep Your Information",
    icon: Database,
    paragraphs: [
      "The repository does not define a general retention period for account, trip, post, message, or notification data. Do not interpret the periods below as a promise about deletion of all related records.",
      "Refresh sessions are given a seven-day validity period. Password-reset tokens expire after 15 minutes. These expiries limit token use; they do not establish when every related database record is physically removed.",
      "Unattached temporary uploads are eligible for a scheduled cleanup after 24 hours. Other file and account-data retention depends on the application's deletion actions and the deployed storage and backup configuration.",
    ],
  },
  {
    number: "11",
    title: "Children's Privacy",
    icon: Users,
    paragraphs: [
      "Subol's Terms of Service state that users must be at least 18 years old. The registration flow reviewed does not request a date of birth or implement an age-verification check, so the application code does not establish that under-18 users are prevented from registering.",
    ],
  },
  {
    number: "12",
    title: "Changes to This Policy",
    icon: FileText,
    paragraphs: [
      "This page describes the behavior visible in the current application code. If the application or its data practices change, this policy should be reviewed and updated. Check the date shown above for the latest published version.",
    ],
  },
  {
    number: "13",
    title: "Contact Us",
    icon: Mail,
    paragraphs: [
      "For privacy questions or requests, email the project team at contact@subol.ma. This address is listed in the application's footer; the project team should confirm that the mailbox is active and monitored before release.",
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
              Last updated: December 16, 2026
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
                      <a
                        href="mailto:contact@subol.ma"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D9A477]/20 bg-[#D9A477]/5 px-4 py-3 text-sm font-medium text-[#D9A477] transition hover:bg-[#D9A477]/10"
                      >
                        <Mail size={16} />
                        Email the project team
                      </a>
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
