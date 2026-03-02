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
            <div className="p-8 text-[#ea580c] text-sm flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#ea580c] soft-pulse" />
                Loading episode...
            </div>
        );
    }

    if (!session) {
        return (
            <div className="p-8 text-sm">
                <span className="text-[#ff4444]">Episode not found.</span>
                <span className="text-[#a3a3a3] ml-2">This session may have been removed.</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col xl:flex-row gap-6 fade-in">

            {/* ═══ EPISODE DETAILS ═══ */}
            <div className="flex-1 shrink-0 flex flex-col gap-5">

                {/* Speaker Header */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-5">
                    {/* Speaker photo — vintage circular frame */}
                    <div className="relative w-28 h-28 shrink-0">
                        <div className="absolute inset-0 rounded-full border-2 border-[#ff4444]/25" />
                        <div className="absolute inset-1 rounded-full overflow-hidden">
                            {session.imageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={session.imageUrl}
                                    alt={session.title}
                                    className="w-full h-full object-cover"
                                    style={{ filter: 'sepia(15%) contrast(1.05) brightness(0.95)' }}
                                />
                            ) : (
                                <img
                                    src='/logo.png'
                                    alt={session.title}
                                    className="w-full h-full object-cover"
                                    style={{ filter: 'sepia(15%) contrast(1.05) brightness(0.95)' }}
                                />
                            )}
                        </div>
                        {/* Record grooves around photo */}
                        <div className="absolute -inset-1 rounded-full border border-[#a3a3a3]/8" />
                        <div className="absolute -inset-2 rounded-full border border-[#a3a3a3]/5" />
                    </div>

                    <div className="text-center sm:text-left flex-1">
                        <h1 className="text-2xl sm:text-3xl font-semibold text-[#ffffff] tracking-wider mb-1" style={{ fontFamily: 'var(--font-display), sans-serif' }}>
                            {session.title}
                        </h1>
                        <h2 className="text-sm text-[#ff7f00] glow-orange tracking-[0.15em] mb-3">
                            with {session.speakerName}
                        </h2>

                        {/* Meta tags — warm pill style */}
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[10px] tracking-wider">
                            <span className="px-2.5 py-1 rounded-full border border-[#ea580c]/20 text-[#d4d4d4] bg-[#ea580c]/5">
                                {session.venue}
                            </span>
                            <span className="px-2.5 py-1 rounded-full border border-[#ea580c]/20 text-[#d4d4d4] bg-[#ea580c]/5">
                                {session.time}
                            </span>
                            <span className="px-2.5 py-1 rounded-full border border-[#ea580c]/20 text-[#d4d4d4] bg-[#ea580c]/5">
                                {session.date}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="warm-divider" />

                {/* Project Details */}
                <div className="stagger-2">
                    <div className="text-[10px] text-[#a3a3a3] tracking-[0.2em] mb-2 uppercase">The Project</div>
                    <h3 className="text-lg font-semibold text-[#ffffff] tracking-wider mb-2" style={{ fontFamily: 'var(--font-display), sans-serif' }}>
                        {session.projectTitle}
                    </h3>
                    <p className="text-[#d4d4d4] text-sm leading-relaxed mb-5">
                        {session.projectDescription}
                    </p>

                    {/* Key Features */}
                    <div className="vintage-panel-inner p-4">
                        <div className="text-[10px] text-[#a3a3a3] tracking-[0.2em] mb-3 uppercase">Key Features</div>
                        <ul className="space-y-2.5 text-sm">
                            {session.keyFeatures?.map((feature: string, i: number) => (
                                <li key={i} className="flex items-start gap-3 text-[#d4d4d4]">
                                    <span className="text-[#ff7f00] shrink-0 mt-0.5">◆</span>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* ═══ QUESTION PANEL ═══ */}
            <div className="xl:w-[45%] shrink-0 flex flex-col stagger-3">
                <div className="flex-1 vintage-panel p-5 flex flex-col">

                    {/* Panel header */}
                    <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#ea580c]/10">
                        <div className="w-2 h-2 rounded-full bg-[#ff4444] soft-pulse" />
                        <span className="text-[11px] text-[#ff7f00] tracking-[0.2em] uppercase font-medium">
                            Ask a Question
                        </span>
                    </div>

                    {user ? (
                        session.isActive === false ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                                <Lock size={24} className="text-[#a3a3a3]/80 mb-3" />
                                <p className="text-[#a3a3a3] text-xs tracking-wider max-w-[250px] leading-relaxed">
                                    Questions for this episode have been closed.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-3 flex-1">
                                <div className="flex-1">
                                    <textarea
                                        id="question"
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        placeholder="What would you like to ask the speaker?"
                                        className="w-full h-full min-h-[120px] bg-[#000000] border border-[#525252]/30 rounded-lg p-4 text-[#ffffff] text-sm focus:outline-none focus:border-[#ea580c]/80 transition-all resize-none placeholder:text-[#a3a3a3]/80"
                                        style={{ fontFamily: 'var(--font-display), sans-serif' }}
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-between mt-1">
                                    <span className="text-[10px] text-[#a3a3a3] tracking-wider">
                                        Asking as <span className="text-[#ea580c]">{randomName}</span>
                                    </span>
                                    <button
                                        type="submit"
                                        disabled={isSubmitted || !question.trim()}
                                        className="flex items-center gap-2 px-4 py-2 bg-[#ff4444] hover:bg-[#ff5555] text-white text-xs font-semibold tracking-[0.1em] rounded-md transition-all shadow-[0_2px_12px_rgba(255,51,51,0.2)] hover:shadow-[0_2px_20px_rgba(255,51,51,0.3)] disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitted ? (
                                            <span>✓ Sent!</span>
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
                                <div className="flex items-center gap-2 text-xs text-[#ea580c]">
                                    <div className="w-2 h-2 rounded-full bg-[#ff7f00] soft-pulse" />
                                    Connecting...
                                </div>
                            ) : (
                                <>
                                    <ShieldAlert size={24} className="text-[#a3a3a3]/80 mb-3" />
                                    <p className="text-xs text-[#a3a3a3] mb-5 max-w-xs leading-relaxed tracking-wider">
                                        Sign in with your college account to ask questions.
                                    </p>
                                    <button
                                        onClick={signInWithGoogle}
                                        className="px-6 py-2.5 bg-[#ff7f00] text-white hover:bg-[#ff8533] transition-colors rounded-md text-xs font-semibold tracking-[0.1em] shadow-[0_2px_12px_rgba(255,107,0,0.2)]"
                                    >
                                        SIGN IN WITH GOOGLE
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    {/* User's Past Questions */}
                    {user && userQuestions.length > 0 && (
                        <div className="mt-4 pt-4 flex-1 flex flex-col min-h-0">
                            <div className="warm-divider mb-4" />
                            <div className="text-[10px] text-[#a3a3a3] tracking-[0.2em] mb-3 shrink-0 uppercase">
                                Your Questions
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
                                {userQuestions.map((q) => (
                                    <div key={q.id} className="vintage-panel-inner p-3 text-xs">
                                        <div className="flex justify-between items-start mb-1.5">
                                            <span className="text-[#a3a3a3]/90 text-[10px]">#{q.id.slice(0, 6)}</span>
                                            <span className={`text-[9px] px-2 py-0.5 rounded-full tracking-wider
                                                ${q.status === 'Approved' ? 'badge-approved'
                                                    : q.status === 'Rejected' ? 'badge-rejected'
                                                        : 'badge-pending'}`}>
                                                {q.status}
                                            </span>
                                        </div>
                                        <p className="text-[#d4d4d4]">{q.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Approved Public Questions */}
                    {approvedQuestions.length > 0 && (
                        <div className="mt-4 pt-4 flex-1 flex flex-col min-h-0">
                            <div className="warm-divider mb-4" />
                            <div className="text-[10px] text-[#6dbe6d] tracking-[0.2em] mb-3 shrink-0 flex items-center gap-2 uppercase">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#6dbe6d] soft-pulse" />
                                Community Questions
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-2 mb-2">
                                {approvedQuestions.map((q) => (
                                    <div key={q.id} className="badge-approved rounded-lg p-3">
                                        <div className="mb-1.5">
                                            <span className="font-semibold text-[#6dbe6d] text-[11px] tracking-wider uppercase">
                                                {q.userName || "Anonymous"}
                                            </span>
                                        </div>
                                        <p className="text-white text-sm font-medium">{q.text}</p>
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
