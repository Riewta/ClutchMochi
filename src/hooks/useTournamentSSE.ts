"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface MatchVotes {
  total: number;
  team1: number;
  team2: number;
  team1Pct: number;
  team2Pct: number;
}

export interface LiveMatch {
  id: string;
  round: number;
  matchNumber: number;
  team1Id: string | null;
  team2Id: string | null;
  winnerId: string | null;
  status: string;
  team1Score: number | null;
  team2Score: number | null;
  scheduledAt: string | null;
  votes: MatchVotes;
}

interface TournamentSSEState {
  matches: LiveMatch[];
  isConnected: boolean;
  champion: string | null;
  isCompleted: boolean;
}

/**
 * Hook สำหรับ subscribe ข้อมูล bracket แบบ real-time ผ่าน SSE
 *
 * @example
 * const { matches, isConnected } = useTournamentSSE(tournamentId)
 */
export function useTournamentSSE(tournamentId: string | null) {
  const [state, setState] = useState<TournamentSSEState>({
    matches: [],
    isConnected: false,
    champion: null,
    isCompleted: false,
  });

  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (!tournamentId) return;

    // ปิด connection เก่าก่อน
    esRef.current?.close();

    const es = new EventSource(`/api/sse/tournament/${tournamentId}`);
    esRef.current = es;

    es.addEventListener("open", () => {
      setState((s) => ({ ...s, isConnected: true }));
    });

    es.addEventListener("initial", (e) => {
      const data = JSON.parse(e.data);
      setState((s) => ({
        ...s,
        matches: data.matches,
        isConnected: true,
      }));
    });

    es.addEventListener("bracket_update", (e) => {
      const data = JSON.parse(e.data);
      setState((s) => ({ ...s, matches: data.matches }));
    });

    es.addEventListener("tournament_completed", (e) => {
      const data = JSON.parse(e.data);
      setState((s) => ({
        ...s,
        champion: data.champion,
        isCompleted: true,
      }));
    });

    es.addEventListener("error", () => {
      setState((s) => ({ ...s, isConnected: false }));
      // Auto reconnect หลัง 5 วินาที
      setTimeout(connect, 5_000);
    });
  }, [tournamentId]);

  useEffect(() => {
    connect();
    return () => esRef.current?.close();
  }, [connect]);

  return state;
}

/**
 * Hook สำหรับ subscribe vote % แบบ real-time
 */
export function usePredictionsSSE(matchIds: string[]) {
  const [voteData, setVoteData] = useState<Record<string, { team1Pct: number; team2Pct: number; total: number }>>({});
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!matchIds.length) return;

    const ids = matchIds.join(",");
    const es = new EventSource(`/api/sse/predictions?matchIds=${ids}`);
    esRef.current = es;

    es.addEventListener("open", () => setIsConnected(true));

    es.addEventListener("vote_update", (e) => {
      const data = JSON.parse(e.data) as Array<{
        matchId: string;
        votes: { total: number; team1Pct: number; team2Pct: number };
      }>;
      setVoteData(
        Object.fromEntries(data.map((d) => [d.matchId, d.votes]))
      );
    });

    es.addEventListener("error", () => setIsConnected(false));

    return () => es.close();
  }, [matchIds.join(",")]); // eslint-disable-line

  return { voteData, isConnected };
}
