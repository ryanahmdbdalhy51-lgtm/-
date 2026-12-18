import { Star } from 'lucide-react';
import type { ChemistryLaw } from '../types/chemistry';
import { KatexInline, LawFormulaDisplay } from './MathFormula';

interface LawCardProps {
  law: ChemistryLaw;
  chapterTitle: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  showChapterLabel?: boolean;
}

export function LawCard({
  law,
  chapterTitle,
  isFavorite,
  onToggleFavorite,
  showChapterLabel = false,
}: LawCardProps) {
  const paddedNumber = String(law.number).padStart(2, '0');

  return (
    <article
      className="group flex flex-col bg-white dark:bg-[#151b24] border border-[#e3e7ee] dark:border-[#252f3f] rounded-2xl p-5 sm:p-6 transition-colors duration-200 hover:border-[#cbd3df] dark:hover:border-[#344156]"
    >
      {/* Top metadata row (unboxed clean typography + 44px star button) */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[0.76rem] text-[#647082] dark:text-[#8f9cae] tabular-nums mb-1">
            <span>قانون {paddedNumber}</span>
            {showChapterLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{chapterTitle}</span>
              </>
            )}
          </div>
          <h3 className="font-display font-semibold text-[1.12rem] sm:text-[1.2rem] leading-snug text-[#141923] dark:text-[#f1f5f9]">
            {law.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(law.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `إزالة ${law.name} من المفضلة` : `إضافة ${law.name} إلى المفضلة`}
          className={`min-h-[44px] min-w-[44px] -mt-1.5 -ml-2 flex items-center justify-center rounded-xl transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6e6e] dark:focus-visible:ring-[#2cb5b0] shrink-0 ${
            isFavorite
              ? 'text-[#d97706] dark:text-[#fbbf24] hover:bg-[#fef3c7]/60 dark:hover:bg-[#78350f]/25'
              : 'text-[#8b95a5] dark:text-[#6e7b8f] hover:text-[#141923] dark:hover:text-[#edf1f5] hover:bg-[#f2f4f7] dark:hover:bg-[#1e2633]'
          }`}
        >
          <Star
            className="w-5 h-5"
            fill={isFavorite ? 'currentColor' : 'none'}
            strokeWidth={isFavorite ? 1.8 : 1.7}
          />
        </button>
      </div>

      {/* Prominent Formula Stage (soft surface contrast, no nested borders) */}
      <div className="bg-[#f4f7f8] dark:bg-[#10151d] rounded-xl px-4 py-4 sm:py-5 mb-5">
        <LawFormulaDisplay law={law} />
      </div>

      {/* Symbols & Units */}
      <div className="mb-4">
        <h4 className="text-[0.8rem] font-semibold text-[#0d6e6e] dark:text-[#4fd1cc] mb-2">
          رموز القانون ووحداته
        </h4>
        <ul className="space-y-1.5">
          {law.symbols.map((sym, idx) => (
            <li
              key={idx}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[0.9rem] leading-relaxed"
            >
              <span className="text-[#27303f] dark:text-[#d5dce6]">
                <span className="font-semibold text-[#141923] dark:text-[#f1f5f9] ml-1.5">
                  {sym.isLatex ? (
                    <KatexInline latex={sym.symbol} className="text-[0.95em]" />
                  ) : (
                    sym.symbol
                  )}
                </span>
                <span aria-hidden="true" className="text-[#9aa4b2] mx-1">
                  —
                </span>
                {sym.meaning}
              </span>
              {sym.unit && (
                <span className="text-[0.78rem] font-mono-math text-[#647082] dark:text-[#94a3b8]">
                  {sym.unit}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Divider */}
      <div className="border-t border-[#eceff4] dark:border-[#232c3b] my-1" />

      {/* Short Solved Example */}
      <div className="pt-3 mb-4 space-y-1.5 text-[0.9rem]">
        <h4 className="text-[0.8rem] font-semibold text-[#475569] dark:text-[#94a3b8]">
          مثال محلول
        </h4>
        <p className="text-[#1f2937] dark:text-[#e2e8f0] leading-relaxed">
          {law.example.question}
        </p>
        <p className="text-[#525c6c] dark:text-[#9fb0c4] leading-relaxed text-[0.87rem]">
          <span className="font-medium text-[#374151] dark:text-[#cbd5e1]">الحل: </span>
          {law.example.solutionSteps}
        </p>
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-[0.84rem] text-[#525c6c] dark:text-[#9fb0c4]">الناتج:</span>
          {law.example.answerLatex ? (
            <span className="font-semibold text-[#047857] dark:text-[#34d399]">
              <KatexInline latex={law.example.answerLatex} className="text-[0.96em]" />
            </span>
          ) : (
            <span className="font-semibold text-[#047857] dark:text-[#34d399]">
              {law.example.answer}
            </span>
          )}
        </div>
      </div>

      {/* When to use (pushed to card bottom for clean alignment across grid) */}
      <div className="mt-auto pt-3 border-t border-[#eceff4] dark:border-[#232c3b] text-[0.86rem] leading-relaxed text-[#4b5563] dark:text-[#a8b3c2]">
        <span className="font-semibold text-[#141923] dark:text-[#e2e8f0]">متى أستخدمه؟ </span>
        {law.whenToUse}
      </div>
    </article>
  );
}
