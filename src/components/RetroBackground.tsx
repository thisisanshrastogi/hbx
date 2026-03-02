import WarmParticles from "./WarmParticles";

export default function RetroBackground() {
    return (
        <div className="fixed inset-0 z-0 overflow-hidden" style={{ background: 'linear-gradient(160deg, #000000 0%, #111111 40%, #0f0b06 100%)' }}>

            {/* Floating warm particles — dust in studio light */}
            {/*     <WarmParticles /> */}

            {/* Warm radial glow — like a desk lamp in a studio */}
            <div
                className="absolute pointer-events-none"
                style={{
                    width: '120vw',
                    height: '120vh',
                    top: '-20%',
                    left: '-10%',
                    background: 'radial-gradient(ellipse at 30% 30%, rgba(255, 107, 0, 0.06) 0%, transparent 60%)',
                    animation: 'ambientGlow 8s ease-in-out infinite',
                }}
            />

            {/* Secondary warm glow — bottom right, breathing */}
            <div
                className="absolute pointer-events-none"
                style={{
                    width: '80vw',
                    height: '80vh',
                    bottom: '-10%',
                    right: '-10%',
                    background: 'radial-gradient(ellipse at 70% 70%, rgba(255, 51, 51, 0.04) 0%, transparent 60%)',
                    animation: 'ambientGlow 12s ease-in-out infinite reverse',
                }}
            />

            {/* Film grain texture */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.04] mix-blend-overlay"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`,
                    backgroundSize: '200px 200px',
                    animation: 'grain 0.8s steps(6) infinite',
                }}
            />

            {/* Subtle horizontal lines — old film */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.015]"
                style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, rgba(245, 234, 214, 0.4), transparent 1px, transparent 4px)',
                }}
            />

            {/* Vignette */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse at center, transparent 0%, transparent 50%, rgba(0,0,0,0.5) 90%, rgba(0,0,0,0.8) 100%)',
                }}
            />
        </div>
    );
}
