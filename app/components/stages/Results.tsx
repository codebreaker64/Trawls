'use client';

import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import JobCard from '@/app/components/ui/JobCard';
import type { JobMatch } from '@/app/lib/types';

interface ResultsProps {
  jobs: JobMatch[];
  onApply: (selectedJobIds: string[]) => void;
}

export default function Results({ jobs, onApply }: ResultsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());

  const handleToggleSelect = (jobId: string) => {
    setSelectedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  };

  const handleApply = () => {
    if (selectedJobs.size > 0) {
      onApply(Array.from(selectedJobs));
    }
  };

  useEffect(() => {
    const cardsContainer = containerRef.current?.querySelector('.flex.gap-6');
    const cards = cardsContainer?.children;
    if (cards && cards.length > 0) {
      gsap.fromTo(
        Array.from(cards),
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.2,
          ease: 'power2.out',
        }
      );
    }
  }, [jobs]);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col px-4 py-8">
      <div className="max-w-7xl mx-auto w-full mb-8">
        <h1 className="text-4xl font-bold text-indigo-50 mb-2">Your Job Matches</h1>
        <p className="text-slate-400 text-lg">
          {jobs.length > 0
            ? `${jobs.length} ${jobs.length === 1 ? 'opportunity' : 'opportunities'} found`
            : 'No opportunities found'}
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-400 text-lg mb-2">No jobs found.</p>
            <p className="text-slate-500">Please try adjusting your search criteria.</p>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={containerRef}
            className="overflow-x-auto px-8 py-6 mb-8 scrollbar-thin scrollbar-thumb-cyan-400/20 scrollbar-track-slate-900/50"
          >
            <div className="flex gap-6">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  selected={selectedJobs.has(job.id)}
                  onToggleSelect={handleToggleSelect}
                />
              ))}
            </div>
          </div>

          <div className="max-w-7xl mx-auto w-full flex justify-end px-8">
            <button
              onClick={handleApply}
              disabled={selectedJobs.size === 0}
              className={`
                px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300
                ${
                  selectedJobs.size === 0
                    ? 'bg-slate-700 text-slate-500 opacity-50 cursor-not-allowed'
                    : 'bg-cyan-400 text-slate-950 hover:scale-105 hover:bg-cyan-300 shadow-lg shadow-cyan-400/50'
                }
              `}
            >
              Apply to {selectedJobs.size} Job{selectedJobs.size !== 1 ? 's' : ''}
            </button>
          </div>
        </>
      )}

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
