"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    collection,
    query,
    getDocs,
    doc,
    getDoc,
    setDoc,
    where,
    orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import Image from "next/image";

interface Review {
    id: string;
    pseudo: string;
    filmId: string;
    note: number;
    comment: string;
    createdAt: Date;
}

function RetoursContent() {
    const [currentFilm, setCurrentFilm] = useState<{
        id: string;
        title: string;
        posterUrl: string;
    } | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [note, setNote] = useState<number>(6);
    const [comment, setComment] = useState("");
    const [hasReviewed, setHasReviewed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [moduleActive, setModuleActive] = useState(true);
    const { pseudo } = useUserStore();

    const loadData = useCallback(async () => {
        try {
            // Load config
            const configSnap = await getDoc(doc(db, "config", "app"));
            if (configSnap.exists()) {
                const config = configSnap.data();
                setModuleActive(config.retoursActive !== false);

                if (config.currentFilmId) {
                    // Load current film
                    const filmSnap = await getDoc(
                        doc(db, "films", config.currentFilmId)
                    );
                    if (filmSnap.exists()) {
                        setCurrentFilm({
                            id: filmSnap.id,
                            ...filmSnap.data(),
                        } as { id: string; title: string; posterUrl: string });
                    }
                }
            }

            // Load reviews
            const reviewsQuery = query(
                collection(db, "reviews"),
                orderBy("createdAt", "desc")
            );
            const reviewsSnap = await getDocs(reviewsQuery);
            const reviewsData = reviewsSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                createdAt: d.data().createdAt?.toDate?.() || new Date(),
            })) as Review[];
            setReviews(reviewsData);

            // Check if user already reviewed
            if (pseudo) {
                const userReviewQuery = query(
                    collection(db, "reviews"),
                    where("pseudo", "==", pseudo)
                );
                const userReviewSnap = await getDocs(userReviewQuery);
                if (!userReviewSnap.empty) {
                    setHasReviewed(true);
                }
            }
        } catch (err) {
            console.error("Error loading retours:", err);
        } finally {
            setLoading(false);
        }
    }, [pseudo]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pseudo || !currentFilm || hasReviewed || submitting) return;

        setSubmitting(true);
        try {
            const reviewId = `${pseudo}_${currentFilm.id}`;
            await setDoc(doc(db, "reviews", reviewId), {
                pseudo,
                filmId: currentFilm.id,
                note,
                comment: comment.trim(),
                createdAt: new Date(),
            });

            setHasReviewed(true);

            // Refresh reviews
            await loadData();
        } catch (err) {
            console.error("Error submitting review:", err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    className="text-white/30 text-sm tracking-[0.2em]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    CHARGEMENT...
                </motion.div>
            </div>
        );
    }

    if (!moduleActive) {
        return (
            <div className="min-h-screen">
                <Navbar />
                <div className="flex items-center justify-center py-20">
                    <p className="text-[#555] text-sm tracking-[0.05em]">
                        Les retours ne sont pas ouverts pour le moment.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="max-w-2xl mx-auto px-6 py-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1
                        className="text-3xl md:text-4xl tracking-[0.15em] text-white mb-8"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        RETOURS
                    </h1>
                </motion.div>

                {/* Current film */}
                {currentFilm && (
                    <motion.div
                        className="flex items-center gap-5 mb-10 p-5 bg-[#1A1A1A] border border-[#2A2A2A]"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                    >
                        <div className="relative w-20 h-28 flex-shrink-0 bg-[#111] overflow-hidden">
                            {currentFilm.posterUrl ? (
                                <Image
                                    src={currentFilm.posterUrl}
                                    alt={currentFilm.title}
                                    fill
                                    className="object-cover"
                                    sizes="80px"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-2xl text-[#333]">
                                    🎬
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-[10px] tracking-[0.15em] text-[#555] mb-1 uppercase">
                                Dernière séance
                            </p>
                            <h2
                                className="text-xl tracking-[0.1em] text-white"
                                style={{ fontFamily: "var(--font-display)" }}
                            >
                                {currentFilm.title}
                            </h2>
                        </div>
                    </motion.div>
                )}

                {/* Review form */}
                {!hasReviewed ? (
                    <motion.form
                        onSubmit={handleSubmit}
                        className="space-y-6 mb-12"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                    >
                        {/* Note selector */}
                        <div>
                            <label className="text-[10px] tracking-[0.15em] text-[#555] uppercase block mb-3">
                                Ta note
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="range"
                                    min="0"
                                    max="12"
                                    value={note}
                                    onChange={(e) => setNote(Number(e.target.value))}
                                    className="flex-1 h-1 bg-[#2A2A2A] appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer"
                                />
                                <span
                                    className="text-2xl text-white w-12 text-center font-bold"
                                    style={{ fontFamily: "var(--font-display)" }}
                                >
                                    {note}
                                </span>
                                <span className="text-[#555] text-xs">/12</span>
                            </div>
                        </div>

                        {/* Comment */}
                        <div>
                            <label className="text-[10px] tracking-[0.15em] text-[#555] uppercase block mb-3">
                                Ton avis
                            </label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Qu'est-ce que t'en as pensé ?"
                                rows={4}
                                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3 text-sm placeholder:text-[#444] focus:border-white/30 transition-colors duration-300 resize-none"
                                style={{ fontFamily: "var(--font-body)" }}
                            />
                        </div>

                        {/* Submit */}
                        <motion.button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-white text-black py-3 text-sm tracking-[0.2em] font-semibold hover:bg-[#0A0A0A] hover:text-white hover:border-white border border-transparent hover:border-white transition-all duration-300 disabled:opacity-50"
                            style={{ fontFamily: "var(--font-display)" }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {submitting ? "..." : "ENVOYER"}
                        </motion.button>
                    </motion.form>
                ) : (
                    <motion.div
                        className="text-center py-6 mb-12 border border-[#2A2A2A] bg-[#1A1A1A]"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <p className="text-[11px] tracking-[0.1em] text-[#555]">
                            ✓ Ton retour a été enregistré
                        </p>
                    </motion.div>
                )}

                {/* Reviews feed */}
                <div>
                    <h3
                        className="text-lg tracking-[0.15em] text-white mb-6"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        CE QU&apos;ILS EN PENSENT
                    </h3>

                    <AnimatePresence>
                        {reviews.length === 0 ? (
                            <p className="text-[#555] text-sm text-center py-10">
                                Aucun retour pour le moment.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {reviews.map((review, index) => (
                                    <motion.div
                                        key={review.id}
                                        className="bg-[#1A1A1A] border border-[#2A2A2A] p-4"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[11px] tracking-[0.1em] text-[#666]">
                                                {review.pseudo}
                                            </span>
                                            <span
                                                className="text-lg text-white font-bold"
                                                style={{ fontFamily: "var(--font-display)" }}
                                            >
                                                {review.note}
                                                <span className="text-[#555] text-xs">/12</span>
                                            </span>
                                        </div>
                                        {review.comment && (
                                            <p className="text-sm text-[#999] leading-relaxed">
                                                {review.comment}
                                            </p>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

export default function RetoursPage() {
    return (
        <ProtectedRoute>
            <RetoursContent />
        </ProtectedRoute>
    );
}
