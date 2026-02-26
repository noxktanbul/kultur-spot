"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/lib/store";
import { motion } from "framer-motion";

interface ProtectedRouteProps {
    children: React.ReactNode;
    adminOnly?: boolean;
}

export default function ProtectedRoute({
    children,
    adminOnly = false,
}: ProtectedRouteProps) {
    const router = useRouter();
    const { isAuthenticated, isAdmin } = useUserStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        if (!isAuthenticated) {
            router.push("/");
            return;
        }

        if (adminOnly && !isAdmin) {
            router.push("/hub");
            return;
        }
    }, [isAuthenticated, isAdmin, adminOnly, mounted, router]);

    if (!mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    className="text-white/30 text-sm tracking-[0.2em]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    ...
                </motion.div>
            </div>
        );
    }

    if (!isAuthenticated) return null;
    if (adminOnly && !isAdmin) return null;

    return <>{children}</>;
}
