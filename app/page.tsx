"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

import Button from "@/components/Button";

export default function LoginPage() {
  const [pseudo, setPseudo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setPseudo: setStorePseudo, setAuthenticated } = useUserStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!pseudo.trim()) {
      setError("Entre ton pseudo.");
      return;
    }
    if (!password) {
      setError("Mot de passe requis.");
      return;
    }

    setLoading(true);

    try {
      // Check password against Firestore config
      const configRef = doc(db, "config", "app");
      const configSnap = await getDoc(configRef);

      if (!configSnap.exists()) {
        setError("Configuration introuvable.");
        setLoading(false);
        return;
      }

      const config = configSnap.data();

      if (password !== config.memberPassword) {
        setError("Accès refusé.");
        setLoading(false);
        return;
      }

      // Sign in anonymously
      await signInAnonymously(auth);

      // Store pseudo
      setStorePseudo(pseudo.trim());
      setAuthenticated(true);

      // Redirect to hub
      router.push("/hub");
    } catch (e: any) {
      console.error("Login error:", e);
      setError(e?.message || "Erreur de connexion détaillée dans la console.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative">
      <motion.div
        className="relative z-10 w-full max-w-sm flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        {/* Logo */}
        <motion.div
          className="mb-16 text-center"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
        >
          <h1 className="text-title text-5xl md:text-7xl">
            KULTUR
          </h1>
          <h1 className="text-title text-5xl md:text-7xl">
            SPOT
          </h1>
          <motion.div
            className="mt-3 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1, delay: 0.8 }}
          />
        </motion.div>

        {/* Form */}
        <motion.form
          onSubmit={handleLogin}
          className="w-full space-y-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
        >
          <div>
            <input
              id="pseudo-input"
              type="text"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              placeholder="PSEUDO"
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3.5 text-sm tracking-[0.1em] placeholder:text-[#555] focus:border-white/30 transition-colors duration-300 uppercase"
              autoComplete="off"
            />
          </div>

          <div>
            <input
              id="password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="MOT DE PASSE"
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#F0F0F0] px-4 py-3.5 text-sm tracking-[0.1em] placeholder:text-[#555] focus:border-white/30 transition-colors duration-300"
            />
          </div>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.p
                className="text-error text-xs tracking-[0.05em] text-center"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <Button
            id="login-button"
            type="submit"
            loading={loading}
            className="w-full mt-2"
          >
            Entrer
          </Button>
        </motion.form>

        {/* Tagline */}
        <motion.p
          className="mt-10 text-subtitle opacity-40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          Accès réservé
        </motion.p>
      </motion.div>
    </div>
  );
}
