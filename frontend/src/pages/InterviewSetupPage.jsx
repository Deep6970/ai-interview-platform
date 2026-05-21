import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import interviewService from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { Sparkles, BrainCircuit, ArrowRight, Zap, Target, BookOpen } from 'lucide-react';

const InterviewSetupPage = () => {
  const navigate = useNavigate();
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(false);

  const [setup, setSetup] = useState({
    category: 'MERN Stack',
    difficulty: 'Intermediate',
    questionCount: 5,
  });

  const categories = [
    { name: 'MERN Stack', desc: 'React, Node, Express, MongoDB integration' },
    { name: 'React', desc: 'Hooks, virtual DOM, context, state optimization' },
    { name: 'Node.js', desc: 'Event loop, APIs, streams, global process, scaling' },
    { name: 'JavaScript', desc: 'Closures, prototypes, async loops, closures' },
    { name: 'DSA', desc: 'Trees, sorting, memoization, stack, complexity' },
    { name: 'HR Interview', desc: 'Conflict resolution, leadership, career vision' },
    { name: 'DBMS', desc: 'Indexes, ACID, relational schemas, normal forms' },
    { name: 'Operating System', desc: 'Deadlocks, paging, processes, kernel, memory zones' },
  ];

  const difficulties = [
    { name: 'Beginner', badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25', desc: 'Conceptual definitions & fundamental terms.' },
    { name: 'Intermediate', badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/25', desc: 'Practical workflows, use cases & component building.' },
    { name: 'Advanced', badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/25', desc: 'Architecture, micro-optimizations & system scale.' },
  ];

  const handleStart = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      showToast('Contacting AI to generate questions...', 'info');
      const res = await interviewService.generateQuestions(
        setup.category,
        setup.difficulty,
        setup.questionCount
      );
      if (res.success && res.data) {
        showToast('Questions generated successfully!', 'success');
        navigate(`/interview/${res.data._id}`);
      } else {
        showToast(res.message || 'Failed to generate interview', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Error generating questions. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader size="lg" text={`Configuring customized ${setup.category} assessment (${setup.difficulty})...`} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-[fadeIn_0.3s_ease-out]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Configure Mock Session</h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Select your options below to trigger OpenAI generation for a highly customized skill assessment.
        </p>
      </div>

      <form onSubmit={handleStart} className="space-y-6">
        
        {/* Category Picker Card */}
        <div className="p-6 rounded-2xl glass-card space-y-4">
          <label className="block text-sm font-bold text-slate-200 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            1. Select Interview Category
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.name}
                onClick={() => setSetup({ ...setup, category: cat.name })}
                className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                  setup.category === cat.name
                    ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700/80 hover:bg-slate-800/20'
                }`}
              >
                <p className="text-sm font-bold">{cat.name}</p>
                <p className="text-xs text-slate-500 font-sans mt-1">{cat.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty Selector Card */}
        <div className="p-6 rounded-2xl glass-card space-y-4">
          <label className="block text-sm font-bold text-slate-200 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-400" />
            2. Choose Difficulty Level
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {difficulties.map((diff) => (
              <button
                type="button"
                key={diff.name}
                onClick={() => setSetup({ ...setup, difficulty: diff.name })}
                className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                  setup.difficulty === diff.name
                    ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700/80 hover:bg-slate-800/20'
                }`}
              >
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border ${diff.badgeColor}`}>
                  {diff.name}
                </span>
                <p className="text-xs text-slate-500 font-sans mt-3">{diff.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Question Count Picker Card */}
        <div className="p-6 rounded-2xl glass-card space-y-4">
          <label className="block text-sm font-bold text-slate-200 flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            3. Choose Question Count
          </label>
          <div className="flex gap-4">
            {[5, 10].map((count) => (
              <button
                type="button"
                key={count}
                onClick={() => setSetup({ ...setup, questionCount: count })}
                className={`flex-1 py-4 text-center rounded-xl border transition-all text-sm font-bold ${
                  setup.questionCount === count
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/10'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700/80 hover:bg-slate-800/20'
                }`}
              >
                {count} Questions
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold py-4 rounded-xl transition-all shadow-xl shadow-indigo-600/20 glow-btn"
        >
          <BrainCircuit className="w-5 h-5" />
          Initialize AI Interview Session
          <ArrowRight className="w-4 h-4" />
        </button>

      </form>
    </div>
  );
};

export default InterviewSetupPage;
