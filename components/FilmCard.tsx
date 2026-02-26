"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface FilmCardProps {
    id: string;
    title: string;
    year: string;
    director: string;
    posterUrl: string;
    isSelected?: boolean;
    onClick?: () => void;
    voteCount?: number;
    showVotes?: boolean;
    disabled?: boolean;
}

export default function FilmCard({
    title,
    year,
    director,
    posterUrl,
    isSelected = false,
    onClick,
    voteCount,
    showVotes = false,
    disabled = false,
}: FilmCardProps) {
    return (
        <motion.div
            onClick={disabled ? undefined : onClick}
            className={`relative bg-[#1A1A1A] border overflow-hidden group cursor-pointer transition-all duration-300 ${isSelected
                    ? "border-white/60 shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                    : "border-[#2A2A2A] hover:border-white/20"
                } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            whileHover={disabled ? {} : { y: -2 }}
            whileTap={disabled ? {} : { scale: 0.98 }}
            layout
        >
            {/* Selected indicator */}
            {isSelected && (
                <motion.div
                    className="absolute top-3 right-3 z-10 w-6 h-6 bg-white flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                    <span className="text-black text-xs font-bold">✓</span>
                </motion.div>
            )}

            {/* Poster */}
            <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#111]">
                {posterUrl ? (
                    <Image
                        src={posterUrl}
                        alt={title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 33vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span className="text-[#333] text-4xl">🎬</span>
                    </div>
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-transparent to-transparent" />
            </div>

            {/* Info */}
            <div className="p-4">
                <h3
                    className="text-lg tracking-[0.1em] text-white leading-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    {title}
                </h3>
                <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[11px] text-[#666]">{year}</span>
                    <span className="text-[#333]">·</span>
                    <span className="text-[11px] text-[#555]">{director}</span>
                </div>

                {showVotes && voteCount !== undefined && (
                    <div className="mt-3 pt-3 border-t border-[#2A2A2A]">
                        <span className="text-[10px] tracking-[0.1em] text-[#555]">
                            {voteCount} vote{voteCount !== 1 ? "s" : ""}
                        </span>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
