'use client';

import { useState } from 'react';
import {
  FileText,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Scale,
  ArrowUp,
  ArrowDown,
  Star,
} from 'lucide-react';
import GameFilterBar from '@/components/GameFilterBar';
import Reveal from '@/components/Reveal';
import { useLanguage } from '@/lib/i18n/LanguageContext';

type GameFilter = 'VALORANT' | 'CS2' | 'LoL' | 'Dota 2';
type ChangeType = 'buff' | 'nerf' | 'rework';

interface AgentChange {
  id: number;
  name: string;
  role: string;
  iconUrl: string;
  change: string;
  type: ChangeType;
  game: GameFilter;
}

interface PatchNote {
  version: string;
  date: string;
  game: string;
  summary: string;
  highlights: string[];
}

interface Item {
  id: string;
  name: string;
  game: string;
  stats: Record<string, string>;
}

const latestPatch: PatchNote = {
  version: '10.10',
  date: '29 พฤษภาคม 2568',
  game: 'VALORANT',
  summary: 'Patch 10.10 มุ่งเน้นการปรับสมดุล Agent ระดับสูง โดย Jett และ Sage ได้รับการปรับเพิ่มประสิทธิภาพ ขณะที่ Neon และ Skye ถูกลดความแข็งแกร่งลงเพื่อสร้างความหลากหลายใน Meta',
  highlights: [
    'Jett Tailwind ชาร์จเร็วขึ้น 0.5 วินาที',
    'Sage Wall HP เพิ่มขึ้น 200 → 400',
    'Neon Slide ลดจำนวนครั้ง 2 → 1 ต่อรอบ',
    'Killjoy Turret ลด damage 25%',
  ],
};

const agentChanges: AgentChange[] = [
  { id: 1, name: 'Jett', role: 'Duelist', iconUrl: '/icons/agents/jett.webp', change: 'Tailwind (E) ชาร์จเร็วขึ้น 0.5 วินาที, Updraft cost ลดลง', type: 'buff', game: 'VALORANT' },
  { id: 2, name: 'Sage', role: 'Sentinel', iconUrl: '/icons/agents/sage.webp', change: 'Barrier Orb HP 200 → 400, Slow Orb radius เพิ่ม 15%', type: 'buff', game: 'VALORANT' },
  { id: 3, name: 'Omen', role: 'Controller', iconUrl: '/icons/agents/omen.webp', change: 'Paranoia (Q) duration +0.3s, Shrouded Step ระยะเพิ่มขึ้น', type: 'buff', game: 'VALORANT' },
  { id: 4, name: 'Neon', role: 'Duelist', iconUrl: '/icons/agents/neon.webp', change: 'Relay Bolt Slide จาก 2 ครั้ง → 1 ครั้งต่อรอบ, Sprint fuel ลดลง 20%', type: 'nerf', game: 'VALORANT' },
  { id: 5, name: 'Skye', role: 'Initiator', iconUrl: '/icons/agents/skye.webp', change: 'Guiding Light flash duration ลด 0.5s, heal per second ลด 5', type: 'nerf', game: 'VALORANT' },
  { id: 6, name: 'Killjoy', role: 'Sentinel', iconUrl: '/icons/agents/killjoy.webp', change: 'Alarmbot detect range ลด 15%, Turret damage ลด 25%', type: 'nerf', game: 'VALORANT' },
  { id: 7, name: 'Raze', role: 'Duelist', iconUrl: '/icons/agents/raze.webp', change: 'Blast Pack rework: ระเบิดทำ damage น้อยลงต่อตัวเอง, Satchel cooldown ใหม่', type: 'rework', game: 'VALORANT' },
  // CS2 entries
  { id: 8, name: 'M4A4', role: 'Rifle', iconUrl: '/icons/agents/m4a4.jpeg', change: 'Damage falloff ลดลง, Recoil pattern ง่ายขึ้นเล็กน้อย', type: 'buff', game: 'CS2' },
  { id: 9, name: 'AWP', role: 'Sniper', iconUrl: '/icons/agents/awp.webp', change: 'Move speed ขณะ scoped ลดลง 5%', type: 'nerf', game: 'CS2' },
  // LoL entries
  { id: 10, name: 'Jinx', role: 'ADC', iconUrl: '/icons/agents/jinx.png', change: 'Fishbones base damage +10, Get Excited! speed buff +5%', type: 'buff', game: 'LoL' },
  { id: 11, name: 'Zed', role: 'Assassin', iconUrl: '/icons/agents/zed.jpg', change: 'Death Mark damage ratio ลดลง 5%', type: 'nerf', game: 'LoL' },
];

