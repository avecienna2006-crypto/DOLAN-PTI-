import React from 'react';
import {
  BookOpen,
  Lightbulb,
  BarChart3,
  Play,
  Settings,
  Users,
  Volume2,
  VolumeX,
  Sparkles,
  Palette,
  Cpu,
} from 'lucide-react';
import { MascotFrog } from './MascotFrog';

interface LandingScreenProps {
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onStart: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onQuickNav: (tab: 'beranda' | 'latihan' | 'peringkat') => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  musicEnabled,
  onToggleMusic,
  onStart,
  onOpenSettings,
  onOpenAbout,
  onQuickNav,
}) => {
  return (
    <div className="relative flex flex-col justify-between min-h-[760px] w-full overflow-hidden bg-gradient-to-b from-[#1d63ed] via-[#38bdf8] to-[#e0f2fe] px-4 pt-4 pb-5 select-none">
      {/* Dynamic Sunburst Rays & Modern Geometric Grid Overlay for SMK DKV */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Radial Sunburst Glow behind Title & Mascot */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full opacity-35"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.28) 0deg 12deg, transparent 12deg 24deg)',
          }}
        />
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-sky-200/40 blur-2xl" />

        {/* Subtle Creative Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Soft Layered Clouds */}
        <div className="absolute top-20 -left-8 w-36 h-16 rounded-full bg-white/65 blur-[1px]" />
        <div className="absolute top-28 left-10 w-24 h-12 rounded-full bg-white/75" />
        <div className="absolute top-36 -right-6 w-36 h-16 rounded-full bg-white/65" />

        {/* Paper Airplane + Dashed Flight Path Top Right */}
        <svg
          viewBox="0 0 130 110"
          className="absolute top-11 right-2 w-24 h-20 animate-floatSlow"
          aria-hidden="true"
        >
          <path
            d="M 96 48 C 115 62, 118 88, 92 98"
            fill="none"
            stroke="#fef08a"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <g transform="translate(34, 8) rotate(-8)">
            <polygon
              points="64,6 6,28 28,36 52,16 34,40 50,52"
              fill="#ffffff"
              stroke="#dbeafe"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon points="28,36 34,40 32,52 40,44" fill="#93c5fd" />
          </g>
        </svg>

        {/* Stylized Modern SMK Campus Silhouette on Left */}
        <div className="absolute bottom-[198px] left-2.5 w-[88px] h-[106px] flex flex-col items-center opacity-95">
          <div className="relative w-full h-7 flex items-end justify-center">
            <div className="w-[2.5px] h-7 bg-slate-700 rounded-full" />
            <div className="absolute top-0.5 left-[45px] w-6 h-3.5 bg-rose-500 rounded-r-xs shadow-xs" />
          </div>
          <div className="w-[84px] h-4 bg-gradient-to-b from-amber-400 to-orange-500 rounded-t-lg border border-amber-200 shadow-xs" />
          <div className="w-[76px] flex-1 bg-white/95 border-x border-sky-200 px-2 pt-2 flex flex-col items-center shadow-md">
            <div className="grid grid-cols-2 gap-1.5 w-full">
              <span className="h-3.5 rounded-[3px] bg-sky-400/80 border border-sky-500/40" />
              <span className="h-3.5 rounded-[3px] bg-sky-400/80 border border-sky-500/40" />
              <span className="h-3.5 rounded-[3px] bg-sky-400/80 border border-sky-500/40" />
              <span className="h-3.5 rounded-[3px] bg-sky-400/80 border border-sky-500/40" />
            </div>
            <div className="mt-auto w-5 h-6 bg-blue-600/85 rounded-t-sm" />
          </div>
        </div>

        {/* Vibrant Foreground Meadow & Wave */}
        <div className="absolute bottom-[166px] -left-6 w-40 h-24 rounded-full bg-gradient-to-b from-emerald-300 to-teal-500 opacity-90" />
        <div className="absolute bottom-[164px] right-0 w-44 h-28 rounded-full bg-gradient-to-b from-lime-300 to-emerald-500 opacity-85" />
        <div className="absolute -bottom-20 -left-12 w-[130%] h-60 rounded-[100%] bg-gradient-to-b from-white via-sky-100 to-emerald-200 border-t-4 border-white shadow-inner" />
        <div className="absolute -bottom-24 -right-10 w-[125%] h-44 rounded-[100%] bg-gradient-to-t from-emerald-500 via-emerald-400 to-lime-300 opacity-95" />
      </div>

      {/* Top Bar: SMK Nurul Huda · XI DKV Pill + Music Toggle */}
      <div className="relative z-20 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/35 backdrop-blur-md border border-white/30 px-3 py-1 text-[10px] font-extrabold text-white shadow-xs">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>SMK Nurul Huda · XI DKV</span>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          className="inline-flex items-center gap-1 rounded-full bg-white/95 hover:bg-white border border-amber-300 px-2.5 py-1 text-[10px] font-extrabold text-blue-950 shadow-sm transition"
          title="Nyalakan / Matikan Backsound Musik"
        >
          {musicEnabled ? (
            <>
              <Volume2 className="w-3 h-3 text-emerald-600" />
              <span>Musik ON</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3 h-3 text-slate-400" />
              <span>Musik OFF</span>
            </>
          )}
        </button>
      </div>

      {/* Main Custom 3D Logo: "DOLAN" (with Play Icon inside O) + "PTI" + Subtitle Pill */}
      <div className="relative z-10 flex flex-col items-center -mt-1">
        <svg
          viewBox="0 0 360 162"
          className="w-[314px] sm:w-[334px] h-auto drop-shadow-[0_10px_18px_rgba(15,23,42,0.28)]"
          aria-label="Logo DOLAN PTI"
        >
          <defs>
            <linearGradient id="ptiYellowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="dolanWhiteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="80%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
          </defs>

          {/* Energetic Yellow Sparkle Droplets */}
          <g fill="#fde047" stroke="#eab308" strokeWidth="1.5">
            <path d="M 304 26 Q 316 10 322 20 Q 327 30 304 34 Z" />
            <path d="M 314 44 Q 332 36 335 46 Q 337 55 314 52 Z" />
            <path d="M 64 112 Q 46 108 46 118 Q 46 126 66 120 Z" />
            <path d="M 74 128 Q 58 134 64 142 Q 70 148 80 133 Z" />
          </g>

          {/* 3D Deep Navy Extrusion Layer */}
          <g
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="66"
            textAnchor="middle"
            fill="#172554"
            stroke="#172554"
            strokeWidth="12"
            strokeLinejoin="round"
            transform="translate(0, 6)"
          >
            <text x="64" y="68">D</text>
            <text x="180" y="68">L</text>
            <text x="234" y="68">A</text>
            <text x="294" y="68">N</text>
          </g>

          {/* Main White Fill + Royal Blue Stroke Layer */}
          <g
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="66"
            textAnchor="middle"
            fill="url(#dolanWhiteGrad)"
            stroke="#1d4ed8"
            strokeWidth="10"
            paintOrder="stroke fill"
            strokeLinejoin="round"
          >
            <text x="64" y="68">D</text>
            <text x="180" y="68">L</text>
            <text x="234" y="68">A</text>
            <text x="294" y="68">N</text>
          </g>

          {/* Custom Letter "O" with Golden Play Triangle Inside */}
          <g transform="translate(122, 46)">
            <circle cx="0" cy="6" r="26" fill="#172554" />
            <circle cx="0" cy="0" r="26" fill="#1d4ed8" />
            <circle cx="0" cy="0" r="20.5" fill="url(#dolanWhiteGrad)" />
            <circle cx="0" cy="0" r="12.5" fill="#1d4ed8" />
            <polygon
              points="-4,-6.5 8,0 -4,6.5"
              fill="#facc15"
              stroke="#fef08a"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>

          {/* Word: PTI in Golden Yellow with Thick Royal Blue Outline */}
          <text
            x="182"
            y="138"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="74"
            letterSpacing="3"
            fill="#172554"
            stroke="#172554"
            strokeWidth="13"
            strokeLinejoin="round"
            transform="translate(0, 6)"
          >
            PTI
          </text>
          <text
            x="182"
            y="138"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="74"
            letterSpacing="3"
            fill="url(#ptiYellowGrad)"
            stroke="#1d4ed8"
            strokeWidth="11"
            paintOrder="stroke fill"
            strokeLinejoin="round"
          >
            PTI
          </text>
        </svg>

        {/* Pill Subtitle */}
        <div className="-mt-1 inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#fef9c3] to-[#fde047] border-2 border-[#f59e0b] px-4 py-1 shadow-[0_4px_0_#b45309]">
          <p className="text-[11px] sm:text-xs font-extrabold text-[#78350f] tracking-tight">
            Dolan (Digital Olah Logika Ajar Nusantara)
          </p>
        </div>
      </div>

      {/* Center Mascot Stage with SMK DKV / Logika Floating Chips + Right Dock */}
      <div className="relative z-10 flex items-center justify-center my-auto pt-1 pb-2">
        <div className="relative flex items-center justify-center">
          {/* Floating SMK DKV & Logika Skill Badges */}
          <div className="absolute -left-11 top-3 z-20 flex items-center gap-1 rounded-full bg-white/95 border-2 border-sky-300 px-2.5 py-1 text-[10px] font-extrabold text-blue-900 shadow-md -rotate-6">
            <Palette className="w-3.5 h-3.5 text-pink-500" />
            <span>DKV Studio</span>
          </div>

          <div className="absolute -left-9 bottom-11 z-20 flex items-center gap-1 rounded-full bg-slate-900/90 border border-amber-300/80 px-2.5 py-1 text-[10px] font-extrabold text-amber-300 shadow-md rotate-3">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Logika PTI</span>
          </div>

          {/* Glowing Futuristic Stage Pedestal */}
          <div className="absolute -bottom-3.5 w-60 h-16 rounded-[100%] bg-gradient-to-b from-white via-sky-200 to-blue-400 border-2 border-white shadow-[0_10px_22px_rgba(29,78,216,0.35)]" />
          <div className="absolute -bottom-1.5 w-52 h-12 rounded-[100%] bg-gradient-to-b from-cyan-100 to-white border border-sky-300" />

          <MascotFrog
            sizeClass="w-52 h-52 sm:w-56 sm:h-56"
            className="relative z-10 animate-floatSlow"
          />

          {/* Right Floating Quick-Nav Dock */}
          <div className="absolute -right-11 top-4 z-20 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onQuickNav('latihan')}
              title="Materi & Latihan 10 Soal"
              className="w-10 h-10 rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 border-2 border-white text-white flex items-center justify-center shadow-[0_4px_0_#b45309] hover:scale-105 active:translate-y-0.5 transition"
            >
              <BookOpen className="w-5 h-5 drop-shadow-xs" />
            </button>
            <button
              type="button"
              onClick={() => onQuickNav('beranda')}
              title="Arena Kelas"
              className="w-10 h-10 rounded-xl bg-gradient-to-b from-sky-300 to-blue-600 border-2 border-white text-white flex items-center justify-center shadow-[0_4px_0_#1e3a8a] hover:scale-105 active:translate-y-0.5 transition"
            >
              <Lightbulb className="w-5 h-5 drop-shadow-xs" />
            </button>
            <button
              type="button"
              onClick={() => onQuickNav('peringkat')}
              title="Peringkat Kelas"
              className="w-10 h-10 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-600 border-2 border-white text-white flex items-center justify-center shadow-[0_4px_0_#065f46] hover:scale-105 active:translate-y-0.5 transition"
            >
              <BarChart3 className="w-5 h-5 drop-shadow-xs" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 3D Chunky Action Buttons: Pengaturan | Mulai | Keluar */}
      <div className="relative z-10 flex items-end justify-center gap-3.5 pt-1 pb-1">
        <button
          type="button"
          onClick={onOpenSettings}
          className="btn-3d-blue flex flex-col items-center justify-center w-[92px] h-[78px] rounded-[22px] bg-gradient-to-b from-[#38bdf8] via-[#2563eb] to-[#1d4ed8] border-[3px] border-[#bae6fd] text-white"
        >
          <Settings className="w-7 h-7 mb-0.5 drop-shadow-xs" />
          <span className="text-[11px] font-extrabold tracking-tight drop-shadow-xs">
            Pengaturan
          </span>
        </button>

        <button
          type="button"
          onClick={onStart}
          className="btn-3d-yellow flex flex-col items-center justify-center w-[124px] h-[96px] rounded-[28px] bg-gradient-to-b from-[#fef08a] via-[#facc15] to-[#f59e0b] border-[3px] border-white text-white -mb-0.5"
        >
          <Play className="w-10 h-10 fill-white text-white mb-0.5 drop-shadow-[0_2px_2px_rgba(180,83,9,0.5)]" />
          <span className="font-display text-lg font-bold tracking-wide drop-shadow-[0_2px_2px_rgba(180,83,9,0.55)]">
            Mulai
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="btn-3d-blue flex flex-col items-center justify-center w-[92px] h-[78px] rounded-[22px] bg-gradient-to-b from-[#38bdf8] via-[#2563eb] to-[#1d4ed8] border-[3px] border-[#bae6fd] text-white"
        >
          <Users className="w-7 h-7 mb-0.5 drop-shadow-xs" />
          <span className="text-[11px] font-extrabold tracking-tight drop-shadow-xs">
            Keluar
          </span>
        </button>
      </div>
    </div>
  );
};
