'use client';

import { useState } from 'react';
import {
  Zap,
  Star,
  Lock,
  CheckCircle,
  Flame,
  Gift,
  Award,
  Trophy,
  TrendingUp,
  Target,
  MessageCircle,
  Crown,
  ShoppingCart,
  Gem,
  Medal,
  ShoppingBag,
  Dices,
  RefreshCw,
  PartyPopper,
  type LucideIcon,
} from 'lucide-react';
import Reveal from '@/components/Reveal';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface Quest {
  id: number;
  icon: LucideIcon;
  title: string;
  description: string;
  progress: number;
  total: number;
  xp: number;
  points: number;
  isPremium: boolean;
  tab: 'daily' | 'weekly' | 'premium';
}

interface Badge {
  id: number;
  name: string;
  icon: LucideIcon;
  unlocked: boolean;
  description: string;
}

const quests: Quest[] = [
  { id: 1, icon: TrendingUp, title: 'เช็คราคาตลาดวันนี้', description: 'เข้าดูหน้า Marketplace อย่างน้อย 1 ครั้ง', progress: 1, total: 1, xp: 50, points: 20, isPremium: false, tab: 'daily' },
  { id: 2, icon: Target, title: 'ทายผล 3 แมตช์', description: 'ทายผลการแข่งขัน Esports 3 แมตช์', progress: 2, total: 3, xp: 150, points: 60, isPremium: false, tab: 'daily' },
  { id: 3, icon: Flame, title: 'เข้าเว็บ 7 วันติดต่อกัน', description: 'Login ครบ 7 วันไม่ขาด', progress: 7, total: 7, xp: 200, points: 100, isPremium: false, tab: 'daily' },
  { id: 4, icon: MessageCircle, title: 'แสดงความคิดเห็น', description: 'คอมเมนต์ในโพสต์ของคอมมูนิตี้', progress: 0, total: 3, xp: 80, points: 30, isPremium: false, tab: 'daily' },
  { id: 5, icon: Crown, title: 'ทายผลแบบ Premium', description: 'ใช้ฟีเจอร์ Premium Analytics เพื่อทายผล', progress: 0, total: 2, xp: 300, points: 200, isPremium: true, tab: 'daily' },
  { id: 6, icon: Trophy, title: 'ทายผล 10 แมตช์ถูกต้อง', description: 'ทายผลได้ถูกต้องสะสม 10 ครั้งในสัปดาห์นี้', progress: 6, total: 10, xp: 500, points: 300, isPremium: false, tab: 'weekly' },
  { id: 7, icon: ShoppingCart, title: 'ซื้อสินค้าใน Marketplace', description: 'ซื้อสินค้าอย่างน้อย 1 ชิ้นในสัปดาห์นี้', progress: 0, total: 1, xp: 400, points: 250, isPremium: false, tab: 'weekly' },
  { id: 8, icon: Star, title: 'ภารกิจพรีเมียม: นักล่ารางวัล', description: 'สะสม XP ครบ 1000 จากภารกิจพรีเมียม', progress: 300, total: 1000, xp: 1000, points: 800, isPremium: true, tab: 'premium' },
  { id: 9, icon: Gem, title: 'Premium Streak 30 วัน', description: 'เข้าเว็บต่อเนื่อง 30 วันในฐานะ Premium', progress: 7, total: 30, xp: 2000, points: 1500, isPremium: true, tab: 'premium' },
];

const badges: Badge[] = [
  { id: 1, name: 'นักทายผลมือทอง', icon: Medal, unlocked: true, description: 'ทายผลถูกต้อง 50 ครั้ง' },
  { id: 2, name: 'นักช็อปหน้ามืด', icon: ShoppingBag, unlocked: true, description: 'ซื้อสินค้าใน Marketplace 10 ชิ้น' },
  { id: 3, name: 'แชมป์สัปดาห์', icon: Trophy, unlocked: false, description: 'ติดอันดับ Top 10 Leaderboard' },
  { id: 4, name: 'สายเดิมพัน', icon: Dices, unlocked: true, description: 'เล่น Lucky Draw 20 ครั้ง' },
  { id: 5, name: 'ราชาสตรีก', icon: Crown, unlocked: false, description: 'Streak 30 วันติดต่อกัน' },
  { id: 6, name: 'ผู้สนับสนุนแรก', icon: Gem, unlocked: false, description: 'สมัคร Premium เป็นครั้งแรก' },
];

