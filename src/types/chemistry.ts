export type ChapterId =
  | 'solutions'
  | 'acids-bases'
  | 'redox'
  | 'electrochemistry';

export type FontScale = 'normal' | 'large' | 'xlarge';

export interface ChapterMeta {
  id: ChapterId;
  shortTitle: string;
  title: string;
  description: string;
  orderLabel: string;
}

/**
 * Formula rendering parts allow combining crisp KaTeX math expressions
 * with properly shaped Arabic RTL terms (preventing disconnected Arabic glyphs in KaTeX).
 */
export type FormulaPart =
  | { type: 'katex'; latex: string }
  | { type: 'text'; value: string }
  | {
      type: 'fraction';
      numerator: string;
      denominator: string;
      numeratorIsLatex?: boolean;
      denominatorIsLatex?: boolean;
    };

export interface SymbolExplanation {
  symbol: string;
  isLatex?: boolean;
  meaning: string;
  unit?: string;
}

export interface OxidationRule {
  label: string;
  value: string;
}

export interface ChemistryLaw {
  id: string;
  chapterId: ChapterId;
  number: number;
  name: string;
  rawFormula: string;
  formulaMode: 'katex' | 'hybrid' | 'rule';
  latex?: string;
  parts?: FormulaPart[];
  ruleItems?: OxidationRule[];
  symbols: SymbolExplanation[];
  example: {
    question: string;
    solutionSteps: string;
    answer: string;
    answerLatex?: string;
  };
  whenToUse: string;
  keywords: string[];
}

export type QuizQuestionType = 'pick-law' | 'solve-problem';

export interface QuizOption {
  id: string;
  label: string;
  latex?: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: ChapterId;
  type: QuizQuestionType;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  lawId: string;
  lawName: string;
  lawFormulaLatex?: string;
  lawFormulaText: string;
  solution: string;
}
