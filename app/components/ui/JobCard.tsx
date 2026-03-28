'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import type { JobMatch } from '@/app/lib/types';

interface JobCardProps {
  job: JobMatch;
  selected: boolean;
  onToggleSelect: (jobId: string) => void;
}

export default function JobCard({ job, selected, onToggleSelect }: JobCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseEnter = () => {
      gsap.to(card, {
        y: -8,
        scale: 1.02,
        boxShadow: '0 20px 40px rgba(34, 211, 238, 0.15), 0 0 20px rgba(34, 211, 238, 0.1)',
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        y: 0,
        scale: 1,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const getMatchScoreGradient = (score: number) => {
    if (score >= 90) return 'from-green-400 to-emerald-500';
    if (score >= 75) return 'from-cyan-400 to-blue-500';
    if (score >= 60) return 'from-yellow-400 to-orange-500';
    return 'from-orange-400 to-red-500';
  };

  const MatchScoreBadge = () => (
    <div
      className={`ml-4 px-3 py-1.5 rounded-full bg-gradient-to-r ${getMatchScoreGradient(
        job.match_score
      )} text-slate-950 font-bold text-sm whitespace-nowrap flex-shrink-0`}
    >
      {job.match_score}% Match
    </div>
  );

  const AIInsightBox = () => (
    <div className="bg-cyan-400/10 border border-cyan-400/20 rounded-md p-3 mb-4">
      <div className="flex items-start gap-2">
        <svg
          className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        <p className="text-sm text-cyan-50 font-medium">{job.ai_insight}</p>
      </div>
    </div>
  );

  const KeyPointsBadges = () => (
    <>
      {job.key_points.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.key_points.map((point, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 border border-slate-700 text-indigo-200"
            >
              {point}
            </span>
          ))}
        </div>
      )}
    </>
  );

  const ApprovalCheckbox = () => (
    <div className="flex items-center gap-2 pt-3 border-t border-slate-700/50">
      <input
        type="checkbox"
        id={`job-select-${job.id}`}
        checked={selected}
        onChange={() => onToggleSelect(job.id)}
        className="w-4 h-4 rounded border-cyan-400/30 bg-slate-800 text-cyan-400 focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-0 cursor-pointer"
      />
      <label
        htmlFor={`job-select-${job.id}`}
        className="text-sm text-slate-400 cursor-pointer select-none"
      >
        Approve for Application
      </label>
    </div>
  );

  return (
    <div
      ref={cardRef}
      className="relative bg-slate-900 border border-cyan-400/20 rounded-lg p-6 transition-all min-w-[320px] overflow-hidden"
      style={{ willChange: 'transform' }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 to-slate-900/50 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-sm text-cyan-400 font-medium mb-1">{job.company}</h3>
            <h4 className="text-xl font-bold text-indigo-50 leading-tight">{job.title}</h4>
          </div>
          <MatchScoreBadge />
        </div>

        <AIInsightBox />
        <KeyPointsBadges />
        <ApprovalCheckbox />
      </div>
    </div>
  );
}
