import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ArrowRight,
  QrCode,
  Home,
  BookOpen,
  Trophy,
  User,
  Sparkles,
  CheckCircle2,
  Volume2,
  VolumeX,
  Music,
  Camera,
  Trash2,
  LogOut,
} from 'lucide-react';
import { LeaderboardEntry, PRACTICE_MODULES, PracticeModule } from '../data/questions';

interface StudentDashboardProps {
  studentName: string;
  avatarUrl: string | null;
  classLabel: string;
  points: number;
  accuracy: number;
  streakDays: number;
  rankPosition: number;
  leaderboard: LeaderboardEntry[];
  moduleProgress: Record<string, number>;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeName: (newName: string) => void;
  onChangeAvatar: (newAvatarUrl: string | null) => void;
  onStartLiveArena: (roomCode: string, nickname: string) => void;
  onStartModule: (mod: PracticeModule) => void;
  onBackToLanding: () => void;
  activeTab: 'beranda' | 'latihan' | 'peringkat' | 'profil';
  onTabChange: (tab: 'beranda' | 'latihan' | 'peringkat' | 'profil') => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  studentName,
  avatarUrl,
  classLabel,
  points,
  accuracy,
  streakDays,
  rankPosition,
  leaderboard,
  moduleProgress,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onChangeName,
  onChangeAvatar,
  onStartLiveArena,
  onStartModule,
  onBackToLanding,
  activeTab,
  onTabChange,
}) => {
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState(studentName);
  const [nameDraft, setNameDraft] = useState(studentName);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameDraft(studentName);
    setNicknameInput(studentName);
  }, [studentName]);

  const initials =
    studentName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'R';

  const triggerToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerToast('Pilih file gambar (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      triggerToast('Ukuran foto maksimal 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeAvatar(reader.result);
        triggerToast('Foto profil berhasil diperbarui!');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    onChangeName(nameDraft.trim());
    triggerToast('Profil berhasil diperbarui!');
  };

  const pointsProgressWidth = points === 0 ? '0%' : `${Math.min(100, Math.round((points / 1200) * 100))}%`;
  const rankProgressWidth = points === 0 ? '0%' : `${Math.max(20, 100 - (rankPosition - 1) * 20)}%`;
  const accuracyProgressWidth = accuracy === 0 ? '0%' : `${Math.min(100, accuracy)}%`;

  return (
    <div className="flex flex-col min-h-[760px] bg-slate-50 text-slate-900">
      {/* Top Header: Klik badge/foto profil selalu masuk ke menu Profil */}
      <header className="flex items-center justify-between px-4 pt-4 pb-3 bg-white border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onTabChange('profil')}
            className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-sm flex items-center justify-center border border-emerald-200 overflow-hidden hover:ring-2 hover:ring-emerald-300 transition"
            title="Buka Menu Profil"
            aria-label="Buka Menu Profil"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Foto ${studentName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </button>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 leading-tight">{classLabel}</p>
            <h2 className="text-base font-extrabold text-slate-900 leading-tight">
              Hai, {studentName}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMusic}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition"
            title={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
          >
            {musicEnabled ? (
              <Music className="w-4 h-4 text-blue-600" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowRoomModal(true)}
            className="relative w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition"
            aria-label="Ruang Kelas"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 py-3.5 space-y-3.5 overflow-y-auto no-scrollbar">
        {activeTab === 'beranda' && (
          <>
            {/* Live Class Banner Card */}
            <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 p-4 text-white shadow-lg shadow-blue-600/20">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-100 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                <span>Sesi baru siap dimulai di kelasmu</span>
              </div>

              <h3 className="font-display text-xl font-bold leading-snug">
                Speed Clash
                <br />
                Matematika · Bab 3
              </h3>

              <p className="text-xs text-blue-100/90 mt-1 mb-3.5">
                Kelas XI DKV · 0 siswa bergabung (Jadilah yang pertama!)
              </p>

              <button
                type="button"
                onClick={() => {
                  setNicknameInput(studentName);
                  setRoomCodeInput('');
                  setShowRoomModal(true);
                }}
                className="w-full rounded-2xl bg-white text-blue-700 font-extrabold text-sm py-2.5 px-4 flex items-center justify-between shadow hover:bg-blue-50 transition"
              >
                <span>Mulai sesi kelas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Room Code Entry Card */}
            <button
              type="button"
              onClick={() => {
                setNicknameInput(studentName);
                setRoomCodeInput('');
                setShowRoomModal(true);
              }}
              className="w-full text-left rounded-2xl bg-white border border-slate-200/90 p-3.5 flex items-center justify-between shadow-xs hover:border-blue-300 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Punya kode room?</p>
                  <p className="text-[11px] text-slate-500">
                    Ketik kode atau pindai QR di smartboard
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* 3-Column Metrics Row */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white border border-slate-200/80 p-3">
                <p className="text-[10px] font-bold text-slate-400">Poin minggu ini</p>
                <p className="font-display text-xl font-bold text-slate-900 mt-0.5">{points}</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden my-1.5">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: pointsProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-bold text-slate-400">
                  {points === 0 ? 'Baru mulai' : `+${points} poin`}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-3">
                <p className="text-[10px] font-bold text-slate-400">Peringkat kelas</p>
                <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {points === 0 ? '-' : `#${rankPosition}`}
                </p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden my-1.5">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: rankProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-slate-400">dari 32 siswa</p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-3">
                <p className="text-[10px] font-bold text-slate-400">Akurasi</p>
                <p className="font-display text-xl font-bold text-slate-900 mt-0.5">{accuracy}%</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden my-1.5">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: accuracyProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-bold text-blue-600">
                  {streakDays === 0 ? '0 hari beruntun' : `${streakDays} hari beruntun`}
                </p>
              </div>
            </div>

            {/* Latihan Mandiri Section */}
            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Latihan mandiri</h3>
                <button
                  type="button"
                  onClick={() => onTabChange('latihan')}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Semua
                </button>
              </div>

              {PRACTICE_MODULES.slice(0, 2).map((mod) => {
                const doneCount = moduleProgress[mod.id] ?? 0;
                const statusLabel =
                  doneCount === 0
                    ? `baru · 0/${mod.questionCount}`
                    : doneCount >= mod.questionCount
                    ? `selesai ${mod.questionCount}/${mod.questionCount}`
                    : `lanjut ${doneCount}/${mod.questionCount}`;

                return (
                  <div
                    key={mod.id}
                    className="rounded-2xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center font-extrabold text-xs ${
                          mod.badgeColor === 'orange'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {mod.chapter}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 truncate">{mod.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {mod.subject} · {mod.questionCount} soal · {statusLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartModule(mod)}
                      className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:opacity-95 ${
                        mod.badgeColor === 'orange' ? 'bg-blue-600' : 'bg-emerald-600'
                      }`}
                    >
                      Main
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'latihan' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">Semua Latihan Mandiri</h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                {PRACTICE_MODULES.length} Modul (10 Soal/Modul)
              </span>
            </div>

            {PRACTICE_MODULES.map((mod) => {
              const doneCount = moduleProgress[mod.id] ?? 0;
              return (
                <div
                  key={mod.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-xs ${
                        mod.badgeColor === 'orange'
                          ? 'bg-orange-100 text-orange-700'
                          : mod.badgeColor === 'emerald'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {mod.chapter}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{mod.title}</p>
                      <p className="text-xs text-slate-500">
                        {mod.subject} · {mod.questionCount} soal · progres {doneCount}/{mod.questionCount}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartModule(mod)}
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-4 py-2 transition"
                  >
                    Main
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'peringkat' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-4 text-white">
              <p className="text-xs font-semibold text-indigo-100">Papan Skor Kelas</p>
              <h3 className="font-display text-xl font-bold mt-0.5">{classLabel}</h3>
              <p className="text-xs text-indigo-100 mt-1">
                Poin {studentName} saat ini:{' '}
                <span className="font-extrabold text-amber-300">{points} poin</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
              {leaderboard.map((item, index) => {
                const displayRank = points === 0 ? '-' : `#${index + 1}`;
                return (
                  <div
                    key={item.name}
                    className={`flex items-center justify-between p-3.5 ${
                      item.isCurrentUser ? 'bg-blue-50/70' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center ${
                          item.isCurrentUser
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {displayRank}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {item.isCurrentUser ? `${studentName} (Kamu)` : item.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.className} · Akurasi {item.isCurrentUser ? `${accuracy}%` : item.accuracy}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-base font-bold text-blue-700">
                      {item.isCurrentUser ? points : item.points} poin
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'profil' && (
          <div className="space-y-3">
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Profil Siswa · SMK Nurul Huda</span>
              </div>

              {/* Foto Profil & Upload */}
              <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xl flex items-center justify-center border-2 border-emerald-200 overflow-hidden shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={`Foto ${studentName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <div className="space-y-1.5 min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-slate-800">Foto Profil</p>
                  <p className="text-[11px] text-slate-500">JPG, PNG, WEBP (maks. 2 MB)</p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-extrabold px-3 py-1.5 transition"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Ganti Foto
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeAvatar(null);
                          triggerToast('Foto profil dikembalikan ke inisial.');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={30}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs text-slate-600">
                Kelas & Sekolah: <strong className="text-slate-900">{classLabel}</strong>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Music className={`w-4 h-4 ${musicEnabled ? 'text-blue-600' : 'text-slate-400'}`} />
                    {musicEnabled ? 'Musik ON' : 'Musik OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-600" /> Efek ON
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-slate-400" /> Efek OFF
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-4 py-2"
                >
                  Simpan
                </button>
              </div>

              {savedToast && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 pt-1">
                  <CheckCircle2 className="w-4 h-4" /> {savedToast}
                </div>
              )}
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 text-xs text-slate-500 space-y-2">
              <div className="space-y-1">
                <p className="font-extrabold text-slate-800">DOLAN PTI — Edukasi Interaktif</p>
                <p>SMK Nurul Huda · Kelas XI DKV</p>
                <p>Dikembangkan oleh Pendidikan Teknologi Informasi · Universitas Nurul Huda</p>
              </div>

              <button
                type="button"
                onClick={onBackToLanding}
                className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs py-2 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Kembali ke Halaman Awal
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="grid grid-cols-4 bg-white border-t border-slate-200 py-2 px-2">
        {[
          { id: 'beranda', label: 'Beranda', icon: Home },
          { id: 'latihan', label: 'Latihan', icon: BookOpen },
          { id: 'peringkat', label: 'Peringkat', icon: Trophy },
          { id: 'profil', label: 'Profil', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id as typeof activeTab)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                isActive ? 'text-blue-600 font-extrabold' : 'text-slate-400 font-semibold hover:text-slate-600'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[11px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Room Join Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#0b1021] text-white p-6 border border-slate-800 shadow-2xl animate-popIn">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 mx-auto flex items-center justify-center font-display font-bold text-lg mb-3">
              A
            </div>
            <h3 className="font-display text-xl font-bold text-center">ASALink Arena</h3>
            <p className="text-xs text-slate-400 text-center mt-1 mb-5">
              Masukkan kode room baru atau langsung mulai arena (10 soal).
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Kode room
                </label>
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value)}
                  placeholder="Contoh: 102 405"
                  className="w-full rounded-xl bg-[#161e38] border border-slate-700/80 py-3 px-4 text-center font-display text-2xl font-bold tracking-widest text-amber-400 placeholder:text-slate-600 placeholder:text-base focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Nama panggilan
                </label>
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Contoh: RASA"
                  className="w-full rounded-xl bg-[#161e38] border border-slate-700/80 py-2.5 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowRoomModal(false);
                onStartLiveArena(roomCodeInput || '102 405', nicknameInput || studentName);
              }}
              className="mt-5 w-full rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-sm py-3 transition"
            >
              Masuk arena (10 Soal)
            </button>

            <button
              type="button"
              onClick={() => setShowRoomModal(false)}
              className="mt-2.5 w-full text-xs text-slate-400 hover:text-white py-1"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};