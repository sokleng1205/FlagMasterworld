
import React, { useState, useEffect } from 'react';
import Quiz from './components/Quiz';
import LearningHub from './components/LearningHub';
import { sounds } from './services/soundService';

enum Screen {
  HOME,
  QUIZ,
  LEARN
}

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.HOME);
  const [score, setScore] = useState<number | null>(null);
  const [level, setLevel] = useState<number>(() => {
    const saved = localStorage.getItem('fm_level');
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    localStorage.setItem('fm_level', level.toString());
  }, [level]);

  const handleLevelComplete = (finalScore: number, unlocked: boolean) => {
    setScore(finalScore);
    if (unlocked && level < 10) {
      setLevel(prev => prev + 1);
      sounds.playLevelUp();
    } else {
      sounds.playClick();
    }
    setCurrentScreen(Screen.HOME);
  };

  const navigate = (screen: Screen) => {
    sounds.playClick();
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.HOME:
        return (
          <div className="flex flex-col items-center justify-center min-h-[85vh] p-6 text-center animate-in fade-in duration-700 font-khmer">
            <div className="relative mb-8">
               <div className="absolute -inset-8 bg-blue-500/10 blur-3xl rounded-full"></div>
               <div className="relative w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl shadow-blue-100 flex items-center justify-center border border-gray-50">
                 <i className="fas fa-flag-checkered text-6xl text-blue-600"></i>
                 <div className="absolute -top-2 -right-2 bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-black border-4 border-white shadow-lg">
                   {level}
                 </div>
               </div>
            </div>
            
            <h1 className="text-5xl font-black text-gray-900 mb-2 tracking-tight">
              គ្រូ<span className="text-blue-600">ទង់ជាតិ</span>
            </h1>
            <div className="mb-8 flex flex-col items-center">
              <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3">វឌ្ឍនភាពរបស់អ្នក៖ កម្រិត {level}/១០</span>
              <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <div 
                  className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000" 
                  style={{ width: `${(level / 10) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="w-full max-w-xs space-y-4">
              <button 
                onClick={() => navigate(Screen.QUIZ)}
                className="group w-full bg-blue-600 text-white font-bold py-5 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <i className="fas fa-bolt text-blue-200 group-hover:scale-125 transition-transform"></i>
                ការប្រកួតកម្រិត {level}
              </button>
              
              <button 
                onClick={() => navigate(Screen.LEARN)}
                className="w-full bg-white border-2 border-gray-100 text-gray-700 font-bold py-5 rounded-2xl hover:border-blue-400 hover:bg-blue-50/30 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <i className="fas fa-map text-gray-400"></i>
                មជ្ឈមណ្ឌលសិក្សា
              </button>
            </div>

            {score !== null && (
              <div className="mt-8 p-4 bg-green-50 rounded-2xl border border-green-100 inline-flex items-center gap-3 animate-in zoom-in duration-500">
                <i className="fas fa-star text-green-500"></i>
                <span className="text-green-700 font-bold">ពិន្ទុចុងក្រោយ៖ {score}/៥</span>
              </div>
            )}
          </div>
        );
      case Screen.QUIZ:
        return (
          <Quiz 
            level={level}
            onComplete={handleLevelComplete} 
            onExit={() => navigate(Screen.HOME)} 
          />
        );
      case Screen.LEARN:
        return (
          <div className="animate-in slide-in-from-right duration-500 font-khmer">
            <LearningHub />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafb]">
      {currentScreen === Screen.LEARN && (
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-4 flex items-center justify-between font-khmer">
          <button 
            onClick={() => navigate(Screen.HOME)}
            className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"
          >
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="text-xs font-black text-gray-400 tracking-widest uppercase">មជ្ឈមណ្ឌលចំណេះដឹង</div>
          <div className="w-10"></div>
        </header>
      )}

      <main className="container mx-auto pb-24">
        {renderScreen()}
      </main>

      {currentScreen !== Screen.QUIZ && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50 font-khmer">
          <div className="bg-white/90 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-2 flex items-center justify-around">
            <button 
              onClick={() => navigate(Screen.HOME)}
              className={`flex flex-col items-center gap-1 flex-1 py-3 rounded-2xl transition-all ${
                currentScreen === Screen.HOME ? 'text-blue-600 bg-blue-50/50' : 'text-gray-400'
              }`}
            >
              <i className="fas fa-house text-lg"></i>
              <span className="text-[9px] font-black uppercase tracking-wider">ដើម</span>
            </button>
            <button 
              onClick={() => navigate(Screen.LEARN)}
              className={`flex flex-col items-center gap-1 flex-1 py-3 rounded-2xl transition-all ${
                currentScreen === Screen.LEARN ? 'text-blue-600 bg-blue-50/50' : 'text-gray-400'
              }`}
            >
              <i className="fas fa-compass text-lg"></i>
              <span className="text-[9px] font-black uppercase tracking-wider">ស្វែងយល់</span>
            </button>
            <button 
              onClick={() => navigate(Screen.QUIZ)}
              className={`flex flex-col items-center gap-1 flex-1 py-3 rounded-2xl transition-all ${
                currentScreen === Screen.QUIZ ? 'text-blue-600 bg-blue-50/50' : 'text-gray-400'
              }`}
            >
              <i className="fas fa-trophy text-lg"></i>
              <span className="text-[9px] font-black uppercase tracking-wider">ប្រកួត</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export default App;
