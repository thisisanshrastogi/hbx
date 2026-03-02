"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, List, MessageSquare, LogOut, ShieldAlert, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from "firebase/firestore";

interface Session {
    id: string;
    title: string;
    speakerName: string;
    projectTitle: string;
    projectDescription: string;
    keyFeatures: string[];
    venue: string;
    time: string;
    date: string;
    imageUrl?: string;
    isActive: boolean;
}

interface Question {
    id: string;
    sessionId: string;
    userId: string;
    userName: string;
    text: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: any;
    isRead?: boolean;
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<"sessions" | "questions">("sessions");
    const { user, isAdmin, loading, signInWithGoogle, signOut } = useAuth();

    const [sessions, setSessions] = useState<Session[]>([]);
    const [questions, setQuestions] = useState<Question[]>([]);

    const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
    const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
    const [sessionFormData, setSessionFormData] = useState({
        title: "", speakerName: "", projectTitle: "", projectDescription: "", keyFeatures: "", venue: "", time: "", date: "", imageUrl: "", isActive: true
    });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedSessionFilter, setSelectedSessionFilter] = useState<string>("all");
    const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("all");

    useEffect(() => {
        if (user && isAdmin) {
            fetchSessions();
            fetchQuestions();
        }
    }, [user, isAdmin]);

    const fetchSessions = async () => {
        const q = query(collection(db, "sessions"));
        const snapshot = await getDocs(q);
        const fetchedSessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Session));

        fetchedSessions.sort((a, b) => {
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

        setSessions(fetchedSessions);
    };

    const fetchQuestions = async () => {
        const q = query(collection(db, "questions"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetchedQuestions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
        setQuestions(fetchedQuestions);
    };

    const handleSubmitSession = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUploading(true);
        try {
            let finalImageUrl = sessionFormData.imageUrl;

            if (imageFile) {
                const formData = new FormData();
                formData.append("file", imageFile);

                const response = await fetch('/api/upload', {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error("Failed to upload image securely.");
                }

                const data = await response.json();
                finalImageUrl = data.secure_url;
            }

            const featuresArray = sessionFormData.keyFeatures.split('\n').filter(f => f.trim() !== '');
            const sessionData = {
                ...sessionFormData,
                imageUrl: finalImageUrl,
                keyFeatures: featuresArray,
            };

            if (editingSessionId) {
                const sessionRef = doc(db, "sessions", editingSessionId);
                await updateDoc(sessionRef, sessionData);
            } else {
                await addDoc(collection(db, "sessions"), {
                    ...sessionData,
                    createdAt: serverTimestamp()
                });
            }

            setIsSessionModalOpen(false);
            setSessionFormData({ title: "", speakerName: "", projectTitle: "", projectDescription: "", keyFeatures: "", venue: "", time: "", date: "", imageUrl: "", isActive: true });
            setEditingSessionId(null);
            setImageFile(null);
            fetchSessions();
        } catch (error) {
            console.error("Error saving session: ", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleEditSession = (session: Session) => {
        setSessionFormData({
            title: session.title,
            speakerName: session.speakerName,
            projectTitle: session.projectTitle,
            projectDescription: session.projectDescription,
            keyFeatures: session.keyFeatures.join('\n'),
            venue: session.venue,
            time: session.time,
            date: session.date,
            imageUrl: session.imageUrl || "",
            isActive: session.isActive !== false // Default to true for old sessions
        });
        setEditingSessionId(session.id);
        setIsSessionModalOpen(true);
    };

    const handleDeleteSession = async (sessionId: string) => {
        if (confirm("Are you sure you want to delete this session? This action cannot be undone.")) {
            try {
                await deleteDoc(doc(db, "sessions", sessionId));
                fetchSessions();
            } catch (error) {
                console.error("Error deleting session:", error);
            }
        }
    };

    const handleQuestionStatus = async (questionId: string, status: 'Approved' | 'Rejected') => {
        try {
            const questionRef = doc(db, "questions", questionId);
            await updateDoc(questionRef, { status });
            fetchQuestions();
        } catch (error) {
            console.error("Error updating question status:", error);
        }
    };

    const handleQuestionRead = async (questionId: string, isRead: boolean) => {
        try {
            const questionRef = doc(db, "questions", questionId);
            await updateDoc(questionRef, { isRead });
            fetchQuestions();
        } catch (error) {
            console.error("Error updating question read status:", error);
        }
    };

    const handleToggleSessionActive = async (session: Session) => {
        try {
            const sessionRef = doc(db, "sessions", session.id);
            await updateDoc(sessionRef, { isActive: session.isActive === false ? true : false });
            fetchSessions();
        } catch (error) {
            console.error("Error toggling session status:", error);
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-[#000000] flex items-center justify-center text-white font-mono animate-pulse">Loading Admin...</div>;
    }

    if (!user || !isAdmin) {
        return (
            <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-center text-white relative z-10 px-4">
                <ShieldAlert size={64} className="text-[#ea580c] mb-6 drop-shadow-[0_0_15px_rgba(255,51,51,0.8)]" />
                <h1 className="text-4xl font-preandory neon-text mb-4 text-center">ACCESS DENIED</h1>
                <p className="text-gray-400 font-inter mb-8 text-center max-w-md">
                    {user ? "Your account does not have administrator privileges. Only manually approved Admins can view this." : "You must be logged in as an administrator to view this page."}
                </p>
                {!user && (
                    <button
                        onClick={signInWithGoogle}
                        className="px-8 py-3 bg-[#ffcc00] text-black hover:bg-white transition-colors rounded font-mono font-bold tracking-wider shadow-[0_0_15px_rgba(255,204,0,0.5)]"
                    >
                        AUTHORIZE ACCOUNT
                    </button>
                )}
                {user && !isAdmin && (
                    <button
                        onClick={signOut}
                        className="px-8 py-3 border border-[#ff4444] text-[#ea580c] hover:bg-[#ff4444] hover:text-white transition-colors rounded font-mono font-bold tracking-wider"
                    >
                        SIGN OUT
                    </button>
                )}
                <Link href="/" className="mt-8 text-gray-500 hover:text-gray-300 font-inter underline">
                    Return to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-[#000000] relative z-10 text-white font-inter overflow-hidden">
            {/* Admin Nav */}
            <nav className="border-b border-[#ea580c]/30 bg-black/60 backdrop-blur shrink-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="font-preandory text-3xl text-[#ea580c] glow-orange  neon-text-subtle">
                            HBX Admin
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-sm font-mono text-gray-400 hover:text-white">View Site</Link>
                        <button onClick={signOut} className="flex items-center gap-2 text-sm text-[#ea580c] hover:text-red-300 transition-colors">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8 flex-1 overflow-hidden">

                {/* Sidebar */}
                <aside className="w-64 shrink-0 flex flex-col gap-2 overflow-y-auto">
                    <button
                        onClick={() => setActiveTab("sessions")}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'sessions' ? 'bg-[#ea580c]/10 text-[#ea580c] border border-[#ea580c]/30' : 'hover:bg-[#111111] text-gray-300'}`}
                    >
                        <List size={20} /> Manage Sessions
                    </button>
                    <button
                        onClick={() => setActiveTab("questions")}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'questions' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30' : 'hover:bg-[#111111] text-gray-300'}`}
                    >
                        <MessageSquare size={20} /> View Questions
                    </button>
                </aside>

                {/* Main Content */}
                <main className="flex-1 flex flex-col overflow-hidden">
                    {activeTab === "sessions" && (
                        <div className="flex-1 flex flex-col vintage-panel border border-[#ea580c]/20 rounded-xl p-6 overflow-hidden">
                            <div className="flex justify-between items-center mb-6 shrink-0">
                                <h2 className="text-3xl font-preandory neon-text-subtle text-[#ea580c] glow-orange">Sessions & Speakers</h2>
                                <button
                                    onClick={() => {
                                        setSessionFormData({ title: "", speakerName: "", projectTitle: "", projectDescription: "", keyFeatures: "", venue: "", time: "", date: "", imageUrl: "", isActive: true });
                                        setEditingSessionId(null);
                                        setIsSessionModalOpen(true);
                                    }}
                                    className="flex items-center gap-2 bg-[#ff4444] hover:bg-[#ff5555] text-white px-4 py-2 rounded shadow-[0_0_10px_rgba(255,51,51,0.5)] transition-all font-mono text-sm"
                                >
                                    <Plus size={16} /> Create Session
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-[#111111]/90 backdrop-blur z-10">
                                        <tr className="border-b border-[#ea580c]/20 text-gray-400 font-mono text-sm">
                                            <th className="py-3 px-4 font-normal">Title</th>
                                            <th className="py-3 px-4 font-normal">Speaker</th>
                                            <th className="py-3 px-4 font-normal">Date</th>
                                            <th className="py-3 px-4 font-normal">Status</th>
                                            <th className="py-3 px-4 font-normal text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sessions.length === 0 && (
                                            <tr><td colSpan={4} className="text-center py-8 text-gray-500 font-mono">No sessions found. Create one!</td></tr>
                                        )}
                                        {sessions.map((s) => (
                                            <tr key={s.id} className="border-b border-[#ea580c]/20 hover:bg-[#1a1208] transition-colors group">
                                                <td className="py-4 px-4 align-middle">
                                                    <div className="font-bold text-white text-lg drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]">{s.title}</div>
                                                    <div className="text-xs text-gray-400 font-mono mt-1">{s.venue}</div>
                                                </td>
                                                <td className="py-4 px-4 text-gray-200 align-middle font-medium">{s.speakerName}</td>
                                                <td className="py-4 px-4 text-gray-300 font-mono text-sm align-middle">
                                                    <div>{s.date}</div>
                                                    <div className="text-xs text-gray-500 mt-1">{s.time}</div>
                                                </td>
                                                <td className="py-4 px-4 font-mono text-sm align-middle">
                                                    <span className={`px-2 py-1 rounded text-xs ${s.isActive !== false ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-[#ea580c]/10 text-[#ea580c] border border-[#ea580c]/30'}`}>
                                                        {s.isActive !== false ? 'ACTIVE' : 'INACTIVE'}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-right align-middle">
                                                    <div className="flex justify-end gap-4 items-center">
                                                        <button onClick={() => handleToggleSessionActive(s)} className={`${s.isActive !== false ? 'text-[#ea580c] hover:text-red-300' : 'text-green-400 hover:text-green-300'} text-sm font-mono transition-colors`}>
                                                            {s.isActive !== false ? 'DISABLE' : 'ENABLE'}
                                                        </button>
                                                        <button onClick={() => handleEditSession(s)} className="text-[#ffcc00] hover:text-[#ffe066] text-sm font-mono transition-colors">EDIT</button>
                                                        <button onClick={() => handleDeleteSession(s.id)} className="text-zinc-500 hover:text-[#ea580c] text-sm font-mono transition-colors">DELETE</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === "questions" && (
                        <div className="flex-1 flex flex-col vintage-panel border border-[#ea580c]/20 rounded-xl p-6 overflow-hidden">
                            <div className="flex justify-between items-center mb-6 shrink-0">
                                <h2 className="text-3xl font-preandory neon-text-subtle text-[#ff6b00] glow-orange">Audience Questions</h2>
                                <div className="flex items-center gap-4">
                                    <select
                                        value={selectedStatusFilter}
                                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                                        className="bg-black border border-[#ea580c]/20 rounded p-2 text-white outline-none font-mono text-sm max-w-[150px]"
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                    <select
                                        value={selectedSessionFilter}
                                        onChange={(e) => setSelectedSessionFilter(e.target.value)}
                                        className="bg-black border border-[#ea580c]/20 rounded p-2 text-white outline-none font-mono text-sm max-w-[250px]"
                                    >
                                        <option value="all">All Sessions</option>
                                        {sessions.map(s => (
                                            <option key={s.id} value={s.id}>{s.title}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2">
                                {questions.filter(q => (selectedSessionFilter === "all" || q.sessionId === selectedSessionFilter) && (selectedStatusFilter === "all" || q.status === selectedStatusFilter)).length === 0 && (
                                    <div className="text-center py-8 text-gray-500 font-mono">No questions found.</div>
                                )}
                                {questions.filter(q => (selectedSessionFilter === "all" || q.sessionId === selectedSessionFilter) && (selectedStatusFilter === "all" || q.status === selectedStatusFilter)).map((q) => (
                                    <div key={q.id} className={`border rounded-lg p-5 transition-colors ${q.status === 'Approved' ? (q.isRead ? 'border-[#ea580c]/20 bg-black/40 opacity-60' : 'border-[#6dbe6d]/50 bg-[#6dbe6d]/10 shadow-[0_0_15px_rgba(109,190,109,0.15)]') : 'border-[#ea580c]/20 bg-black/40 hover:border-orange-500/30'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className={`font-bold ${q.status === 'Approved' && !q.isRead ? 'text-white text-xl' : 'text-gray-200'}`}>{q.userName} <span className="text-gray-500 text-sm font-normal">asked on {sessions.find(s => s.id === q.sessionId)?.title || q.sessionId}</span></span>
                                            <div className="flex items-center gap-2">
                                                {q.status === 'Approved' && (
                                                    <button
                                                        onClick={() => handleQuestionRead(q.id, !q.isRead)}
                                                        className={`text-xs px-2 py-1 rounded font-mono border transition-colors ${q.isRead ? 'bg-[#1a1208] text-gray-400 border-zinc-600 hover:bg-zinc-700' : 'bg-blue-500/20 text-blue-400 border-blue-500/40 hover:bg-blue-500/30'}`}
                                                    >
                                                        {q.isRead ? 'Mark Unread' : 'Mark Read'}
                                                    </button>
                                                )}
                                                <span className={`text-xs px-2 py-1 rounded font-mono ${q.status === 'Approved' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : q.status === 'Rejected' ? 'bg-[#ea580c]/10 text-[#ea580c] border border-red-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                                                    {q.status}
                                                </span>
                                            </div>
                                        </div>
                                        <p className={`${q.status === 'Approved' && !q.isRead ? 'text-white' : 'text-gray-300'} font-inter mt-3 text-lg`}>{q.text}</p>
                                        <div className="mt-4 flex gap-3">
                                            {q.status !== 'Approved' && (
                                                <button
                                                    onClick={() => handleQuestionStatus(q.id, 'Approved')}
                                                    className="text-sm px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded transition-colors"
                                                >
                                                    Approve
                                                </button>
                                            )}
                                            {q.status !== 'Rejected' && (
                                                <button
                                                    onClick={() => handleQuestionStatus(q.id, 'Rejected')}
                                                    className="text-sm px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-[#ea580c] rounded transition-colors"
                                                >
                                                    Reject
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Session Create Modal */}
            {isSessionModalOpen && (
                <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-[#111111] border border-[#ea580c]/30 rounded-xl w-full max-w-2xl shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-col max-h-full">
                        <div className="flex justify-between items-center p-6 border-b border-[#ea580c]/20 shrink-0">
                            <h3 className="text-2xl font-preandory text-[#ffcc00] neon-text-subtle">
                                {editingSessionId ? "Update Session" : "Transmit New Session"}
                            </h3>
                            <button onClick={() => {
                                setIsSessionModalOpen(false);
                                setEditingSessionId(null);
                                setImageFile(null);
                            }} className="text-gray-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <form id="session-form" onSubmit={handleSubmitSession} className="flex flex-col gap-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Session Title</label>
                                        <input required value={sessionFormData.title} onChange={e => setSessionFormData({ ...sessionFormData, title: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none focus:ring-1 focus:ring-[#ff4444] transition-colors" placeholder="e.g. HOW I BUILT BUFFER" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Speaker Name</label>
                                        <input required value={sessionFormData.speakerName} onChange={e => setSessionFormData({ ...sessionFormData, speakerName: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="e.g. SAM JOE" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Project Title</label>
                                        <input required value={sessionFormData.projectTitle} onChange={e => setSessionFormData({ ...sessionFormData, projectTitle: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="e.g. BUFFER" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Venue</label>
                                        <input required value={sessionFormData.venue} onChange={e => setSessionFormData({ ...sessionFormData, venue: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="e.g. BC304" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Date</label>
                                        <input required value={sessionFormData.date} onChange={e => setSessionFormData({ ...sessionFormData, date: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="e.g. 24/02/2026" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-mono text-gray-400">Time</label>
                                        <input required value={sessionFormData.time} onChange={e => setSessionFormData({ ...sessionFormData, time: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="e.g. 4:30PM - 5:30PM" />
                                    </div>
                                    <div className="flex flex-col gap-2 md:col-span-2">
                                        <label className="text-sm font-mono text-gray-400">Cover Image Upload (Optional)</label>
                                        <div className="flex items-center gap-4">
                                            {sessionFormData.imageUrl && !imageFile && (
                                                <div className="w-12 h-12 rounded bg-[#1a1208] overflow-hidden shrink-0">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src={sessionFormData.imageUrl} alt="Current cover" className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={e => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        setImageFile(e.target.files[0]);
                                                    }
                                                }}
                                                className="bg-black border border-[#ea580c]/20 rounded p-2 text-gray-300 w-full focus:border-[#ff4444] focus:outline-none transition-colors file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-[#ff4444]/20 file:text-[#ea580c] hover:file:bg-[#ff4444]/30"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 font-mono mt-1">Leaves existing image untouched if left blank.</p>
                                    </div>
                                    <div className="flex flex-col gap-2 md:col-span-2">
                                        <div className="flex items-center gap-3 bg-[#1a1208]/50 p-3 rounded border border-[#ea580c]/20">
                                            <input
                                                type="checkbox"
                                                id="isActive"
                                                checked={sessionFormData.isActive}
                                                onChange={e => setSessionFormData({ ...sessionFormData, isActive: e.target.checked })}
                                                className="w-4 h-4 accent-[#ff4444] cursor-pointer"
                                            />
                                            <label htmlFor="isActive" className="text-sm font-mono text-white cursor-pointer select-none">
                                                Session is Active <span className="text-gray-500 text-xs ml-2">(Uncheck to lock and prevent new questions)</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-mono text-gray-400">Project Description</label>
                                    <textarea required rows={2} value={sessionFormData.projectDescription} onChange={e => setSessionFormData({ ...sessionFormData, projectDescription: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="A brief description of the project" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-mono text-gray-400">Key Features (One per line)</label>
                                    <textarea required rows={4} value={sessionFormData.keyFeatures} onChange={e => setSessionFormData({ ...sessionFormData, keyFeatures: e.target.value })} className="bg-black border border-[#ea580c]/20 rounded p-2 text-white focus:border-[#ff4444] focus:outline-none transition-colors" placeholder="Feature 1&#10;Feature 2" />
                                </div>
                            </form>
                        </div>
                        <div className="p-6 border-t border-[#ea580c]/20 shrink-0 flex justify-end gap-4">
                            <button disabled={isUploading} onClick={() => {
                                setIsSessionModalOpen(false);
                                setEditingSessionId(null);
                                setImageFile(null);
                            }} className="px-6 py-2 text-gray-400 hover:text-white transition-colors font-mono disabled:opacity-50">CANCEL</button>
                            <button disabled={isUploading} type="submit" form="session-form" className="px-8 py-2 bg-[#ff4444] hover:bg-[#ff5555] text-white rounded font-mono font-bold tracking-wider shadow-[0_0_15px_rgba(255,51,51,0.5)] transition-all disabled:opacity-50 flex items-center gap-2">
                                {isUploading ? "UPLOADING..." : (editingSessionId ? "SAVE CHANGES" : "INITIATE")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
