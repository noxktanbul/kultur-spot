"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";

interface Stats {
    totalVotes: number;
    totalReviews: number;
    totalPropals: number;
    totalFilms: number;
}

const adminMenuItems = [
    {
        id: "votes",
        title: "VOTES",
        subtitle: "Gérer les films et les votes",
        path: "/admin/votes",
        icon: "🎬",
    },
    {
        id: "retours",
        title: "RETOURS",
        subtitle: "Modérer les commentaires",
        path: "/admin/retours",
        icon: "⭐",
    },
    {
        id: "propals",
        title: "PROPALS",
        subtitle: "Voir les suggestions",
        path: "/admin/propals",
        icon: "💡",
    },
];

function DashboardContent() {
    const router = useRouter();
    const [stats, setStats] = useState<Stats>({
        totalVotes: 0,
        totalReviews: 0,
        totalPropals: 0,
        totalFilms: 0,
    });

    useEffect(() => {
        const loadStats = async () => {
            try {
                const [votesSnap, reviewsSnap, propalsSnap, filmsSnap] =
                    await Promise.all([
                        getDocs(collection(db, "votes")),
                        getDocs(collection(db, "reviews")),
                        getDocs(collection(db, "propals")),
                        getDocs(collection(db, "films")),
                    ]);

                setStats({
                    totalVotes: votesSnap.size,
                    totalReviews: reviewsSnap.size,
                    totalPropals: propalsSnap.size,
                    totalFilms: filmsSnap.size,
                });
            } catch (err) {
                console.error("Error loading stats:", err);
            }
        };
        loadStats();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("isAdmin");
        localStorage.removeItem("isAuthenticated");
        router.push("/admin");
    };

    return (
        <div className="min-h-screen px-6 py-10">
            {/* Header */}
            <motion.div
                className="flex items-center justify-between mb-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div>
                    <h1
                        className="text-2xl tracking-[0.15em] text-white"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        ADMIN PANEL
                    </h1>
                    <p className="text-[10px] tracking-[0.2em] text-[#444] mt-1 uppercase">
                        Kultur Spot
                    </p>
                </div>
                <button
                    onClick={handleLogout}
                    className="text-[10px] tracking-[0.15em] text-[#444] hover:text-white transition-colors uppercase"
                >
                    Déconnexion
                </button>
            </motion.div>

            {/* Stats */}
            <motion.div
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                {[
                    { label: "Films", value: stats.totalFilms },
                    { label: "Votes", value: stats.totalVotes },
                    { label: "Retours", value: stats.totalReviews },
                    { label: "Propals", value: stats.totalPropals },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-[#1A1A1A] border border-[#2A2A2A] h-[100px] flex flex-col items-center justify-center group hover:border-white/20 transition-all duration-300"
                    >
                        <p
                            className={`text-4xl font-bold leading-none ${stat.value > 0 ? "text-white" : "text-[#444]"}`}
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            {stat.value}
                        </p>
                        <p className="text-[11px] tracking-[0.2em] text-[#555] mt-2 uppercase font-medium">
                            {stat.label}
                        </p>
                    </div>
                ))}
            </motion.div>

            {/* Navigation */}
            <motion.div
                className="max-w-lg mx-auto space-y-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                {adminMenuItems.map((item) => (
                    <motion.button
                        key={item.id}
                        onClick={() => router.push(item.path)}
                        className="w-full bg-[#1A1A1A] border border-[#2A2A2A] min-h-[90px] flex items-center justify-between group hover:border-white/40 hover:bg-[#252525] transition-all duration-300 cursor-pointer overflow-hidden relative"
                        whileHover={{ x: 6 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="flex items-center gap-6 px-8 py-5">
                            <span className="text-2xl filter grayscale group-hover:grayscale-0 transition-all duration-300">
                                {item.icon}
                            </span>
                            <div className="text-left">
                                <h3
                                    className="text-xl tracking-[0.1em] text-white font-bold leading-none uppercase"
                                    style={{ fontFamily: "var(--font-display)" }}
                                >
                                    {item.title}
                                </h3>
                                <div className="flex items-center gap-3 mt-2">
                                    <p className="text-[12px] tracking-[0.05em] text-[#666666] font-medium">
                                        {item.subtitle}
                                    </p>
                                    {/* Placeholder for pending badges which will be implemented in future sprints */}
                                    {item.id === "propals" && stats.totalPropals > 0 && (
                                        <span className="bg-white text-black text-[9px] px-1.5 py-0.5 font-bold tracking-tighter">
                                            {stats.totalPropals} NEW
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="pr-8 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                            <span className="text-lg text-white">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                        </div>
                    </motion.button>
                ))}
            </motion.div>
        </div>
    );
}

export default function AdminDashboardPage() {
    return (
        <ProtectedRoute adminOnly>
            <DashboardContent />
        </ProtectedRoute>
    );
}
