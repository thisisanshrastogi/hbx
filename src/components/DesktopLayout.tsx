"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, getDocs } from "firebase/firestore";

export default function DesktopLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { user, signInWithGoogle, signOut, isAdmin } = useAuth();
    const [sessions, setSessions] = useState<any[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        const fetchSessions = async () => {
            const q = query(collection(db, "sessions"));
            const snapshot = await getDocs(q);
            const sessionsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

            sessionsData.sort((a: any, b: any) => {
                const parseDate = (dStr: string) => {
                    if (!dStr) return 0;
                    if (dStr.includes('/')) {
                        const [day, month, year] = dStr.split('/');
                        if (day && month && year) {
                            return new Date(`${year}-${month}-${day}`).getTime();
                        }
                    }
                    return new Date(dStr).getTime();
                };
                return parseDate(b.date) - parseDate(a.date);
            });

            setSessions(sessionsData);
        };
        fetchSessions();
    }, []);

    if (pathname.startsWith("/admin")) {
        return <>{children}</>;
    }

    return (
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden relative z-10 p-3 md:p-5 gap-3">

            {/* ═══ HEADER — Vintage Radio Dial Bar ═══ */}
            <header className="vintage-panel h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6 shrink-0">
                <div className="flex items-center gap-4">
                    {/* Frequency dial dots */}
                    <div className="hidden sm:flex items-center gap-2 mr-2">
                        <div className="dial" />
                        <div className="dial" />
                    </div>

                    <Link href="/" className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {/* <img
                            src="/logo.png"
                            alt="HBX Logo"
                            className="w-8 h-8 sm:w-10 sm:h-10 object-contain opacity-85 drop-shadow-[0_0_12px_rgba(255,107,0,0.5)]"
                        /> */}
                        <div>
                            <span className="font-preandory text-xl sm:text-2xl tracking-[0.1em] text-[#ff6b00] glow-orange leading-none">
                                HOW I BUILT X
                            </span>
                            <span className="hidden sm:block text-[9px] tracking-[0.3em] text-[#ff3333]/60 mt-0.5 uppercase">
                                Speaker Series
                            </span>
                        </div>
                    </Link>
                </div>

                <div className="flex items-center gap-3 sm:gap-5 text-xs">
                    {/* VU Meter */}
                    <div className="hidden md:flex items-center gap-2">
                        <span className="text-[9px] text-[#ff3333]/60 tracking-wider">SIGNAL</span>
                        <div className="w-20 h-2 bg-[#1a1208] rounded-full overflow-hidden border border-[#ff3333]/20">
                            <div className="h-full rounded-full vu-bar" style={{
                                background: 'linear-gradient(90deg, #6dbe6d, #ffcc00, #ff6b00, #ff3333)'
                            }} />
                        </div>
                    </div>

                    {isAdmin && (
                        <Link href="/admin" className="text-[#ff3333] hover:text-[#ff6b00] transition-colors border border-[#ff3333]/30 px-2.5 py-1 rounded-md text-[10px] tracking-wider hover:bg-[#ff3333]/10">
                            ADMIN
                        </Link>
                    )}

                    {user ? (
                        <div className="flex items-center gap-3">
                            <span className="text-[#8c6e4a] hidden md:inline text-[11px]">
                                {user.displayName?.split(' ')[0]}
                            </span>
                            <button
                                onClick={signOut}
                                className="text-[#b89870] border border-[#b89870]/25 px-2.5 py-1 rounded-md hover:text-[#f5ead6] hover:border-[#b89870]/40 transition-all text-[10px] tracking-wider"
                            >
                                SIGN OUT
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={signInWithGoogle}
                            className="text-[#d4943a] bg-[#d4943a]/10 border border-[#d4943a]/30 px-3 py-1.5 rounded-md hover:bg-[#d4943a]/20 transition-all text-[10px] tracking-[0.15em] font-medium"
                        >
                            SIGN IN
                        </button>
                    )}
                </div>
            </header>

            {/* ═══ MAIN CONTENT AREA ═══ */}
            <div className="flex-1 flex flex-col md:flex-row gap-3 overflow-hidden">

                {/* ── SIDEBAR: Episodes ── */}
                <aside className={`w-full md:w-64 lg:w-72 shrink-0 vintage-panel flex flex-col overflow-hidden transition-all md:max-h-none ${isSidebarOpen ? 'max-h-[50vh]' : 'h-auto'}`}>
                    {/* Sidebar header */}
                    <div
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="px-4 py-3 flex justify-between items-center border-b border-[#d4943a]/10 cursor-pointer md:cursor-default"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className="w-2 h-2 rounded-full bg-[#ff3333] soft-pulse" />
                            <span className="text-[11px] text-[#ff6b00] tracking-[0.2em] font-medium uppercase">
                                Episodes
                            </span>
                        </div>
                        <div className="md:hidden text-[#b89870] text-sm font-bold">
                            {isSidebarOpen ? "−" : "+"}
                        </div>
                    </div>

                    {/* Session list */}
                    <div className={`overflow-y-auto px-3 py-2 flex-col gap-1 ${isSidebarOpen ? 'flex flex-1' : 'hidden md:flex md:flex-1'}`}>
                        {sessions.length === 0 && (
                            <div className="text-[#8c6e4a] py-6 text-center text-xs italic opacity-60">
                                No episodes yet...
                            </div>
                        )}
                        {sessions.map((s, index) => {
                            const isActive = pathname === `/session/${s.id}`;
                            return (
                                <Link
                                    key={s.id}
                                    href={`/session/${s.id}`}
                                    onClick={() => setIsSidebarOpen(false)}
                                    className={`session-card hover-lift block px-3 py-3 rounded-md ${isActive ? 'active border-[#ff6b00]/30' : ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        {/* Episode number */}
                                        <span className="text-[10px] text-[#8c6e4a] font-mono mt-0.5 shrink-0 w-5">
                                            {String(sessions.length - index).padStart(2, '0')}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-[12px] font-semibold tracking-wider truncate ${isActive ? 'text-[#ff6b00] glow-orange' : 'text-[#e8dcc8]'}`}>
                                                {s.title}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1 text-[10px] text-[#8c6e4a]">
                                                <span>{s.speakerName}</span>
                                                <span className="opacity-40">·</span>
                                                <span className="opacity-60">{s.date}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Sidebar footer */}
                    <div className="warm-divider" />
                    <div className="px-4 py-2 text-[9px] text-[#8c6e4a]/60 tracking-wider flex items-center justify-between">
                        <span>{sessions.length} episode{sessions.length !== 1 ? 's' : ''}</span>
                        <div className="flex items-center gap-1">
                            <div className="dial" style={{ width: '8px', height: '8px' }} />
                            <div className="dial" style={{ width: '8px', height: '8px' }} />
                        </div>
                    </div>
                </aside>

                {/* ── MAIN CONTENT ── */}
                <main className="flex-1 vintage-panel overflow-hidden relative flex flex-col">
                    {/* Content bar */}
                    <div className="px-4 py-3 border-b border-[#d4943a]/10 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#ff3333]" />
                            <span className="text-[10px] text-[#ff6b00]/70 tracking-[0.2em]">
                                {pathname === '/' ? 'WELCOME' : 'NOW PLAYING'}
                            </span>
                        </div>
                        {/* Mini EQ bars */}
                        <div className="hidden sm:flex items-end gap-[2px] h-3">
                            {[40, 70, 50, 85, 60, 45, 75].map((h, i) => (
                                <div
                                    key={i}
                                    className="w-[2px] rounded-t-sm"
                                    style={{
                                        height: `${h}%`,
                                        background: `rgba(255, 107, 0, ${0.15 + (h / 100) * 0.3})`,
                                        animation: `vu-bounce ${2 + i * 0.3}s ease-in-out infinite`,
                                        animationDelay: `${i * 0.15}s`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 relative">
                        {children}
                    </div>
                </main>
            </div>

            {/* ═══ FOOTER BAR ═══ */}
            <div className="h-6 vintage-panel flex items-center justify-between px-4 text-[9px] text-[#8c6e4a]/50 tracking-wider shrink-0">
                <div className="flex items-center gap-3">
                    <span className="text-[#ff3333]/40 font-preandory text-[10px]">HBX</span>
                    <span className="hidden sm:inline opacity-40">│</span>
                    <span className="hidden sm:inline">IIIT Kottayam Speaker Series</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="hidden sm:inline">ANALOG BROADCAST</span>
                    <span className="opacity-40">│</span>
                    <span className="text-[#ff6b00]/40">◉</span>
                    <span>{user ? user.displayName?.split(' ')[0] : 'Guest'}</span>
                </div>
            </div>
        </div>
    );
}
