import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  Shuffle,
  Star,
  XCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/laws';
import { QUIZ_QUESTIONS } from '../data/quiz';
import type { ChapterId, QuizQuestion, QuizQuestionType } from '../types/chemistry';
import { KatexInline } from './MathFormula';

interface QuizModeProps {
  initialChapter: ChapterId | 'all';
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onExit: () => void;
}

type TypeFilter = 'all' | QuizQuestionType;

function shuffleQuestions(items: QuizQuestion[]): QuizQuestion[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizMode({
  initialChapter,
  favorites,
  onToggleFavorite,
  onExit,
}: QuizModeProps) {
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'all'>(initialChapter);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [revealedManually, setRevealedManually] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    const filtered = QUIZ_QUESTIONS.filter((q) => {
      const matchChapter = chapterFilter === 'all' || q.chapterId === chapterFilter;
      const matchType = typeFilter === 'all' || q.type === typeFilter;
      return matchChapter && matchType;
    });
    return shuffleSeed > 0 ? shuffleQuestions(filtered) : filtered;
  }, [chapterFilter, typeFilter, shuffleSeed]);

  const currentQuestion = questions[currentIndex] ?? null;
  const isRevealed = selectedOptionId !== null || revealedManually;
  const isCorrect =
    selectedOptionId !== null &&
    currentQuestion !== null &&
    selectedOptionId === currentQuestion.correctOptionId;

  const resetProgress = (nextShuffleSeed = shuffleSeed) => {
    setShuffleSeed(nextShuffleSeed);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setRevealedManually(false);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  const handleChapterChange = (next: ChapterId | 'all') => {
    setChapterFilter(next);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setRevealedManually(false);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  const handleTypeChange = (next: TypeFilter) => {
    setTypeFilter(next);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setRevealedManually(false);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  const handleSelectOption = (optionId: string) => {
    if (isRevealed || !currentQuestion) return;
    setSelectedOptionId(optionId);
    setAnsweredCount((prev) => prev + 1);
    if (optionId === currentQuestion.correctOptionId) {
      setScore((prev) => prev + 1);
    }
  };

  const handleRevealSolution = () => {
    if (isRevealed || !currentQuestion) return;
    setRevealedManually(true);
    setAnsweredCount((prev) => prev + 1);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setRevealedManually(false);
    } else {
      setFinished(true);
    }
  };

  const chapterName = (id: ChapterId) =>
    CHAPTERS.find((c) => c.id === id)?.title ?? '';

  return (
    <section className="max-w-3xl mx-auto">
      {/* Top Quiz Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-[0.88rem] font-medium text-[#525c6c] dark:text-[#9fb0c4] hover:text-[#0d6e6e] dark:hover:text-[#5ce0db] mb-1.5 min-h-[36px] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى القوانين</span>
          </button>
          <h1 className="font-display font-bold text-[1.5rem] sm:text-[1.75rem] text-[#141923] dark:text-[#f1f5f9]">
            وضع الاختبار السريع
          </h1>
        </div>

        <button
          type="button"
          onClick={() => resetProgress(shuffleSeed + 1)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-[0.86rem] font-medium bg-white dark:bg-[#151b24] border border-[#dce1e8] dark:border-[#273244] text-[#374151] dark:text-[#d5dce6] hover:border-[#0d6e6e] dark:hover:border-[#2cb5b0] transition-colors whitespace-nowrap shrink-0"
        >
          <Shuffle className="w-4 h-4" />
          <span>ترتيب عشوائي</span>
        </button>
      </div>

      {/* Interactive Filter Controls */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 formula-scroll">
          <button
            type="button"
            onClick={() => handleChapterChange('all')}
            className={`min-h-[40px] px-3.5 rounded-lg text-[0.84rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
              chapterFilter === 'all'
                ? 'bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218]'
                : 'bg-[#ebeef2] dark:bg-[#1a222e] text-[#475569] dark:text-[#a8b3c2] hover:text-[#141923] dark:hover:text-[#edf1f5]'
            }`}
          >
            كل الفصول
          </button>
          {CHAPTERS.map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              onClick={() => handleChapterChange(chapter.id)}
              className={`min-h-[40px] px-3.5 rounded-lg text-[0.84rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
                chapterFilter === chapter.id
                  ? 'bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218]'
                  : 'bg-[#ebeef2] dark:bg-[#1a222e] text-[#475569] dark:text-[#a8b3c2] hover:text-[#141923] dark:hover:text-[#edf1f5]'
              }`}
            >
              {chapter.shortTitle}
            </button>
          ))}
        </div>

        <div className="inline-flex self-start items-center gap-1 p-1 rounded-xl bg-[#ebeef2] dark:bg-[#1a222e]">
          {[
            { id: 'all' as const, label: 'جميع الأسئلة' },
            { id: 'pick-law' as const, label: 'اختر القانون' },
            { id: 'solve-problem' as const, label: 'حل مسألة' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTypeChange(item.id)}
              className={`min-h-[36px] px-3 rounded-lg text-[0.82rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
                typeFilter === item.id
                  ? 'bg-white dark:bg-[#111720] text-[#141923] dark:text-[#f1f5f9] shadow-xs'
                  : 'text-[#525c6c] dark:text-[#94a3b8] hover:text-[#141923] dark:hover:text-[#edf1f5]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state if filter yields no questions */}
      {questions.length === 0 ? (
        <div className="bg-white dark:bg-[#151b24] border border-[#e3e7ee] dark:border-[#252f3f] rounded-2xl p-8 text-center">
          <p className="text-[#475569] dark:text-[#9fb0c4] mb-4">
            لا توجد أسئلة مطابقة لهذا الاختيار. جرّب اختيار «جميع الأسئلة».
          </p>
          <button
            type="button"
            onClick={() => {
              setChapterFilter('all');
              setTypeFilter('all');
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218] text-[0.9rem] font-medium"
          >
            عرض كل الأسئلة
          </button>
        </div>
      ) : finished ? (
        /* Summary Screen */
        <div className="bg-white dark:bg-[#151b24] border border-[#e3e7ee] dark:border-[#252f3f] rounded-2xl p-6 sm:p-10 text-center">
          <div className="text-[0.84rem] text-[#647082] dark:text-[#8f9cae] mb-2">
            نتيجة الاختبار
          </div>
          <div className="font-display font-bold text-[2.5rem] sm:text-[3rem] text-[#0d6e6e] dark:text-[#4fd1cc] tabular-nums leading-none mb-3">
            {score} / {questions.length}
          </div>
          <p className="text-[#475569] dark:text-[#a8b3c2] text-[1rem] mb-7 max-w-md mx-auto leading-relaxed">
            {score === questions.length
              ? 'أداء ممتاز! أتقنت جميع أسئلة هذه المجموعة.'
              : score >= Math.ceil(questions.length * 0.7)
              ? 'نتيجة رائعة. راجع القوانين التي أخطأت فيها لتثبيتها أكثر.'
              : 'بداية جيدة. عُد إلى بطاقات القوانين والأمثلة المحلولة ثم أعد المحاولة.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => resetProgress(shuffleSeed + 1)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218] font-medium text-[0.94rem] hover:bg-[#095757] dark:hover:bg-[#24a19c] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة الاختبار</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#f1f4f7] dark:bg-[#1e2633] text-[#141923] dark:text-[#edf1f5] font-medium text-[0.94rem] hover:bg-[#e5e9ef] dark:hover:bg-[#273244] transition-colors"
            >
              <span>العودة إلى القوانين</span>
            </button>
          </div>
        </div>
      ) : currentQuestion ? (
        /* Active Question Card */
        <div className="bg-white dark:bg-[#151b24] border border-[#e3e7ee] dark:border-[#252f3f] rounded-2xl p-5 sm:p-7">
          {/* Progress row */}
          <div className="flex items-center justify-between gap-3 text-[0.82rem] text-[#647082] dark:text-[#8f9cae] tabular-nums mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <span>
                سؤال {currentIndex + 1} من {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{chapterName(currentQuestion.chapterId)}</span>
            </div>
            <span>
              النتيجة: {score} / {answeredCount}
            </span>
          </div>

          {/* Slim progress bar */}
          <div className="w-full h-1.5 rounded-full bg-[#eef1f5] dark:bg-[#202938] overflow-hidden mb-6">
            <div
              className="h-full bg-[#0d6e6e] dark:bg-[#2cb5b0] transition-all duration-300"
              style={{
                width: `${((currentIndex + (isRevealed ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>

          {/* Question type quiet label */}
          <div className="text-[0.8rem] font-semibold text-[#0d6e6e] dark:text-[#4fd1cc] mb-2">
            {currentQuestion.type === 'pick-law'
              ? 'اختر القانون المناسب للمسألة'
              : 'حل المسألة واختر الإجابة الصحيحة'}
          </div>

          {/* Prompt */}
          <h2 className="font-display font-semibold text-[1.15rem] sm:text-[1.28rem] text-[#141923] dark:text-[#f1f5f9] leading-relaxed mb-6">
            {currentQuestion.prompt}
          </h2>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            {currentQuestion.options.map((option) => {
              const isOptionCorrect = option.id === currentQuestion.correctOptionId;
              const isOptionSelected = option.id === selectedOptionId;

              let optionClasses =
                'bg-[#f7f9fb] dark:bg-[#10151d] border-[#dfe5ec] dark:border-[#263143] text-[#141923] dark:text-[#edf1f5] hover:border-[#0d6e6e] dark:hover:border-[#2cb5b0]';

              if (isRevealed) {
                if (isOptionCorrect) {
                  optionClasses =
                    'bg-[#ecfdf5] dark:bg-[#064e3b]/35 border-[#059669] dark:border-[#34d399] text-[#065f46] dark:text-[#a7f3d0]';
                } else if (isOptionSelected && !isOptionCorrect) {
                  optionClasses =
                    'bg-[#fef2f2] dark:bg-[#7f1d1d]/30 border-[#dc2626] dark:border-[#f87171] text-[#991b1b] dark:text-[#fecaca]';
                } else {
                  optionClasses =
                    'bg-[#f7f9fb]/60 dark:bg-[#10151d]/50 border-[#e7ebf0] dark:border-[#202938] text-[#6b7280] dark:text-[#7c899c] opacity-75';
                }
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectOption(option.id)}
                  disabled={isRevealed}
                  className={`min-h-[54px] w-full text-right border rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6e6e] dark:focus-visible:ring-[#2cb5b0] ${optionClasses}`}
                >
                  <div className="flex flex-col items-start gap-1 min-w-0">
                    <span className="font-medium text-[0.95rem] leading-snug">
                      {option.label}
                    </span>
                    {option.latex && (
                      <span className="text-[0.88rem] opacity-90">
                        <KatexInline latex={option.latex} />
                      </span>
                    )}
                  </div>

                  {isRevealed && isOptionCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-[#34d399] shrink-0" />
                  )}
                  {isRevealed && isOptionSelected && !isOptionCorrect && (
                    <XCircle className="w-5 h-5 text-[#dc2626] dark:text-[#f87171] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Pre-reveal helper button */}
          {!isRevealed && (
            <div className="flex justify-start">
              <button
                type="button"
                onClick={handleRevealSolution}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-[0.88rem] font-medium text-[#525c6c] dark:text-[#9fb0c4] hover:text-[#141923] dark:hover:text-[#edf1f5] hover:bg-[#f2f4f7] dark:hover:bg-[#1e2633] transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>إظهار الحل مباشرة</span>
              </button>
            </div>
          )}

          {/* Solution Explanation */}
          {isRevealed && (
            <div className="mt-2 pt-5 border-t border-[#e7ebf0] dark:border-[#242e3e] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-[0.92rem] font-semibold">
                  {revealedManually ? (
                    <>
                      <Eye className="w-4 h-4 text-[#0d6e6e] dark:text-[#4fd1cc]" />
                      <span className="text-[#0d6e6e] dark:text-[#4fd1cc]">
                        الحل والشرح
                      </span>
                    </>
                  ) : isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-[#34d399]" />
                      <span className="text-[#047857] dark:text-[#34d399]">
                        إجابة صحيحة
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#dc2626] dark:text-[#f87171]" />
                      <span className="text-[#b91c1c] dark:text-[#f87171]">
                        إجابة غير صحيحة
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(currentQuestion.lawId)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-[0.82rem] font-medium transition-colors ${
                    favorites.includes(currentQuestion.lawId)
                      ? 'text-[#b45309] dark:text-[#fbbf24] bg-[#fef3c7]/70 dark:bg-[#78350f]/25'
                      : 'text-[#525c6c] dark:text-[#9fb0c4] hover:bg-[#f2f4f7] dark:hover:bg-[#1e2633]'
                  }`}
                >
                  <Star
                    className="w-4 h-4"
                    fill={favorites.includes(currentQuestion.lawId) ? 'currentColor' : 'none'}
                  />
                  <span>
                    {favorites.includes(currentQuestion.lawId)
                      ? 'محفوظ في المفضلة'
                      : 'احفظ القانون'}
                  </span>
                </button>
              </div>

              <div className="bg-[#f4f7f8] dark:bg-[#10151d] rounded-xl px-4 py-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.86rem] font-semibold text-[#141923] dark:text-[#f1f5f9]">
                    القانون المستخدم: {currentQuestion.lawName}
                  </span>
                  {currentQuestion.lawFormulaLatex ? (
                    <span className="text-[0.95rem] text-[#0d6e6e] dark:text-[#5ce0db]">
                      <KatexInline latex={currentQuestion.lawFormulaLatex} />
                    </span>
                  ) : (
                    <span className="text-[0.86rem] font-medium text-[#0d6e6e] dark:text-[#5ce0db]">
                      {currentQuestion.lawFormulaText}
                    </span>
                  )}
                </div>
                <p className="text-[0.92rem] text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                  {currentQuestion.solution}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[48px] px-6 rounded-xl bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218] font-medium text-[0.94rem] hover:bg-[#095757] dark:hover:bg-[#24a19c] transition-colors w-full sm:w-auto"
                >
                  {currentIndex + 1 < questions.length ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
