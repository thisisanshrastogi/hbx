"use client";

import { useState, useEffect, use } from "react";
import { Send, User as UserIcon, ShieldAlert, Lock } from "lucide-react";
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
        return <div className="p-8 text-[#ffcc00] font-mono animate-pulse">Loading session details...</div>;
    }

    if (!session) {
        return <div className="p-8 text-red-500 font-mono">Session not found.</div>;
    }

    return (
        <div className="flex flex-col xl:flex-row gap-8">

            {/* Session/Speaker Details Column */}
            <div className="flex-1 shrink-0 flex flex-col gap-6">

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-red-500/20 pb-6">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-[#ff3333] shrink-0 grayscale relative shadow-[0_0_15px_rgba(255,51,51,0.5)]">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent z-10" />
                        {session.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={session.imageUrl} alt={session.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-600 font-mono text-sm">
                                AVATAR
                            </div>
                        )}
                    </div>
                    <div className="text-center sm:text-left">
                        <h1 className="text-4xl sm:text-5xl font-preandory text-[#ffaa00] neon-text tracking-wider mb-2">
                            {session.title}
                        </h1>
                        <h2 className="text-xl font-playfair text-[#ff5555] neon-text-subtle tracking-widest mb-4">
                            Speaker: {session.speakerName}
                        </h2>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-[#ffcc00] font-mono tracking-wider font-bold text-sm">
                            <span className="bg-[#ffcc00]/10 px-2 py-1 rounded">{session.venue}</span>
                            <span className="bg-[#ffcc00]/10 px-2 py-1 rounded">{session.time}</span>
                            <span className="bg-[#ffcc00]/10 px-2 py-1 rounded">{session.date}</span>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-2xl font-playfair text-white tracking-widest mb-3">
                        PROJECT: <span className="text-orange-400 font-bold drop-shadow-[0_0_8px_rgba(255,107,0,0.5)]">{session.projectTitle}</span>
                    </h3>
                    <p className="text-gray-200 font-inter mb-6 text-lg">
                        {session.projectDescription}
                    </p>

                    <div className="bg-black/30 p-4 rounded-lg border border-zinc-800">
                        <p className="text-xs text-gray-500 font-mono mb-3 uppercase tracking-wider">System Capabilities:</p>
                        <ul className="space-y-2 text-gray-300 font-inter font-light text-sm">
                            {session.keyFeatures?.map((feature: string, i: number) => (
                                <li key={i} className="flex items-center gap-2">
                                    <span className="text-orange-500 shrink-0">❖</span> {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

            </div>

            {/* Terminal Query Column (Questions Form) */}
            <div className="xl:w-1/2 shrink-0 flex flex-col">
                <div className="flex-1 bg-black/60 retro-border rounded-xl p-6 flex flex-col">
                    <h3 className="font-mono text-[#ffcc00] text-lg tracking-widest mb-6 flex items-center gap-2 border-b border-[#ffcc00]/20 pb-3">
                        ASK A QUESTION
                    </h3>

                    {user ? (
                        session.isActive === false ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center bg-black/40 border border-zinc-800 rounded-lg p-6">
                                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 text-zinc-500">
                                    <Lock size={32} />
                                </div>
                                <p className="text-gray-400 font-mono tracking-widest text-sm max-w-[250px] leading-relaxed">
                                    QUESTIONS FOR THIS SESSION HAVE BEEN DISABLED.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
                                <div className="flex flex-col gap-2 flex-1 relative group">
                                    <div className="absolute -inset-0.5 bg-gradient-to-r from-[#ff3333] to-[#ffaa00] rounded-lg blur opacity-10 group-focus-within:opacity-30 transition duration-500" />
                                    <textarea
                                        id="question"
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        placeholder="Type your question for the speaker... (Anonymous)"
                                        className="w-full h-full min-h-[150px] bg-zinc-900 border border-zinc-700/50 rounded-lg p-4 text-white focus:outline-none focus:border-[#ffaa00] transition-all font-mono resize-none relative z-10"
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-xs text-gray-400 font-mono">
                                        ASKING AS: <span className="text-white">{randomName}</span>
                                    </span>
                                    <button
                                        type="submit"
                                        disabled={isSubmitted || !question.trim()}
                                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#ff3333] to-orange-600 hover:from-[#ff5555] hover:to-orange-500 text-white font-mono font-bold tracking-widest rounded transition-all shadow-[0_0_15px_rgba(255,51,51,0.5)] hover:shadow-[0_0_25px_rgba(255,51,51,0.8)] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                                    >
                                        {isSubmitted ? "SUBMITTED!" : "SUBMIT"}
                                        {!isSubmitted && <Send size={16} />}
                                    </button>
                                </div>
                            </form>
                        )
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            {authLoading ? (
                                <p className="text-[#ffcc00] font-mono animate-pulse">Establishing secure connection...</p>
                            ) : (
                                <>
                                    <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4 text-[#ff3333]">
                                        <ShieldAlert size={32} />
                                    </div>
                                    <p className="text-lg text-gray-300 font-mono mb-6 max-w-xs leading-relaxed">
                                        PLEASE SIGN IN TO ASK QUESTIONS.
                                    </p>
                                    <button
                                        onClick={signInWithGoogle}
                                        className="px-8 py-3 bg-[#ffcc00] text-black hover:bg-white transition-colors rounded font-mono font-bold tracking-wider shadow-[0_0_15px_rgba(255,204,0,0.5)]"
                                    >
                                        SIGN IN WITH GOOGLE
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    {/* Past Queries */}
                    {user && userQuestions.length > 0 && (
                        <div className="mt-4 border-t border-zinc-800 pt-6 flex-1 flex flex-col min-h-0">
                            <h4 className="font-mono text-sm text-gray-500 mb-4 shrink-0">YOUR RECENT QUESTIONS</h4>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                                {userQuestions.map((q) => (
                                    <div key={q.id} className="bg-black/50 border border-zinc-800 rounded p-3 text-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-gray-400 font-mono text-xs">Question ID: {q.id.slice(0, 8)}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded font-mono 
                                                ${q.status === 'Approved' ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                                    : q.status === 'Rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                                                        : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                                                {q.status}
                                            </span>
                                        </div>
                                        <p className="text-gray-300 font-inter">{q.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* Approved Queries */}
                    {approvedQuestions.length > 0 && (
                        <div className="mt-8 border-t border-zinc-800 pt-6 flex-1 flex flex-col min-h-0">
                            <h4 className="font-mono text-sm text-green-500/80 mb-4 shrink-0 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                APPROVED PUBLIC QUESTIONS
                            </h4>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-4">
                                {approvedQuestions.map((q) => (
                                    <div key={q.id} className="bg-green-500/10 border border-green-500/30 rounded p-3 text-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-gray-300 font-bold font-mono text-xs text-green-400">{q.userName || "Anonymous"} asks:</span>
                                        </div>
                                        <p className="text-gray-200 font-inter">{q.text}</p>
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