const items: Item[] = [
  {
    id: 'vandal',
    name: 'Vandal',
    game: 'VALORANT',
    stats: { ราคา: '2,900 เครดิต', Damage: '40 (ศีรษะ: 160)', 'Rate of Fire': '9.75 rds/s', Magazine: '25 นัด', Accuracy: 'สูง', Range: 'ทุกระยะ' },
  },
  {
    id: 'phantom',
    name: 'Phantom',
    game: 'VALORANT',
    stats: { ราคา: '2,900 เครดิต', Damage: '39 (ศีรษะ: 156)', 'Rate of Fire': '11 rds/s', Magazine: '30 นัด', Accuracy: 'สูงมาก', Range: 'ระยะกลาง' },
  },
  {
    id: 'spectre',
    name: 'Spectre',
    game: 'VALORANT',
    stats: { ราคา: '1,600 เครดิต', Damage: '26 (ศีรษะ: 78)', 'Rate of Fire': '13.33 rds/s', Magazine: '30 นัด', Accuracy: 'ปานกลาง', Range: 'ระยะใกล้-กลาง' },
  },
  {
    id: 'operator',
    name: 'Operator',
    game: 'VALORANT',
    stats: { ราคา: '4,700 เครดิต', Damage: '150 (ศีรษะ: 255)', 'Rate of Fire': '0.75 rds/s', Magazine: '5 นัด', Accuracy: 'สูงที่สุด', Range: 'ระยะไกล' },
  },
];

// games array no longer needed — replaced by GameFilterBar

const changeConfig: Record<ChangeType, { label: string; icon: React.ReactNode; borderClass: string; badgeClass: string }> = {
  buff: {
    label: 'Buff',
    icon: <ArrowUp className="w-4 h-4" />,
    borderClass: 'border-green-700/50 bg-green-900/10',
    badgeClass: 'bg-green-900/30 text-green-400 border border-green-700/50',
  },
  nerf: {
    label: 'Nerf',
    icon: <ArrowDown className="w-4 h-4" />,
    borderClass: 'border-red-700/50 bg-red-900/10',
    badgeClass: 'bg-red-900/30 text-red-400 border border-red-700/50',
  },
  rework: {
    label: 'Rework',
    icon: <RefreshCw className="w-4 h-4" />,
    borderClass: 'border-blue-700/50 bg-blue-900/10',
    badgeClass: 'bg-blue-900/30 text-blue-400 border border-blue-700/50',
  },
};

