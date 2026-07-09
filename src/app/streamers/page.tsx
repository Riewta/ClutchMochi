'use client';

import { useState } from 'react';
import {
  Radio,
  Youtube,
  Tv,
  Users,
  Eye,
  Heart,
  Star,
  ExternalLink,
  Gamepad2,
  Zap,
  BarChart3,
  Flower2,
  Mic,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import Reveal from '@/components/Reveal';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface Streamer {
  id: number;
  name: string;
  initial: string;
  color: string;
  game: string;
  isLive: boolean;
  viewers: number;
  followers: number;
  platform: 'twitch' | 'youtube';
  creatorCode: string;
  url: string;
  tags: string[];
}

interface ContentPost {
  id: number;
  author: string;
  thumbnail: LucideIcon;
  title: string;
  type: 'HIGHLIGHT' | 'GUIDE' | 'ARTICLE';
  views: number;
  likes: number;
  timeAgo: string;
}

const streamers: Streamer[] = [
  { id: 1, name: 'MochiPro_TH', initial: 'M', color: 'bg-violet-600', game: 'VALORANT', isLive: true, viewers: 3420, followers: 48500, platform: 'twitch', creatorCode: 'MOCHIPRO', url: 'https://twitch.tv', tags: ['Pro Play', 'IGL'] },
  { id: 2, name: 'NightOwl_Gaming', initial: 'N', color: 'bg-blue-600', game: 'CS2', isLive: true, viewers: 1820, followers: 32100, platform: 'twitch', creatorCode: 'NIGHTOWL', url: 'https://twitch.tv', tags: ['AWP', 'Clutch King'] },
  { id: 3, name: 'SakuraMochi', initial: 'S', color: 'bg-pink-600', game: 'League of Legends', isLive: false, viewers: 0, followers: 61200, platform: 'youtube', creatorCode: 'SAKURA', url: 'https://youtube.com', tags: ['Support', 'Educational'] },
  { id: 4, name: 'ClutchKing_99', initial: 'C', color: 'bg-amber-600', game: 'Dota 2', isLive: true, viewers: 5670, followers: 89300, platform: 'twitch', creatorCode: 'CLUTCH99', url: 'https://twitch.tv', tags: ['Carry', 'High MMR'] },
  { id: 5, name: 'VCT_Oracle_TH', initial: 'V', color: 'bg-red-600', game: 'VALORANT', isLive: false, viewers: 0, followers: 27800, platform: 'youtube', creatorCode: 'VCTORACLE', url: 'https://youtube.com', tags: ['Analysis', 'Coach'] },
  { id: 6, name: 'PixelWizard_BKK', initial: 'P', color: 'bg-green-600', game: 'CS2', isLive: true, viewers: 2130, followers: 41600, platform: 'twitch', creatorCode: 'PIXEL', url: 'https://twitch.tv', tags: ['Rifler', 'Entry Frag'] },
];

const contentPosts: ContentPost[] = [
  { id: 1, author: 'ClutchKing_99', thumbnail: Gamepad2, title: '5 วิธีเพิ่ม MMR ใน Dota 2 ด้วยฮีโร่ Carry', type: 'GUIDE', views: 45200, likes: 1830, timeAgo: '2 วันที่แล้ว' },
  { id: 2, author: 'MochiPro_TH', thumbnail: Zap, title: 'Highlight: Clutch 1v5 ใน VCT Pacific Playoffs', type: 'HIGHLIGHT', views: 128000, likes: 6700, timeAgo: '1 วันที่แล้ว' },
  { id: 3, author: 'VCT_Oracle_TH', thumbnail: BarChart3, title: 'วิเคราะห์ Meta Patch 10.10: ใครเก่งที่สุดใน VALORANT?', type: 'ARTICLE', views: 22400, likes: 940, timeAgo: '5 ชั่วโมงที่แล้ว' },
  { id: 4, author: 'SakuraMochi', thumbnail: Flower2, title: 'Support Macro Guide: วิธีรอด Late Game ทุกสถานการณ์', type: 'GUIDE', views: 31700, likes: 1420, timeAgo: '3 วันที่แล้ว' },
];

const typeColors: Record<string, string> = {
  HIGHLIGHT: 'bg-red-900/30 text-red-400 border border-red-700/50',
  GUIDE: 'bg-blue-900/30 text-blue-400 border border-blue-700/50',
  ARTICLE: 'bg-green-900/30 text-green-400 border border-green-700/50',
};

export default function StreamersPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [gameFilter, setGameFilter] = useState('All');
  const [liveOnly, setLiveOnly] = useState(false);

  const games = ['All', 'VALORANT', 'CS2', 'League of Legends', 'Dota 2'];

  const filtered = streamers.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.game.toLowerCase().includes(search.toLowerCase());
    const matchGame = gameFilter === 'All' || s.game === gameFilter;
    const matchLive = !liveOnly || s.isLive;
    return matchSearch && matchGame && matchLive;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <Tv className="w-8 h-8" />
            Streamer &amp; Creator Directory
          </h1>
          <p className="text-gray-400 mt-1">{t('streamers.subtitle')}</p>
        </div>

        {/* Filter Bar */}
        <div className="card space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder={t('streamers.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
            <button
              onClick={() => setLiveOnly(!liveOnly)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                liveOnly ? 'bg-red-600 border-red-500 text-white' : 'border-gray-700 text-gray-400 hover:border-red-500 hover:text-red-400'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${liveOnly ? 'bg-white animate-pulse' : 'bg-red-500'}`} />
              {t('streamers.liveOnly')}
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {games.map((g) => (
              <button
                key={g}
                onClick={() => setGameFilter(g)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  gameFilter === g ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Streamers */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Star className="text-amber-400 w-5 h-5" />
            {t('streamers.featuredStreamers')} ({filtered.length})
          </h2>
          {filtered.length === 0 ? (
            <div className="card text-center text-gray-400 py-12">{t('streamers.noStreamersFound')}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((streamer, i) => (
                <Reveal key={streamer.id} delay={(i % 3) * 60} className="card hover:border-gray-700 transition-all group space-y-3">
                  {/* Avatar + Status */}
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-full ${streamer.color} flex items-center justify-center font-bold text-xl flex-shrink-0`}>
                      {streamer.initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{streamer.name}</span>
                        {streamer.isLive && (
                          <span className="flex items-center gap-1 text-xs bg-red-600/20 text-red-400 border border-red-700/50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                            LIVE
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400">{streamer.game}</div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex gap-1 flex-wrap">
                    {streamer.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {streamer.followers.toLocaleString()} followers
                    </span>
                    {streamer.isLive && (
                      <span className="flex items-center gap-1 text-red-400">
                        <Eye className="w-3 h-3" />
                        {streamer.viewers.toLocaleString()} {t('streamers.watching')}
                      </span>
                    )}
                  </div>

                  {/* Creator Code */}
                  <div className="flex items-center gap-2 bg-amber-900/20 border border-amber-700/30 rounded-lg px-3 py-1.5">
                    <span className="text-xs text-gray-400">{t('streamers.creatorCode')}</span>
                    <span className="text-xs font-bold text-amber-400">{streamer.creatorCode}</span>
                  </div>

                  {/* Watch Button */}
                  <a
                    href={streamer.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                  >
                    {streamer.platform === 'twitch' ? (
                      <Radio className="w-4 h-4" />
                    ) : (
                      <Youtube className="w-4 h-4" />
                    )}
                    {t('streamers.watchStream')}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {/* Content Hub */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Youtube className="text-red-400 w-5 h-5" />
            Content Hub
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contentPosts.map((post, i) => (
              <Reveal key={post.id} delay={(i % 2) * 60} className="card hover:border-gray-700 transition-all cursor-pointer group">
                <div className="flex gap-4">
                  <div className="w-16 h-16 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
                    <post.thumbnail className="w-7 h-7 text-gray-300" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${typeColors[post.type]}`}>
                        {post.type}
                      </span>
                    </div>
                    <div className="font-semibold text-sm line-clamp-2 group-hover:text-violet-300 transition-colors">
                      {post.title}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>{post.author}</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{post.views.toLocaleString()}</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{post.likes.toLocaleString()}</span>
                      <span>{post.timeAgo}</span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Creator CTA */}
        <div className="card bg-gradient-to-r from-violet-900/40 to-cyan-900/20 border-violet-700/50 text-center space-y-4 py-8">
          <div className="flex justify-center text-violet-300">
            <Mic className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold">{t('streamers.registerCreator')}</h3>
          <p className="text-gray-400 max-w-md mx-auto text-sm leading-relaxed">
            {t('streamers.creatorCtaDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-300">
            {[
              t('streamers.creatorPerk1'),
              t('streamers.creatorPerk2'),
              t('streamers.creatorPerk3'),
              t('streamers.creatorPerk4'),
            ].map((b) => (
              <span key={b} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                {b}
              </span>
            ))}
          </div>
          <div className="flex gap-3 justify-center flex-wrap">
            <button className="btn-primary px-8">{t('streamers.registerNowBtn')}</button>
            <button className="btn-outline px-8">{t('streamers.viewDetails')}</button>
          </div>
        </div>

      </div>
    </div>
  );
}
