import AmbientWaveform from "@/components/AmbientWaveform";

export default function Home() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-center px-4 pt-30">

      {/* Title */}
      <h1 className="font-preandory text-3xl sm:text-4xl md:text-5xl tracking-[0.25em] text-[#ff6b00] glow-orange mb-2 float-up-1">
        HOW I BUILT X
      </h1>

      <p className="text-xs sm:text-sm text-[#8c6e4a] tracking-[0.3em] mb-6 font-light uppercase float-up-2">
        Speaker Series · GDG IIIT Kottayam
      </p>

      {/* Ambient Waveform — live audio visualization */}
      <div className="w-full max-w-lg h-16 mb-6 float-up-3 opacity-80">
        <AmbientWaveform />
      </div>

      {/* Description card */}
      <div className="max-w-md w-full vintage-panel-inner p-5 text-left hover-lift float-up-4">
        <p className="text-[#b89870] text-sm leading-relaxed">
          Deep dives with student creators who&apos;ve built remarkable things.
          Select an episode to explore the project, and submit
          your questions.
        </p>
      </div>

      {/* Select prompt */}
      <p className="mt-8 text-[10px] text-[#8c6e4a]/40 tracking-[0.2em] float-up-5">
        ← SELECT AN EPISODE TO BEGIN
      </p>

    </div>
  );
}
