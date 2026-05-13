import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, ArrowRight } from 'lucide-react';

export default function QuizScreen({
  questions,
  userAnswers,
  onAnswer,
  onSubmit
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!questions || questions.length === 0) return null;

  const answeredCount = Object.keys(userAnswers).length;
  const isComplete = answeredCount === questions.length;
  const currentQuestion = questions[currentIndex];

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 max-w-3xl w-full mx-auto flex flex-col"
    >
      <div className="flex justify-between items-center mb-6 text-sm font-medium text-slate-400 border-b border-slate-700 pb-4 shrink-0">
        <span className="text-lg font-semibold text-white">IT Kvíz</span>
        <div className="flex items-center gap-4 w-1/2">
          <span className="shrink-0">{answeredCount} / {questions.length} zodpovězeno</span>
          <div className="w-full bg-slate-700 rounded-full h-2.5">
            <div
              className="bg-indigo-500 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="min-h-[300px] mb-8 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <div className="flex justify-between items-end mb-5">
              <h2 className="text-xl md:text-2xl font-semibold text-white leading-relaxed">
                <span className="text-indigo-400 mr-2">{currentIndex + 1}.</span>
                {currentQuestion.question}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.shuffledOptions.map((opt, displayIndex) => {
                const isSelected = userAnswers[currentQuestion.id] === opt.originalIndex;

                return (
                  <button
                    key={displayIndex}
                    onClick={() => {
                        onAnswer(currentQuestion.id, opt.originalIndex);
                        // Optional UX improvement: auto advance if it's not the last question
                        // and we didn't just change an existing answer
                        if (currentIndex < questions.length - 1 && !isSelected) {
                            setTimeout(() => {
                                handleNext();
                            }, 400);
                        }
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all font-medium flex items-center gap-3
                      ${isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-100 ring-1 ring-indigo-500'
                        : 'border-slate-600 bg-slate-700/50 hover:bg-slate-600 hover:border-slate-500 text-slate-200'
                      }`}
                  >
                    <div className={`flex items-center justify-center w-8 h-8 rounded-md shrink-0 transition-colors text-sm font-bold
                      ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'}`}
                    >
                      {String.fromCharCode(65 + displayIndex)}
                    </div>
                    <span className="text-lg">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-4 pt-4 border-t border-slate-700 shrink-0">
        <div className="flex justify-between gap-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`flex-1 font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2
                ${currentIndex === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 hover:border-slate-500'
                }`}
            >
              <ArrowLeft size={18} />
              <span>Předchozí</span>
            </button>

            <button
              onClick={handleNext}
              disabled={currentIndex === questions.length - 1}
              className={`flex-1 font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2
                ${currentIndex === questions.length - 1
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 hover:border-slate-500'
                }`}
            >
              <span>Další</span>
              <ArrowRight size={18} />
            </button>
        </div>

        <button
          onClick={onSubmit}
          disabled={!isComplete}
          className={`w-full font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-lg shadow-lg mt-2
            ${isComplete
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer hover:shadow-indigo-500/25 hover:-translate-y-0.5'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-70 border border-slate-600'
            }`}
        >
          <span>Vyhodnotit kvíz</span>
          <Send size={20} className={isComplete ? "text-indigo-200" : "text-slate-500"} />
        </button>

        {!isComplete && (
           <p className="text-center text-sm text-slate-400">
             Pro vyhodnocení odpovězte na všechny otázky.
           </p>
        )}
      </div>
    </motion.div>
  );
}
