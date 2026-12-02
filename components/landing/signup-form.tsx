"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const vakgebieden = [
  "Aannemer",
  "Badkamer specialist",
  "Behangers",
  "Dakdekker",
  "Domotica specialist",
  "Elektricien",
  "Gevelspecialist",
  "Glaszetter",
  "Hovenier",
  "Installatiebedrijf",
  "Isolatiebedrijf",
  "Keukenmonteur",
  "Klusbedrijf",
  "Kozijnspecialist",
  "Loodgieter",
  "Metselaar",
  "Ontwerper",
  "Schilder",
  "Schoonmaakbedrijf",
  "Sloopbedrijf",
  "Stoffeerder",
  "Stratenmaker",
  "Stukadoor",
  "Tegelzetter",
  "Timmerman",
  "Verhuisbedrijf",
  "Vloerspecialist",
  "Voertuig monteur",
  "Witgoed monteur",
] as const;

const fieldClass =
  "h-10 w-full rounded-[8px] border border-[#c8c4c1] bg-[#e7e3e0] px-3 text-[14px] text-[#111111] outline-none placeholder:text-[#8d8986] focus:border-[#8a8683]";

export function LandingSignupForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <div className="hero-rise hero-rise-delay-2 flex w-full items-center justify-center justify-self-stretch bg-[#02150d] bg-[radial-gradient(circle_at_center,#0b7a46_0%,#01502e_34%,#01311b_64%,#02150d_100%)] p-6 [color-scheme:light] sm:p-8 lg:aspect-square lg:p-10">
      <div className="w-full max-w-[420px] rounded-[12px] bg-[#dfdad6] px-5 py-5 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        {sent ? (
          <p className="py-10 text-center text-[14px] leading-6 text-[#111111]">
            Bedankt. We hebben je gegevens ontvangen en nemen contact met je op.
          </p>
        ) : (
          <form className="flex flex-col" onSubmit={onSubmit}>
            <div>
              <p className="text-[14px] font-semibold text-[#111111]">Naam</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input
                  name="voornaam"
                  type="text"
                  autoComplete="given-name"
                  required
                  aria-label="Voornaam"
                  placeholder="Voornaam"
                  className={fieldClass}
                />
                <div className="relative min-w-0">
                  <select
                    name="vakgebied"
                    required
                    defaultValue=""
                    aria-label="Vakgebied"
                    className={`${fieldClass} appearance-none truncate pr-8 text-[#8d8986] valid:text-[#111111]`}
                  >
                    <option value="" disabled>
                      Vakgebied
                    </option>
                    {vakgebieden.map((vak) => (
                      <option key={vak} value={vak}>
                        {vak}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-[#3a3836]"
                    strokeWidth={2}
                    aria-hidden
                  />
                </div>
              </div>
            </div>

            <label className="mt-4 text-[14px] font-semibold text-[#111111]">
              E-mailadres
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="E-mailadres"
                className={`mt-1.5 font-normal ${fieldClass}`}
              />
            </label>

            <label className="mt-4 text-[14px] font-semibold text-[#111111]">
              Telefoonnummer
              <input
                name="telefoon"
                type="tel"
                autoComplete="tel"
                required
                placeholder="Telefoonnummer"
                className={`mt-1.5 font-normal ${fieldClass}`}
              />
            </label>

            <button
              type="submit"
              className="mt-5 h-11 w-full rounded-[6px] bg-[#014023] text-[15px] font-semibold text-white transition-colors hover:bg-[#01351c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#014023]/40"
            >
              Sign up for free
            </button>

            <p className="mt-3 text-[12.5px] leading-[1.45] text-[#2a2826]">
              Door dit formulier te versturen bevestig ik dat ik het{" "}
              <Link href="/privacy" className="font-semibold text-[#111111] hover:underline">
                privacybeleid
              </Link>{" "}
              heb gelezen.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
