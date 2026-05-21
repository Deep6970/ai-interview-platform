import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import interviewService from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { 
  Sparkles, CheckCircle2, ChevronDown, ChevronUp, AlertCircle, ArrowLeft, RefreshCw, Award, Target, MessageSquare 
} from 'lucide-react';

const ResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useAuth();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('insights'); // 'insights' | 'breakdown'
  const [expandedIdx, setExpandedIdx] = useState(0); // Accordion tracking

  useEffect(() => {
    const fetchSessionDetails = async () => {
      try {
        const res = await interviewService.getInterviewDetails(id);
        if (res.success && res.data) {
          const data = res.data;
          
          // If not evaluated yet, redirect back to active interview
          if (data.score === null) {
            showToast('This session has not been graded yet.', 'warning');
            navigate(`/interview/${data._id}`);
            return;
          }

          setSession(data);
        } else {
          showToast('Session result not found.', 'error');
          navigate('/dashboard');
        }
      } catch (err) {
        console.error(err);
        showToast('Error loading interview results.', 'error');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchSessionDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader text="Retrieving comprehensive AI evaluation report..." />
      </div>
    );
  }

  const {
    category,
    difficulty,
    score,
    feedback,
    strengths,
    weaknesses,
    improvements,
    evaluations,
    createdAt
  } = session;

  const toggleAccordion = (idx) => {
    setExpandedIdx(expandedIdx === idx ? -1 : idx);
  };

  // Color mappings based on score range
  const getScoreColor = (val) => {
    if (val >= 80) return 'text-emerald-400';
    if (val >= 55) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreBg = (val) => {
    if (val >= 80) return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300';
    if (val >= 55) return 'bg-amber-500/10 border-amber-500/20 text-amber-300';
    return 'bg-red-500/10 border-red-500/20 text-red-300';
  };

  // Radial SVG configuration for score gauge
  const radius = 55;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Return Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        
        <div className="flex gap-3">
          <Link
            to="/setup"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm shadow-md shadow-indigo-600/15 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            Practice Again
          </Link>
        </div>
      </div>

      {/* Hero Overview Score Widget */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Score Circular Dial Card */}
        <div className="p-8 rounded-2xl glass-card border-slate-800/80 md:col-span-4 flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest font-sans">Overall Grading</h3>
          
          <div className="relative flex items-center justify-center">
            {/* SVG circle gauge */}
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                stroke="rgba(51, 65, 85, 0.3)"
                fill="transparent"
                strokeWidth={strokeWidth}
                r={normalizedRadius}
                cx="72"
                cy="72"
              />
              <circle
                stroke="url(#gaugeGradient)"
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx="72"
                cy="72"
              />
              <defs>
                <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Absolute Text centered */}
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-white">{score}%</span>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-sans mt-0.5">Rating</p>
            </div>
          </div>

          <div className="text-center space-y-1">
            <span className="text-sm font-bold text-slate-200">{category}</span>
            <div className="text-xs text-slate-500 font-sans">{difficulty} Level</div>
          </div>
        </div>

        {/* AI Evaluator Summary Card */}
        <div className="p-8 rounded-2xl glass-card border-slate-800/80 md:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-slate-200">AI Recruiter Summary</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed font-sans">
              {feedback}
            </p>
          </div>

          {/* Prompt indicators */}
          <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-5">
            <div className="text-center sm:text-left">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold font-sans">Graded On</span>
              <p className="text-xs text-slate-300 font-bold mt-1 font-sans">
                {new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
            <div className="text-center sm:text-left">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold font-sans">Questions</span>
              <p className="text-xs text-slate-300 font-bold mt-1 font-sans">{evaluations.length}</p>
            </div>
            <div className="text-center sm:text-left">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold font-sans">Status</span>
              <p className="text-xs text-emerald-400 font-bold mt-1 font-sans">Success</p>
            </div>
          </div>
        </div>

      </div>

      {/* Tabs selectors for granular breakdowns */}
      <div className="space-y-6">
        <div className="border-b border-slate-800 flex gap-4">
          <button
            onClick={() => setActiveTab('insights')}
            className={`pb-4 px-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'insights'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Insights & Improvements
          </button>
          
          <button
            onClick={() => setActiveTab('breakdown')}
            className={`pb-4 px-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'breakdown'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Question Breakdown
          </button>
        </div>

        {/* Tab content 1: Insights & Lists */}
        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Strengths Card */}
            <div className="p-6 rounded-2xl bg-slate-900/25 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Identified Strengths</h4>
              </div>
              <ul className="space-y-3">
                {strengths.length === 0 ? (
                  <li className="text-xs text-slate-500 font-sans italic">No particular strengths documented.</li>
                ) : (
                  strengths.map((str, idx) => (
                    <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2.5 font-sans">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      {str}
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Weaknesses Card */}
            <div className="p-6 rounded-2xl bg-slate-900/25 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Knowledge Gaps</h4>
              </div>
              <ul className="space-y-3">
                {weaknesses.length === 0 ? (
                  <li className="text-xs text-slate-500 font-sans italic">No critical gaps documented.</li>
                ) : (
                  weaknesses.map((weak, idx) => (
                    <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2.5 font-sans">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      {weak}
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Suggestions Card */}
            <div className="p-6 rounded-2xl bg-slate-900/25 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Target className="w-5 h-5 text-indigo-400 shrink-0" />
                <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Suggested Actions</h4>
              </div>
              <ul className="space-y-3">
                {improvements.length === 0 ? (
                  <li className="text-xs text-slate-500 font-sans italic">No action items suggested.</li>
                ) : (
                  improvements.map((imp, idx) => (
                    <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2.5 font-sans">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                      {imp}
                    </li>
                  ))
                )}
              </ul>
            </div>

          </div>
        )}

        {/* Tab content 2: Question breakdown Accordion */}
        {activeTab === 'breakdown' && (
          <div className="space-y-4">
            {evaluations.map((evalObj, idx) => (
              <div 
                key={idx} 
                className="rounded-2xl border bg-slate-900/20 overflow-hidden transition-all duration-300 border-slate-800"
              >
                
                {/* Accordion Trigger Header */}
                <button
                  onClick={() => toggleAccordion(idx)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-800/20 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0 pr-4">
                    <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                      Q{idx + 1}
                    </span>
                    <p className="text-sm font-bold text-slate-200 truncate leading-relaxed">
                      {evalObj.question}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${getScoreBg(evalObj.score * 10)}`}>
                      {evalObj.score}/10
                    </span>
                    {expandedIdx === idx ? (
                      <ChevronUp className="w-5 h-5 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500" />
                    )}
                  </div>
                </button>

                {/* Accordion Expandable body */}
                {expandedIdx === idx && (
                  <div className="p-6 border-t border-slate-800 bg-slate-950/40 space-y-5 text-sm font-sans animate-[fadeIn_0.15s_ease-out]">
                    
                    {/* User Answer Block */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-sans">
                        Candidate Answer
                      </span>
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
                        {evalObj.answer || <span className="text-slate-600 italic">No answer was submitted.</span>}
                      </div>
                    </div>

                    {/* AI Feedback Block */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-sans">
                        AI Evaluator Feedback
                      </span>
                      <p className="text-slate-300 leading-relaxed font-sans text-xs">
                        {evalObj.feedback}
                      </p>
                    </div>

                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
};

export default ResultPage;
