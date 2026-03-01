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
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString("en-US", { hour12: false }));
        };
        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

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

    // Hide this layout on admin pages
    if (pathname.startsWith("/admin")) {
        return <>{children}</>;
    }

    return (
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden relative z-10 p-2 md:p-3 gap-2">

            {/* ══════ TERMINAL HEADER BAR ══════ */}
            <header className="terminal-border rounded h-12 sm:h-14 flex items-center justify-between px-3 sm:px-5 shrink-0">
                <div className="flex items-center gap-3">
                    {/* Terminal dots */}
                    <div className="hidden sm:flex items-center gap-1.5 mr-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff3333] opacity-80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff6b00] opacity-80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ffcc00] opacity-80" />
                    </div>

                    <Link href="/" className="font-bold text-sm sm:text-base tracking-[0.2em] text-[#ff3333] glow-red flex items-center gap-2">
                        <span className="text-[#ff6b00]">┌──[</span>
                        <span>HBX TERMINAL</span>
                        <span className="text-[#ff6b00]">]──┐</span>
                    </Link>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 text-[10px] sm:text-xs">
                    {/* Clock */}
                    <span className="hidden sm:inline text-[#ff3333]/60 font-mono tracking-wider">{currentTime}</span>

                    {/* Connection indicator */}
                    <div className="hidden sm:flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#ff6b00] pulse-dot" />
                        <span className="text-[#ff6b00]/60 tracking-wider">ONLINE</span>
                    </div>

                    {isAdmin && (
                        <Link href="/admin" className="text-[#ff3333] hover:text-[#ff6b00] transition-colors border border-[#ff3333]/40 px-2 py-1 rounded text-[10px] sm:text-xs tracking-wider">
                            [ADMIN]
                        </Link>
                    )}

                    {user ? (
                        <div className="flex items-center gap-2 sm:gap-3">
                            <span className="text-gray-500 hidden md:inline">
                                usr:<span className="text-[#ffcc00]">{user.displayName?.split(' ')[0]?.toLowerCase()}</span>
                            </span>
                            <button
                                onClick={signOut}
                                className="text-gray-500 border border-gray-700 px-2 py-1 rounded hover:text-[#ff3333] hover:border-[#ff3333]/40 transition-all tracking-wider"
                            >
                                [EXIT]
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={signInWithGoogle}
                            className="text-[#ffcc00] border border-[#ffcc00]/40 px-2 sm:px-3 py-1 rounded hover:bg-[#ffcc00]/10 transition-all tracking-wider"
                        >
                            [LOGIN]
                        </button>
                    )}
                </div>
            </header>

            {/* ══════ MAIN AREA ══════ */}
            <div className="flex-1 flex flex-col md:flex-row gap-2 overflow-hidden">

                {/* ── LEFT SIDEBAR: SESSION LIST ── */}
                <aside className={`w-full md:w-60 lg:w-72 shrink-0 terminal-panel rounded flex flex-col overflow-hidden transition-all md:max-h-none ${isSidebarOpen ? 'max-h-[50vh]' : 'h-auto'}`}>
                    {/* Sidebar header */}
                    <div
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="bg-[#0a0505]/80 px-3 py-2.5 flex justify-between items-center border-b border-[#ff6b00]/15 text-[10px] text-[#ff6b00] cursor-pointer md:cursor-default tracking-[0.15em]"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-[#ff3333]">$</span>
                            <span>ls ./sessions</span>
                            <span className="w-1.5 h-3 bg-[#ff6b00] cursor-blink ml-1" />
                        </div>
                        <div className="md:hidden text-[#ff6b00] font-bold">
                            {isSidebarOpen ? "[-]" : "[+]"}
                        </div>
                    </div>

                    {/* Session list */}
                    <div className={`overflow-y-auto px-3 py-2 flex-col gap-1.5 text-xs ${isSidebarOpen ? 'flex flex-1' : 'hidden md:flex md:flex-1'}`}>
                        {sessions.length === 0 && (
                            <div className="text-gray-600 py-4 text-center italic">
                                No sessions found...
                            </div>
                        )}
                        {sessions.map(s => {
                            const isActive = pathname === `/session/${s.id}`;
                            return (
                                <Link
                                    key={s.id}
                                    href={`/session/${s.id}`}
                                    onClick={() => setIsSidebarOpen(false)}
                                    className={`session-card block px-3 py-2.5 rounded transition-all ml-3 ${isActive
                                        ? 'active border border-[#ff3333]/40 bg-[#ff3333]/10 text-[#ff3333]'
                                        : 'border border-transparent hover:border-gray-800 text-gray-500 hover:text-gray-300'
                                        }`}
                                >
                                    <div className="flex justify-between items-center mb-0.5">
                                        <span className={`font-semibold tracking-wider text-[11px] ${isActive ? 'glow-red' : ''}`}>
                                            {s.title}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] opacity-50">
                                        <span>{s.date}</span>
                                        <span>·</span>
                                        <span>{s.speakerName}</span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Sidebar footer */}
                    <div className="px-3 py-2 border-t border-[#ff6b00]/10 text-[10px] text-gray-600 tracking-wider">
                        {sessions.length} session{sessions.length !== 1 ? 's' : ''} loaded
                    </div>
                </aside>

                {/* ── MAIN CONTENT ── */}
                <main className="flex-1 terminal-border rounded overflow-hidden relative flex flex-col">
                    {/* Content header bar */}
                    <div className="bg-[#0a0505]/80 px-3 py-2.5 border-b border-[#ff3333]/15 flex items-center justify-between text-[10px] tracking-[0.15em] shrink-0">
                        <div className="flex items-center gap-2 text-[#ff3333]">
                            <span className="text-[#ff6b00]">$</span>
                            <span>
                                {pathname === '/' ? 'cat welcome.txt' : `cat session/${pathname.split('/').pop()?.slice(0, 8)}...`}
                            </span>
                            <span className="w-1.5 h-3 bg-[#ff3333] cursor-blink ml-1" />
                        </div>
                        <div className="text-gray-600 hidden sm:block">
                            ──[ stdout ]──
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 relative">
                        {children}
                    </div>
                </main>
            </div>

            {/* ══════ BOTTOM STATUS BAR ══════ */}
            <div className="h-6 terminal-border rounded flex items-center justify-between px-3 text-[9px] sm:text-[10px] text-gray-600 tracking-wider shrink-0">
                <div className="flex items-center gap-3">
                    <span className="text-[#ff3333]/40">HBX</span>
                    <span className="hidden sm:inline">│</span>
                    <span className="hidden sm:inline">How I Built X — Speaker Series</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="hidden sm:inline">MEM: 64K</span>
                    <span className="hidden sm:inline">│</span>
                    <span>{user ? `AUTH:${user.displayName?.split(' ')[0]?.toLowerCase()}` : 'AUTH:GUEST'}</span>
                    <span>│</span>
                    <span className="text-[#ff6b00]/50">■</span>
                </div>
            </div>
        </div>
    );
}
