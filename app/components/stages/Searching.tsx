'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import SonarEffect from '@/app/components/ui/SonarEffect';
import { findJobs } from '@/app/actions/findJobs';
import type { UserIdentity, JobMatch } from '@/app/lib/types';

interface SearchingProps {
  userProfile: UserIdentity;
  onSearchComplete: (jobs: JobMatch[]) => void;
}

const STATUS_MESSAGES = [
  "Trawling Workday nodes...",
  "Bypassing Greenhouse pop-ups...",
  "Analyzing Job Fit (GPT-4o)...",
  "Filtering ATS keywords...",
  "Scanning LinkedIn networks...",
  "Ranking match scores...",
  "Decoding job descriptions...",
  "Mapping company cultures...",
];

export default function Searching({ userProfile, onSearchComplete }: SearchingProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const isMountedRef = useRef(true);

  // Rotate status messages
  useEffect(() => {
    if (!messageRef.current) return;

    const tl = gsap.timeline({
      repeat: -1,
      onRepeat: () => {
        setCurrentMessageIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
      },
    });

    tl.fromTo(
      messageRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
    )
      .to(messageRef.current, { opacity: 1, duration: 1.5 })
      .to(messageRef.current, { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in' });

    return () => { tl.kill(); };
  }, []);

  // Elapsed timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Run the actual search
  useEffect(() => {
    isMountedRef.current = true;

    const search = async () => {
      const startTime = Date.now();

      try {
        const jobs = await findJobs(userProfile);

        const elapsed = Date.now() - startTime;
        const remainingDelay = Math.max(0, 3000 - elapsed);

        setTimeout(() => {
          if (isMountedRef.current) onSearchComplete(jobs);
        }, remainingDelay);

      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error('[Searching] Error finding jobs:', message);

        if (isMountedRef.current) {
          setError(message);
        }
      }
    };

    search();

    return () => { isMountedRef.current = false; };
  }, [userProfile, onSearchComplete]);

  const formatElapsed = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl"></div>
      </div>

      {error ? (
        <div className="relative z-10 text-center max-w-md">
          <div className="mb-6 text-5xl">⚠️</div>
          <h2 className="text-2xl font-bold text-red-400 mb-3">Search Failed</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setElapsed(0);
              onSearchComplete([]);
            }}
            className="px-6 py-3 bg-cyan-400 text-slate-950 font-semibold rounded-lg hover:bg-cyan-300 transition"
          >
            Go Back
          </button>
        </div>
      ) : (
        <>
          <div className="relative z-10 flex items-center justify-center mb-12">
            <SonarEffect size={800} color="cyan-400" speed={3} />
          </div>

          <div className="relative z-10 text-center">
            <p
              ref={messageRef}
              className="text-xl md:text-2xl text-cyan-400 font-medium mb-4"
            >
              {STATUS_MESSAGES[currentMessageIndex]}
            </p>
            <p className="text-slate-500 text-sm font-mono">
              Elapsed: {formatElapsed(elapsed)} — This takes 1–2 minutes
            </p>
          </div>
        </>
      )}
    </div>
  );
}
