"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface CountdownProps {
    targetDate: Date | null;
    onExpire?: () => void;
}

export default function Countdown({ targetDate, onExpire }: CountdownProps) {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });
    const [expired, setExpired] = useState(false);

    useEffect(() => {
        if (!targetDate) return;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const target = new Date(targetDate).getTime();
            const diff = target - now;

            if (diff <= 0) {
                setExpired(true);
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                clearInterval(interval);
                onExpire?.();
                return;
            }

            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((diff % (1000 * 60)) / 1000),
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [targetDate, onExpire]);

    if (!targetDate) {
        return (
            <div className="text-[11px] tracking-[0.1em] text-[#555]">
                Pas de deadline définie
            </div>
        );
    }

    if (expired) {
        return (
            <motion.div
                className="text-[11px] tracking-[0.15em] text-[#8B0000] font-medium"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                VOTE TERMINÉ
            </motion.div>
        );
    }

    const pad = (n: number) => String(n).padStart(2, "0");

    return (
        <div className="flex items-center gap-3">
            <span className="text-[10px] tracking-[0.15em] text-[#555] uppercase">
                Fin dans
            </span>
            <div className="flex items-center gap-1">
                {timeLeft.days > 0 && (
                    <>
                        <TimeUnit value={pad(timeLeft.days)} label="J" />
                        <span className="text-[#333] text-xs">:</span>
                    </>
                )}
                <TimeUnit value={pad(timeLeft.hours)} label="H" />
                <span className="text-[#333] text-xs">:</span>
                <TimeUnit value={pad(timeLeft.minutes)} label="M" />
                <span className="text-[#333] text-xs">:</span>
                <TimeUnit value={pad(timeLeft.seconds)} label="S" />
            </div>
        </div>
    );
}

function TimeUnit({ value, label }: { value: string; label: string }) {
    return (
        <div className="flex items-baseline gap-0.5">
            <span
                className="text-white text-lg font-bold tracking-wider"
                style={{ fontFamily: "var(--font-display)" }}
            >
                {value}
            </span>
            <span className="text-[#444] text-[8px]">{label}</span>
        </div>
    );
}
