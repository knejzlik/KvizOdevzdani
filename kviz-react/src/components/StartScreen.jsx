
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

export default function StartScreen({ onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center p-8 bg-slate-800 rounded-2xl shadow-xl max-w-md w-full mx-auto"
    >
      <div className="bg-indigo-500 p-4 rounded-full mb-6">
        <Play size={48} className="text-white ml-1" />
      </div>
      <h1 className="text-3xl font-bold text-white mb-4 text-center">IT Kvíz</h1>
      <p className="text-slate-300 text-center mb-8">
        Otestujte své znalosti z oblasti informačních technologií. Kvíz se generuje dynamicky!
      </p>
      <button
        onClick={onStart}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
      >
        <span>Začít kvíz</span>
      </button>
    </motion.div>
  );
}
