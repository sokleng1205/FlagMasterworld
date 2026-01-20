
export interface Country {
  name: string;
  code: string;
  capital: string;
  currency: string;
  region: string;
  emoji: string;
}

export enum QuizType {
  FLAG_TO_COUNTRY = 'FLAG_TO_COUNTRY',
  COUNTRY_TO_CAPITAL = 'COUNTRY_TO_CAPITAL',
  COUNTRY_TO_CURRENCY = 'COUNTRY_TO_CURRENCY'
}

export interface QuizQuestion {
  id: string;
  type: QuizType;
  question: string;
  correctAnswer: string;
  options: string[];
  flagCode?: string;
}

export interface UserStats {
  score: number;
  totalAnswered: number;
  masteryList: string[]; // Country codes mastered
}
