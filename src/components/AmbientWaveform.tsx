"use client";

import { useEffect, useRef } from "react";

export default function AmbientWaveform() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;
        let time = 0;

        const resize = () => {
            canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            canvas.height = canvas.offsetHeight * window.devicePixelRatio;
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        };
        resize();
        window.addEventListener("resize", resize);

        const draw = () => {
            const w = canvas.offsetWidth;
            const h = canvas.offsetHeight;
            ctx.clearRect(0, 0, w, h);

            time += 0.015;

            // Draw multiple layered waveforms
            const waves = [
                { amplitude: h * 0.25, frequency: 0.008, speed: 1.0, color: "rgba(255, 51, 51, 0.25)", lineWidth: 1.5 },
                { amplitude: h * 0.18, frequency: 0.012, speed: 1.4, color: "rgba(255, 107, 0, 0.2)", lineWidth: 1 },
                { amplitude: h * 0.12, frequency: 0.02, speed: 0.7, color: "rgba(212, 148, 58, 0.15)", lineWidth: 1 },
            ];

            for (const wave of waves) {
                ctx.beginPath();
                ctx.lineWidth = wave.lineWidth;
                ctx.strokeStyle = wave.color;

                for (let x = 0; x <= w; x += 2) {
                    const y = h / 2 +
                        Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude *
                        Math.sin(x * 0.003 + time * 0.3) * // amplitude modulation
                        (0.3 + 0.7 * Math.sin(time * 0.2 + x * 0.001)); // breathing

                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }

            // Center glow line (like the "active" signal)
            ctx.beginPath();
            ctx.lineWidth = 0.5;
            ctx.strokeStyle = "rgba(255, 107, 0, 0.06)";
            ctx.moveTo(0, h / 2);
            ctx.lineTo(w, h / 2);
            ctx.stroke();

            animId = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="w-full h-full"
            style={{ display: "block" }}
        />
    );
}
