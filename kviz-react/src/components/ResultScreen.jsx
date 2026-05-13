import { motion } from 'framer-motion';
import { CheckCircle, XCircle, RotateCcw, Trophy } from 'lucide-react';

export default function ResultScreen({
  questions,
  userAnswers,
  correctAnswersMap,
  onRestart
}) {
  const correctCount = questions.filter(q => userAnswers[q.id] === correctAnswersMap[q.id]).length;
  const totalCount = questions.length;
  const percentage = Math.round((correctCount / totalCount) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 max-w-3xl w-full mx-auto"
    >
      <div className="text-center mb-8 shrink-0">
        <div className="inline-flex justify-center items-center w-20 h-20 bg-indigo-500/20 rounded-full mb-4">
          <Trophy size={40} className="text-indigo-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Výsledky Kvízu</h2>
        <p className="text-xl text-slate-300">
          Získali jste <span className="font-bold text-white">{correctCount}</span> bodů z {totalCount} ({percentage}%)
        </p>
      </div>

      <div className="space-y-6 mb-8 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
        {questions.map((q) => {
          const selectedAnswerOriginalIndex = userAnswers[q.id];
          const correctOptionOriginalIndex = correctAnswersMap[q.id];
          const isUserCorrect = selectedAnswerOriginalIndex === correctOptionOriginalIndex;

          return (
            <div key={q.id} className="bg-slate-700/50 rounded-xl p-5 border border-slate-600">
              <div className="flex items-start gap-3">
                <div className="mt-1 flex-shrink-0">
                  {isUserCorrect ? (
                    <CheckCircle className="text-emerald-500" size={24} />
                  ) : (
                    <XCircle className="text-rose-500" size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-white mb-4">{q.question}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.shuffledOptions.map((opt, displayIndex) => {
                      const isSelected = selectedAnswerOriginalIndex === opt.originalIndex;
                      const isCorrect = correctOptionOriginalIndex === opt.originalIndex;

                      let bgClass = "bg-slate-800 border-slate-700 text-slate-400";

                      if (isCorrect) {
                         bgClass = "bg-emerald-500/20 border-emerald-500 text-emerald-100 ring-1 ring-emerald-500";
                      } else if (isSelected && !isUserCorrect) {
                         bgClass = "bg-rose-500/20 border-rose-500 text-rose-100 ring-1 ring-rose-500";
                      }

                      return (
                        <div
                          key={displayIndex}
                          className={`p-3 rounded-lg border text-sm flex items-center gap-3 ${bgClass}`}
                        >
                          <div className={`flex items-center justify-center w-6 h-6 rounded-md shrink-0 transition-colors text-xs font-bold
                            ${isCorrect ? 'bg-emerald-500 text-white' :
                              (isSelected && !isUserCorrect) ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400'}`}
                          >
                            {String.fromCharCode(65 + displayIndex)}
                          </div>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="shrink-0 pt-4 border-t border-slate-700">
        <button
          onClick={onRestart}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-lg shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5"
        >
          <RotateCcw size={20} />
          <span>Spustit znovu</span>
        </button>
      </div>
    </motion.div>
  );
}
