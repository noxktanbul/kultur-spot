"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

export default function AdminLoginPage() {
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { setAdmin, setAuthenticated } = useUserStore();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!password) return;

        setLoading(true);
        try {
            const configRef = doc(db, "config", "app");
            const configSnap = await getDoc(configRef);

            if (!configSnap.exists()) {
                setError("Configuration introuvable.");
                setLoading(false);
                return;
            }

            const config = configSnap.data();
            if (password.trim() !== config.adminPassword?.trim()) {
                console.error("Mot de passe saisi:", password, "Attendu:", config.adminPassword);
                setError("Accès refusé (mot de passe invalide).");
                setLoading(false);
                return;
            }

            setAdmin(true);
            setAuthenticated(true);
            router.push("/admin/dashboard");
        } catch {
            setError("Erreur de connexion.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6">
            <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#111111] to-[#0A0A0A]" />

            <motion.div
                className="relative z-10 w-full max-w-sm flex flex-col items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
            >
                <motion.div
                    className="mb-12 text-center"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <h1
                        className="text-4xl tracking-[0.15em] text-white"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        ADMIN
                    </h1>
                    <p className="text-[10px] tracking-[0.2em] text-[#444] mt-2 uppercase">
                        Kultur Spot — Panel
                    </p>
                </motion.div>

                <motion.form
                    onSubmit={handleLogin}
                    className="w-full space-y-4"
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                >
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="MOT DE PASSE ADMIN"
                        className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3.5 text-sm tracking-[0.1em] placeholder:text-[#555] focus:border-white/30 transition-colors duration-300"
                    />

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                className="text-[#8B0000] text-xs tracking-[0.05em] text-center"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                {error}
                            </motion.p>
                        )}
                    </AnimatePresence>

                    <motion.button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-white text-black py-3.5 text-sm tracking-[0.2em] font-semibold hover:bg-[#0A0A0A] hover:text-white hover:border-white border border-transparent hover:border-white transition-all duration-300 disabled:opacity-50"
                        style={{ fontFamily: "var(--font-display)" }}
                        whileTap={{ scale: 0.98 }}
                    >
                        {loading ? "..." : "ACCÉDER"}
                    </motion.button>
                </motion.form>
            </motion.div>
        </div>
    );
}
