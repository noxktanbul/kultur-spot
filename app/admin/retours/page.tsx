"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    collection,
    getDocs,
    doc,
    deleteDoc,
    updateDoc,
    getDoc,
    orderBy,
    query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";

interface Review {
    id: string;
    pseudo: string;
    filmId: string;
    note: number;
    comment: string;
    createdAt: Date;
}

function AdminRetoursContent() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [retoursActive, setRetoursActive] = useState(true);
    const [currentFilmTitle, setCurrentFilmTitle] = useState("");

    const loadData = useCallback(async () => {
        try {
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

            const configSnap = await getDoc(doc(db, "config", "app"));
            if (configSnap.exists()) {
                const config = configSnap.data();
                setRetoursActive(config.retoursActive !== false);

                if (config.currentFilmId) {
                    const filmSnap = await getDoc(
                        doc(db, "films", config.currentFilmId)
                    );
                    if (filmSnap.exists()) {
                        setCurrentFilmTitle(filmSnap.data().title || "");
                    }
                }
            }
        } catch (err) {
            console.error("Error loading reviews:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const toggleModule = async () => {
        try {
            await updateDoc(doc(db, "config", "app"), {
                retoursActive: !retoursActive,
            });
            setRetoursActive(!retoursActive);
        } catch (err) {
            console.error("Error toggling module:", err);
        }
    };

    const handleDeleteReview = async (reviewId: string) => {
        if (!confirm("Supprimer ce retour ?")) return;
        try {
            await deleteDoc(doc(db, "reviews", reviewId));
            await loadData();
        } catch (err) {
            console.error("Error deleting review:", err);
        }
    };

    const avgNote =
        reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + r.note, 0) / reviews.length).toFixed(
                1
            )
            : "—";

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.span
                    className="text-white/30 tracking-[0.2em]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    CHARGEMENT...
                </motion.span>
            </div>
        );
    }

    return (
        <div className="min-h-screen px-6 py-10">
            {/* Header */}
            <div className="flex items-center gap-4 mb-10">
                <Link
                    href="/admin/dashboard"
                    className="text-[#555] hover:text-white transition-colors text-sm"
                >
                    ← Retour
                </Link>
                <h1
                    className="text-2xl tracking-[0.15em] text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    MODÉRATION RETOURS
                </h1>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                    onClick={toggleModule}
                    className={`px-5 py-2.5 text-xs tracking-[0.15em] border transition-all ${retoursActive
                            ? "bg-white text-black border-white hover:bg-transparent hover:text-white"
                            : "bg-transparent text-[#555] border-[#2A2A2A] hover:border-white hover:text-white"
                        }`}
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    {retoursActive ? "MODULE ACTIF ✓" : "MODULE DÉSACTIVÉ"}
                </button>

                {currentFilmTitle && (
                    <span className="text-[11px] text-[#555] tracking-[0.05em]">
                        Film en cours : <span className="text-white">{currentFilmTitle}</span>
                    </span>
                )}
            </div>

            {/* Stats */}
            <div className="flex gap-6 mb-10">
                <div className="bg-[#1A1A1A] border border-[#2A2A2A] px-5 py-4 text-center">
                    <p
                        className="text-2xl text-white font-bold"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {reviews.length}
                    </p>
                    <p className="text-[9px] tracking-[0.1em] text-[#555] uppercase mt-1">
                        Retours
                    </p>
                </div>
                <div className="bg-[#1A1A1A] border border-[#2A2A2A] px-5 py-4 text-center">
                    <p
                        className="text-2xl text-white font-bold"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {avgNote}
                    </p>
                    <p className="text-[9px] tracking-[0.1em] text-[#555] uppercase mt-1">
                        Moyenne /12
                    </p>
                </div>
            </div>

            {/* Reviews list */}
            <div className="space-y-3 max-w-2xl">
                {reviews.length === 0 ? (
                    <p className="text-[#555] text-sm text-center py-10">
                        Aucun retour soumis.
                    </p>
                ) : (
                    reviews.map((review) => (
                        <motion.div
                            key={review.id}
                            className="bg-[#1A1A1A] border border-[#2A2A2A] p-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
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
                                <button
                                    onClick={() => handleDeleteReview(review.id)}
                                    className="text-[10px] tracking-[0.1em] text-[#555] hover:text-[#8B0000] transition-colors"
                                >
                                    Supprimer
                                </button>
                            </div>
                            {review.comment && (
                                <p className="text-sm text-[#999] leading-relaxed">
                                    {review.comment}
                                </p>
                            )}
                            <p className="text-[9px] text-[#333] mt-2">
                                {review.createdAt.toLocaleDateString("fr-FR")}
                            </p>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}

export default function AdminRetoursPage() {
    return (
        <ProtectedRoute adminOnly>
            <AdminRetoursContent />
        </ProtectedRoute>
    );
}
