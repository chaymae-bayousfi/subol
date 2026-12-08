import Logo from "@/components/logo"
import { Camera, AtSign, SquarePlay } from 'lucide-react';
import { Link } from "react-router-dom";

const footerGroups = [
    {
        title: "NAVIGATION",
        links: [
            {label: "Home", href: "#home"},
            {label: "Destionation", href: "#destinations"},
            {label: "About", href: "#about"},

        ],
    },
    {
        title: "ACCOUNT",
        links: [
            {label: "Login", href: "/login"},
            {label: "Register", href: "/register"},
        ],
    },
    {
        title: "SUPPORT",
        links: [
            {label: "contact", href:"##"},
            {label: "help", href:"##"},
            { label: "Privacy Policy", href: "/privacy" },
            { label: "Terms of Service", href: "/terms" },
        ],
    },
];

const socialLinks = [
  { label: "Instagram", Icon: Camera, href: "https://instagram.com/" },
  { label: "Email", Icon: AtSign, href: "mailto:contact@subol.ma" },
  { label: "YouTube", Icon: SquarePlay, href: "https://youtube.com/" },
];

export default function Footer(){
    return(
        <footer id="about" className="w-full border-t border-[#202521] bg-[#0c100e] text-[#c3c7c3]">
            <div className="mx-auto max-w-[1600px] px-6 py-12 sm:px-10 lg:px-[4.3%] lg:py-16">

                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-12">
                    <div className="max-w-[460px]">
                        <Logo />
                        <h3 className="mt-5 font-serif text-2xl italic leading-tight text-[#d0cbc2] sm:text-[28px]">
                            Discover. Plan. Explore.
                        </h3>
                        <p className="mt-4 max-w-[240px] text-sm leading-[1.8] text-[#b7bdb8]">
                            Explore Morocco through bivouacs, Atlas adventures, and
                            unforgettable nights under the stars.
                        </p>

                        <div className="mt-5 flex items-center gap-2">
                            {socialLinks.map(({label, Icon, href}) => (
                                <a key={label} href={href}
                                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2b302c] bg-[#1b201d] text-[#c4cac5] transition-colors hover:border-[#405844] hover:bg-[#26372b] hover:text-white"
                                >
                                    <Icon size={18} strokeWidth={1.8} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {footerGroups.map((group) => (
                        <div key={group.title}>
                            <h4  className="mb-4 text-xs font-semibold tracking-[1.3px] text-[#e0e2de]">
                                {group.title}
                            </h4>
                            <ul className="flex flex-col gap-2.5">
                                {group.links.map((link) =>(
                                    <li key={link.label}>
                                        <Link to={link.href} className="text-sm text-[#b7bdb8] transition-colors hover:text-white">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-10 flex flex-col gap-4 border-t border-[#202521] pt-5 text-[11px] font-medium tracking-[1px] sm:flex-row sm:items-center sm:justify-between sm:text-xs">
                    <p>© 2026 SUBOL. All rights reserved.</p>
                    <p className="uppercase tracking-[1px] sm:text-right">
                        HANDCRAFTED FOR MOROCCAN EXPLORERS
                    </p>
                </div>

            </div>
        </footer>
    );
}