const checkinDays = [
  { day: 'จ', done: true, reward: '10 XP' },
  { day: 'อ', done: true, reward: '10 XP' },
  { day: 'พ', done: true, reward: '15 XP' },
  { day: 'พฤ', done: true, reward: '15 XP' },
  { day: 'ศ', done: true, reward: '20 XP' },
  { day: 'ส', done: true, reward: '20 XP' },
  { day: 'อา', done: true, reward: '50 XP' },
];

const wheelSegments = [
  { label: '50 XP', color: '#7c3aed' },
  { label: '100 pts', color: '#f59e0b' },
  { label: '200 XP', color: '#06b6d4' },
  { label: 'ไม่ได้รับ', color: '#374151' },
  { label: '150 pts', color: '#10b981' },
  { label: '500 XP', color: '#ef4444' },
  { label: '1000 pts', color: '#8b5cf6' },
  { label: '2x Boost', color: '#f97316' },
];

export default function QuestsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'premium'>('daily');
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const filteredQuests = quests.filter((q) => q.tab === activeTab);
  const xpPercent = (3400 / 5000) * 100;

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    const spins = 5 * 360 + Math.floor(Math.random() * 360);
    const newRotation = rotation + spins;
    setRotation(newRotation);
    const segIndex = Math.floor(((newRotation % 360) / 360) * 8) % 8;
    setTimeout(() => {
      setSpinning(false);
      setLastResult(wheelSegments[segIndex].label);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold gradient-text">{t('quests.title')}</h1>
          <p className="text-gray-400 mt-1">{t('quests.subtitle')}</p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* XP Bar */}
          <div className="card md:col-span-2 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="text-violet-400 w-5 h-5" />
                <span className="font-bold text-lg">{t('quests.level')} 12</span>
              </div>
              <span className="text-sm text-gray-400">3,400 / 5,000 XP</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-700"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">{t('quests.xpToNext', { n: '1,600', lvl: 13 })}</p>
          </div>

          {/* Points + Streak */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card flex flex-col items-center justify-center gap-1 text-center">
              <Star className="text-amber-400 w-5 h-5" />
              <span className="text-xl font-bold text-amber-400">2,340</span>
              <span className="text-xs text-gray-400">{t('quests.loyaltyPoints')}</span>
            </div>
            <div className="card flex flex-col items-center justify-center gap-1 text-center">
              <Flame className="text-orange-500 w-5 h-5" />
              <span className="text-xl font-bold text-orange-400">7 {t('quests.daysUnit')}</span>
              <span className="text-xs text-gray-400 flex items-center gap-1"><Flame className="w-3 h-3 text-orange-400" /> {t('quests.streak')}</span>
            </div>
          </div>
        </div>

        {/* Quest Board */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Trophy className="text-amber-400 w-5 h-5" />
            {t('quests.questBoard')}
          </h2>

          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b border-gray-800 pb-2">
            {(['daily', 'weekly', 'premium'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-violet-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                {tab === 'daily' ? (
                  t('quests.tabDaily')
                ) : tab === 'weekly' ? (
                  t('quests.tabWeekly')
                ) : (
                  <span className="inline-flex items-center gap-1"><Crown className="w-3.5 h-3.5" /> {t('quests.tabPremium')}</span>
                )}
              </button>
            ))}
          </div>

          {/* Quest List */}
          <div className="space-y-3">
            {filteredQuests.map((quest, i) => {
              const isComplete = quest.progress >= quest.total;
              const progressPct = Math.min((quest.progress / quest.total) * 100, 100);
              return (
                <Reveal key={quest.id} delay={i * 50} className={`card flex flex-col md:flex-row md:items-center gap-4 ${quest.isPremium ? 'border-amber-700/50' : ''}`}>
                  <div className="w-10 flex items-center justify-center flex-shrink-0">
                    <quest.icon className="w-6 h-6 text-violet-400" />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{quest.title}</span>
                      {quest.isPremium && <span className="badge-premium">Premium</span>}
                    </div>
                    <p className="text-xs text-gray-400">{quest.description}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all ${isComplete ? 'bg-green-500' : 'bg-violet-500'}`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {quest.progress}/{quest.total}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right text-xs">
                      <div className="text-violet-400">+{quest.xp} XP</div>
                      <div className="text-amber-400">+{quest.points} pts</div>
                    </div>
                    {quest.isPremium ? (
                      <div className="flex items-center gap-1 px-3 py-2 bg-gray-800 rounded-lg text-gray-500 text-xs">
                        <Lock className="w-3 h-3" /> Premium
                      </div>
                    ) : isComplete ? (
                      <button className="flex items-center gap-1 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all">
                        <CheckCircle className="w-3 h-3" /> {t('quests.claim')}
                      </button>
                    ) : (
                      <div className="px-3 py-2 bg-gray-800 rounded-lg text-gray-500 text-xs">{t('quests.inProgress')}</div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Lucky Draw Wheel */}
        <div className="card space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Gift className="text-violet-400 w-5 h-5" />
            Lucky Draw
          </h2>
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Wheel */}
            <div className="relative flex-shrink-0">
              <div
                className="w-48 h-48 rounded-full border-4 border-violet-500 relative overflow-hidden"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 3s cubic-bezier(0.17,0.67,0.12,0.99)' : 'none',
                  background: `conic-gradient(
                    #7c3aed 0deg 45deg,
                    #f59e0b 45deg 90deg,
                    #06b6d4 90deg 135deg,
                    #374151 135deg 180deg,
                    #10b981 180deg 225deg,
                    #ef4444 225deg 270deg,
                    #8b5cf6 270deg 315deg,
                    #f97316 315deg 360deg
                  )`,
                }}
              />
              {/* Center */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-950 rounded-full border-2 border-white z-10" />
              </div>
              {/* Pointer */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-b-[16px] border-l-transparent border-r-transparent border-b-white z-20" />
            </div>
            <div className="space-y-3 flex-1">
              <div className="grid grid-cols-2 gap-2">
                {wheelSegments.map((seg, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: seg.color }} />
                    <span className="text-gray-300">{seg.label}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={handleSpin}
                disabled={spinning}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {spinning ? (
                  <span className="inline-flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin" /> {t('quests.spinning')}</span>
                ) : (
                  <span className="inline-flex items-center gap-2"><Dices className="w-4 h-4" /> {t('quests.spin')}</span>
                )}
              </button>
              <p className="text-xs text-gray-500 text-center">{t('quests.spinCost')}</p>
              {lastResult && (
                <div className="bg-violet-900/40 border border-violet-600 rounded-lg p-3 text-center">
                  <p className="text-sm text-gray-400">{t('quests.lastResult')}</p>
                  <p className="text-lg font-bold text-violet-300">{lastResult}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Daily Check-in */}
        <div className="card space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Flame className="text-orange-400 w-5 h-5" />
            {t('quests.dailyCheckin')}
          </h2>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {checkinDays.map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-base sm:text-lg font-bold border-2 transition-all ${
                    day.done
                      ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                      : 'bg-gray-800 border-gray-700 text-gray-500'
                  }`}
                >
                  {day.done ? <Flame className="w-4 h-4" /> : day.day}
                </div>
                <span className="text-xs text-gray-400">{day.day}</span>
                <span className="text-xs text-orange-400">{day.reward}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-400 flex items-center gap-1.5">
            <PartyPopper className="w-4 h-4 text-amber-400 flex-shrink-0" />
            {t('quests.checkinComplete')} <span className="text-amber-400 font-bold">+50 XP + 30 pts</span>
          </p>
        </div>

        {/* Badges */}
        <div className="card space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Award className="text-amber-400 w-5 h-5" />
            {t('quests.badgesTitle')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {badges.map((badge, i) => (
              <Reveal
                key={badge.id}
                delay={(i % 3) * 60}
                className={`card text-center space-y-2 transition-all ${
                  badge.unlocked ? 'border-amber-700/50' : 'opacity-50 grayscale'
                }`}
              >
                <div className="flex justify-center">
                  {badge.unlocked ? (
                    <badge.icon className="w-9 h-9 text-amber-400" />
                  ) : (
                    <Lock className="w-9 h-9 text-gray-500" />
                  )}
                </div>
                <div className="font-semibold text-sm">{badge.name}</div>
                <div className="text-xs text-gray-400">{badge.description}</div>
                {badge.unlocked && <span className="badge-premium">{t('quests.unlocked')}</span>}
              </Reveal>
            ))}
          </div>
        </div>

        {/* Point Shop Link */}
        <div className="card bg-gradient-to-r from-violet-900/40 to-cyan-900/20 border-violet-700/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2"><ShoppingCart className="w-5 h-5" /> {t('quests.pointShop')}</h3>
            <p className="text-sm text-gray-400">{t('quests.pointShopDesc')}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-2xl font-bold text-amber-400">2,340</div>
              <div className="text-xs text-gray-400">{t('quests.totalPoints')}</div>
            </div>
            <button className="btn-primary">{t('quests.goToShop')}</button>
          </div>
        </div>

      </div>
    </div>
  );
}
