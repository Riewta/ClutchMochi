"use client";

import { GAMES } from "@/lib/games";

interface GameFilterBarProps {
  selectedGame: string | null;
  onSelect: (slug: string | null) => void;
  showAll?: boolean;
}

export default function GameFilterBar({
  selectedGame,
  onSelect,
  showAll = false,
}: GameFilterBarProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {showAll && (
        <button
          onClick={() => onSelect(null)}
          className={`flex-shrink-0 flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border transition-all duration-200 ${
            selectedGame === null
              ? "bg-violet-600 border-violet-500 text-white font-semibold"
              : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
          }`}
        >
          ทั้งหมด
        </button>
      )}

      {GAMES.map((game) => {
        const isActive = selectedGame === game.slug;
        return (
          <button
            key={game.slug}
            onClick={() => onSelect(game.slug)}
            title={game.name}
            className={`flex-shrink-0 flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border transition-all duration-200 ${
              isActive
                ? "border-violet-500 text-white font-semibold"
                : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
            }`}
            style={isActive ? { backgroundColor: "rgba(124, 58, 237, 0.3)" } : undefined}
          >
            {game.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={game.iconUrl}
                alt=""
                className="w-4 h-4 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <game.icon className="w-3.5 h-3.5" />
            )}
            <span>{game.shortName}</span>
          </button>
        );
      })}
    </div>
  );
}
