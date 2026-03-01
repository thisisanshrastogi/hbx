"use client";

import { useState, useEffect, use } from "react";
import { Send, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { uniqueNamesGenerator, adjectives, names } from 'unique-names-generator';

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [question, setQuestion] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { user, signInWithGoogle, loading: authLoading } = useAuth();
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [userQuestions, setUserQuestions] = useState<any[]>([]);
    const [approvedQuestions, setApprovedQuestions] = useState<any[]>([]);
    const [randomName, setRandomName] = useState("");

    useEffect(() => {
        setRandomName(uniqueNamesGenerator({
            dictionaries: [adjectives, names],
            separator: ' ',
            style: 'capital'
        }));
    }, []);

    useEffect(() => {
        if (!session) return;

        const qApproved = query(
            collection(db, "questions"),
            where("sessionId", "==", session.id),
            where("status", "==", "Approved"),
            orderBy("createdAt", "asc")
        );

        const unsubscribeApproved = onSnapshot(qApproved, (snapshot) => {
            const fetchedQs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setApprovedQuestions(fetchedQs);
        });

        if (!user) {
            return () => unsubscribeApproved();
        }

        const qUser = query(
            collection(db, "questions"),
            where("sessionId", "==", session.id),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );

        const unsubscribeUser = onSnapshot(qUser, (snapshot) => {
            const fetchedQs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUserQuestions(fetchedQs);
        });

        return () => {
            unsubscribeApproved();
            unsubscribeUser();
        };
    }, [user, session]);

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const docRef = doc(db, "sessions", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setSession({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.log("No such session!");
                }
            } catch (error) {
                console.error("Error fetching session:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSession();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !session) return;

        try {
            await addDoc(collection(db, "questions"), {
                sessionId: session.id,
                userId: user.uid,
                userName: randomName,
                text: question,
                status: 'Pending',
                createdAt: serverTimestamp()
            });

            setIsSubmitted(true);
            setTimeout(() => {
                setQuestion("");
                setIsSubmitted(false);
                setRandomName(uniqueNamesGenerator({
                    dictionaries: [adjectives, names],
                    separator: ' ',
                    style: 'capital'
                }));
            }, 3000);
        } catch (error) {
            console.error("Error submitting question:", error);
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-[#ff3333] font-mono text-sm flex items-center gap-2">
                <span className="inline-block w-1.5 h-3 bg-[#ff3333] cursor-blink" />
                <span className="animate-pulse">Loading session data...</span>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="p-8 font-mono text-sm">
                <span className="text-[#ff3333]">ERROR:</span>
                <span className="text-gray-400 ml-2">Session not found. File may have been deleted or corrupted.</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col xl:flex-row gap-6 fade-in">

            {/* ══════ SESSION DOSSIER ══════ */}
            <div className="flex-1 shrink-0 flex flex-col gap-5">

                {/* Speaker Profile Header */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 border-b border-[#ff3333]/15 pb-5">
                    {/* Avatar */}
                    <div className="w-28 h-28 rounded overflow-hidden border border-[#ff3333]/30 shrink-0 grayscale relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#ff3333]/10 to-transparent z-10" />
                        {session.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={session.imageUrl} alt={session.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-[#0a0505] flex items-center justify-center text-gray-700 font-mono text-[10px] tracking-widest">
                                NO IMAGE
                            </div>
                        )}
                        {/* Scanline on avatar */}
                        <div className="absolute inset-0 scanlines opacity-40 z-20" />
                    </div>

                    <div className="text-center sm:text-left flex-1">
                        {/* File header style */}
                        <div className="text-[10px] text-gray-600 tracking-[0.15em] mb-1">
                            ── SESSION DOSSIER ──
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold text-[#ff3333] glow-red tracking-wider mb-1">
                            {session.title}
                        </h1>
                        <h2 className="text-sm text-[#ff6b00] glow-orange tracking-[0.2em] mb-3">
                            SPEAKER: {session.speakerName}
                        </h2>

                        {/* Meta tags */}
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[10px] tracking-wider">
                            <span className="px-2 py-1 rounded border border-[#ffcc00]/20 text-[#ffcc00] bg-[#ffcc00]/5">
                                📍 {session.venue}
                            </span>
                            <span className="px-2 py-1 rounded border border-[#ffcc00]/20 text-[#ffcc00] bg-[#ffcc00]/5">
                                🕐 {session.time}
                            </span>
                            <span className="px-2 py-1 rounded border border-[#ffcc00]/20 text-[#ffcc00] bg-[#ffcc00]/5">
                                📅 {session.date}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Project Readout */}
                <div>
                    <div className="text-[10px] text-gray-600 tracking-[0.15em] mb-2">
                        $ cat README.md
                    </div>

                    <h3 className="text-lg font-bold text-white tracking-wider mb-2">
                        PROJECT: <span className="text-[#ff6b00] glow-orange">{session.projectTitle}</span>
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed mb-5">
                        {session.projectDescription}
                    </p>

                    {/* Key Features */}
                    <div className="border border-gray-800/50 rounded bg-black/30 p-4">
                        <div className="text-[10px] text-gray-600 tracking-[0.15em] mb-3">
                            ── SYSTEM CAPABILITIES ──
                        </div>
                        <ul className="space-y-2 text-sm">
                            {session.keyFeatures?.map((feature: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-gray-300">
                                    <span className="text-[#ff6b00] shrink-0 mt-0.5">[+]</span>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* ══════ TERMINAL QUERY PANEL ══════ */}
            <div className="xl:w-[45%] shrink-0 flex flex-col">
                <div className="flex-1 terminal-border rounded p-5 flex flex-col">

                    {/* Panel header */}
                    <div className="flex items-center gap-2 text-[10px] text-[#ffcc00] tracking-[0.15em] mb-5 pb-3 border-b border-[#ffcc00]/15">
                        <span className="text-[#ff6b00]">$</span>
                        <span>submit_query --session={session.id.slice(0, 8)}</span>
                        <span className="w-1.5 h-3 bg-[#ffcc00] cursor-blink ml-1" />
                    </div>

                    {user ? (
                        session.isActive === false ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                                <Lock size={28} className="text-gray-600 mb-3" />
                                <p className="text-gray-500 text-xs tracking-[0.15em] max-w-[250px] leading-relaxed">
                                    [LOCKED] QUESTION SUBMISSION HAS BEEN DISABLED FOR THIS SESSION.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-3 flex-1">
                                <div className="flex flex-col gap-2 flex-1">
                                    <textarea
                                        id="question"
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        placeholder="Enter your question for the speaker..."
                                        className="w-full h-full min-h-[120px] bg-black/60 border border-gray-800 rounded p-3 text-white text-sm focus:outline-none focus:border-[#ff3333]/50 transition-all font-mono resize-none placeholder:text-gray-700"
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-between mt-1">
                                    <span className="text-[10px] text-gray-600 tracking-wider">
                                        ALIAS: <span className="text-[#ffcc00]">{randomName}</span>
                                    </span>
                                    <button
                                        type="submit"
                                        disabled={isSubmitted || !question.trim()}
                                        className="flex items-center gap-2 px-4 py-2 bg-[#ff3333] hover:bg-[#ff4444] text-white text-xs font-bold tracking-[0.15em] rounded transition-all shadow-[0_0_10px_rgba(255,51,51,0.3)] hover:shadow-[0_0_20px_rgba(255,51,51,0.5)] disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitted ? (
                                            <span className="text-[#ffcc00]">✓ TRANSMITTED</span>
                                        ) : (
                                            <>SUBMIT <Send size={12} /></>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            {authLoading ? (
                                <div className="flex items-center gap-2 text-xs text-[#ff3333]">
                                    <span className="w-1.5 h-3 bg-[#ff3333] cursor-blink" />
                                    <span className="animate-pulse tracking-wider">ESTABLISHING SECURE CONNECTION...</span>
                                </div>
                            ) : (
                                <>
                                    <ShieldAlert size={28} className="text-[#ff3333]/60 mb-3" />
                                    <p className="text-xs text-gray-500 mb-5 max-w-xs leading-relaxed tracking-wider">
                                        AUTHENTICATION REQUIRED TO SUBMIT QUERIES.
                                    </p>
                                    <button
                                        onClick={signInWithGoogle}
                                        className="px-6 py-2.5 bg-[#ffcc00] text-black hover:bg-[#ffdd33] transition-colors rounded text-xs font-bold tracking-[0.15em] shadow-[0_0_15px_rgba(255,204,0,0.3)]"
                                    >
                                        [AUTHENTICATE]
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    {/* User's Past Queries */}
                    {user && userQuestions.length > 0 && (
                        <div className="mt-4 border-t border-gray-800 pt-4 flex-1 flex flex-col min-h-0">
                            <div className="text-[10px] text-gray-600 tracking-[0.15em] mb-3 shrink-0">
                                ── YOUR TRANSMISSIONS ──
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
                                {userQuestions.map((q) => (
                                    <div key={q.id} className="bg-black/40 border border-gray-800/50 rounded p-3 text-xs">
                                        <div className="flex justify-between items-start mb-1.5">
                                            <span className="text-gray-600 text-[10px]">ID:{q.id.slice(0, 8)}</span>
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded tracking-wider
                                                ${q.status === 'Approved' ? 'badge-approved'
                                                    : q.status === 'Rejected' ? 'badge-rejected'
                                                        : 'badge-pending'}`}>
                                                [{q.status.toUpperCase()}]
                                            </span>
                                        </div>
                                        <p className="text-gray-400">{q.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Approved Public Questions */}
                    {approvedQuestions.length > 0 && (
                        <div className="mt-4 border-t border-gray-800 pt-4 flex-1 flex flex-col min-h-0">
                            <div className="text-[10px] text-[#00ff88]/60 tracking-[0.15em] mb-3 shrink-0 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] pulse-dot" />
                                APPROVED TRANSMISSIONS
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-2 mb-2">
                                {approvedQuestions.map((q) => (
                                    <div key={q.id} className="badge-approved rounded p-3 text-xs">
                                        <div className="flex justify-between items-start mb-1.5">
                                            <span className="text-[#00ff88] font-bold text-[10px] tracking-wider">
                                                {q.userName || "Anonymous"} ▸
                                            </span>
                                        </div>
                                        <p className="text-gray-300">{q.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
