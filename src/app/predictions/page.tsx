'use client';

import { useState } from 'react';
import { Target, TrendingUp, Lock, CheckCircle, XCircle, Trophy, Clock, Users, Gamepad2, ClipboardList, Medal } from 'lucide-react';
import GameFilterBar from '@/components/GameFilterBar';
import Reveal from '@/components/Reveal';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface Match {
  id: number;
  tournament: string;
  round: string;
  teamA: string;
  teamB: string;
  voteA: number;
  voteB: number;
  points: number;
  deadline: string;
  game: string;
}

interface PastPrediction {
  id: number;
  match: string;
  chosen: string;
  winner: string;
  correct: boolean;
  points: number;
}

interface Predictor {
  rank: number;
  username: string;
  correct: number;
  total: number;
  points: number;
  avatar: string;
}

const matches: Match[] = [
  { id: 1, tournament: 'VCT Pacific 2025', round: 'Playoffs - Upper Final', teamA: 'ZETA DIVISION', teamB: 'Paper Rex', voteA: 62, voteB: 38, points: 120, deadline: '2h 30m', game: 'VALORANT' },
  { id: 2, tournament: 'ESL Pro League S21', round: 'Group Stage - Day 3', teamA: 'Natus Vincere', teamB: 'FaZe Clan', voteA: 45, voteB: 55, points: 80, deadline: '5h 15m', game: 'CS2' },
  { id: 3, tournament: 'LCK Spring 2025', round: 'Week 6 - Match 2', teamA: 'T1', teamB: 'Gen.G', voteA: 71, voteB: 29, points: 100, deadline: '1d 2h', game: 'LoL' },
  { id: 4, tournament: 'The International 2025', round: 'Main Event - Bracket', teamA: 'Team Spirit', teamB: 'Tundra Esports', voteA: 58, voteB: 42, points: 200, deadline: '3h 45m', game: 'Dota 2' },
];

const pastPredictions: PastPrediction[] = [
  { id: 1, match: 'ZETA vs DRX — VCT Pacific', chosen: 'ZETA DIVISION', winner: 'ZETA DIVISION', correct: true, points: 120 },
  { id: 2, match: 'NaVi vs G2 — ESL Pro League', chosen: 'G2 Esports', winner: 'Natus Vincere', correct: false, points: 0 },
  { id: 3, match: 'T1 vs KT — LCK Spring', chosen: 'T1', winner: 'T1', correct: true, points: 100 },
  { id: 4, match: 'OG vs Liquid — ESL One', chosen: 'Team Liquid', winner: 'Team Liquid', correct: true, points: 80 },
  { id: 5, match: 'Fnatic vs NIP — Blast Premier', chosen: 'Fnatic', winner: 'NIP', correct: false, points: 0 },
];

const leaderboard: Predictor[] = [
  { rank: 1, username: 'MochiMaster99', correct: 47, total: 55, points: 4820, avatar: 'M' },
  { rank: 2, username: 'ProPickem_TH', correct: 43, total: 52, points: 4350, avatar: 'P' },
  { rank: 3, username: 'ESportsFan2025', correct: 41, total: 50, points: 4100, avatar: 'E' },
  { rank: 4, username: 'GamingGuru_BKK', correct: 38, total: 48, points: 3780, avatar: 'G' },
  { rank: 5, username: 'CrystalBall_TH', correct: 36, total: 46, points: 3560, avatar: 'C' },
  { rank: 6, username: 'NightOwlPicker', correct: 34, total: 45, points: 3320, avatar: 'N' },
  { rank: 7, username: 'VCT_Oracle', correct: 33, total: 44, points: 3200, avatar: 'V' },
  { rank: 8, username: 'ThaiEsportsKing', correct: 31, total: 43, points: 2980, avatar: 'T' },
  { rank: 9, username: 'PickemPro_CM', correct: 29, total: 42, points: 2740, avatar: 'P' },
  { rank: 10, username: 'riewta', correct: 27, total: 40, points: 2500, avatar: 'R' },
];

