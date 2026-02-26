"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useUserStore } from "@/lib/store";
import ProtectedRoute from "@/components/ProtectedRoute";

const menuItems = [
    {
        id: "votes",
        title: "VOTES",
        subtitle: "Choisis le prochain film",
        path: "/votes",
        icon: "🎬",
    },
    {
        id: "retours",
        title: "RETOURS",
        subtitle: "Note la dernière séance",
        path: "/retours",
        icon: "⭐",
    },
    {
        id: "propals",
        title: "PROPALS",
        subtitle: "Suggère une idée",
        path: "/propals",
        icon: "💡",
    },
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.3,
        },
    },
};

const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { duration: 0.5, ease: "easeOut" as const },
    },
};

function HubContent() {
    const router = useRouter();
    const { pseudo, logout } = useUserStore();

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    return (
        <div className="min-h-screen flex flex-col px-6 py-10">
            {/* Header */}
            <motion.div
                className="flex items-center justify-between mb-16"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div>
                    <h2 className="text-xl tracking-[0.15em] text-white uppercase font-bold" style={{ fontFamily: "var(--font-display)" }}>
                        KULTUR SPOT
                    </h2>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-subtitle opacity-60">
                        {pseudo}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="text-[10px] tracking-[0.15em] text-sublabel hover:text-white transition-colors duration-300 uppercase border border-white/20 px-3 py-1.5"
                    >
                        Sortir
                    </button>
                </div>
            </motion.div>

            {/* Main content */}
            <div className="flex-1 flex items-center justify-center">
                <motion.div
                    className="w-full max-w-lg space-y-4"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {menuItems.map((item) => (
                        <motion.button
                            key={item.id}
                            id={`hub-${item.id}`}
                            variants={itemVariants}
                            onClick={() => router.push(item.path)}
                            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] min-h-[100px] flex items-center justify-between group hover:border-white/40 hover:bg-[#252525] transition-all duration-300 cursor-pointer overflow-hidden relative"
                            whileHover={{ x: 6 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="flex items-center gap-6 px-8 py-6">
                                <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all duration-300">
                                    {item.icon}
                                </span>
                                <div className="text-left">
                                    <h3
                                        className="text-2xl tracking-[0.1em] text-white font-bold leading-none uppercase"
                                        style={{ fontFamily: "var(--font-display)" }}
                                    >
                                        {item.title}
                                    </h3>
                                    <p className="text-[13px] tracking-[0.05em] text-[#666666] mt-2 font-medium">
                                        {item.subtitle}
                                    </p>
                                </div>
                            </div>
                            <div className="pr-8 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                                <span className="text-xl text-white">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                            </div>
                        </motion.button>
                    ))}
                </motion.div>
            </div>

            {/* Footer */}
            <motion.div
                className="text-center mt-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
            >
                <p className="text-subtitle opacity-20">
                    Confidentiel
                </p>
            </motion.div>
        </div>
    );
}

export default function HubPage() {
    return (
        <ProtectedRoute>
            <HubContent />
        </ProtectedRoute>
    );
}
