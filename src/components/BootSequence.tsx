"use client";

import { useState, useEffect } from "react";

const bootLines = [
    { text: "> HBX TERMINAL v2.0", delay: 0 },
    { text: "> BIOS CHECK...                    [OK]", delay: 300 },
    { text: "> LOADING KERNEL MODULES...         [OK]", delay: 600 },
    { text: "> MOUNTING FILESYSTEM...            [OK]", delay: 900 },
    { text: "> ESTABLISHING SECURE UPLINK...     [OK]", delay: 1200 },
    { text: "> DECRYPTING SESSION DATABASE...    [OK]", delay: 1500 },
    { text: "> INITIALIZING DISPLAY DRIVER...    [OK]", delay: 1800 },
    { text: "", delay: 2100 },
    { text: "> SYSTEM READY. WELCOME, OPERATOR.", delay: 2200 },
];

export default function BootSequence({ children }: { children: React.ReactNode }) {
    const [booted, setBooted] = useState(false);
    const [visibleLines, setVisibleLines] = useState(0);
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        // Check if already booted this session
        if (typeof window !== "undefined" && sessionStorage.getItem("hbx-booted")) {
            setBooted(true);
            return;
        }

        bootLines.forEach((line, index) => {
            setTimeout(() => {
                setVisibleLines(index + 1);
            }, line.delay);
        });

        // Start fade out
        setTimeout(() => {
            setFadeOut(true);
        }, 3000);

        // Complete boot
        setTimeout(() => {
            setBooted(true);
            if (typeof window !== "undefined") {
                sessionStorage.setItem("hbx-booted", "true");
            }
        }, 3500);
    }, []);

    if (booted) return <>{children}</>;

    return (
        <div
            className={`fixed inset-0 z-[9999] bg-[#0a0505] flex items-center justify-center transition-opacity duration-500 ${fadeOut ? "opacity-0" : "opacity-100"}`}
        >
            {/* CRT curvature effect */}
            <div className="absolute inset-0 rounded-[50px] overflow-hidden pointer-events-none"
                style={{
                    boxShadow: 'inset 0 0 120px rgba(0,0,0,0.9), inset 0 0 60px rgba(0,0,0,0.5)',
                }}
            />

            <div className="font-mono text-sm sm:text-base max-w-2xl w-full px-8">
                {bootLines.slice(0, visibleLines).map((line, i) => (
                    <div
                        key={i}
                        className="mb-1 animate-[fadeIn_0.15s_ease-in]"
                        style={{
                            color: line.text.includes("[OK]")
                                ? "#ff6b00"
                                : line.text.includes("WELCOME")
                                    ? "#ffcc00"
                                    : "#ff3333",
                            textShadow: line.text.includes("WELCOME")
                                ? "0 0 10px rgba(255,204,0,0.8), 0 0 20px rgba(255,204,0,0.4)"
                                : "0 0 5px rgba(255,51,51,0.5)",
                        }}
                    >
                        {line.text}
                    </div>
                ))}

                {/* Blinking cursor */}
                {visibleLines > 0 && visibleLines < bootLines.length && (
                    <span className="inline-block w-2 h-4 bg-[#ff3333] animate-[blink_0.8s_step-end_infinite] ml-1" />
                )}
            </div>

            {/* Scanlines overlay */}
            <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                    background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)",
                }}
            />
        </div>
    );
}
