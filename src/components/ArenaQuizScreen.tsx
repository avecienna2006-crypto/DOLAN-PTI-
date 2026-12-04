import React, { useEffect, useState } from 'react';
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
  const [currentIdx, setCurrentIdx] = useState(0);
  const [points, setPoints] = useState(initialPoints);
  const [secondsLeft, setSecondsLeft] = useState(questions[0]?.timeLimitSec ?? 20);
  const [feedbackState, setFeedbackState] = useState<null | {
    isCorrect: boolean;
    earned: number;
    elapsedSec: number;
  }>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx] ?? questions[0];
  const displayQuestionNumber = currentIdx + 1;

  useEffect(() => {
    setSecondsLeft(currentQuestion.timeLimitSec);
  }, [currentIdx, currentQuestion.timeLimitSec]);

  useEffect(() => {
    if (feedbackState || isCompleted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [feedbackState, isCompleted]);

  const handleSelectOption = (optionIdx: number) => {
    if (feedbackState) return;
    const elapsed = Math.max(2, currentQuestion.timeLimitSec - secondsLeft + 1);
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    const earned = isCorrect ? 100 : 0;

    setAnsweredCount((c) => c + 1);
    if (isCorrect) {
      playCorrectSound(soundEnabled);
      setCorrectCount((c) => c + 1);
      setPoints((p) => p + earned);
    } else {
      playWrongSound(soundEnabled);
    }

    setFeedbackState({
      isCorrect,
      earned,
      elapsedSec: elapsed,
    });
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((idx) => idx + 1);
      setFeedbackState(null);
    } else {
      setIsCompleted(true);
    }
  };

  const progressPercent = Math.min(100, Math.round((displayQuestionNumber / totalQuestions) * 100));

  if (isCompleted) {
    const sessionAccuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    return (
      <div className="flex flex-col justify-between min-h-[760px] bg-[#090d1a] text-white p-5">
        <div className="my-auto text-center space-y-4 animate-popIn">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 mx-auto flex items-center justify-center shadow-lg">
            <Trophy className="w-9 h-9" />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Sesi 10 Soal Selesai!
            </p>
            <h2 className="font-display text-3xl font-bold mt-1">Hebat, {playerName}!</h2>
            <p className="text-xs text-slate-400 mt-1">{moduleTitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Total Poin</p>
              <p className="font-display text-2xl font-bold text-amber-400 mt-0.5">{points}</p>
            </div>
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Benar</p>
              <p className="font-display text-2xl font-bold text-emerald-400 mt-0.5">
                {correctCount}/{totalQuestions}
              </p>
            </div>
            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-3.5">
              <p className="text-[11px] text-slate-400">Akurasi</p>
              <p className="font-display text-2xl font-bold text-sky-400 mt-0.5">
                {sessionAccuracy}%
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onFinishSession(moduleId, points, answeredCount, correctCount)}
          className="w-full rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm py-3.5 transition shadow-lg"
        >
          Simpan Skor & Kembali ke Beranda
        </button>
      </div>
    );
  }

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
            {playerName} · <span className="text-amber-400">{points} poin</span>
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
                feedbackState.isCorrect
                  ? 'bg-[#4ef2c2] text-slate-950'
                  : 'bg-rose-400 text-slate-950'
              }`}
            >
              <div className="w-8 h-8 rounded-full border-2 border-slate-900/70 mx-auto flex items-center justify-center mb-2">
                {feedbackState.isCorrect ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <h2 className="font-display text-3xl font-bold">
                {feedbackState.isCorrect ? 'Benar!' : 'Kurang Tepat!'}
              </h2>
              <p className="text-xs font-semibold mt-1 opacity-90">
                +{feedbackState.earned} poin · menjawab dalam {feedbackState.elapsedSec} detik
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">Progres Soal</p>
                <p className="font-display text-2xl font-bold text-white mt-0.5">
                  {displayQuestionNumber} / {totalQuestions}
                </p>
              </div>
              <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">Total poin</p>
                <p className="font-display text-2xl font-bold text-amber-400 mt-0.5">{points}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#131b33] border border-slate-800 p-4">
              <p className="text-[11px] font-semibold text-slate-400 mb-1">Pembahasan</p>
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
            Ketuk satu jawaban. Selesaikan 10 soal untuk mengumpulkan poin!
          </p>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              {currentIdx + 1 < totalQuestions
                ? 'Lanjut ke soal berikutnya untuk menyelesaikan sesi.'
                : 'Semua 10 soal telah dijawab!'}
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
