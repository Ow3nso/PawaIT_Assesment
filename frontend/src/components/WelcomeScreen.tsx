"use client";

import { CompassIcon } from "@/components/Icons";

interface WelcomeScreenProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
}

export function WelcomeScreen({ suggestions, onSelect }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 animate-fade-in">
      <div className="w-14 h-14 text-amber-400/40 mb-5">
        <CompassIcon />
      </div>

      <h2 className="font-display text-[1.9rem] font-semibold text-amber-100 text-center mb-2 tracking-tight leading-tight">
        Where would you like to go?
      </h2>

      <p className="text-amber-800 text-center max-w-xs text-sm leading-relaxed mb-8">
        Ask me anything about travel — visas, destinations, documentation, routes, or safety.
        Specialised in Africa and beyond.
      </p>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2 justify-center max-w-lg">
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => onSelect(s)}
            className="suggestion-chip text-xs px-3 py-1.5 rounded-full border border-amber-900/30 text-amber-700"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
