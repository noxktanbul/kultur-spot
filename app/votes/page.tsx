"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    collection,
    query,
    getDocs,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    increment,
    where,
    Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import FilmCard from "@/components/FilmCard";
import Countdown from "@/components/Countdown";

interface Film {
    id: string;
    title: string;
    year: string;
    director: string;
    posterUrl: string;
    voteCount: number;
}

function VotesContent() {
    const [films, setFilms] = useState<Film[]>([]);
    const [selectedFilm, setSelectedFilm] = useState<string | null>(null);
    const [previousVote, setPreviousVote] = useState<string | null>(null);
    const [deadline, setDeadline] = useState<Date | null>(null);
    const [expired, setExpired] = useState(false);
    const [loading, setLoading] = useState(true);
    const [voting, setVoting] = useState(false);
    const { pseudo } = useUserStore();

    const loadData = useCallback(async () => {
        try {
            // Load config for deadline
            const configSnap = await getDoc(doc(db, "config", "app"));
            if (configSnap.exists()) {
                const config = configSnap.data();
                if (config.voteDeadline) {
                    const dl =
                        config.voteDeadline instanceof Timestamp
                            ? config.voteDeadline.toDate()
                            : new Date(config.voteDeadline);
                    setDeadline(dl);
                    if (dl.getTime() < Date.now()) {
                        setExpired(true);
                    }
                }
            }

            // Load films
            const filmsSnap = await getDocs(collection(db, "films"));
            const filmsData = filmsSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
            })) as Film[];
            setFilms(filmsData);

            // Load user's existing vote
            if (pseudo) {
                const votesQuery = query(
                    collection(db, "votes"),
                    where("pseudo", "==", pseudo)
                );
                const votesSnap = await getDocs(votesQuery);
                if (!votesSnap.empty) {
                    const userVote = votesSnap.docs[0].data();
                    setSelectedFilm(userVote.filmId);
                    setPreviousVote(userVote.filmId);
                }
            }
        } catch (err) {
            console.error("Error loading data:", err);
        } finally {
            setLoading(false);
        }
    }, [pseudo]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleVote = async (filmId: string) => {
        if (expired || voting || !pseudo) return;

        setVoting(true);
        try {
            const voteDocId = `${pseudo}_vote`;

            // If changing vote, decrement old film
            if (previousVote && previousVote !== filmId) {
                await updateDoc(doc(db, "films", previousVote), {
                    voteCount: increment(-1),
                });
            }

            // Set vote document
            await setDoc(doc(db, "votes", voteDocId), {
                pseudo,
                filmId,
                updatedAt: new Date(),
            });

            // Increment new film vote count (only if not already voted for this film)
            if (previousVote !== filmId) {
                await updateDoc(doc(db, "films", filmId), {
                    voteCount: increment(1),
                });
            }

            setSelectedFilm(filmId);
            setPreviousVote(filmId);

            // Refresh films
            const filmsSnap = await getDocs(collection(db, "films"));
            const filmsData = filmsSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
            })) as Film[];
            setFilms(filmsData);
        } catch (err) {
            console.error("Error voting:", err);
        } finally {
            setVoting(false);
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

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="max-w-4xl mx-auto px-6 py-10">
                {/* Header */}
                <motion.div
                    className="mb-10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1
                        className="text-3xl md:text-4xl tracking-[0.15em] text-white mb-4"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        VOTES
                    </h1>
                    <Countdown
                        targetDate={deadline}
                        onExpire={() => setExpired(true)}
                    />
                </motion.div>

                {/* Films grid */}
                {films.length === 0 ? (
                    <motion.p
                        className="text-[#555] text-sm tracking-[0.05em] text-center py-20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        Aucun film en compétition pour le moment.
                    </motion.p>
                ) : (
                    <motion.div
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        {films.map((film) => (
                            <FilmCard
                                key={film.id}
                                id={film.id}
                                title={film.title}
                                year={film.year}
                                director={film.director}
                                posterUrl={film.posterUrl}
                                isSelected={selectedFilm === film.id}
                                onClick={() => handleVote(film.id)}
                                disabled={expired}
                            />
                        ))}
                    </motion.div>
                )}

                {/* Selected feedback */}
                {selectedFilm && (
                    <motion.p
                        className="text-center mt-8 text-[11px] tracking-[0.1em] text-[#555]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {expired
                            ? "Le vote est terminé."
                            : "Tu peux changer ton vote jusqu'à la fin du compte à rebours."}
                    </motion.p>
                )}
            </div>
        </div>
    );
}

export default function VotesPage() {
    return (
        <ProtectedRoute>
            <VotesContent />
        </ProtectedRoute>
    );
}
