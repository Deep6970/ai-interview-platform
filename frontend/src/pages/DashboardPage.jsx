import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import interviewService from '../services/interviewService';
import Loader from '../components/Loader';
import { 
  Sparkles, Award, History, BookOpen, TrendingUp, Calendar, ArrowRight, Brain 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell 
} from 'recharts';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    avgScore: 0,
    highestScore: 0,
    uniqueCategories: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await interviewService.getHistory();
        if (res.success && res.data) {
          const data = res.data;
          setHistory(data);
          
          if (data.length > 0) {
            const scores = data.map(item => item.score).filter(s => s !== null);
            const totalScore = scores.reduce((sum, s) => sum + s, 0);
            const avg = scores.length > 0 ? Math.round(totalScore / scores.length) : 0;
            const highest = scores.length > 0 ? Math.max(...scores) : 0;
            const uniqueCats = new Set(data.map(item => item.category)).size;

            setStats({
              total: data.length,
              avgScore: avg,
              highestScore: highest,
              uniqueCategories: uniqueCats,
            });
          }
        }
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader text="Generating dashboard statistics..." />
      </div>
    );
  }

  // Formatting date for list and charts
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: '2-digit',
    });
  };

  // 1. Prepare data for Recharts chronological score trend
  const trendData = [...history]
    .reverse() // show oldest to newest
    .map((item, idx) => ({
      name: `Session ${idx + 1}`,
      date: formatDate(item.createdAt),
      score: item.score,
      category: item.category,
    }));

  // 2. Prepare data for category performance charts
  const categoryStatsMap = {};
  history.forEach(item => {
    if (!categoryStatsMap[item.category]) {
      categoryStatsMap[item.category] = { sum: 0, count: 0 };
    }
    categoryStatsMap[item.category].sum += item.score;
    categoryStatsMap[item.category].count += 1;
  });

  const categoryChartData = Object.keys(categoryStatsMap).map(cat => ({
    category: cat,
    avgScore: Math.round(categoryStatsMap[cat].sum / categoryStatsMap[cat].count),
    count: categoryStatsMap[cat].count,
  }));

  const COLORS = ['#6366F1', '#14B8A6', '#EC4899', '#F59E0B', '#8B5CF6', '#10B981', '#3B82F6', '#EF4444'];

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-indigo-950/40 to-slate-900/60 p-6 rounded-2xl border border-indigo-500/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Dashboard Overview</h1>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Track your performance, review insights, and clear upcoming technical screening rounds.
          </p>
        </div>
        <Link
          to="/setup"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95 text-sm shrink-0"
        >
          <Brain className="w-4 h-4" />
          Start New Practice
        </Link>
      </div>

      {/* Empty State Handler */}
      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/25 p-12 text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-200">No mock sessions recorded</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto font-sans">
              It looks like you haven't taken any interviews yet. Generate your first assessment to analyze your strengths!
            </p>
          </div>
          <Link
            to="/setup"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm shadow-lg shadow-indigo-600/25"
          >
            Create First Session
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total Interviews Card */}
            <div className="p-6 rounded-2xl glass-card flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <History className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-sans">Total Taken</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">{stats.total}</p>
              </div>
            </div>

            {/* Average Score Card */}
            <div className="p-6 rounded-2xl glass-card flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-sans">Avg Score</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">{stats.avgScore}%</p>
              </div>
            </div>

            {/* Highest Score Card */}
            <div className="p-6 rounded-2xl glass-card flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-sans">Highest Score</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">{stats.highestScore}%</p>
              </div>
            </div>

            {/* Unique Categories Card */}
            <div className="p-6 rounded-2xl glass-card flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-sans">Domains Attempted</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">{stats.uniqueCategories}</p>
              </div>
            </div>
          </div>

          {/* Recharts Analytics Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Score Trend Chart Card */}
            <div className="p-6 rounded-2xl glass-card lg:col-span-7 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-200">Session Progression Trend</h3>
                <p className="text-slate-400 text-xs mt-0.5 font-sans">Score metrics tracking over your latest interview attempts.</p>
              </div>
              <div className="w-full h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                      itemStyle={{ color: '#a5b4fc' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGlow)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Stats Card */}
            <div className="p-6 rounded-2xl glass-card lg:col-span-5 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-200">Performance By Category</h3>
                <p className="text-slate-400 text-xs mt-0.5 font-sans">Comparison of average scores across different domains.</p>
              </div>
              <div className="w-full h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="category" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      itemStyle={{ color: '#ffffff' }}
                    />
                    <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Interviews History Table/List */}
          <div className="p-6 rounded-2xl glass-card space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-200">Recent Interview Sessions</h3>
                <p className="text-slate-400 text-xs mt-0.5 font-sans">Review scores and feedback logs from your latest attempts.</p>
              </div>
              <Link 
                to="/history" 
                className="text-indigo-400 hover:text-indigo-300 font-semibold text-xs tracking-wider uppercase hover:underline flex items-center gap-1"
              >
                View Full History
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-800/80">
              {history.slice(0, 5).map((session) => (
                <div key={session._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-200">{session.category}</span>
                      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${
                        session.difficulty === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        session.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {session.difficulty}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500 font-sans">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(session.createdAt)}
                      </span>
                      <span>•</span>
                      <span>{session.questions.length} Questions</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right">
                      <span className={`text-lg font-extrabold ${
                        session.score >= 85 ? 'text-emerald-400' :
                        session.score >= 60 ? 'text-amber-400' :
                        'text-red-400'
                      }`}>
                        {session.score}%
                      </span>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans mt-0.5">Grade Score</p>
                    </div>
                    <button
                      onClick={() => navigate(`/result/${session._id}`)}
                      className="bg-slate-800 hover:bg-slate-700/80 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-700/80 transition-all hover:text-white"
                    >
                      Review Answers
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  );
};

// Add standard keyframe injection
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}

export default DashboardPage;
