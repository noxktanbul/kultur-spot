"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";

import Button from "@/components/Button";

interface PropalFormProps {
    category: "club" | "movie";
    titleLabel: string;
    description: string;
    icon: string;
    pseudo: string;
}

function PropalForm({ category, titleLabel, description, icon, pseudo }: PropalFormProps) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !pseudo || submitting) return;

        setSubmitting(true);
        try {
            await addDoc(collection(db, "propals"), {
                pseudo,
                title: title.trim(),
                content: content.trim(),
                category,
                status: "new",
                createdAt: new Date(),
            });

            setSubmitted(true);
            setTitle("");
            setContent("");
            setTimeout(() => setSubmitted(false), 4000);
        } catch (err) {
            console.error(`Error submitting ${category} propal:`, err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
            <div className="p-6 border-b border-[#2A2A2A] flex items-center gap-4 bg-white/[0.02]">
                <span className="text-2xl">{icon}</span>
                <div>
                    <h2 className="text-xl text-white font-bold tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
                        {titleLabel}
                    </h2>
                    <p className="text-[11px] text-[#555] tracking-tight">{description}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="TITRE DE LA PROPAL"
                        className="w-full bg-[#0A0A0A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3.5 text-sm tracking-[0.1em] placeholder:text-[#333] focus:border-white/30 transition-colors duration-300 uppercase"
                        required
                    />
                </div>

                <div>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="DÉTAILS (OPTIONNEL)"
                        rows={3}
                        className="w-full bg-[#0A0A0A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3 text-sm tracking-wide placeholder:text-[#333] focus:border-white/30 transition-colors duration-300 resize-none uppercase"
                    />
                </div>

                <Button
                    type="submit"
                    loading={submitting}
                    disabled={!title.trim()}
                    className="w-full"
                >
                    Envoyer
                </Button>

                {submitted && (
                    <motion.p
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center text-[10px] text-white/40 tracking-widest uppercase mt-2"
                    >
                        ✓ Reçu par les admins
                    </motion.p>
                )}
            </form>
        </div>
    );
}

function PropalsContent() {
    const { pseudo } = useUserStore();

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <div className="max-w-2xl mx-auto px-6 py-12">
                {/* Header Section */}
                <motion.div
                    className="mb-14 text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-title text-5xl md:text-6xl mb-4">
                        Propals
                    </h1>
                    <div className="h-[1px] w-20 bg-white/20 mx-auto mb-6" />
                    <p className="text-subtitle max-w-sm mx-auto opacity-50">
                        Tes suggestions sont confidentielles et visibles uniquement par l'administration du club.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 gap-10">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <PropalForm
                            category="club"
                            icon="🏢"
                            titleLabel="Organisation du Club"
                            description="Événements, formats de soirée, ambiance, logistique..."
                            pseudo={pseudo || ""}
                        />
                    </motion.div>

                    <div className="relative py-4 flex items-center justify-center">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[#1A1A1A]"></div>
                        </div>
                        <span className="relative px-4 bg-background text-[10px] text-[#222] tracking-[0.5em] uppercase">OU</span>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <PropalForm
                            category="movie"
                            icon="🎬"
                            titleLabel="Suggestions Films"
                            description="Titres spécifiques que tu souhaiterais voir projetés..."
                            pseudo={pseudo || ""}
                        />
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default function PropalsPage() {
    return (
        <ProtectedRoute>
            <PropalsContent />
        </ProtectedRoute>
    );
}
