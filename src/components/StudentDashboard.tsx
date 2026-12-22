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
  Gamepad2,
} from 'lucide-react';
import {
  LeaderboardEntry,
  PRACTICE_MODULES,
  PracticeModule,
} from '../data/questions';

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
  bestScores: Record<string, number>;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeName: (newName: string) => void;
  onChangeAvatar: (newAvatarUrl: string | null) => void;
  onStartLiveArena: (roomCode: string, nickname: string) => void;
  onStartModule: (mod: PracticeModule) => void;
  onOpenMiniGames: () => void;
  onBackToLanding: () => void;
  activeTab: 'beranda' | 'latihan' | 'peringkat' | 'profil';
  onTabChange: (
    tab: 'beranda' | 'latihan' | 'peringkat' | 'profil'
  ) => void;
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
  bestScores,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onChangeName,
  onChangeAvatar,
  onStartLiveArena,
  onStartModule,
  onOpenMiniGames,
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
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'R';

  const triggerToast = (message: string) => {
    setSavedToast(message);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handlePhotoUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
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
    event.target.value = '';
  };

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();

    if (!nameDraft.trim()) return;

    onChangeName(nameDraft.trim());
    triggerToast('Profil berhasil diperbarui!');
  };

  const pointsProgressWidth =
    points === 0
      ? '0%'
      : `${Math.min(100, Math.round((points / 1200) * 100))}%`;

  const rankProgressWidth =
    points === 0
      ? '0%'
      : `${Math.max(20, 100 - (rankPosition - 1) * 20)}%`;

  const accuracyProgressWidth =
    accuracy === 0 ? '0%' : `${Math.min(100, accuracy)}%`;

  return (
    <div className="flex min-h-[760px] flex-col bg-slate-50 text-slate-900">
      <header className="flex items-center justify-between border-b border-slate-100 bg-white px-4 pb-3 pt-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onTabChange('profil')}
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-emerald-200 bg-emerald-100 text-sm font-extrabold text-emerald-700 transition hover:ring-2 hover:ring-emerald-300"
            title="Buka Menu Profil"
            aria-label="Buka Menu Profil"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Foto ${studentName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </button>

          <div>
            <p className="text-[11px] font-semibold leading-tight text-slate-400">
              {classLabel}
            </p>
            <h2 className="text-base font-extrabold leading-tight text-slate-900">
              Hai, {studentName}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMusic}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
            title={musicEnabled ? 'Matikan Musik' : 'Nyalakan Musik'}
          >
            {musicEnabled ? (
              <Music className="h-4 w-4 text-blue-600" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowRoomModal(true)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
            aria-label="Ruang Kelas"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
        {activeTab === 'beranda' && (
          <>
            <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 p-4 text-white shadow-lg shadow-blue-600/20">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-blue-100">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                <span>Sesi baru siap dimulai di kelasmu</span>
              </div>

              <h3 className="font-display text-xl font-bold leading-snug">
                Speed Clash
                <br />
                Matematika · Bab 3
              </h3>

              <p className="mb-3.5 mt-1 text-xs text-blue-100/90">
                Kelas XI DKV · 0 siswa bergabung (Jadilah yang pertama!)
              </p>

              <button
                type="button"
                onClick={() => {
                  setNicknameInput(studentName);
                  setRoomCodeInput('');
                  setShowRoomModal(true);
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-blue-700 shadow transition hover:bg-blue-50"
              >
                <span>Mulai sesi kelas</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenMiniGames}
              className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 p-3.5 text-left text-white shadow-md transition hover:opacity-95"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <Gamepad2 className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-extrabold">
                      Zona Mini-Game Seru
                    </p>
                    <span className="rounded-full bg-slate-950/30 px-2 py-0.5 text-[9px] font-extrabold uppercase">
                      Combo x4
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-amber-50">
                    Color Studio · Alur Logika · Sakelar Biner
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setNicknameInput(studentName);
                setRoomCodeInput('');
                setShowRoomModal(true);
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    Punya kode room?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ketik kode atau pindai QR di smartboard
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
                <p className="text-[10px] font-bold text-slate-400">
                  Poin minggu ini
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-slate-900">
                  {points}
                </p>
                <div className="my-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: pointsProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-bold text-slate-400">
                  {points === 0 ? 'Baru mulai' : `+${points} poin`}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
                <p className="text-[10px] font-bold text-slate-400">
                  Peringkat kelas
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-slate-900">
                  {points === 0 ? '-' : `#${rankPosition}`}
                </p>
                <div className="my-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: rankProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-slate-400">
                  dari 32 siswa
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
                <p className="text-[10px] font-bold text-slate-400">Akurasi</p>
                <p className="mt-0.5 font-display text-xl font-bold text-slate-900">
                  {accuracy}%
                </p>
                <div className="my-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: accuracyProgressWidth }}
                  />
                </div>
                <p className="text-[10px] font-bold text-blue-600">
                  {streakDays === 0
                    ? '0 hari beruntun'
                    : `${streakDays} hari beruntun`}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Latihan mandiri
                </h3>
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
                const best = bestScores[mod.id];
                const statusLabel =
                  doneCount === 0 && typeof best !== 'number'
                    ? `baru · 0/${mod.questionCount}`
                    : doneCount >= mod.questionCount ||
                        typeof best === 'number'
                      ? `selesai${
                          typeof best === 'number' ? ` · nilai ${best}` : ''
                        }`
                      : `lanjut ${doneCount}/${mod.questionCount}`;

                return (
                  <div
                    key={mod.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                          mod.badgeColor === 'orange'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {mod.chapter}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {mod.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {mod.subject} · {mod.questionCount} soal · {statusLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartModule(mod)}
                      className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:opacity-95 ${
                        mod.badgeColor === 'orange'
                          ? 'bg-blue-600'
                          : 'bg-emerald-600'
                      }`}
                    >
                      {doneCount > 0 && doneCount < mod.questionCount
                        ? 'Lanjutkan'
                        : 'Main'}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'latihan' && (
          <section className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
              <h2 className="font-display text-xl font-extrabold">
                Latihan Mandiri
              </h2>
              <p className="mt-1 text-xs text-blue-100">
                Pilih materi yang ingin kamu pelajari.
              </p>
            </div>

            {PRACTICE_MODULES.map((mod) => {
              const doneCount = moduleProgress[mod.id] ?? 0;
              const best = bestScores[mod.id];
              const statusLabel =
                typeof best === 'number'
                  ? `Nilai terbaik ${best}`
                  : doneCount > 0
                    ? `Progres ${doneCount}/${mod.questionCount} soal`
                    : `Belum dimulai · 0/${mod.questionCount} soal`;

              return (
                <div
                  key={mod.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                        mod.badgeColor === 'orange'
                          ? 'bg-orange-100 text-orange-700'
                          : mod.badgeColor === 'emerald'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {mod.chapter}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {mod.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {mod.subject} · {mod.questionCount} soal
                      </p>
                      <p className="text-[11px] font-semibold text-blue-600">
                        {statusLabel}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartModule(mod)}
                    className="shrink-0 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-blue-700"
                  >
                    {doneCount > 0 && doneCount < mod.questionCount
                      ? 'Lanjutkan'
                      : 'Mulai'}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {activeTab === 'peringkat' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-4 text-white">
              <p className="text-xs font-semibold text-indigo-100">
                Papan Skor Kelas
              </p>
              <h3 className="mt-0.5 font-display text-xl font-bold">
                {classLabel}
              </h3>
              <p className="mt-1 text-xs text-indigo-100">
                Poin {studentName} saat ini:{' '}
                <span className="font-extrabold text-amber-300">
                  {points} poin
                </span>
              </p>
            </div>

            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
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
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                          item.isCurrentUser
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {displayRank}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {item.isCurrentUser
                            ? `${studentName} (Kamu)`
                            : item.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.className} · Akurasi{' '}
                          {item.isCurrentUser
                            ? `${accuracy}%`
                            : item.accuracy}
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
              className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Profil Siswa · SMK Nurul Huda</span>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-200 bg-emerald-100 text-xl font-extrabold text-emerald-700">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={`Foto ${studentName}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-extrabold text-slate-800">
                    Foto Profil
                  </p>
                  <p className="text-[11px] text-slate-500">
                    JPG, PNG, WEBP (maks. 2 MB)
                  </p>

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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-blue-700"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Ganti Foto
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeAvatar(null);
                          triggerToast('Foto profil dikembalikan ke inisial.');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  maxLength={30}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Kelas & Sekolah:{' '}
                <strong className="text-slate-900">{classLabel}</strong>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Music
                      className={`h-4 w-4 ${
                        musicEnabled ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    {musicEnabled ? 'Musik ON' : 'Musik OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4 text-emerald-600" />
                        Efek ON
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4 text-slate-400" />
                        Efek OFF
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-700"
                >
                  Simpan
                </button>
              </div>

              {savedToast && (
                <div className="flex items-center gap-1.5 pt-1 text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                  {savedToast}
                </div>
              )}
            </form>

            <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
              <div className="space-y-1">
                <p className="font-extrabold text-slate-800">
                  DOLAN PTI — Edukasi Interaktif
                </p>
                <p>SMK Nurul Huda · Kelas XI DKV</p>
                <p>
                  Dikembangkan oleh Pendidikan Teknologi Informasi · Universitas
                  Nurul Huda
                </p>
              </div>

              <button
                type="button"
                onClick={onBackToLanding}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Kembali ke Halaman Awal
              </button>
            </div>
          </div>
        )}
      </main>

      <nav className="grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2">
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
              className={`flex flex-col items-center justify-center rounded-xl py-1 transition ${
                isActive
                  ? 'font-extrabold text-blue-600'
                  : 'font-semibold text-slate-400 hover:text-slate-600'
              }`}
            >
              <Icon className="mb-0.5 h-5 w-5" />
              <span className="text-[11px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {showRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-[#0b1021] p-6 text-white shadow-2xl">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-display text-lg font-bold">
              A
            </div>

            <h3 className="text-center font-display text-xl font-bold">
              ASALink Arena
            </h3>
            <p className="mb-5 mt-1 text-center text-xs text-slate-400">
              Masukkan kode room baru atau langsung mulai arena (10 soal).
            </p>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                  Kode room
                </label>
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(event) => setRoomCodeInput(event.target.value)}
                  placeholder="Contoh: 102 405"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#161e38] px-4 py-3 text-center font-display text-2xl font-bold tracking-widest text-amber-400 placeholder:text-base placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                  Nama panggilan
                </label>
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(event) => setNicknameInput(event.target.value)}
                  placeholder="Contoh: RASA"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#161e38] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowRoomModal(false);
                onStartLiveArena(
                  roomCodeInput || '102 405',
                  nicknameInput || studentName
                );
              }}
              className="mt-5 w-full rounded-xl bg-orange-500 py-3 text-sm font-extrabold text-white transition hover:bg-orange-400"
            >
              Masuk arena (10 Soal)
            </button>

            <button
              type="button"
              onClick={() => setShowRoomModal(false)}
              className="mt-2.5 w-full py-1 text-xs text-slate-400 hover:text-white"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;