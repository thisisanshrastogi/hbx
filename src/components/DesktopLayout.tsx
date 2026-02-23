"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mic, Terminal, Radio, Info } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, getDocs, orderBy } from "firebase/firestore";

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

            // Sort by actual event date (assuming DD/MM/YYYY or similar standard format)
            sessionsData.sort((a, b) => {
                const parseDate = (dStr: string) => {
                    if (!dStr) return 0;
                    // Handle DD/MM/YYYY
                    if (dStr.includes('/')) {
                        const [day, month, year] = dStr.split('/');
                        if (day && month && year) {
                            return new Date(`${year}-${month}-${day}`).getTime();
                        }
                    }
                    return new Date(dStr).getTime();
                };

                // For descending dates, we subtract a from b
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
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden relative z-10 p-2 md:p-4 gap-4">

            <header className="retro-border rounded-lg h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6 shrink-0 bg-black/60">
                <div className="flex items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {/* <img
                        src="/logo.png"
                        alt="HBX Logo"
                        className="w-8 h-8 sm:w-16 sm:h-16 object-contain filter drop-shadow-[0_0_15px_rgba(255,204,0,1)] brightness-125 contrast-125 hue-rotate-[-10deg] sepia-[.5] opacity-90 mix-blend-screen"
                    /> */}
                    <Link href="/" className="font-preandory text-lg sm:text-3xl tracking-widest text-[#ffcc00] neon-text leading-none mt-1">
                        HOW I BUILT X
                    </Link>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 font-mono text-[10px] sm:text-sm">
                    {isAdmin && (
                        <Link href="/admin" className="text-[#ff3333] hover:text-white transition-colors border border-[#ff3333] px-2 py-1 rounded">
                            ADMIN
                        </Link>
                    )}
                    {user ? (
                        <div className="flex items-center gap-2 sm:gap-4">
                            <span className="text-gray-400 hidden sm:inline">Logged in as <span className="text-[#ffcc00]">{user.displayName}</span></span>
                            <button onClick={signOut} className="text-gray-400 border border-gray-400 px-2 sm:px-3 py-1 rounded hover:text-white transition-colors">LOGOUT</button>
                        </div>
                    ) : (
                        <button onClick={signInWithGoogle} className="text-[#ffcc00] border border-[#ffcc00] px-2 sm:px-3 py-1 rounded hover:text-white transition-colors">LOGIN</button>
                    )}
                </div>
            </header>

            {/* Main Desktop Area */}
            <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">

                {/* Left Sidebar - Terminal Style Session List */}
                <aside className={`w-full md:w-64 lg:w-80 shrink-0 retro-panel rounded-lg flex flex-col overflow-hidden transition-all md:max-h-none ${isSidebarOpen ? 'max-h-[50vh]' : 'h-auto'}`}>
                    <div
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="bg-zinc-900/80 p-3 flex justify-between items-center border-b border-orange-500/20 font-mono text-xs text-orange-400 cursor-pointer md:cursor-default"
                    >
                        <div className="flex items-center gap-2">
                            <Radio size={14} className="animate-pulse" /> SESSIONS
                        </div>
                        <div className="md:hidden text-orange-500 font-bold">
                            {isSidebarOpen ? "[-]" : "[+]"}
                        </div>
                    </div>
                    <div className={`overflow-y-auto p-4 flex-col gap-3 font-mono text-sm ${isSidebarOpen ? 'flex flex-1' : 'hidden md:flex md:flex-1'}`}>
                        {sessions.map(s => (
                            <Link
                                key={s.id}
                                href={`/session/${s.id}`}
                                onClick={() => setIsSidebarOpen(false)}
                                className={`block p-3 border rounded transition-all ${pathname === `/session/${s.id}` ? 'border-[#ffcc00] bg-orange-500/10 text-[#ffcc00]' : 'border-zinc-800 hover:border-zinc-600 text-gray-400'}`}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold tracking-wider">{s.title}</span>
                                    <span className="text-xs opacity-50">{s.date}</span>
                                </div>
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                    <Terminal size={10} /> View details & ask questions
                                </div>
                            </Link>
                        ))}
                    </div>
                </aside>

                {/* Dynamic Content Area */}
                <main className="flex-1 retro-border rounded-lg overflow-hidden bg-black/40 relative flex flex-col">
                    <div className="bg-zinc-900/80 p-3 border-b border-red-500/20 flex items-center gap-2 font-mono text-xs text-red-400 shrink-0">
                        <Info size={14} /> EVENT DETAILS
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 relative">
                        {children}
                    </div>
                </main>
            </div>

        </div>
    );
}
