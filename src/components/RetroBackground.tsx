import MatrixRain from "./MatrixRain";

export default function RetroBackground() {
    return (
        <div className="fixed inset-0 z-0 overflow-hidden bg-[#0a0505]">
            {/* Matrix Rain */}
            <MatrixRain />

            {/* Grid overlay — oscilloscope / graph paper feel */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.04]"
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(255,51,51,0.5) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255,51,51,0.5) 1px, transparent 1px)
                    `,
                    backgroundSize: '60px 60px',
                }}
            />

            {/* Noise grain texture */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-overlay"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
                    backgroundSize: '128px 128px',
                    animation: 'noise 0.5s steps(8) infinite',
                }}
            />

            {/* CRT vignette — darker edges, slightly brighter center */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse at center, transparent 0%, transparent 40%, rgba(0,0,0,0.6) 80%, rgba(0,0,0,0.95) 100%)',
                }}
            />

            {/* Subtle warm center glow */}
            <div
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    background: 'radial-gradient(ellipse at center, rgba(255,51,51,0.15) 0%, transparent 60%)',
                }}
            />

            {/* Rolling scan ray */}
            <div className="scan-ray" />
        </div>
    );
}
