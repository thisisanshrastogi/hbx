export default function RetroBackground() {
    return (
        <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#050510]">
            {/* Sunburst Rays */}
            <div className="absolute inset-[-50%] w-[200%] h-[200%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none opacity-40">
                {[...Array(12)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute top-1/2 left-1/2 w-[300%] h-[15vw] origin-left -translate-y-1/2 mix-blend-screen"
                        style={{
                            transform: `rotate(${i * 30}deg)`,
                            background: `linear-gradient(90deg, transparent 0%, ${i % 3 === 0 ? 'rgba(255,51,51,0.4)' : i % 3 === 1 ? 'rgba(255,107,0,0.4)' : 'rgba(255,204,0,0.4)'
                                } 50%, transparent 100%)`
                        }}
                    />
                ))}
            </div>

            {/* Halftone dot pattern overlay */}
            <div
                className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay"
                style={{
                    backgroundImage: `radial-gradient(circle, #fff 10%, transparent 10%)`,
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 10px 10px'
                }}
            />

            {/* Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_100%)] opacity-80 pointer-events-none" />
        </div>
    );
}