export default function PatchNotesPage() {
  const { t } = useLanguage();
  const [selectedGame, setSelectedGame] = useState<string | null>("valorant");
  const [itemA, setItemA] = useState('vandal');
  const [itemB, setItemB] = useState('phantom');

  const SLUG_TO_NAME: Record<string, string> = {
    valorant: "VALORANT", cs2: "CS2", lol: "LoL", dota2: "Dota 2",
  };
  const activeGameName = selectedGame ? (SLUG_TO_NAME[selectedGame] ?? "VALORANT") : "VALORANT";

  const filteredChanges = agentChanges.filter(
    (c) => c.game === activeGameName
  );

  const buffs = filteredChanges.filter((c) => c.type === 'buff');
  const nerfs = filteredChanges.filter((c) => c.type === 'nerf');
  const reworks = filteredChanges.filter((c) => c.type === 'rework');

  const selectedA = items.find((i) => i.id === itemA) ?? items[0];
  const selectedB = items.find((i) => i.id === itemB) ?? items[1];
  const statKeys = Object.keys(selectedA.stats);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <FileText className="w-8 h-8" />
            {t('patchNotes.title')}
          </h1>
          <p className="text-gray-400 mt-1">{t('patchNotes.subtitle')}</p>
        </div>

        {/* Game Filter */}
        <GameFilterBar
          selectedGame={selectedGame}
          onSelect={setSelectedGame}
          showAll={false}
        />

        {/* Latest Patch Card */}
        <div className="card bg-gradient-to-br from-gray-900 to-gray-800 border-violet-700/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="badge-premium text-sm px-3 py-1">Patch {latestPatch.version}</span>
                <span className="text-xs text-gray-400 bg-red-900/20 text-red-400 border border-red-700/50 px-2 py-0.5 rounded-full">VALORANT</span>
                <span className="text-xs text-gray-500">{latestPatch.date}</span>
              </div>
              <h2 className="text-xl font-bold">Patch {latestPatch.version} — {t('patchNotes.balanceUpdate')}</h2>
            </div>
            <button className="btn-outline text-sm px-4 flex items-center gap-2 self-start">
              <FileText className="w-4 h-4" />
              {t('patchNotes.readFull')}
            </button>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{latestPatch.summary}</p>
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('patchNotes.highlights')}</h4>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {latestPatch.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-violet-400 mt-0.5">•</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Buff/Nerf/Rework Grid */}
        <div className="space-y-6">
          {/* Buffs */}
          {buffs.length > 0 && (
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-green-400">
                <TrendingUp className="w-5 h-5" />
                {t('patchNotes.buffs')} ({buffs.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {buffs.map((c, i) => (
                  <Reveal key={c.id} delay={(i % 3) * 60}>
                    <AgentCard agent={c} config={changeConfig[c.type]} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Nerfs */}
          {nerfs.length > 0 && (
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-red-400">
                <TrendingDown className="w-5 h-5" />
                {t('patchNotes.nerfs')} ({nerfs.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {nerfs.map((c, i) => (
                  <Reveal key={c.id} delay={(i % 3) * 60}>
                    <AgentCard agent={c} config={changeConfig[c.type]} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Reworks */}
          {reworks.length > 0 && (
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-blue-400">
                <RefreshCw className="w-5 h-5" />
                {t('patchNotes.reworks')} ({reworks.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {reworks.map((c, i) => (
                  <Reveal key={c.id} delay={(i % 3) * 60}>
                    <AgentCard agent={c} config={changeConfig[c.type]} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {filteredChanges.length === 0 && (
            <div className="card text-center text-gray-400 py-12">
              {t('patchNotes.noChangesFor')} {activeGameName}
            </div>
          )}
        </div>

        {/* Item Comparison Tool */}
        <div className="card space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Scale className="text-cyan-400 w-5 h-5" />
            {t('patchNotes.compareWeapons')}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {[{ value: itemA, onChange: setItemA }, { value: itemB, onChange: setItemB }].map((sel, idx) => (
              <div key={idx} className="space-y-1">
                <label className="text-xs text-gray-400">{idx === 0 ? t('patchNotes.weaponA') : t('patchNotes.weaponB')}</label>
                <select
                  value={sel.value}
                  onChange={(e) => sel.onChange(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-violet-500 transition-colors"
                >
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-2 px-3 text-gray-400 font-semibold w-1/3">{t('patchNotes.statColumn')}</th>
                  <th className="text-center py-2 px-3 text-violet-400 font-bold">{selectedA.name}</th>
                  <th className="text-center py-2 px-3 text-cyan-400 font-bold">{selectedB.name}</th>
                </tr>
              </thead>
              <tbody>
                {statKeys.map((key, i) => (
                  <tr key={key} className={`border-b border-gray-800/50 ${i % 2 === 0 ? 'bg-gray-800/20' : ''}`}>
                    <td className="py-2 px-3 text-gray-400">{key}</td>
                    <td className="py-2 px-3 text-center text-gray-100">{selectedA.stats[key]}</td>
                    <td className="py-2 px-3 text-center text-gray-100">{selectedB.stats[key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Community Ratings Link */}
        <div className="card border-cyan-700/30 bg-cyan-900/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold flex items-center gap-2"><Star className="w-4 h-4 text-amber-400" /> {t('patchNotes.communityRatings')}</h3>
            <p className="text-sm text-gray-400">{t('patchNotes.communityRatingsDesc')}</p>
          </div>
          <button className="btn-outline whitespace-nowrap">{t('patchNotes.viewCommunityRatings')}</button>
        </div>

      </div>
    </div>
  );
}

function AgentCard({
  agent,
  config,
}: {
  agent: AgentChange;
  config: { label: string; icon: React.ReactNode; borderClass: string; badgeClass: string };
}) {
  return (
    <div className={`card border ${config.borderClass} space-y-2`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={agent.iconUrl} alt={agent.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm">{agent.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 ${config.badgeClass}`}>
              {config.icon}
              {config.label}
            </span>
          </div>
          <span className="text-xs text-gray-500">{agent.role}</span>
        </div>
      </div>
      <p className="text-xs text-gray-300 leading-relaxed">{agent.change}</p>
    </div>
  );
}
