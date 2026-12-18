import { useMemo } from 'react';
import katex from 'katex';
import type { ChemistryLaw, FormulaPart } from '../types/chemistry';

interface KatexInlineProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function KatexInline({ latex, displayMode = false, className = '' }: KatexInlineProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      dir="ltr"
      className={`inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function renderHybridPart(part: FormulaPart, index: number) {
  if (part.type === 'katex') {
    return (
      <KatexInline
        key={index}
        latex={part.latex}
        className="text-[1.08em] leading-none"
      />
    );
  }

  if (part.type === 'text') {
    return (
      <span
        key={index}
        dir="rtl"
        className="font-medium text-[0.95em] text-[#141923] dark:text-[#edf1f5] whitespace-nowrap"
      >
        {part.value}
      </span>
    );
  }

  // Hybrid mathematical fraction preserving Arabic ligatures and RTL word order
  return (
    <span
      key={index}
      className="inline-flex flex-col items-center justify-center align-middle mx-1 px-1"
    >
      <span className="px-2 pb-1 text-[0.86em] font-medium leading-tight border-b-[1.5px] border-[#141923]/75 dark:border-[#edf1f5]/75 text-[#141923] dark:text-[#edf1f5] whitespace-nowrap">
        {part.numeratorIsLatex ? (
          <KatexInline latex={part.numerator} />
        ) : (
          <span dir="rtl">{part.numerator}</span>
        )}
      </span>
      <span className="px-2 pt-1 text-[0.86em] font-medium leading-tight text-[#141923] dark:text-[#edf1f5] whitespace-nowrap">
        {part.denominatorIsLatex ? (
          <KatexInline latex={part.denominator} />
        ) : (
          <span dir="rtl">{part.denominator}</span>
        )}
      </span>
    </span>
  );
}

interface LawFormulaDisplayProps {
  law: ChemistryLaw;
}

export function LawFormulaDisplay({ law }: LawFormulaDisplayProps) {
  if (law.formulaMode === 'katex' && law.latex) {
    return (
      <div className="formula-scroll overflow-x-auto py-1 text-center">
        <KatexInline
          latex={law.latex}
          displayMode
          className="text-[1.08rem] sm:text-[1.18rem] text-[#0d2f33] dark:text-[#edf1f5]"
        />
      </div>
    );
  }

  if (law.formulaMode === 'hybrid' && law.parts) {
    // Keep pure-symbol leading formulas LTR while Arabic-named equations read naturally RTL
    const isLeftToRightHybrid =
      law.id === 'sol-molality' ||
      law.id === 'ab-buffer';

    return (
      <div
        dir={isLeftToRightHybrid ? 'ltr' : 'rtl'}
        className="formula-scroll overflow-x-auto py-1.5 flex items-center justify-center flex-wrap gap-x-2 gap-y-2 text-[1rem] sm:text-[1.08rem] text-[#0d2f33] dark:text-[#edf1f5]"
      >
        {law.parts.map((part, idx) => renderHybridPart(part, idx))}
      </div>
    );
  }

  if (law.ruleItems && law.ruleItems.length > 0) {
    return (
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[0.9rem] py-0.5">
        {law.ruleItems.map((item) => (
          <div
            key={item.label}
            className="flex items-baseline justify-between gap-3 pb-1.5 border-b border-[#e4e7ec]/80 dark:border-[#2a3444]/80"
          >
            <dt className="text-[#374151] dark:text-[#cbd5e1] font-medium">
              {item.label}
            </dt>
            <dd
              dir="ltr"
              className="font-mono-math text-[0.92rem] font-semibold text-[#0d6e6e] dark:text-[#5ce0db] shrink-0"
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <p className="text-center font-display font-semibold text-[1.04rem] sm:text-[1.12rem] text-[#141923] dark:text-[#edf1f5] leading-relaxed">
      {law.rawFormula}
    </p>
  );
}
