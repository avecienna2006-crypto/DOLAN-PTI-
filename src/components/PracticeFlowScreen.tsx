import React, { useState } from 'react';
import { Home, List, Trophy, User } from 'lucide-react';

export type NavTab = 'beranda' | 'latihan' | 'peringkat' | 'profil';

export interface PracticeFlowScreenProps {
  initialTab?: NavTab;
  onNavigateTab?: (tab: NavTab) => void;
}

interface LeaderboardEntry {
  rank: number;
  initials: string;
  name: string;
  points: number;
  trendType: 'up' | 'down' | 'flat';
  trendValue?: number;
  isCurrentUser?: boolean;
  avatarBg: string;
  avatarBorder?: boolean;
}

const SISWA_MINGGU_INI: LeaderboardEntry[] = [
  {
    rank: 2,
    initials: 'RA',
    name: 'Rara (kamu)',
    points: 940,
    trendType: 'flat',
    isCurrentUser: true,
    avatarBg: 'bg-[#25C2A0] text-white',
    avatarBorder: true,
  },
  {
    rank: 1,
    initials: 'DS',
    name: 'Dimas',
    points: 1020,
    trendType: 'flat',
    avatarBg: 'bg-[#F5B06C] text-[#1E293B]',
  },
  {
    rank: 3,
    initials: 'SP',
    name: 'Salsabila',
    points: 910,
    trendType: 'flat',
    avatarBg: 'bg-[#A5B4FC] text-[#1E293B]',
  },
  {
    rank: 4,
    initials: 'FR',
    name: 'Fajar Ramadhan',
    points: 880,
    trendType: 'up',
    trendValue: 2,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 5,
    initials: 'NK',
    name: 'Nadia Kusuma',
    points: 860,
    trendType: 'down',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 6,
    initials: 'BP',
    name: 'Bagas Pratama',
    points: 820,
    trendType: 'up',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 7,
    initials: 'IP',
    name: 'Intan Permata',
    points: 790,
    trendType: 'flat',
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
];

const SISWA_BULAN_INI: LeaderboardEntry[] = [
  {
    rank: 2,
    initials: 'RA',
    name: 'Rara (kamu)',
    points: 3420,
    trendType: 'flat',
    isCurrentUser: true,
    avatarBg: 'bg-[#25C2A0] text-white',
    avatarBorder: true,
  },
  {
    rank: 1,
    initials: 'DS',
    name: 'Dimas',
    points: 3650,
    trendType: 'flat',
    avatarBg: 'bg-[#F5B06C] text-[#1E293B]',
  },
  {
    rank: 3,
    initials: 'SP',
    name: 'Salsabila',
    points: 3290,
    trendType: 'flat',
    avatarBg: 'bg-[#A5B4FC] text-[#1E293B]',
  },
  {
    rank: 4,
    initials: 'FR',
    name: 'Fajar Ramadhan',
    points: 3110,
    trendType: 'up',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 5,
    initials: 'NK',
    name: 'Nadia Kusuma',
    points: 2980,
    trendType: 'down',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 6,
    initials: 'BP',
    name: 'Bagas Pratama',
    points: 2840,
    trendType: 'up',
    trendValue: 2,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 7,
    initials: 'IP',
    name: 'Intan Permata',
    points: 2710,
    trendType: 'flat',
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
];

const TIM_MINGGU_INI: LeaderboardEntry[] = [
  {
    rank: 2,
    initials: 'T2',
    name: 'Tim Garuda (kamu)',
    points: 2740,
    trendType: 'flat',
    isCurrentUser: true,
    avatarBg: 'bg-[#25C2A0] text-white',
    avatarBorder: true,
  },
  {
    rank: 1,
    initials: 'T1',
    name: 'Tim Rajawali',
    points: 2910,
    trendType: 'flat',
    avatarBg: 'bg-[#F5B06C] text-[#1E293B]',
  },
  {
    rank: 3,
    initials: 'T3',
    name: 'Tim Elang',
    points: 2650,
    trendType: 'flat',
    avatarBg: 'bg-[#A5B4FC] text-[#1E293B]',
  },
  {
    rank: 4,
    initials: 'T4',
    name: 'Tim Cendrawasih',
    points: 2510,
    trendType: 'up',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 5,
    initials: 'T5',
    name: 'Tim Merpati',
    points: 2390,
    trendType: 'down',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
];

const TIM_BULAN_INI: LeaderboardEntry[] = [
  {
    rank: 2,
    initials: 'T2',
    name: 'Tim Garuda (kamu)',
    points: 9840,
    trendType: 'flat',
    isCurrentUser: true,
    avatarBg: 'bg-[#25C2A0] text-white',
    avatarBorder: true,
  },
  {
    rank: 1,
    initials: 'T1',
    name: 'Tim Rajawali',
    points: 10320,
    trendType: 'flat',
    avatarBg: 'bg-[#F5B06C] text-[#1E293B]',
  },
  {
    rank: 3,
    initials: 'T3',
    name: 'Tim Elang',
    points: 9520,
    trendType: 'flat',
    avatarBg: 'bg-[#A5B4FC] text-[#1E293B]',
  },
  {
    rank: 4,
    initials: 'T4',
    name: 'Tim Cendrawasih',
    points: 9120,
    trendType: 'up',
    trendValue: 2,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
  {
    rank: 5,
    initials: 'T5',
    name: 'Tim Merpati',
    points: 8790,
    trendType: 'down',
    trendValue: 1,
    avatarBg: 'bg-[#EEF2F6] text-[#64748B]',
  },
];

export const PracticeFlowScreen: React.FC<PracticeFlowScreenProps> = ({
  initialTab = 'peringkat',
  onNavigateTab,
}) => {
  const [activeTab, setActiveTab] = useState<NavTab>(initialTab);
  const [categoryTab, setCategoryTab] = useState<'siswa' | 'tim'>('siswa');
  const [periodTab, setPeriodTab] = useState<'minggu' | 'bulan'>('minggu');
  const [practiceProgress, setPracticeProgress] = useState<number>(0);
  const [activeExerciseTitle, setActiveExerciseTitle] = useState<string | null>(null);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (onNavigateTab) {
      onNavigateTab(tab);
    }
  };

  const currentList =
    categoryTab === 'siswa'
      ? periodTab === 'minggu'
        ? SISWA_MINGGU_INI
        : SISWA_BULAN_INI
      : periodTab === 'minggu'
      ? TIM_MINGGU_INI
      : TIM_BULAN_INI;

  const rank2 = currentList.find((item) => item.rank === 2) ?? currentList[0];
  const rank1 = currentList.find((item) => item.rank === 1) ?? currentList[1];
  const rank3 = currentList.find((item) => item.rank === 3) ?? currentList[2];
  const otherRanks = currentList.filter((item) => item.rank >= 4);
  const currentUserItem = currentList.find((item) => item.isCurrentUser) ?? rank2;
  const pointsGapToFirst = Math.max(0, rank1.points - currentUserItem.points + 80);
  const displayedGap =
    categoryTab === 'siswa' && periodTab === 'minggu'
      ? 80
      : pointsGapToFirst;

  const handleContinuePractice = () => {
    setPracticeProgress((prev) => (prev >= 10 ? 10 : prev + 1));
    setActiveExerciseTitle('Barisan dan Deret · BAB 3');
  };

  const handleSelectExercise = (title: string) => {
    setActiveExerciseTitle(title);
    setPracticeProgress((prev) => (prev === 0 ? 1 : prev));
  };

  const renderPeringkatView = () => (
    <div className="px-6 pt-7 pb-6">
      {/* Header Peringkat & Kelas */}
      <div className="flex items-baseline justify-between mb-5">
        <h1 className="text-[28px] font-bold tracking-tight text-[#0F172A]">
          Peringkat
        </h1>
        <span className="text-[12px] font-medium text-[#64748B]">
          XI IPA 2
        </span>
      </div>

      {/* Segmented Switch: Siswa / Tim */}
      <div className="bg-[#EEF2F6] p-1 rounded-[12px] grid grid-cols-2 gap-1 mb-4">
        <button
          type="button"
          onClick={() => setCategoryTab('siswa')}
          className={`py-2 text-[14px] font-semibold rounded-[9px] transition-all cursor-pointer ${
            categoryTab === 'siswa'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Siswa
        </button>
        <button
          type="button"
          onClick={() => setCategoryTab('tim')}
          className={`py-2 text-[14px] font-semibold rounded-[9px] transition-all cursor-pointer ${
            categoryTab === 'tim'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Tim
        </button>
      </div>

      {/* Filter Periode: Minggu ini / Bulan ini */}
      <div className="flex items-center gap-2.5 mb-7">
        <button
          type="button"
          onClick={() => setPeriodTab('minggu')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
            periodTab === 'minggu'
              ? 'bg-[#101828] text-white'
              : 'bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]'
          }`}
        >
          Minggu ini
        </button>
        <button
          type="button"
          onClick={() => setPeriodTab('bulan')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
            periodTab === 'bulan'
              ? 'bg-[#101828] text-white'
              : 'bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]'
          }`}
        >
          Bulan ini
        </button>
      </div>

      {/* Podium Top 3: Rank 2 (Kiri), Rank 1 (Tengah), Rank 3 (Kanan) */}
      <div className="grid grid-cols-3 items-end gap-2.5 mb-6">
        {/* Peringkat 2 */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center text-[17px] font-bold mb-2 ${
              rank2.avatarBg
            } ${rank2.avatarBorder ? 'ring-2 ring-[#2563EB] ring-offset-2' : ''}`}
          >
            {rank2.initials}
          </div>
          <p className="text-[12px] font-semibold text-[#0F172A] leading-tight truncate w-full">
            {rank2.name}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5 mb-2">
            {rank2.points} poin
          </p>
          <div className="w-full h-[76px] rounded-t-[14px] bg-[#E6ECF5] flex items-center justify-center">
            <span className="text-[18px] font-bold text-[#0F172A]">2</span>
          </div>
        </div>

        {/* Peringkat 1 */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center text-[19px] font-bold mb-2 ${
              rank1.avatarBg
            } ${rank1.avatarBorder ? 'ring-2 ring-[#2563EB] ring-offset-2' : ''}`}
          >
            {rank1.initials}
          </div>
          <p className="text-[13px] font-semibold text-[#0F172A] leading-tight truncate w-full">
            {rank1.name}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5 mb-2">
            {rank1.points} poin
          </p>
          <div className="w-full h-[106px] rounded-t-[16px] bg-[#2563EB] flex items-center justify-center">
            <span className="text-[22px] font-bold text-white">1</span>
          </div>
        </div>

        {/* Peringkat 3 */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center text-[17px] font-bold mb-2 ${
              rank3.avatarBg
            } ${rank3.avatarBorder ? 'ring-2 ring-[#2563EB] ring-offset-2' : ''}`}
          >
            {rank3.initials}
          </div>
          <p className="text-[12px] font-semibold text-[#0F172A] leading-tight truncate w-full">
            {rank3.name}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5 mb-2">
            {rank3.points} poin
          </p>
          <div className="w-full h-[64px] rounded-t-[14px] bg-[#E6ECF5] flex items-center justify-center">
            <span className="text-[18px] font-bold text-[#0F172A]">3</span>
          </div>
        </div>
      </div>

      {/* Daftar Peringkat 4 ke Bawah */}
      <div className="space-y-3 mb-5">
        {otherRanks.map((item) => (
          <div
            key={item.rank}
            className="flex items-center justify-between px-4 py-3 rounded-[16px] bg-white border border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-4 text-[13px] font-semibold text-[#64748B] text-center">
                {item.rank}
              </span>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-semibold shrink-0 ${item.avatarBg}`}
              >
                {item.initials}
              </div>
              <span className="text-[14px] font-semibold text-[#0F172A] truncate">
                {item.name}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-2">
              {item.trendType === 'up' && (
                <span className="text-[11px] font-medium text-[#16A34A] flex items-center gap-0.5">
                  <span>▲</span>
                  <span>{item.trendValue}</span>
                </span>
              )}
              {item.trendType === 'down' && (
                <span className="text-[11px] font-medium text-[#DC2626] flex items-center gap-0.5">
                  <span>▼</span>
                  <span>{item.trendValue}</span>
                </span>
              )}
              {item.trendType === 'flat' && (
                <span className="text-[12px] font-medium text-[#94A3B8]">
                  –
                </span>
              )}
              <span className="text-[14px] font-bold text-[#0F172A] w-9 text-right">
                {item.points}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Banner Ringkasan Posisi Kamu di Bawah */}
      <div className="rounded-[16px] bg-[#0F172A] text-white px-4 py-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[14px] font-bold text-white shrink-0">
            #{currentUserItem.rank}
          </span>
          <span className="text-[13px] font-medium text-slate-200 truncate">
            Kamu · {displayedGap} poin lagi untuk naik ke #1
          </span>
        </div>
        <span className="text-[15px] font-bold text-white shrink-0">
          {currentUserItem.points}
        </span>
      </div>
    </div>
  );

  const renderLatihanView = () => (
    <div className="px-5 pt-6 pb-6">
      {/* Kartu Lanjutkan Latihan Terakhir */}
      <div className="rounded-[20px] bg-[#2563EB] text-white p-5 mb-6 shadow-sm">
        <p className="text-[12px] font-medium text-blue-100 mb-1">
          Lanjutkan latihan terakhir
        </p>
        <h2 className="text-[20px] font-bold leading-snug mb-4">
          Barisan dan Deret · BAB 3
        </h2>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-2 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${(practiceProgress / 10) * 100}%` }}
            />
          </div>
          <span className="text-[12px] font-semibold text-white">
            {practiceProgress}/10
          </span>
        </div>

        <button
          type="button"
          onClick={handleContinuePractice}
          className="w-full py-2.5 rounded-[12px] bg-white text-[#2563EB] font-bold text-[14px] hover:bg-blue-50 transition-colors cursor-pointer"
        >
          Lanjutkan
        </button>
      </div>

      {activeExerciseTitle && (
        <div className="mb-4 px-3.5 py-2.5 rounded-[12px] bg-blue-50 border border-blue-200 text-[12px] text-[#1E3A8A] font-medium">
          Latihan aktif: {activeExerciseTitle}
        </div>
      )}

      {/* Daftar Semua Latihan */}
      <h3 className="text-[16px] font-bold text-[#0F172A] mb-3.5">
        Semua latihan
      </h3>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleSelectExercise('Barisan dan Deret')}
          className="w-full text-left flex items-center justify-between p-3.5 rounded-[16px] bg-white border border-[#E2E8F0] hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#FFEDD5] text-[#C2410C] font-bold text-[11px] flex items-center justify-center shrink-0">
              BAB 3
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#0F172A] truncate">
                Barisan dan Deret
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                Matematika · 10 soal · C1–C4
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0 ml-2">
            Baru
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectExercise('Tipografi & Tata Warna DKV')}
          className="w-full text-left flex items-center justify-between p-3.5 rounded-[16px] bg-white border border-[#E2E8F0] hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#DBEAFE] text-[#1D4ED8] font-bold text-[11px] flex items-center justify-center shrink-0">
              BAB 2
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#0F172A] truncate">
                Tipografi &amp; Tata Warna DKV
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                Desain Grafis · 10 soal · C1–C4
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0 ml-2">
            Baru
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectExercise('Algoritma & Logika Biner')}
          className="w-full text-left flex items-center justify-between p-3.5 rounded-[16px] bg-white border border-[#E2E8F0] hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#E0E7FF] text-[#3730A3] font-bold text-[11px] flex items-center justify-center shrink-0">
              BAB 1
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#0F172A] truncate">
                Algoritma &amp; Logika Biner
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                Informatika · 10 soal · C1–C4
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0 ml-2">
            Baru
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectExercise('Sistem gerak manusia')}
          className="w-full text-left flex items-center justify-between p-3.5 rounded-[16px] bg-white border border-[#E2E8F0] hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#D1FAE5] text-[#047857] font-bold text-[11px] flex items-center justify-center shrink-0">
              BIO
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#0F172A] truncate">
                Sistem gerak manusia
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                Biologi · 10 soal · C1–C4
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0 ml-2">
            Baru
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectExercise('Pergerakan nasional')}
          className="w-full text-left flex items-center justify-between p-3.5 rounded-[16px] bg-white border border-[#E2E8F0] hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#FEF3C7] text-[#B45309] font-bold text-[11px] flex items-center justify-center shrink-0">
              SEJ
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#0F172A] truncate">
                Pergerakan nasional
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                Sejarah · 10 soal · C1–C4
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0 ml-2">
            Baru
          </span>
        </button>
      </div>
    </div>
  );

  const renderBerandaView = () => (
    <div className="px-6 pt-7 pb-6 space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-[26px] font-bold text-[#0F172A]">Beranda</h1>
        <span className="text-[12px] font-medium text-[#64748B]">XI IPA 2</span>
      </div>

      <div className="rounded-[20px] bg-[#2563EB] text-white p-5">
        <p className="text-[12px] text-blue-100 mb-1">Peringkat Saat Ini</p>
        <p className="text-[24px] font-bold mb-1">
          #{currentUserItem.rank} · {currentUserItem.points} poin
        </p>
        <p className="text-[12px] text-blue-100 mb-4">
          {displayedGap} poin lagi untuk naik ke #1
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectTab('latihan')}
            className="px-4 py-2 rounded-[10px] bg-white text-[#2563EB] text-[13px] font-bold cursor-pointer"
          >
            Buka Latihan
          </button>
          <button
            type="button"
            onClick={() => handleSelectTab('peringkat')}
            className="px-4 py-2 rounded-[10px] bg-blue-700 text-white text-[13px] font-semibold cursor-pointer"
          >
            Lihat Peringkat
          </button>
        </div>
      </div>

      <div className="rounded-[16px] bg-white border border-[#E2E8F0] p-4">
        <p className="text-[14px] font-bold text-[#0F172A] mb-1">
          Latihan Terakhir
        </p>
        <p className="text-[13px] text-[#64748B]">
          Barisan dan Deret · BAB 3 ({practiceProgress}/10 selesai)
        </p>
      </div>
    </div>
  );

  const renderProfilView = () => (
    <div className="px-6 pt-7 pb-6 space-y-4">
      <h1 className="text-[26px] font-bold text-[#0F172A]">Profil</h1>

      <div className="rounded-[18px] bg-white border border-[#E2E8F0] p-4 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-full bg-[#25C2A0] text-white font-bold text-[18px] flex items-center justify-center shrink-0">
          RA
        </div>
        <div>
          <p className="text-[16px] font-bold text-[#0F172A]">Rara (kamu)</p>
          <p className="text-[12px] text-[#64748B]">Kelas XI IPA 2 · DOLAN PTI</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[16px] bg-white border border-[#E2E8F0] p-4">
          <p className="text-[12px] text-[#64748B]">Total Poin</p>
          <p className="text-[20px] font-bold text-[#0F172A] mt-1">
            {currentUserItem.points}
          </p>
        </div>
        <div className="rounded-[16px] bg-white border border-[#E2E8F0] p-4">
          <p className="text-[12px] text-[#64748B]">Posisi Kelas</p>
          <p className="text-[20px] font-bold text-[#2563EB] mt-1">
            #{currentUserItem.rank}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070B14] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#F8FAFC] flex flex-col justify-between shadow-2xl">
        {/* Konten Utama */}
        <main className="flex-1">
          {activeTab === 'beranda' && renderBerandaView()}
          {activeTab === 'latihan' && renderLatihanView()}
          {activeTab === 'peringkat' && renderPeringkatView()}
          {activeTab === 'profil' && renderProfilView()}
        </main>

        {/* Bottom Navigation Bar 4 Tab */}
        <nav
          aria-label="Navigasi Utama"
          className="sticky bottom-0 z-20 bg-white border-t border-[#E2E8F0] grid grid-cols-4 py-2 px-2"
        >
          <button
            type="button"
            onClick={() => handleSelectTab('beranda')}
            className={`flex flex-col items-center justify-center py-1 gap-1 transition-colors cursor-pointer ${
              activeTab === 'beranda' ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-medium">Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('latihan')}
            className={`flex flex-col items-center justify-center py-1 gap-1 transition-colors cursor-pointer ${
              activeTab === 'latihan' ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`}
          >
            <List className="w-5 h-5" />
            <span className="text-[11px] font-medium">Latihan</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('peringkat')}
            className={`flex flex-col items-center justify-center py-1 gap-1 transition-colors cursor-pointer ${
              activeTab === 'peringkat' ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[11px] font-medium">Peringkat</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('profil')}
            className={`flex flex-col items-center justify-center py-1 gap-1 transition-colors cursor-pointer ${
              activeTab === 'profil' ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-medium">Profil</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default PracticeFlowScreen;