const gameColors: Record<string, string> = {
  'VALORANT': 'text-red-400 bg-red-900/20',
  'CS2': 'text-orange-400 bg-orange-900/20',
  'LoL': 'text-blue-400 bg-blue-900/20',
  'Dota 2': 'text-purple-400 bg-purple-900/20',
};

export default function PredictionsPage() {
  const { t } = useLanguage();
  const [selectedTeams, setSelectedTeams] = useState<Record<number, string>>({});
  const [activeSection, setActiveSection] = useState<'active' | 'history' | 'leaderboard'>('active');
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const SLUG_TO_NAME: Record<string, string> = {
    valorant: "VALORANT", cs2: "CS2", lol: "LoL", dota2: "Dota 2",
  };

  const totalCorrect = pastPredictions.filter((p) => p.correct).length;
  const totalPredictions = pastPredictions.length;

  const filteredMatches = selectedGame
    ? matches.filter((m) => m.game === SLUG_TO_NAME[selectedGame])
    : matches;

  const handleSelect = (matchId: number, team: string) => {
    setSelectedTeams((prev) => ({
      ...prev,
      [matchId]: prev[matchId] === team ? '' : team,
    }));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
              <Target className="w-8 h-8" />
              {t('predictions.title')}
            </h1>
            <p className="text-gray-400 mt-1">{t('predictions.subtitle')}</p>
          </div>
          <div className="card flex items-center gap-2 sm:gap-4">
            <div className="text-center flex-1">
              <div className="text-xl sm:text-2xl font-bold text-green-400">{totalCorrect}/{totalPredictions}</div>
              <div className="text-xs text-gray-400">{t('predictions.correct')}</div>
            </div>
            <div className="w-px h-10 bg-gray-700 flex-shrink-0" />
            <div className="text-center flex-1">
              <div className="text-xl sm:text-2xl font-bold text-violet-400">
                {totalPredictions > 0 ? Math.round((totalCorrect / totalPredictions) * 100) : 0}%
              </div>
              <div className="text-xs text-gray-400">{t('predictions.accuracy')}</div>
            </div>
            <div className="w-px h-10 bg-gray-700 flex-shrink-0" />
            <div className="text-center flex-1">
              <div className="text-xl sm:text-2xl font-bold text-amber-400">2,500</div>
              <div className="text-xs text-gray-400">{t('predictions.pointsEarned')}</div>
            </div>
          </div>
        </div>

        {/* Game Filter */}
        <GameFilterBar
          selectedGame={selectedGame}
          onSelect={setSelectedGame}
          showAll
        />

        {/* Section Tabs */}
        <div className="flex gap-2 border-b border-gray-800 pb-2">
          {(['active', 'history', 'leaderboard'] as const).map((sec) => (
            <button
              key={sec}
              onClick={() => setActiveSection(sec)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeSection === sec
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {sec === 'active' ? (
                <span className="inline-flex items-center gap-1.5"><Gamepad2 className="w-4 h-4" /> {t('predictions.tabActive')}</span>
              ) : sec === 'history' ? (
                <span className="inline-flex items-center gap-1.5"><ClipboardList className="w-4 h-4" /> {t('predictions.tabHistory')}</span>
              ) : (
                <span className="inline-flex items-center gap-1.5"><Trophy className="w-4 h-4" /> {t('predictions.tabLeaderboard')}</span>
              )}
            </button>
          ))}
        </div>

        {/* Active Matches */}
        {activeSection === 'active' && (
          <div className="space-y-4">
            {filteredMatches.length === 0 && (
              <div className="card text-center text-gray-400 py-12">
                {t('predictions.noMatchesForGame')}
              </div>
            )}
            {filteredMatches.map((match, i) => {
              const selected = selectedTeams[match.id];
              return (
                <Reveal key={match.id} delay={i * 60} className="card space-y-4">
                  {/* Match Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${gameColors[match.game] ?? 'text-gray-400 bg-gray-800'}`}>
                        {match.game}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">{match.tournament}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{match.deadline}</span>
                      <span className="text-amber-400 font-bold">+{match.points} pts</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">{match.round}</div>

                  {/* Team Picker */}
                  <div className="grid grid-cols-2 gap-3">
                    {[match.teamA, match.teamB].map((team, idx) => {
                      const vote = idx === 0 ? match.voteA : match.voteB;
                      const isSelected = selected === team;
                      return (
                        <button
                          key={team}
                          onClick={() => handleSelect(match.id, team)}
                          className={`p-4 rounded-xl border-2 transition-all text-center ${
                            isSelected
                              ? 'border-violet-500 bg-violet-900/30 text-white'
                              : 'border-gray-700 bg-gray-800/50 text-gray-300 hover:border-gray-600'
                          }`}
                        >
                          <div className="font-bold text-sm">{team}</div>
                          <div className={`text-xs mt-1 ${isSelected ? 'text-violet-300' : 'text-gray-500'}`}>
                            {vote}% {t('predictions.votesLabel')}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Vote Bar */}
                  <div className="space-y-1">
                    <div className="flex text-xs text-gray-400 justify-between">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {t('predictions.communityVotes')}</span>
                      <span>{match.voteA}% vs {match.voteB}%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all"
                        style={{ width: `${match.voteA}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{match.teamA}</span>
                      <span>{match.teamB}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-3">
                    <button
                      disabled={!selected}
                      className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {selected ? `${t('predictions.confirmPrefix')} ${selected}` : t('predictions.selectTeamFirst')}
                    </button>
                    <button className="flex items-center gap-1 btn-secondary text-sm px-3">
                      <Lock className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-400 text-xs">{t('predictions.premiumAnalytics')}</span>
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* History */}
        {activeSection === 'history' && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold">{t('predictions.predictionHistory')}</h2>
            {pastPredictions.map((pred, i) => (
              <Reveal key={pred.id} delay={i * 50} className="card flex items-center gap-4">
                {pred.correct ? (
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{pred.match}</div>
                  <div className="text-xs text-gray-400">
                    {t('predictions.chosen')} <span className="text-gray-200">{pred.chosen}</span>
                    {' · '}{t('predictions.result')} <span className={pred.correct ? 'text-green-400' : 'text-red-400'}>{pred.winner}</span>
                  </div>
                </div>
                <div className={`text-right font-bold ${pred.correct ? 'text-amber-400' : 'text-gray-600'}`}>
                  {pred.correct ? `+${pred.points} pts` : '—'}
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {/* Leaderboard */}
        {activeSection === 'leaderboard' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Trophy className="text-amber-400 w-5 h-5" />
                {t('predictions.top10Predictors')}
              </h2>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {t('predictions.weeklyUpdate')}
              </span>
            </div>
            {leaderboard.map((p, i) => (
              <Reveal
                key={p.rank}
                delay={i * 40}
                className={`card flex items-center gap-4 transition-all ${
                  p.username === 'riewta' ? 'border-violet-600 bg-violet-900/10' : ''
                }`}
              >
                <div className={`w-8 flex items-center justify-center font-bold text-lg ${p.rank <= 3 ? 'text-amber-400' : 'text-gray-500'}`}>
                  {p.rank <= 3 ? <Medal className="w-5 h-5" /> : `#${p.rank}`}
                </div>
                <div className="w-9 h-9 rounded-full bg-violet-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {p.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm flex items-center gap-2">
                    {p.username}
                    {p.username === 'riewta' && <span className="text-xs text-violet-400">{t('predictions.you')}</span>}
                  </div>
                  <div className="text-xs text-gray-400">
                    {t('predictions.correct')} {p.correct}/{p.total} ({Math.round((p.correct / p.total) * 100)}%)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-400">{p.points.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">pts</div>
                </div>
              </Reveal>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
