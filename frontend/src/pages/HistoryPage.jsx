import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import interviewService from '../services/interviewService';
import Loader from '../components/Loader';
import { 
  History, Calendar, HelpCircle, Award, ChevronRight, ArrowLeft, Brain 
} from 'lucide-react';

const HistoryPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await interviewService.getHistory();
        if (res.success && res.data) {
          setHistory(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader text="Retrieving complete historical logs..." />
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm font-semibold transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Interview History</h1>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Review detailed feedback sheets and overall ratings for every mock session you completed.
          </p>
        </div>

        <RouterLink
          to="/setup"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-50 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/15 active:scale-95 text-sm shrink-0 hover:bg-indigo-500"
        >
          <Brain className="w-4 h-4" />
          New Practice Session
        </RouterLink>
      </div>

      {/* History List Table */}
      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/25 p-12 text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
            <History className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-200">No sessions logged</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto font-sans">
              Complete your first mock interview to compile performance logs.
            </p>
          </div>
          <RouterLink
            to="/setup"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm shadow-md"
          >
            Create Session
          </RouterLink>
        </div>
      ) : (
        <div className="p-6 rounded-2xl glass-card space-y-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider font-sans">
                  <th className="py-4 px-4">Topic / Domain</th>
                  <th className="py-4 px-4">Difficulty</th>
                  <th className="py-4 px-4">Date Completed</th>
                  <th className="py-4 px-4">Questions</th>
                  <th className="py-4 px-4 text-right">Score</th>
                  <th className="py-4 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.map((session) => (
                  <tr key={session._id} className="hover:bg-slate-800/10 transition-colors group">
                    <td className="py-4 px-4">
                      <span className="text-sm font-bold text-slate-200">{session.category}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                        session.difficulty === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                        session.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' :
                        'bg-rose-500/10 text-rose-400 border-rose-500/25'
                      }`}>
                        {session.difficulty}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400 font-sans">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {formatDate(session.createdAt)}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400 font-sans">
                      <span className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                        {session.questions.length} questions
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className={`text-sm font-extrabold flex items-center justify-end gap-1.5 ${
                        session.score >= 80 ? 'text-emerald-400' :
                        session.score >= 55 ? 'text-amber-400' :
                        'text-red-400'
                      }`}>
                        <Award className="w-4 h-4 shrink-0" />
                        {session.score}%
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => navigate(`/result/${session._id}`)}
                        className="opacity-0 group-hover:opacity-100 flex items-center justify-center p-1 rounded-lg text-indigo-400 hover:bg-indigo-500/10 transition-all ml-auto"
                        title="View Detailed Results"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default HistoryPage;
