import { useState } from "react";
import {Mountain, Sun, Moon, UserRound, Menu, X,
} from "lucide-react";

const navLinks = [
  { label: "Home", href: "/", active: true },
  { label: "Destinations", href: "/explore", active: false },
  { label: "Trips", href: "/trips", active: false },
  { label: "About", href: "#about", active: false },
];

function Navbar(){
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#292f2b] bg-[#101311] text-[#e8ece8]">
            <div className="mx-auto flex min-h-[88px] w-full items-center justify-between gap-6 px-6 lg:px-[4.3%]">
                {/* LOGO */}
                <a href="/" className="flex shrink-0 items-center gap-2.5 no-underline" aria-label="Subol Morocco home"> 
                    <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded border border-[#405844] bg-[#1c3025] text-[#a6c8ac]">
                        <Mountain size={27} strokeWidth={1.4} />

                        <span className="absolute bottom-0.5 left-3 rotate-[-45deg] text-lg text-[#d0c6a5]">
                          ~~
                        </span>

                    </span>

                    <span className="flex flex-col">
                      <span className="font-serif text-[27px] font-bold leading-none tracking-[2px] text-[#f1f1ed]">
                        SUBOL
                      </span>
                      <span className="mt-1 text-[11px] font-medium leading-none tracking-[3px] text-[#c3c7c3]">
                        MOROCCO
                      </span>
                    </span>
                </a>

                {/*navigation */}
                <nav className="hidden items-center gap-1 rounded-xl border border-[#252b27] bg-[#151916] p-1.5 md:flex">
                  {navLinks.map((link)=> (
                    <a key={link.label} href={link.href} 
                        aria-current={link.active ? "page" : undefined} 
                        className={`rounded-lg px-4 py-4 text-xs font-medium uppercase tracking-[1px] transition-colors lg:px-5 lg:text-sm ${
                          link.active
                            ? "bg-[#1d3b2a] text-[#91b29a]"
                            : "text-[#c3c8c3] hover:bg-[#202b23] hover:text-white"
                        }`}
                        >
                      {link.label}
                    </a>
                  ))}
                </nav>

                {/*right-side */}
                <div className="flex shrink-0 items-center gap-3 lg:gap-5">

                  {/*theme toggle*/}
                  <button type="button" onClick={()=>setIsDarkMode(!isDarkMode)}
                          aria-label="Toggle theme"
                          className="hidden items-center gap-1 rounded-full border border-[#343b36] bg-[#242a26] p-1 sm:flex">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        !isDarkMode
                          ? "bg-[#254b34] text-[#b2d1b8]"
                          : "text-[#aab3ac]"
                        }`}
                    >
                      <Sun size={17}/>
                    </span>

                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          isDarkMode
                            ? "bg-[#254b34] text-[#b2d1b8]"
                            : "text-[#aab3ac]"
                        }`}
                    >
                      <Moon size={17} />
                    </span>
                  </button>

                  {/*login */}
                  <a href="/login" className="hidden whitespace-nowrap text-sm font-medium uppercase tracking-[1px] text-[#cbd0cb] transition hover:text-white sm:block">
                    Login
                  </a>

                  {/*get started */}
                  <a href="/register"  className="hidden min-h-11 items-center justify-center whitespace-nowrap rounded-xl border border-[#244532] bg-[#1c3c2b] px-5 text-xs font-semibold uppercase tracking-wide text-[#9db8a3] transition hover:bg-[#28543b] hover:text-white sm:flex lg:px-6">
                    Get Started
                  </a>

                  {/*profile */}
                  <a href="/profile" aria-label="Your profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b5d4bc] text-[#20382a] transition hover:scale-105">
                    <UserRound size={21}/>
                  </a>

                  {/*mobile menu button */}
                  <button type="button" 
                          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"} 
                          aria-expanded={isMobileMenuOpen}  
                          onClick={()=>setIsMobileMenuOpen(!isMobileMenuOpen)}
                          className="flex items-center justify-center rounded-lg border border-[#343b36] p-2 text-white md:hidden"
                  >
                    {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                  </button>
                </div>
            </div>

            {/*mobile navigation */}
            {isMobileMenuOpen && (
              <nav className="flex flex-col gap-1 border-t border-[#292f2b] bg-[#101311] p-4 md:hidden">
                  {navLinks.map((link)=>(
                    <a key={link.label} href={link.href} onClick={()=>setIsMobileMenuOpen(false)}
                        className={`rounded-lg px-4 py-3 text-sm uppercase tracking-wide ${
                          link.active
                            ? "bg-[#1d3b2a] text-[#91b29a]"
                            : "text-[#c3c8c3] hover:bg-[#202b23]"
                        }`}
                    >
                      {link.label}
                    </a>
                  ))}

                  <a href="/login" className="rounded-lg px-4 py-3 text-sm text-[#c3c8c3] hover:bg-[#202b23]">
                    Login
                  </a>

                  <a href="/register" className="rounded-lg bg-[#1c3c2b] px-4 py-3 text-sm font-semibold text-[#b5d4bc]">
                    Get Started
                  </a>
              </nav>
            )}
        </header>
    );
}
export default Navbar;