"use client";

import { CompassIcon, PlusIcon, HistoryIcon } from "@/components/Icons";

interface HeaderProps {
  showNewChat: boolean;
  onNewChat: () => void;
  onToggleHistory: () => void;
}

export function Header({ showNewChat, onNewChat, onToggleHistory }: HeaderProps) {
  return (
    <header className="relative z-10 flex items-center justify-between px-5 py-3.5 border-b border-amber-900/18 bg-[#0f0d0a]/80 backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 text-amber-400/75">
          <CompassIcon />
        </div>
        <div>
          <h1 className="font-display text-amber-100 font-semibold text-[1.05rem] leading-none tracking-tight">
            SafariAI
          </h1>
          <p className="text-[10px] text-amber-800 leading-none mt-0.5 tracking-widest uppercase font-light">
            Travel Intelligence
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Live status badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/6 border border-amber-500/12">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[11px] text-amber-600 font-medium">Claude · Live stream</span>
        </div>

        {showNewChat && (
          <button
            onClick={onNewChat}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-amber-700 hover:text-amber-300 hover:bg-amber-900/18 transition-all text-xs"
          >
            <PlusIcon />
            <span className="hidden sm:inline">New</span>
          </button>
        )}

        <button
          onClick={onToggleHistory}
          className="p-2 rounded-lg text-amber-700 hover:text-amber-300 hover:bg-amber-900/18 transition-all"
          title="View history"
        >
          <HistoryIcon />
        </button>
      </div>
    </header>
  );
}
