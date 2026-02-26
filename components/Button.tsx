"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface ButtonProps {
    children: ReactNode;
    onClick?: () => void;
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "outline" | "secondary";
    disabled?: boolean;
    loading?: boolean;
    className?: string;
    id?: string;
}

export default function Button({
    children,
    onClick,
    type = "button",
    variant = "primary",
    disabled = false,
    loading = false,
    className = "",
    id,
}: ButtonProps) {
    const baseStyles = "inline-flex items-center justify-center transition-all duration-300 font-semibold uppercase tracking-[0.1em]";

    const variants = {
        primary: "bg-white text-black hover:bg-black hover:text-white border border-transparent hover:border-white py-[14px] px-[32px] text-[14px] tracking-[3px]",
        outline: "bg-transparent text-white border border-white hover:bg-white hover:text-black py-[8px] px-[16px] text-[10px] tracking-[0.15em]",
        secondary: "bg-[#1A1A1A] text-white border border-[#2A2A2A] hover:border-white py-[12px] px-[24px] text-[12px] tracking-[0.1em]",
    };

    return (
        <motion.button
            id={id}
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseStyles} ${variants[variant]} ${disabled ? "opacity-30 cursor-not-allowed" : ""} ${className}`}
            whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
        >
            {loading ? (
                <motion.span
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    Chargement...
                </motion.span>
            ) : (
                children
            )}
        </motion.button>
    );
}
