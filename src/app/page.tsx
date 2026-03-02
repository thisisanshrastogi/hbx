export default function Home() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-center px-4 fade-in">

      {/* ASCII Art Logo */}
      <pre className="text-[#ff3333] text-[8px] sm:text-[10px] md:text-xs leading-tight mb-6 glow-red select-none whitespace-pre font-mono tracking-widest">
        {`
 ██╗  ██╗ ██████╗ ██╗  ██╗
 ██║  ██║ ██╔══██╗╚██╗██╔╝
 ███████║ ██████╔╝ ╚███╔╝ 
 ██╔══██║ ██╔══██╗ ██╔██╗ 
 ██║  ██║ ██████╔╝██╔╝ ██╗
 ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝
`}
      </pre>

      {/* Subtitle */}
      <h1 className="text-lg sm:text-xl md:text-2xl text-[#ff6b00] glow-orange tracking-[0.3em] mb-2 font-light">
        HOW I BUILT X
      </h1>
      <p className="text-[10px] sm:text-xs text-gray-600 tracking-[0.2em] mb-8 max-w-sm">
        SPEAKER SERIES — GDG IIIT KOTTAYAM
      </p>

      {/* System Info Block */}
      <div className="max-w-lg w-full text-left font-mono text-[11px] sm:text-xs mb-8">
        <div className="border border-[#ff3333]/20 rounded bg-black/40 p-4 space-y-1.5">
          <div className="text-gray-600 mb-3 text-[10px] tracking-[0.15em]">── SYSTEM STATUS ──</div>

          <div className="flex justify-between">
            <span className="text-gray-500">TERMINAL</span>
            <span className="text-[#ff6b00]">ACTIVE <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ff6b00] pulse-dot ml-1 align-middle" /></span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">VERSION</span>
            <span className="text-[#ff3333]">v2.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">PROTOCOL</span>
            <span className="text-[#ffcc00]">ENCRYPTED</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">STATUS</span>
            <span className="text-gray-400">AWAITING INPUT...</span>
          </div>
        </div>
      </div>

      {/* Prompt */}
      <div className="flex items-center gap-2 text-sm sm:text-base">
        <span className="text-[#ff6b00]">$</span>
        <span className="text-[#ff3333] glow-red tracking-wider">SELECT A SESSION TO BEGIN</span>
        <span className="w-2 h-4 bg-[#ff3333] cursor-blink" />
      </div>

      <p className="text-[10px] text-gray-600 mt-4 tracking-wider">
        ← USE THE SESSIONS PANEL
      </p>

    </div>
  );
}
