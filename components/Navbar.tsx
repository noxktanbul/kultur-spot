"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useUserStore } from "@/lib/store";

import Button from "./Button";

export default function Navbar() {
    const router = useRouter();
    const { pseudo, logout } = useUserStore();

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    return (
        <motion.nav
            className="sticky top-0 z-50 flex items-center justify-between px-6 h-[56px] border-b border-[#1A1A1A] bg-background/80 backdrop-blur-md"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <Link href="/hub">
                <h2
                    className="text-lg tracking-[0.15em] text-white hover:opacity-70 transition-opacity uppercase font-bold"
                    style={{ fontFamily: "var(--font-display)" }}
                >
                    KULTUR SPOT
                </h2>
            </Link>

            <div className="flex items-center gap-6">
                <span className="text-[11px] tracking-[0.2em] text-sublabel uppercase hide-mobile">
                    {pseudo}
                </span>
                <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="h-[36px] min-w-[80px]"
                >
                    Sortir
                </Button>
            </div>
        </motion.nav>
    );
}
