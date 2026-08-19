import React, { useState } from 'react';
import {
  X,
  Compass,
  Sparkles,
  CheckCircle2,
  FolderGit2,
  Award,
  HelpCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { CareerRoadmap } from '../types';

interface RoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  preferredModel?: string;
}

export const RoadmapModal: React.FC<RoadmapModalProps> = ({
  isOpen,
  onClose,
  language,
  preferredModel,
}) => {
  const [roleTitle, setRoleTitle] = useState('Full-Stack AI Engineer');
  const [currentLevel, setCurrentLevel] = useState('Beginner');
  const [timeframe, setTimeframe] = useState('6 months');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);

  if (!isOpen) return null;

  const handleGenerateRoadmap = async (customRole?: string) => {
    const activeRole = customRole || roleTitle;
    if (!activeRole.trim()) return;

    setLoading(true);
    setRoadmap(null);

    try {
      const res = await fetch('/api/jarvis/generate-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleTitle: activeRole,
          currentLevel,
          timeframe,
          language,
          preferredModel: preferredModel || 'gemini-2.5-flash',
        }),
      });

      const data = await res.json();
      if (data.roadmap) {
        setRoadmap(data.roadmap);
      }
    } catch (e) {
      console.error('Roadmap error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
                Student_JARVIS Career & Tech Roadmap
              </h2>
              <p className="text-xs text-slate-400">Milestone guides, portfolio projects & interview prep</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* Setup / Config Form */}
          {!roadmap && !loading && (
            <div className="space-y-4 py-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Target Career / Tech Role
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g., Machine Learning Engineer, Cloud Architect, Backend Go Developer, Cyber Security Specialist..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Your Current Stage
                  </label>
                  <select
                    value={currentLevel}
                    onChange={(e) => setCurrentLevel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Beginner / 1st-2nd Year Student">Beginner / 1st-2nd Year Student</option>
                    <option value="Intermediate / Junior Developer">Intermediate / Junior Developer</option>
                    <option value="Final Year / Job Seeker">Final Year / Job Seeker</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Target Timeframe
                  </label>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  >
                    <option value="3 months (Intensive)">3 months (Intensive)</option>
                    <option value="6 months (Recommended)">6 months (Recommended)</option>
                    <option value="12 months (Comprehensive)">12 months (Comprehensive)</option>
                  </select>
                </div>
              </div>

              {/* Popular Role Presets */}
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Popular Roadmaps:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Full-Stack AI Engineer',
                    'Data Scientist & ML Engineer',
                    'Backend Systems & Cloud Architect',
                    'DevOps & Kubernetes Engineer',
                    'Mobile Flutter / React Native Dev',
                  ].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setRoleTitle(role);
                        handleGenerateRoadmap(role);
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 transition"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleGenerateRoadmap()}
                disabled={!roleTitle.trim()}
                className="w-full mt-2 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20 transition"
              >
                <Sparkles className="w-4 h-4" /> Generate Detailed Roadmap
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-400 rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-200 font-['Outfit']">
                Student_JARVIS is architecting your {roleTitle} roadmap...
              </p>
              <p className="text-xs text-slate-400">Structuring projects, milestones, certifications & interview targets</p>
            </div>
          )}

          {/* Rendered Roadmap */}
          {roadmap && (
            <div className="space-y-6">
              {/* Header Overview Card */}
              <div className="p-4 sm:p-5 bg-slate-950 border border-purple-500/30 rounded-2xl space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-lg font-bold text-white font-['Outfit']">
                    {roadmap.roleTitle}
                  </h3>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-medium border border-purple-500/40">
                    {timeframe} Track
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {roadmap.overview}
                </p>

                {roadmap.prerequisites?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-semibold text-slate-400">Prerequisites:</span>
                    {roadmap.prerequisites.map((p, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Milestones / Steps */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" /> Structured Learning Milestones
                </h4>

                <div className="space-y-3">
                  {roadmap.steps?.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 hover:border-purple-500/40 transition"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/50 flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-slate-100">{step.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-purple-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                          {step.duration}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300">{step.description}</p>

                      {/* Key Topics */}
                      {step.keyTopics?.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {step.keyTopics.map((topic, i) => (
                            <span
                              key={i}
                              className="text-[11px] px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-800 rounded-md"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Project to build */}
                      {step.practiceProject && (
                        <div className="p-2.5 bg-indigo-950/30 border border-indigo-800/40 rounded-lg text-xs text-indigo-200 flex items-start gap-2 mt-2">
                          <FolderGit2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-indigo-300">Portfolio Project:</strong>{' '}
                            {step.practiceProject}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications & Interview Prep Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Certifications */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Award className="w-4 h-4" /> Top Certifications
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                    {roadmap.certifications?.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {/* Interview Prep */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    <HelpCircle className="w-4 h-4" /> Technical Interview Tips
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                    {roadmap.interviewTips?.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setRoadmap(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate Another Career Roadmap
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
