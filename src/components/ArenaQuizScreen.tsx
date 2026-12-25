
import React, { useEffect, useRef, useState } from 'react';
import { Check, ArrowLeft, Sparkles, Trophy } from 'lucide-react';
import { QuestionItem } from '../data/questions';
import { playCorrectSound, playWrongSound } from '../utils/sound';

interface ArenaQuizScreenProps {
  moduleId: string;
  moduleTitle: string;
  questions: QuestionItem[];
  playerName: string;
  initialPoints: number;
  soundEnabled: boolean;
  onFinishSession: (
    moduleId: string,
    finalPoints: number,
    answeredCount: number,
    correctCount: number
  ) => void;
  onExitArena: () => void;
}

interface QuizFeedback {
  isCorrect: boolean;
  earned: number;
  elapsedSec: number;
  unanswered?: boolean;
}

interface SavedQuizProgress {
  moduleId: string;
  playerName: string;
  questionCount: number;
  currentIdx: number;
  points: number;
  secondsLeft: number;
  feedbackState: QuizFeedback | null;
  answeredCount: number;
  correctCount: number;
  unansweredCount: number;
  isCompleted: boolean;
}

const OPTION_STYLES = [
  'bg-indigo-300 hover:bg-indigo-200 text-slate-950',
  'bg-amber-300 hover:bg-amber-200 text-slate-950',
  'bg-teal-300 hover:bg-teal-200 text-slate-950',
  'bg-pink-300 hover:bg-pink-200 text-slate-950',
];

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const ArenaQuizScreen: React.FC<ArenaQuizScreenProps> = ({
  moduleId,
  moduleTitle,
  questions,
  playerName,
  initialPoints,
  soundEnabled,
  onFinishSession,
  onExitArena,
}) => {
  const storageKey = `dolan-arena-progress:${moduleId}:${playerName}`;

  // Membaca progres sebelumnya jika tersedia.
  const [savedProgress] = useState<SavedQuizProgress | null>(() => {
    if (typeof window === 'undefined') return null;

    try {
      const rawProgress = window.localStorage.getItem(storageKey);
      if (!rawProgress) return null;

      const parsed = JSON.parse(rawProgress) as SavedQuizProgress;

      if (
        parsed.moduleId !== moduleId ||
        parsed.playerName !== playerName ||
        parsed.questionCount !== questions.length ||
        parsed.currentIdx < 0 ||
        parsed.currentIdx >= Math.max(questions.length, 1)
      ) {
        window.localStorage.removeItem(storageKey);
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  });

  const [currentIdx, setCurrentIdx] = useState(savedProgress?.currentIdx ?? 0);
  const [points, setPoints] = useState(savedProgress?.points ?? initialPoints);

  const [secondsLeft, setSecondsLeft] = useState(
    savedProgress?.secondsLeft ?? questions[0]?.timeLimitSec ?? 20
  );

  const [feedbackState, setFeedbackState] = useState<QuizFeedback | null>(
    savedProgress?.feedbackState ?? null
  );

  const [answeredCount, setAnsweredCount] = useState(
    savedProgress?.answeredCount ?? 0
  );

  const [correctCount, setCorrectCount] = useState(
    savedProgress?.correctCount ?? 0
  );

  const [unansweredCount, setUnansweredCount] = useState(
    savedProgress?.unansweredCount ?? 0
  );

  const [isCompleted, setIsCompleted] = useState(
    savedProgress?.isCompleted ?? false
  );

  // Mencegah jawaban tercatat lebih dari satu kali.
  const handledQuestionRef = useRef<number | null>(
    savedProgress?.feedbackState ? savedProgress.currentIdx : null
  );

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx] ?? questions[0];
  const displayQuestionNumber = currentIdx + 1;

  // Pindah ke soal berikutnya.
  const handleNextQuestion = () => {
    if (currentIdx + 1 < totalQuestions) {
      const nextIdx = currentIdx + 1;

      setCurrentIdx(nextIdx);
      setFeedbackState(null);
      setSecondsLeft(questions[nextIdx]?.timeLimitSec ?? 20);

      handledQuestionRef.current = null;
    } else {
      setIsCompleted(true);
    }
  };

  // Menangani waktu yang habis.
  const handleTimeExpired = () => {
    if (
      feedbackState ||
      isCompleted ||
      handledQuestionRef.current === currentIdx ||
      !currentQuestion
    ) {
      return;
    }

    handledQuestionRef.current = currentIdx;

    setSecondsLeft(0);
    setUnansweredCount((count) => count + 1);

    setFeedbackState({
      isCorrect: false,
      earned: 0,
      elapsedSec: currentQuestion.timeLimitSec,
      unanswered: true,
    });
  };

  // Timer berjalan setiap satu detik.
  useEffect(() => {
    if (feedbackState || isCompleted || !currentQuestion) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentIdx, feedbackState, isCompleted, currentQuestion]);

  // Ketika timer mencapai nol, soal otomatis dikunci.
  useEffect(() => {
    if (secondsLeft === 0 && !feedbackState && !isCompleted) {
      handleTimeExpired();
    }
  }, [secondsLeft, feedbackState, isCompleted]);

  // Otomatis berpindah setelah waktu habis.
  useEffect(() => {
    if (!feedbackState?.unanswered || isCompleted) return;

    const timeout = window.setTimeout(() => {
      handleNextQuestion();
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [feedbackState, isCompleted, currentIdx]);

  // Menyimpan progres kuis ke localStorage.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const progress: SavedQuizProgress = {
      moduleId,
      playerName,
      questionCount: totalQuestions,
      currentIdx,
      points,
      secondsLeft,
      feedbackState,
      answeredCount,
      correctCount,
      unansweredCount,
      isCompleted,
    };

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify(progress)
      );
    } catch {
      // Aplikasi tetap berjalan jika penyimpanan tidak tersedia.
    }
  }, [
    storageKey,
    moduleId,
    playerName,
    totalQuestions,
    currentIdx,
    points,
    secondsLeft,
    feedbackState,
    answeredCount,
    correctCount,
    unansweredCount,
    isCompleted,
  ]);

  // Memilih jawaban.
  const handleSelectOption = (optionIdx: number) => {
    if (
      feedbackState ||
      isCompleted ||
      handledQuestionRef.current === currentIdx ||
      !currentQuestion
    ) {
      return;
    }

    handledQuestionRef.current = currentIdx;

    const elapsed = Math.max(
      0,
      currentQuestion.timeLimitSec - secondsLeft
    );

    const isCorrect = optionIdx === currentQuestion.correctIndex;
    const earned = isCorrect ? 100 : 0;

    setAnsweredCount((count) => count + 1);

    if (isCorrect) {
      playCorrectSound(soundEnabled);

      setCorrectCount((count) => count + 1);
      setPoints((currentPoints) => currentPoints + earned);
    } else {
      playWrongSound(soundEnabled);
    }

    setFeedbackState({
      isCorrect,
      earned,
      elapsedSec: elapsed,
    });
  };

  const progressPercent =
    totalQuestions > 0
      ? Math.min(
          100,
          Math.round((displayQuestionNumber / totalQuestions) * 100)
        )
      : 0;

  // Penanganan jika soal kosong.
  if (totalQuestions === 0 || !currentQuestion) {
    return (
      <div className="flex flex-col justify-center min-h-[760px] bg-[#090d1a] text-white p-5 text-center">
        <p className="text-slate-300">
          Belum ada soal untuk sesi ini.
        </p>

        <button
          type="button"
          onClick={onExitArena}
          className="w-full mt-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm py-3.5 transition shadow-lg"
        >
          Kembali
        </button>
      </div>
    );
  }

  // Layar hasil akhir.
  if (isCompleted) {
    const sessionAccuracy =
      answeredCount > 0
        ? Math.round((correctCount / answeredCount) * 100)
        : 0;

    const wrongCount = Math.max(0, answeredCount - correctCount);

    return (
      <div className="flex flex-col justify-between min-h-[760px] bg-[#090d1a] text-white p-5">
        <div className="my-auto text-center space-y-4 animate-popIn">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 mx-auto flex items-center justify-center shadow-lg">
            <Trophy className="w-9 h-9" />
          </div>

          <div>
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Sesi {totalQuestions} Soal Selesai!
            </p>

            <h2 className="font-display text-3xl font-bold mt-1">
              Hebat, {playerName}!
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              {moduleTitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">
                Total Poin
              </p>

              <p className="font-display text-2xl font-bold text-amber-400 mt-0.5">
                {points}
              </p>
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">
                Akurasi
              </p>

              <p className="font-display text-2xl font-bold text-sky-400 mt-0.5">
                {sessionAccuracy}%
              </p>
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">
                Benar
              </p>

              <p className="font-display text-2xl font-bold text-emerald-400 mt-0.5">
                {correctCount}
              </p>
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">
                Salah
              </p>

              <p className="font-display text-2xl font-bold text-rose-400 mt-0.5">
                {wrongCount}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">
                Tidak dijawab
              </p>

              <p className="font-display text-2xl font-bold text-slate-200 mt-0.5">
                {unansweredCount}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Total soal: {correctCount + wrongCount + unansweredCount} / {totalQuestions}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              window.localStorage.removeItem(storageKey);
            } catch {
              // Tidak menghalangi proses penyimpanan skor.
            }

            onFinishSession(
              moduleId,
              points,
              answeredCount,
              correctCount
            );
          }}
          className="w-full rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm py-3.5 transition shadow-lg"
        >
          Simpan Skor & Kembali ke Beranda
        </button>
      </div>
    );
  }

  // Layar utama kuis.
  return (
    <div className="flex flex-col justify-between min-h-[760px] bg-[#090d1a] text-white p-4">
      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
          <button
            type="button"
            onClick={onExitArena}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />

            <span>
              Soal {displayQuestionNumber} / {totalQuestions}
            </span>
          </button>

          <span className="font-bold text-white">
            {playerName} ·{' '}
            <span className="text-amber-400">
              {points} poin
            </span>
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-5">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {!feedbackState ? (
          <>
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-5 mb-5 shadow-lg">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                {currentQuestion.topic}
              </p>

              <h2 className="font-display text-lg sm:text-xl font-bold leading-snug text-white">
                {currentQuestion.question}
              </h2>

              <p className="text-[11px] text-slate-400 mt-2.5">
                Lihat juga di smartboard · sisa {secondsLeft} detik
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`rounded-2xl min-h-[142px] p-3.5 flex flex-col items-center justify-center text-center shadow-md transition active:scale-[0.98] ${OPTION_STYLES[idx]}`}
                >
                  <span className="font-display text-xl font-bold mb-1">
                    {OPTION_LABELS[idx]}
                  </span>

                  <span className="font-display text-base sm:text-lg font-bold leading-snug">
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3.5 animate-popIn">
            <div
              className={`rounded-2xl p-6 text-center shadow-lg ${
                feedbackState.unanswered
                  ? 'bg-amber-300 text-slate-950'
                  : feedbackState.isCorrect
                    ? 'bg-[#4ef2c2] text-slate-950'
                    : 'bg-rose-400 text-slate-950'
              }`}
            >
              <div className="w-8 h-8 rounded-full border-2 border-slate-900/70 mx-auto flex items-center justify-center mb-2">
                {feedbackState.unanswered ? (
                  <span className="font-bold text-lg">!</span>
                ) : feedbackState.isCorrect ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <h2 className="font-display text-3xl font-bold">
                {feedbackState.unanswered
                  ? 'Waktu Habis!'
                  : feedbackState.isCorrect
                    ? 'Benar!'
                    : 'Kurang Tepat!'}
              </h2>

              <p className="text-xs font-semibold mt-1 opacity-90">
                {feedbackState.unanswered
                  ? 'Soal dicatat tidak dijawab.'
                  : `+${feedbackState.earned} poin · menjawab dalam ${feedbackState.elapsedSec} detik`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">
                  Progres Soal
                </p>

                <p className="font-display text-2xl font-bold text-white mt-0.5">
                  {displayQuestionNumber} / {totalQuestions}
                </p>
              </div>

              <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">
                  Total poin
                </p>

                <p className="font-display text-2xl font-bold text-amber-400 mt-0.5">
                  {points}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <p className="text-[11px] font-semibold text-slate-400 mb-1">
                Pembahasan
              </p>

              <p className="text-xs font-mono text-slate-100 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 text-center">
        {!feedbackState ? (
          <p className="text-[11px] text-slate-400">
            Ketuk satu jawaban. Selesaikan {totalQuestions} soal untuk mengumpulkan poin!
          </p>
        ) : feedbackState.unanswered ? (
          <p className="text-[11px] text-slate-400">
            Waktu habis. Berpindah otomatis ke soal berikutnya...
          </p>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              {currentIdx + 1 < totalQuestions
                ? 'Lanjut ke soal berikutnya untuk menyelesaikan sesi.'
                : 'Semua soal telah dijawab!'}
            </p>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full rounded-xl bg-orange-500 hover:bg-orange-400 text-xs font-extrabold text-white py-3 transition shadow"
            >
              {currentIdx + 1 < totalQuestions
                ? `Lanjut Soal ${displayQuestionNumber + 1} / ${totalQuestions}`
                : 'Lihat Hasil Akhir'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
