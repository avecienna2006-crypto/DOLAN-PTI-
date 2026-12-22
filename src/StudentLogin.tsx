import { FormEvent, useState } from 'react';
import { ArrowLeft, KeyRound, School, UserRound } from 'lucide-react';

type Props = {
  onSuccess: (nama: string, kelas: string, token: string) => void;
  onBack: () => void;
};

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export function StudentLogin({ onSuccess, onBack }: Props) {
  const [kodeKelas, setKodeKelas] = useState('');
  const [nis, setNis] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/mobile/masuk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kodeKelas: kodeKelas.trim(),
          nis: nis.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.data?.token || !result.data?.siswa) {
        throw new Error(
          result.pesan || 'Kode kelas atau NIS tidak cocok.'
        );
      }

      onSuccess(
        result.data.siswa.nama,
        result.data.siswa.kelas,
        result.data.token
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'API tidak dapat dihubungi. Pastikan API DOLAN sedang berjalan.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-gradient-to-b from-blue-600 via-sky-400 to-sky-100 p-5">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-3xl border border-white/70 bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-blue-700"
        >
          <ArrowLeft size={17} />
          Kembali
        </button>

        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <UserRound />
        </div>

        <h1 className="text-2xl font-black text-slate-900">
          Masuk sebagai siswa
        </h1>
        <p className="mb-5 mt-1 text-sm text-slate-600">
          Gunakan data kelas yang diberikan guru.
        </p>

        <label className="mb-1 block text-sm font-bold text-slate-700">
          Kode kelas
        </label>
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-300 px-3">
          <School size={18} className="text-slate-400" />
          <input
            required
            value={kodeKelas}
            onChange={(e) => setKodeKelas(e.target.value.toUpperCase())}
            placeholder="Contoh: KLS-7Q2"
            className="w-full py-3 outline-none"
          />
        </div>

        <label className="mb-1 block text-sm font-bold text-slate-700">
          NIS
        </label>
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-300 px-3">
          <KeyRound size={18} className="text-slate-400" />
          <input
            required
            value={nis}
            onChange={(e) => setNis(e.target.value)}
            placeholder="Masukkan NIS dari guru"
            className="w-full py-3 outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"
          >
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 py-3 font-extrabold text-white shadow-lg disabled:opacity-60"
        >
          {loading ? 'Memeriksa…' : 'Masuk dan mulai'}
        </button>

        <p className="mt-3 text-center text-xs text-slate-500">
          Akun siswa diperiksa melalui API DOLAN.
        </p>
      </form>
    </div>
  );
}