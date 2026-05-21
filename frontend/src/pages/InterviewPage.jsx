import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import interviewService from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { 
  Sparkles, ChevronLeft, ChevronRight, CheckCircle2, Clock, Terminal, AlertTriangle 
} from 'lucide-react';

const InterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useAuth();
  
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  
  // Timer state
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);

  // Fetch interview details on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await interviewService.getInterviewDetails(id);
        if (res.success && res.data) {
          const session = res.data;
          
          // If already evaluated, redirect directly to result
          if (session.score !== null) {
            showToast('This interview has already been evaluated.', 'info');
            navigate(`/result/${session._id}`);
            return;
          }

          setInterview(session);
          // Initialize answers array with empty strings matching question count
          setAnswers(session.answers.length > 0 ? session.answers : Array(session.questions.length).fill(''));
        } else {
          showToast('Failed to retrieve interview session.', 'error');
          navigate('/dashboard');
        }
      } catch (err) {
        console.error(err);
        showToast('Error loading interview details.', 'error');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [id]);

  // Start stopwatch timer once interview is loaded
  useEffect(() => {
    if (interview && !evaluating) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [interview, evaluating]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader text="Retrieving assessment session details..." />
      </div>
    );
  }

  if (evaluating) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <Loader 
          size="lg" 
          text="Analyzing responses... OpenAI is grading answers, compiling strengths, and preparing suggested improvements. This may take a moment." 
        />
      </div>
    );
  }

  const { questions, category, difficulty } = interview;

  // Format seconds into MM:SS
  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (e) => {
    const updated = [...answers];
    updated[currentIdx] = e.target.value;
    setAnswers(updated);
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handleSubmit = async () => {
    // Check if any answers are empty and prompt
    const emptyCount = answers.filter((ans) => !ans || ans.trim().length === 0).length;
    
    if (emptyCount > 0) {
      const confirmSubmit = window.confirm(
        `You have left ${emptyCount} questions unanswered. Are you sure you want to submit the interview?`
      );
      if (!confirmSubmit) return;
    }

    setEvaluating(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      showToast('Submitting responses for AI evaluation...', 'info');
      const res = await interviewService.evaluateAnswers(id, answers);
      if (res.success && res.data) {
        showToast('Evaluation compiled successfully!', 'success');
        navigate(`/result/${res.data._id}`);
      } else {
        showToast(res.message || 'Submission failed.', 'error');
        setEvaluating(false);
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Error compiling evaluation. Try again.', 'error');
      setEvaluating(false);
    }
  };

  // Progress percentage
  const progressPercent = Math.round(((currentIdx + 1) / questions.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Session Metadata Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-200">{category} Assessment</h2>
          <div className="flex items-center gap-3 text-xs text-slate-500 font-sans">
            <span className={`px-2 py-0.5 rounded uppercase font-semibold text-[10px] bg-indigo-500/10 border border-indigo-500/25 text-indigo-400`}>
              {difficulty}
            </span>
            <span>•</span>
            <span>{questions.length} Questions</span>
          </div>
        </div>

        {/* Stopwatch Timer */}
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-slate-300 font-mono text-sm shrink-0">
          <Clock className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>Elapsed:</span>
          <span className="font-bold text-indigo-400">{formatTime(seconds)}</span>
        </div>
      </div>

      {/* Progress Status Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-500 font-semibold tracking-wider uppercase font-sans">
          <span>Progress</span>
          <span>Question {currentIdx + 1} of {questions.length} ({progressPercent}%)</span>
        </div>
        <div className="w-full bg-slate-950 border border-slate-900 rounded-full h-2.5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-teal-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Question Panel Card */}
      <div className="rounded-2xl glass-card border border-slate-800/80 p-8 space-y-6 relative">
        <div className="absolute -top-3 left-6 px-2.5 py-0.5 rounded bg-indigo-600 border border-indigo-500 text-[10px] text-white font-mono tracking-widest uppercase">
          Question {currentIdx + 1}
        </div>

        {/* The Question Text */}
        <div className="pt-2">
          <h3 className="text-lg sm:text-xl font-bold text-slate-100 leading-relaxed font-sans">
            {questions[currentIdx]}
          </h3>
        </div>

        {/* Answer Input Area */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest font-sans">
            Your Technical Response
          </label>
          <textarea
            value={answers[currentIdx] || ''}
            onChange={handleAnswerChange}
            placeholder="Type your answer here. Provide key conceptual definitions, list dependencies/APIs, mention edge cases, or outline structure to achieve high grades..."
            className="w-full min-h-[220px] bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-sans text-sm leading-relaxed"
          />
          <div className="flex justify-between items-center text-[10px] text-slate-600 font-sans px-1">
            <span>Minimum suggested length: 15-50 characters for basic scoring.</span>
            <span>Character count: {(answers[currentIdx] || '').length}</span>
          </div>
        </div>
      </div>

      {/* Navigation Controls Wrapper */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Back and Next */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700/80 text-slate-300 font-semibold px-5 py-3 rounded-xl border border-slate-700 transition-colors disabled:opacity-30 disabled:pointer-events-none text-sm"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>
          
          {currentIdx < questions.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md shadow-indigo-600/10 text-sm"
            >
              Next Question
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="hidden sm:block w-36" /> /* spacer */
          )}
        </div>

        {/* Submit Session Button */}
        <button
          onClick={handleSubmit}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-teal-600/15 glow-btn text-sm"
        >
          <CheckCircle2 className="w-5 h-5" />
          Complete & Submit Answers
        </button>
      </div>

    </div>
  );
};

export default InterviewPage;
