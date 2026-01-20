
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Country, QuizQuestion, QuizType } from '../types';
import { COUNTRIES } from '../constants';
import { sounds } from '../services/soundService';

interface QuizProps {
  level: number;
  onComplete: (score: number, levelUnlocked: boolean) => void;
  onExit: () => void;
}

const Quiz: React.FC<QuizProps> = ({ level, onComplete, onExit }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const autoNextTimerRef = useRef<number | null>(null);

  const QUESTIONS_PER_LEVEL = 5;

  const generateQuestions = useCallback(() => {
    const poolSize = 15;
    const startIdx = ((level - 1) * 3) % (COUNTRIES.length - poolSize);
    const countryPool = COUNTRIES.slice(startIdx, startIdx + poolSize);
    
    const newQuestions: QuizQuestion[] = [];
    const shuffledPool = [...countryPool].sort(() => Math.random() - 0.5).slice(0, QUESTIONS_PER_LEVEL);

    shuffledPool.forEach((country, idx) => {
      const typeSeed = Math.random();
      let type: QuizType;
      let question: string;
      let correctAnswer: string;
      let flagCode: string | undefined;

      if (typeSeed < 0.33) {
        type = QuizType.FLAG_TO_COUNTRY;
        question = "តើទង់ជាតិនេះជារបស់ប្រទេសណា?";
        correctAnswer = country.name;
        flagCode = country.code;
      } else if (typeSeed < 0.66) {
        type = QuizType.COUNTRY_TO_CAPITAL;
        question = `តើទីក្រុងហ្លួងរបស់ប្រទេស ${country.name} ឈ្មោះអ្វី?`;
        correctAnswer = country.capital;
      } else {
        type = QuizType.COUNTRY_TO_CURRENCY;
        question = `តើរូបិយប័ណ្ណអ្វីដែលត្រូវបានប្រើនៅក្នុងប្រទេស ${country.name}?`;
        correctAnswer = country.currency;
      }

      const optionsSet = new Set<string>([correctAnswer]);
      while (optionsSet.size < 4) {
        const decoy = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
        let decoyValue = '';
        if (type === QuizType.FLAG_TO_COUNTRY) decoyValue = decoy.name;
        else if (type === QuizType.COUNTRY_TO_CAPITAL) decoyValue = decoy.capital;
        else decoyValue = decoy.currency;
        
        if (decoyValue && decoyValue !== correctAnswer) {
            optionsSet.add(decoyValue);
        }
      }

      newQuestions.push({
        id: `q-${idx}`,
        type,
        question,
        correctAnswer,
        options: Array.from(optionsSet).sort(() => Math.random() - 0.5),
        flagCode
      });
    });

    setQuestions(newQuestions);
  }, [level]);

  useEffect(() => {
    generateQuestions();
    return () => {
      if (autoNextTimerRef.current) window.clearTimeout(autoNextTimerRef.current);
    };
  }, [generateQuestions]);

  const nextQuestion = useCallback(() => {
    if (autoNextTimerRef.current) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowSummary(true);
    }
  }, [currentIndex, questions.length]);

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    
    if (option === questions[currentIndex].correctAnswer) {
      setScore(s => s + 1);
      sounds.playCorrect();
    } else {
      sounds.playWrong();
    }

    autoNextTimerRef.current = window.setTimeout(() => {
      nextQuestion();
    }, 1500);
  };

  const handleManualNext = () => {
    sounds.playClick();
    nextQuestion();
  };

  if (questions.length === 0) return <div className="p-8 text-center text-gray-500 font-khmer">កំពុងរៀបចំការប្រកួត...</div>;

  if (showSummary) {
    const levelUnlocked = score >= 4; // Requirement is now 4 out of 5 (80%)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-in fade-in duration-500 font-khmer">
        <div className={`w-24 h-24 ${levelUnlocked ? 'bg-yellow-100' : 'bg-blue-100'} rounded-full flex items-center justify-center mb-6`}>
          <i className={`fas ${levelUnlocked ? 'fa-crown text-yellow-600' : 'fa-trophy text-blue-600'} text-4xl`}></i>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {levelUnlocked ? 'ឡើងកម្រិត!' : 'បញ្ចប់ការប្រកួត!'}
        </h2>
        <p className="text-gray-500 mb-8">អ្នកទទួលបានពិន្ទុ {score} ក្នុងចំណោម {questions.length}</p>
        
        {!levelUnlocked && score < 4 && (
          <p className="text-sm text-amber-600 font-bold mb-8 uppercase tracking-wider">ត្រូវទទួលបាន ៤/៥ ដើម្បីបើកកម្រិតបន្ទាប់</p>
        )}

        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button 
            onClick={() => onComplete(score, levelUnlocked)}
            className="w-full bg-blue-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-200 active:scale-95 transition-transform"
          >
            បន្តទៅមុខ
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-md mx-auto p-4 flex flex-col min-h-[80vh] font-khmer">
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => { sounds.playClick(); onExit(); }} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors">
          <i className="fas fa-times text-lg"></i>
        </button>
        <div className="flex-1 mx-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">កម្រិត {level}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{currentIndex + 1}/{questions.length}</span>
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-300" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 relative overflow-hidden">
          {isAnswered && (
            <div className={`absolute top-0 left-0 w-1 h-full ${selectedOption === currentQ.correctAnswer ? 'bg-green-500' : 'bg-red-500'}`}></div>
          )}
          {currentQ.flagCode && (
            <div className="w-full aspect-[2/1] rounded-xl overflow-hidden mb-6 bg-gray-50 border border-gray-100 shadow-sm">
              <img 
                src={`https://flagcdn.com/w640/${currentQ.flagCode}.png`} 
                alt="Question Flag"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <h3 className="text-xl font-bold text-gray-800 text-center leading-tight">
            {currentQ.question}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-8">
          {currentQ.options.map((option, idx) => {
            let stateClass = "bg-white border-gray-200 hover:border-blue-400 text-gray-700";
            if (isAnswered) {
              if (option === currentQ.correctAnswer) {
                stateClass = "bg-green-50 border-green-500 text-green-700 ring-4 ring-green-100";
              } else if (option === selectedOption) {
                stateClass = "bg-red-50 border-red-500 text-red-700 ring-4 ring-red-100";
              } else {
                stateClass = "bg-gray-50 border-gray-100 text-gray-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleOptionSelect(option)}
                className={`w-full py-4 px-6 rounded-2xl border-2 text-left font-bold transition-all ${stateClass} ${!isAnswered ? 'active:scale-[0.98]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {isAnswered && option === currentQ.correctAnswer && <i className="fas fa-check-circle animate-in zoom-in"></i>}
                  {isAnswered && option === selectedOption && option !== currentQ.correctAnswer && <i className="fas fa-times-circle animate-in zoom-in"></i>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sticky bottom-4">
        {isAnswered && (
          <button 
            onClick={handleManualNext}
            className="w-full bg-gray-900 text-white font-bold py-5 rounded-2xl shadow-2xl active:scale-95 transition-all animate-in slide-in-from-bottom-4 duration-300 flex items-center justify-center gap-2"
          >
            <span>{currentIndex === questions.length - 1 ? 'បញ្ចប់ការប្រកួត' : 'សំណួរបន្ទាប់'}</span>
            <i className="fas fa-arrow-right text-xs opacity-50"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default Quiz;
