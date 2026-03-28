'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Check } from 'lucide-react';
import TerminalLog from '@/app/components/ui/TerminalLog';
import { JobMatch } from '@/app/lib/types';

interface ApplyingProps {
  selectedJobs: JobMatch[];
  onComplete: () => void;
}

const CheckmarkItem = ({ 
  job, 
  index, 
  completedCount 
}: { 
  job: JobMatch; 
  index: number; 
  completedCount: number;
}) => {
  const checkmarkRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (checkmarkRef.current && index < completedCount) {
      gsap.fromTo(
        checkmarkRef.current,
        { scale: 0, opacity: 0 },
        { 
          scale: 1, 
          opacity: 1, 
          duration: 0.8, 
          ease: 'elastic.out(1, 0.5)',
          delay: 0.3
        }
      );
    }
  }, [completedCount, index]);
  
  return (
    <div 
      ref={checkmarkRef} 
      className="flex items-center gap-4 mb-6 opacity-0"
      style={{ width: '100%', maxWidth: '500px' }}
    >
      <div className="w-10 h-10 rounded-full bg-green-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-400/30">
        <Check className="w-6 h-6 text-slate-950" strokeWidth={3} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-indigo-50 font-semibold truncate">{job.company}</div>
        <div className="text-cyan-400/70 text-sm truncate">{job.title}</div>
      </div>
      <div className="flex-shrink-0 text-green-400 font-mono text-sm">
        {job.match_score}%
      </div>
    </div>
  );
};

const MissionAccomplished = ({ completedCount }: { completedCount: number }) => {
  const celebrationRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (celebrationRef.current) {
      gsap.fromTo(
        celebrationRef.current,
        { scale: 0, rotation: -180, opacity: 0 },
        { 
          scale: 1, 
          rotation: 0, 
          opacity: 1, 
          duration: 1.2, 
          ease: 'back.out(1.7)' 
        }
      );
    }
  }, []);
  
  return (
    <div ref={celebrationRef} className="mt-12 text-center opacity-0">
      <h2 className="text-5xl font-bold text-cyan-400 mb-4">
        Mission Accomplished! 🎉
      </h2>
      <p className="text-xl text-indigo-50">
        {completedCount} application{completedCount > 1 ? 's' : ''} submitted successfully
      </p>
    </div>
  );
};

export default function Applying({ selectedJobs, onComplete }: ApplyingProps) {
  const [logMessages, setLogMessages] = useState<string[]>(['Initializing application process...']);
  const [completedCount, setCompletedCount] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    const simulateApplications = () => {
      const timers: NodeJS.Timeout[] = [];
      
      selectedJobs.forEach((job, i) => {
        // Calculate progressive timing for each job
        const baseDelay = i * 2000; // 2 seconds per job
        
        // Add log messages progressively
        const logTimer1 = setTimeout(() => {
          setLogMessages(prev => [...prev, `Connecting to ${job.company} ATS...`]);
        }, baseDelay + 200);
        timers.push(logTimer1);
        
        const logTimer2 = setTimeout(() => {
          setLogMessages(prev => [...prev, `Parsing job requirements for ${job.title}...`]);
        }, baseDelay + 500);
        timers.push(logTimer2);
        
        const logTimer3 = setTimeout(() => {
          setLogMessages(prev => [...prev, `Tailoring CV for ${job.match_score}% match...`]);
        }, baseDelay + 900);
        timers.push(logTimer3);
        
        const logTimer4 = setTimeout(() => {
          setLogMessages(prev => [...prev, `Submitting application...`]);
        }, baseDelay + 1300);
        timers.push(logTimer4);
        
        const logTimer5 = setTimeout(() => {
          setLogMessages(prev => [...prev, `✓ Successfully applied to ${job.company}`, '']);
        }, baseDelay + 1700);
        timers.push(logTimer5);
        
        // Trigger checkmark animation
        const checkmarkTimer = setTimeout(() => {
          setCompletedCount(i + 1);
        }, baseDelay + 1700);
        timers.push(checkmarkTimer);
      });
      
      // Show celebration after all jobs done
      const celebrationDelay = selectedJobs.length * 2000 + 1000;
      
      const celebrationTimer = setTimeout(() => {
        setLogMessages(prev => [...prev, 'All applications submitted successfully! 🎉']);
        setShowCelebration(true);
      }, celebrationDelay);
      timers.push(celebrationTimer);
      
      // Call onComplete after celebration animation
      const completeTimer = setTimeout(() => {
        onComplete();
      }, celebrationDelay + 2000);
      timers.push(completeTimer);
      
      timersRef.current = timers;
    };
    
    simulateApplications();
    
    // Cleanup timers on unmount
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer));
    };
  }, [selectedJobs, onComplete]);

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left Pane: Terminal */}
      <div className="w-1/2 p-8 flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-cyan-400 mb-2">Application Progress</h2>
          <p className="text-indigo-50/70">Submitting applications to selected companies...</p>
        </div>
        <div className="flex-1">
          <TerminalLog messages={logMessages} className="h-full" />
        </div>
      </div>
      
      {/* Right Pane: Checkmarks */}
      <div className="w-1/2 p-8 flex flex-col justify-center items-center">
        <div className="w-full max-w-2xl">
          <h2 className="text-2xl font-bold text-indigo-50 mb-8 text-center">
            Applications Submitted
          </h2>
          
          <div className="space-y-2">
            {selectedJobs.map((job, index) => (
              <CheckmarkItem 
                key={job.id} 
                job={job} 
                index={index} 
                completedCount={completedCount}
              />
            ))}
          </div>
          
          {showCelebration && <MissionAccomplished completedCount={completedCount} />}
        </div>
      </div>
    </div>
  );
}
