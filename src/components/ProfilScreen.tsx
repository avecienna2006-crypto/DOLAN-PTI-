import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { MascotFrog } from './MascotFrog';
import { playClickSound } from '../utils/sound';

export interface ProfilScreenProps {
  studentName: string;
  classLabel: string;
  avatarUrl: string | null;
  points: number;
  accuracy: number;
  streakDays: number;
  rankPosition: number;
  soundEnabled?: boolean;
  onChangeName: (name: string) => void;
  onChangeAvatar: (avatarUrl: string | null) => void;
  onBack: () => void;
}

export function ProfileBadgeR({
  label = 'R',
  avatarUrl,
  sizeClass = 'h-9 w-9 text-xs',
}: {
  label?: string;
  avatarUrl?: string | null;
  sizeClass?: string;
}) {
  const initial = (label?.trim()?.[0] || 'R').toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto profil ${label}`}
        className={`${sizeClass} rounded-full object-cover border-2 border-blue-200 shadow-sm shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} inline-flex items-center justify-center rounded-full bg-blue-600 text-white font-extrabold shadow-sm select-none shrink-0`}
    >
      {initial}
    </span>
  );
}

export function ProfilScreen({
  studentName,
  classLabel,
  avatarUrl,
  points,
  accuracy,
  streakDays,
  rankPosition,
  soundEnabled = true,
  onChangeName,
  onChangeAvatar,
  onBack,
}: ProfilScreenProps) {
  const [nameInput, setNameInput] = useState(studentName);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameInput(studentName);
  }, [studentName]);

  const showTempStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2200);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showTempStatus('Pilih file gambar (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showTempStatus('Ukuran foto maksimal 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeAvatar(reader.result);
        showTempStatus('Foto profil berhasil diperbarui.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetPhoto = () => {
    playClickSound(soundEnabled);
    onChangeAvatar(null);
    showTempStatus('Kembali ke avatar maskot.');
  };

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    playClickSound(soundEnabled);
    const trimmed = nameInput.trim();
    if (!trimmed) {
      showTempStatus('Nama tidak boleh kosong.');
      return;
    }
    onChangeName(trimmed);
    setNameInput(trimmed);
    showTempStatus('Nama profil berhasil disimpan.');
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-600 via-blue-500 to-slate-50 flex flex-col">
      <div className="px-5 pt-6 pb-8 text-white">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onBack();
            }}
            className="rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-extrabold transition"
          >
            ← Kembali
          </button>
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wide">
            PROFIL SISWA
          </span>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <div className="relative h-20 w-20 rounded-2xl bg-white p-1 shadow-md flex items-center justify-center shrink-0 overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Foto profil ${studentName}`}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <MascotFrog className="w-full h-full" />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold leading-tight truncate">
              {studentName}
            </h1>
            <p className="text-xs text-blue-100 mt-0.5 truncate">{classLabel}</p>
            <p className="text-[11px] text-blue-200 mt-1">
              Peringkat Saat Ini: <strong className="text-white">#{rankPosition}</strong>
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 rounded-t-[28px] bg-slate-50 px-5 pt-6 pb-8 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
            <p className="text-[11px] font-bold text-slate-500">Poin</p>
            <p className="font-display text-lg font-extrabold text-blue-600 mt-0.5">{points}</p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
            <p className="text-[11px] font-bold text-slate-500">Akurasi</p>
            <p className="font-display text-lg font-extrabold text-emerald-600 mt-0.5">
              {accuracy}%
            </p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 text-center">
            <p className="text-[11px] font-bold text-slate-500">Runtunan</p>
            <p className="font-display text-lg font-extrabold text-amber-500 mt-0.5">
              {streakDays} hr
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800">Foto Profil</span>
            <span className="text-[11px] text-slate-400">JPG, PNG, WEBP (maks. 2 MB)</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                fileInputRef.current?.click();
              }}
              className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-extrabold text-white transition"
            >
              Pilih Foto Baru
            </button>

            {avatarUrl && (
              <button
                type="button"
                onClick={handleResetPhoto}
                className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 transition"
              >
                Pakai Maskot
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSaveName}
          className="rounded-2xl bg-white p-4 border border-slate-200/80 space-y-3"
        >
          <label htmlFor="profile-name-input" className="block text-xs font-extrabold text-slate-800">
            Nama Profil
          </label>
          <input
            id="profile-name-input"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={30}
            placeholder="Masukkan nama Anda"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            {statusMessage ? (
              <span className="text-xs font-bold text-blue-600">{statusMessage}</span>
            ) : (
              <span className="text-[11px] text-slate-400">Tampil di profil &amp; papan skor</span>
            )}
            <button
              type="submit"
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-extrabold text-white transition"
            >
              Simpan Nama
            </button>
          </div>
        </form>

        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 space-y-1">
          <h2 className="text-xs font-extrabold text-slate-800">Informasi Kelas &amp; Aplikasi</h2>
          <p className="text-xs text-slate-600">{classLabel}</p>
          <p className="text-[11px] text-slate-400">
            DOLAN PTI · Pendidikan Teknologi Informasi · Universitas Nurul Huda
          </p>
        </div>
      </div>
    </div>
  );
}