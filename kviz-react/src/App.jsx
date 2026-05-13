import { useState, useEffect } from 'react';
import { fetchQuestions, submitAnswers, fetchAllCorrectAnswers } from './api';
import StartScreen from './components/StartScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import OfflineBanner from './components/OfflineBanner';
import { Loader2, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const [status, setStatus] = useState('start');
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [correctAnswersMap, setCorrectAnswersMap] = useState({});
  const [errorMessage, setErrorMessage] = useState('');

  const handleStart = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await fetchQuestions();
      if (!data || data.length === 0) {
        throw new Error('Nepodařilo se načíst otázky.');
      }
      setQuestions(data);
      setUserAnswers({});
      setCorrectAnswersMap({});
      setStatus('playing');
    } catch (err) {
      console.error(err);
      if (!navigator.onLine) {
        setErrorMessage('Jste offline a otázky nejsou v mezipaměti. Připojte se k internetu a zkuste to znovu.');
      } else {
        setErrorMessage('Chyba při načítání otázek. Zkuste to prosím znovu.');
      }
      setStatus('error');
    }
  };

  const handleAnswer = (questionId, originalAnswerIndex) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: originalAnswerIndex
    }));
  };

  const finishQuiz = async () => {
    setStatus('submitting');
    setErrorMessage('');

    if (!navigator.onLine) {
      setStatus('offline_submit_pending');
      return;
    }

    try {
      const formattedAnswers = Object.entries(userAnswers).map(([id, answer]) => ({
        id: parseInt(id),
        answer
      }));

      const correctMap = await fetchAllCorrectAnswers(questions);
      setCorrectAnswersMap(correctMap);

      await submitAnswers(formattedAnswers);

      setStatus('results');
    } catch (err) {
      console.error(err);
      setErrorMessage('Chyba při odesílání odpovědí. Zkuste to prosím znovu.');
      setStatus('error');
    }
  };

  useEffect(() => {
    const handleOnline = async () => {
      if (status === 'offline_submit_pending' || (status === 'error' && Object.keys(userAnswers).length === questions.length && questions.length > 0)) {
        setStatus('submitting');
        try {
          const formattedAnswers = Object.entries(userAnswers).map(([id, answer]) => ({
            id: parseInt(id),
            answer
          }));
          const correctMap = await fetchAllCorrectAnswers(questions);
          setCorrectAnswersMap(correctMap);
          await submitAnswers(formattedAnswers);
          setStatus('results');
        } catch (err) {
          console.error(err);
          setStatus('error');
          setErrorMessage('Chyba při odesílání odpovědí po obnovení připojení.');
        }
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [status, userAnswers, questions.length, questions]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 overflow-hidden relative w-full">
      <OfflineBanner />

      <div className="w-full max-w-4xl mx-auto z-10">
        <AnimatePresence mode="wait">
          {status === 'start' && (
            <StartScreen key="start" onStart={handleStart} />
          )}

          {status === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-white"
            >
              <Loader2 className="animate-spin mb-4 text-indigo-500" size={48} />
              <p className="text-xl text-slate-300">Načítání otázek...</p>
            </motion.div>
          )}

          {status === 'playing' && questions.length > 0 && (
            <QuizScreen
              key="playing"
              questions={questions}
              userAnswers={userAnswers}
              onAnswer={handleAnswer}
              onSubmit={finishQuiz}
            />
          )}

          {status === 'submitting' && (
            <motion.div
              key="submitting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-white"
            >
              <Loader2 className="animate-spin mb-4 text-indigo-500" size={48} />
              <p className="text-xl text-slate-300">Vyhodnocování odpovědí...</p>
            </motion.div>
          )}

          {status === 'offline_submit_pending' && (
            <motion.div
              key="offline_submit_pending"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md w-full mx-auto text-center"
            >
              <div className="inline-flex justify-center items-center w-16 h-16 bg-amber-500/20 rounded-full mb-4">
                <AlertCircle size={32} className="text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">Jste offline</h2>
              <p className="text-slate-300 mb-6">
                Vaše odpovědi byly uloženy. Jakmile se připojení k internetu obnoví, výsledky se automaticky vyhodnotí.
              </p>
              <div className="flex justify-center">
                <Loader2 className="animate-spin text-slate-500" size={24} />
                <span className="ml-2 text-slate-400">Čekání na připojení...</span>
              </div>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md w-full mx-auto text-center border border-rose-500/30"
            >
              <div className="inline-flex justify-center items-center w-16 h-16 bg-rose-500/20 rounded-full mb-4">
                <AlertCircle size={32} className="text-rose-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">Chyba</h2>
              <p className="text-slate-300 mb-6">{errorMessage}</p>
              <button
                onClick={() => Object.keys(userAnswers).length === questions.length && questions.length > 0 ? finishQuiz() : handleStart()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Zkusit znovu
              </button>
            </motion.div>
          )}

          {status === 'results' && Object.keys(correctAnswersMap).length > 0 && (
            <ResultScreen
              key="results"
              questions={questions}
              userAnswers={userAnswers}
              correctAnswersMap={correctAnswersMap}
              onRestart={() => setStatus('start')}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none -z-10"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[100px] pointer-events-none -z-10"></div>
    </div>
  );
}

export default App;
