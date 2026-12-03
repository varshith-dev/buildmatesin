"use client";

import React, { useState } from "react";
import { useCraftStore } from "@/lib/useCraftStore";
import { ArrowRightIcon } from "./Icons";

interface CraftLoginCardProps {
  title?: string;
  subtitle?: string;
  nextPath?: string | null;
  initialError?: string;
  onSuccess?: () => void;
}

export function CraftLoginCard({
  title = "Sign in to Craft",
  subtitle = "Use your builder profile to list surplus components, save items, and message sellers.",
  nextPath,
  initialError = "",
  onSuccess,
}: CraftLoginCardProps) {
  const { login, usingBackend, getGoogleAuthUrl } = useCraftStore();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCity = city.trim();

    if (mode === "register" && !trimmedName) {
      setError("Enter your name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (usingBackend && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setSubmitting(true);
    const result = await login({
      mode,
      name: trimmedName,
      email: trimmedEmail,
      password,
      city: trimmedCity || "Bengaluru, KA",
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    onSuccess?.();
  }

  return (
    <div className="mx-auto w-full max-w-md border border-[#DDE6E0] bg-white p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#102018]">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#455A4F]">{subtitle}</p>

      <button
        type="button"
        onClick={() => {
          const url = getGoogleAuthUrl(nextPath);
          if (!url) {
            setError("Google Sign-In requires the backend API URL.");
            return;
          }
          window.location.href = url;
        }}
        className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#DDE6E0] bg-white px-5 text-sm font-semibold text-[#102018] cursor-pointer"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.09A12 12 0 0 0 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4.01-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4.01 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        Sign in with Google
      </button>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#E4ECE7]" />
        <span className="text-xs font-medium text-[#687D72]">or</span>
        <span className="h-px flex-1 bg-[#E4ECE7]" />
      </div>

      {usingBackend ? (
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-full bg-[#F5F8F6] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`h-9 rounded-full text-xs font-semibold cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#102018]"
                : "text-[#455A4F]"
            }`}
          >
            Create account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`h-9 rounded-full text-xs font-semibold cursor-pointer ${
              mode === "login"
                ? "bg-white text-[#102018]"
                : "text-[#455A4F]"
            }`}
          >
            Sign in
          </button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {mode === "register" || !usingBackend ? (
          <div>
            <label
              htmlFor="craft-login-name"
              className="block text-xs font-medium text-[#102018]"
            >
              Your name
            </label>
            <input
              id="craft-login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
          </div>
        ) : null}

        <div>
          <label
            htmlFor="craft-login-email"
            className="block text-xs font-medium text-[#102018]"
          >
            Email address
          </label>
          <input
            id="craft-login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@hardwarelab.org"
            className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
          />
        </div>

        {usingBackend ? (
          <div>
            <label
              htmlFor="craft-login-password"
              className="block text-xs font-medium text-[#102018]"
            >
              Password
            </label>
            <input
              id="craft-login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
          </div>
        ) : null}

        {mode === "register" || !usingBackend ? (
          <div>
            <label
              htmlFor="craft-login-city"
              className="block text-xs font-medium text-[#102018]"
            >
              City (for local pickup)
            </label>
            <input
              id="craft-login-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bengaluru, KA"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-xs text-[#B91C1C]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Continue"}
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
