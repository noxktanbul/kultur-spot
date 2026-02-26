"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    collection,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    orderBy,
    query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";

interface Propal {
    id: string;
    pseudo: string;
    title: string;
    content: string;
    status: string;
    createdAt: Date;
}

const statusLabels: Record<string, string> = {
    new: "Nouvelle",
    read: "Lue",
    treated: "Traitée",
    archived: "Archivée",
};

const statusColors: Record<string, string> = {
    new: "text-white bg-white/10",
    read: "text-[#888] bg-[#888]/10",
    treated: "text-green-500 bg-green-500/10",
    archived: "text-[#555] bg-[#555]/10",
};

function AdminPropalsContent() {
    const [propals, setPropals] = useState<Propal[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState<"all" | "club" | "movie">("all");

    const loadData = useCallback(async () => {
        try {
            const propalsQuery = query(
                collection(db, "propals"),
                orderBy("createdAt", "desc")
            );
            const propalsSnap = await getDocs(propalsQuery);
            const propalsData = propalsSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                createdAt: d.data().createdAt?.toDate?.() || new Date(),
                category: d.data().category || "movie", // Default to movie for legacy data
            })) as (Propal & { category: string })[];
            setPropals(propalsData);
        } catch (err) {
            console.error("Error loading propals:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleStatusChange = async (propalId: string, newStatus: string) => {
        try {
            await updateDoc(doc(db, "propals", propalId), {
                status: newStatus,
            });
            await loadData();
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    const handleDelete = async (propalId: string) => {
        if (!confirm("Supprimer cette propal ?")) return;
        try {
            await deleteDoc(doc(db, "propals", propalId));
            await loadData();
        } catch (err) {
            console.error("Error deleting propal:", err);
        }
    };

    const filteredPropals = propals.filter((p) => {
        const matchesStatus = filter === "all" || p.status === filter;
        const matchesCategory = categoryFilter === "all" || (p as any).category === categoryFilter;
        return matchesStatus && matchesCategory;
    });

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
                    className="text-[#555] hover:text-white transition-colors text-[11px] tracking-widest uppercase border border-white/10 px-3 py-1.5"
                >
                    ← Retour
                </Link>
                <h1
                    className="text-2xl tracking-[0.15em] text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    PROPALS
                </h1>
                <span className="text-[11px] text-[#222] bg-white px-2 py-0.5 font-bold ml-2">
                    {filteredPropals.length}
                </span>
            </div>

            {/* Category Filter */}
            <div className="flex border-b border-[#1A1A1A] mb-6">
                {(["all", "club", "movie"] as const).map((c) => (
                    <button
                        key={c}
                        onClick={() => setCategoryFilter(c)}
                        className={`px-6 py-3 text-[11px] tracking-[0.2em] uppercase transition-all relative ${categoryFilter === c ? "text-white" : "text-[#444] hover:text-[#888]"}`}
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {c === "all" ? "Toutes" : c === "club" ? "Club" : "Movies"}
                        {categoryFilter === c && (
                            <motion.div layoutId="catTab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-white" />
                        )}
                    </button>
                ))}
            </div>

            {/* Status Filters */}
            <div className="flex gap-2 mb-10 flex-wrap">
                {["all", "new", "read", "treated", "archived"].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilter(s)}
                        className={`px-4 py-2 text-[10px] tracking-[0.1em] uppercase border transition-all ${filter === s
                            ? "bg-white text-black border-white"
                            : "bg-transparent text-[#444] border-white/10 hover:border-white/30"
                            }`}
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {s === "all" ? "Tous statuts" : statusLabels[s]}
                    </button>
                ))}
            </div>

            {/* Propals list */}
            <div className="space-y-3 max-w-2xl">
                {filteredPropals.length === 0 ? (
                    <p className="text-[#555] text-sm text-center py-10">
                        Aucune propal{filter !== "all" ? ` (${statusLabels[filter]})` : ""}.
                    </p>
                ) : (
                    filteredPropals.map((propal) => (
                        <motion.div
                            key={propal.id}
                            className="bg-[#1A1A1A] border border-[#2A2A2A] p-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h4
                                            className="text-base tracking-[0.1em] text-white"
                                            style={{ fontFamily: "var(--font-display)" }}
                                        >
                                            {propal.title}
                                        </h4>
                                        <span
                                            className={`text-[9px] tracking-[0.1em] px-2 py-0.5 uppercase ${statusColors[propal.status] || statusColors.new
                                                }`}
                                        >
                                            {statusLabels[propal.status] || propal.status}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-[#555]">
                                        par {propal.pseudo} ·{" "}
                                        {propal.createdAt.toLocaleDateString("fr-FR")}
                                    </span>
                                </div>

                                <button
                                    onClick={() => handleDelete(propal.id)}
                                    className="text-[10px] text-[#555] hover:text-[#8B0000] transition-colors ml-4"
                                >
                                    ✕
                                </button>
                            </div>

                            {propal.content && (
                                <p className="text-sm text-[#999] leading-relaxed mt-2 mb-3">
                                    {propal.content}
                                </p>
                            )}

                            {/* Status actions */}
                            <div className="flex gap-2 mt-3 pt-3 border-t border-[#222]">
                                {["read", "treated", "archived"].map((s) =>
                                    propal.status !== s ? (
                                        <button
                                            key={s}
                                            onClick={() => handleStatusChange(propal.id, s)}
                                            className="text-[9px] tracking-[0.05em] text-[#555] hover:text-white transition-colors uppercase"
                                        >
                                            {statusLabels[s]}
                                        </button>
                                    ) : null
                                )}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}

export default function AdminPropalsPage() {
    return (
        <ProtectedRoute adminOnly>
            <AdminPropalsContent />
        </ProtectedRoute>
    );
}
