"use client";

import { HistoryItem } from "@/lib/api";
import { TrashIcon, CloseIcon } from "@/components/Icons";

interface HistoryPanelProps {
  items: HistoryItem[];
  onSelect: (query: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function HistoryPanel({ items, onSelect, onClear, onClose }: HistoryPanelProps) {
  return (
    <div className="absolute right-0 top-0 h-full w-72 bg-[#12100c] border-l border-amber-900/22 flex flex-col z-50 shadow-2xl animate-slide-in">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-amber-900/18">
        <h3 className="font-display text-amber-200 font-semibold text-sm">History</h3>
        <div className="flex items-center gap-1">
          <button
            onClick={onClear}
            className="p-1.5 text-amber-800 hover:text-red-400 transition-colors rounded"
            title="Clear all history"
          >
            <TrashIcon />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-amber-800 hover:text-amber-300 transition-colors rounded"
            title="Close"
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {items.length === 0 ? (
          <p className="text-center text-amber-900 text-xs mt-10 italic">No history yet</p>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item.query)}
              className="w-full text-left px-3 py-2.5 rounded-lg border border-transparent hover:border-amber-900/30 hover:bg-amber-900/8 transition-all group"
            >
              <p className="text-xs text-amber-500/80 line-clamp-2 group-hover:text-amber-300 transition-colors leading-snug">
                {item.query}
              </p>
              <p className="text-[10px] text-amber-900/55 mt-0.5">
                {new Date(item.timestamp).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
