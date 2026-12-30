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

const QUICK_CITIES = ["Hyderabad", "Bengaluru", "Pune", "Chennai", "Delhi"];

export function CraftLoginCard({
  title = "Sign in to Craft",
  subtitle = "Sign in or create your builder account.",
  nextPath,
  initialError = "",
  onSuccess,
}: CraftLoginCardProps) {
  const { login, usingBackend } = useCraftStore();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  function handleNextFromIdentity() {
    if (!name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!email.trim() || !email.trim().includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setStep(2);
  }

  function handleNextFromPassword() {
    if (usingBackend && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!usingBackend && password.length < 1) {
      setError("Enter a password.");
      return;
    }
    setError("");
    setStep(3);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (mode === "register") {
      if (step === 1) {
        handleNextFromIdentity();
        return;
      }
      if (step === 2) {
        handleNextFromPassword();
        return;
      }
      if (!city.trim()) {
        setError("Select or enter your city.");
        return;
      }
    } else {
      if (!email.trim() || !email.trim().includes("@")) {
        setError("Enter a valid email address.");
        return;
      }
      if (usingBackend && password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setError("");
    setSubmitting(true);
    const result = await login({
      mode,
      name: name.trim(),
      email: email.trim(),
      password,
      city: city.trim() || "Hyderabad",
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
      <p className="mt-1.5 text-sm text-[#455A4F]">{subtitle}</p>

      <button
        type="button"
        disabled={submitting}
        onClick={async () => {
          setSubmitting(true)
          const result=await login({mode:'google'})
          setSubmitting(false)
          if(result.ok) onSuccess?.()
          else setError(result.error||'Please retry.')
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

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-full bg-[#F5F8F6] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setStep(1);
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

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {mode === "register" ? (
          <>
            {step === 1 ? (
              <>
                <div>
                  <label
                    htmlFor="craft-login-name"
                    className="block text-xs font-medium text-[#102018]"
                  >
                    Name
                  </label>
                  <input
                    id="craft-login-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="craft-login-email"
                    className="block text-xs font-medium text-[#102018]"
                  >
                    Email
                  </label>
                  <input
                    id="craft-login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <div>
                <label
                  htmlFor="craft-login-password"
                  className="block text-xs font-medium text-[#102018]"
                >
                  Create password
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

            {step === 3 ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="craft-login-city"
                    className="block text-xs font-medium text-[#102018]"
                  >
                    City
                  </label>
                  <input
                    id="craft-login-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter your city"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_CITIES.map((c) => {
                    const selected = city.trim().toLowerCase() === c.toLowerCase();
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCity(c);
                          setError("");
                        }}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                          selected
                            ? "border-[#102018] bg-[#102018] text-white"
                            : "border-[#DDE6E0] bg-[#F7FAF8] text-[#102018]"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div>
              <label
                htmlFor="craft-signin-email"
                className="block text-xs font-medium text-[#102018]"
              >
                Email
              </label>
              <input
                id="craft-signin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="craft-signin-password"
                className="block text-xs font-medium text-[#102018]"
              >
                Password
              </label>
              <input
                id="craft-signin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
              />
            </div>
          </>
        )}

        {error ? (
          <p role="alert" className="text-xs text-[#B91C1C]">
            {error}
          </p>
        ) : null}

        <div className="flex items-center gap-2.5">
          {mode === "register" && step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((prev) => (prev === 3 ? 2 : 1));
              }}
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#DDE6E0] bg-white px-5 text-sm font-semibold text-[#102018] cursor-pointer"
            >
              Back
            </button>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Signing in..."
              : mode === "register" && step < 3
                ? "Next"
                : "Continue"}
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
