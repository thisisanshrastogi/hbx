import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-center p-8">

      <div className="w-32 h-32 mb-8 mt-50 md:mt-0 relative flex items-center justify-center">
        <div className="absolute inset-0 bg-orange-500/20 rounded-full pointer-events-none" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt="HBX Microphone Logo"
          className="w-52 h-24 object-contain filter drop-shadow-[0_0_30px_rgba(255,204,0,1)] brightness-150 contrast-125 hue-rotate-[-10deg] sepia-[.6] mix-blend-screen opacity-90"
        />
      </div>

      <h1 className="text-4xl md:text-6xl font-preandory text-[#ffedb3] neon-text tracking-widest mb-4">
        WELCOME TO HBX
      </h1>

      <p className="text-xl text-[#ff5555] font-mono neon-text-subtle tracking-widest mb-8">
        SELECT A SESSION
      </p>

      <div className="max-w-md text-gray-400 font-inter text-sm md:text-base border border-zinc-700/50 bg-black/30 p-6 rounded-lg shadow-[inset_0_0_15px_rgba(0,0,0,0.5)]">
        Select a session from the SESSIONS panel on the left to view project details, learn about the speakers, and submit your questions.
      </div>
    </div>
  );
}
