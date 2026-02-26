"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    collection,
    getDocs,
    doc,
    setDoc,
    deleteDoc,
    updateDoc,
    getDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";

interface Film {
    id: string;
    title: string;
    year: string;
    director: string;
    posterUrl: string;
    voteCount: number;
}

function AdminVotesContent() {
    const [films, setFilms] = useState<Film[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingFilm, setEditingFilm] = useState<Film | null>(null);
    const [deadline, setDeadline] = useState("");

    // Form state
    const [formTitle, setFormTitle] = useState("");
    const [formYear, setFormYear] = useState("");
    const [formDirector, setFormDirector] = useState("");
    const [formPosterUrl, setFormPosterUrl] = useState("");

    const loadData = useCallback(async () => {
        try {
            const filmsSnap = await getDocs(collection(db, "films"));
            const filmsData = filmsSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
            })) as Film[];
            setFilms(filmsData);

            const configSnap = await getDoc(doc(db, "config", "app"));
            if (configSnap.exists()) {
                const config = configSnap.data();
                if (config.voteDeadline) {
                    const dl = config.voteDeadline.toDate
                        ? config.voteDeadline.toDate()
                        : new Date(config.voteDeadline);
                    setDeadline(dl.toISOString().slice(0, 16));
                }
            }
        } catch (err) {
            console.error("Error loading films:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSaveFilm = async () => {
        if (!formTitle.trim()) return;

        try {
            const filmId = editingFilm
                ? editingFilm.id
                : `film_${Date.now()}`;
            await setDoc(doc(db, "films", filmId), {
                title: formTitle.trim(),
                year: formYear.trim(),
                director: formDirector.trim(),
                posterUrl: formPosterUrl.trim(),
                voteCount: editingFilm ? editingFilm.voteCount : 0,
            });

            resetForm();
            await loadData();
        } catch (err) {
            console.error("Error saving film:", err);
        }
    };

    const handleDeleteFilm = async (filmId: string) => {
        if (!confirm("Supprimer ce film ?")) return;
        try {
            await deleteDoc(doc(db, "films", filmId));
            await loadData();
        } catch (err) {
            console.error("Error deleting film:", err);
        }
    };

    const handleSetDeadline = async () => {
        if (!deadline) return;
        try {
            await updateDoc(doc(db, "config", "app"), {
                voteDeadline: new Date(deadline),
            });
        } catch (err) {
            console.error("Error setting deadline:", err);
        }
    };

    const handleResetVotes = async () => {
        if (!confirm("Remettre tous les votes à zéro ?")) return;
        try {
            // Reset vote counts
            for (const film of films) {
                await updateDoc(doc(db, "films", film.id), { voteCount: 0 });
            }
            // Delete all votes
            const votesSnap = await getDocs(collection(db, "votes"));
            for (const voteDoc of votesSnap.docs) {
                await deleteDoc(voteDoc.ref);
            }
            await loadData();
        } catch (err) {
            console.error("Error resetting votes:", err);
        }
    };

    const editFilm = (film: Film) => {
        setEditingFilm(film);
        setFormTitle(film.title);
        setFormYear(film.year);
        setFormDirector(film.director);
        setFormPosterUrl(film.posterUrl);
        setShowForm(true);
    };

    const resetForm = () => {
        setEditingFilm(null);
        setFormTitle("");
        setFormYear("");
        setFormDirector("");
        setFormPosterUrl("");
        setShowForm(false);
    };

    const totalVotes = films.reduce((sum, f) => sum + (f.voteCount || 0), 0);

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
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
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
                        GESTION VOTES
                    </h1>
                </div>
            </div>

            {/* Deadline config */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 mb-8 max-w-xl">
                <h3
                    className="text-sm tracking-[0.15em] text-white mb-4"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    DEADLINE DU VOTE
                </h3>
                <div className="flex gap-3">
                    <input
                        type="datetime-local"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="flex-1 bg-[#111] border border-[#2A2A2A] text-[#F0F0F0] px-3 py-2 text-sm focus:border-white/30 transition-colors"
                    />
                    <button
                        onClick={handleSetDeadline}
                        className="bg-white text-black px-4 py-2 text-xs tracking-[0.1em] hover:bg-[#0A0A0A] hover:text-white hover:border-white border border-transparent hover:border-white transition-all"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        DÉFINIR
                    </button>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                    className="bg-white text-black px-5 py-2.5 text-xs tracking-[0.15em] hover:bg-[#0A0A0A] hover:text-white border border-transparent hover:border-white transition-all"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    + AJOUTER UN FILM
                </button>
                <button
                    onClick={handleResetVotes}
                    className="bg-transparent text-[#555] px-5 py-2.5 text-xs tracking-[0.15em] border border-[#2A2A2A] hover:border-[#8B0000] hover:text-[#8B0000] transition-all"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    RESET VOTES
                </button>
            </div>

            {/* Film form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 mb-8 max-w-xl space-y-4"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        <h3
                            className="text-sm tracking-[0.15em] text-white"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            {editingFilm ? "MODIFIER LE FILM" : "NOUVEAU FILM"}
                        </h3>
                        <input
                            type="text"
                            value={formTitle}
                            onChange={(e) => setFormTitle(e.target.value)}
                            placeholder="Titre"
                            className="w-full bg-[#111] border border-[#2A2A2A] text-[#F0F0F0] px-3 py-2 text-sm focus:border-white/30 transition-colors"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                value={formYear}
                                onChange={(e) => setFormYear(e.target.value)}
                                placeholder="Année"
                                className="bg-[#111] border border-[#2A2A2A] text-[#F0F0F0] px-3 py-2 text-sm focus:border-white/30 transition-colors"
                            />
                            <input
                                type="text"
                                value={formDirector}
                                onChange={(e) => setFormDirector(e.target.value)}
                                placeholder="Réalisateur"
                                className="bg-[#111] border border-[#2A2A2A] text-[#F0F0F0] px-3 py-2 text-sm focus:border-white/30 transition-colors"
                            />
                        </div>
                        <input
                            type="url"
                            value={formPosterUrl}
                            onChange={(e) => setFormPosterUrl(e.target.value)}
                            placeholder="URL de l'affiche"
                            className="w-full bg-[#111] border border-[#2A2A2A] text-[#F0F0F0] px-3 py-2 text-sm focus:border-white/30 transition-colors"
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={handleSaveFilm}
                                className="bg-white text-black px-5 py-2 text-xs tracking-[0.1em] hover:bg-[#0A0A0A] hover:text-white border border-transparent hover:border-white transition-all"
                                style={{ fontFamily: "var(--font-display)" }}
                            >
                                SAUVEGARDER
                            </button>
                            <button
                                onClick={resetForm}
                                className="text-[#555] px-5 py-2 text-xs tracking-[0.1em] hover:text-white transition-colors"
                            >
                                Annuler
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Films list with results */}
            <div className="space-y-3 max-w-xl">
                {films.map((film) => {
                    const percentage =
                        totalVotes > 0
                            ? Math.round(((film.voteCount || 0) / totalVotes) * 100)
                            : 0;

                    return (
                        <motion.div
                            key={film.id}
                            className="bg-[#1A1A1A] border border-[#2A2A2A] p-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <h4
                                    className="text-base tracking-[0.1em] text-white"
                                    style={{ fontFamily: "var(--font-display)" }}
                                >
                                    {film.title}
                                </h4>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => editFilm(film)}
                                        className="text-[10px] tracking-[0.1em] text-[#555] hover:text-white transition-colors"
                                    >
                                        Modifier
                                    </button>
                                    <button
                                        onClick={() => handleDeleteFilm(film.id)}
                                        className="text-[10px] tracking-[0.1em] text-[#555] hover:text-[#8B0000] transition-colors"
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                            <p className="text-[11px] text-[#666] mb-3">
                                {film.year} · {film.director}
                            </p>

                            {/* Vote bar */}
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-[#111] overflow-hidden">
                                    <motion.div
                                        className="h-full bg-white"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${percentage}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                                <span className="text-[11px] text-[#888] w-20 text-right">
                                    {film.voteCount || 0} votes ({percentage}%)
                                </span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

export default function AdminVotesPage() {
    return (
        <ProtectedRoute adminOnly>
            <AdminVotesContent />
        </ProtectedRoute>
    );
}
