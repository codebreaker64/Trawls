'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { UserIdentity } from '@/app/lib/types';

interface DashboardProps {
  userProfile: UserIdentity;
  onStartSearch: () => void;
}

export default function Dashboard({ userProfile, onStartSearch }: DashboardProps) {
  const dialRef = useRef<HTMLDivElement>(null);
  const glowTimelineRef = useRef<gsap.core.Timeline | null>(null);

  // Pulsing glow effect - continuous animation
  useEffect(() => {
    if (!dialRef.current) return;

    const dial = dialRef.current;

    // Create pulsing glow timeline
    glowTimelineRef.current = gsap.timeline({ 
      repeat: -1, 
      yoyo: true 
    });

    glowTimelineRef.current.to(dial, {
      boxShadow: '0 0 60px rgba(34, 211, 238, 0.9), 0 0 100px rgba(34, 211, 238, 0.5)',
      duration: 2,
      ease: 'sine.inOut',
    });

    return () => {
      if (glowTimelineRef.current) {
        glowTimelineRef.current.kill();
      }
    };
  }, []);

  // Hover interactions - scale and rotate
  useEffect(() => {
    if (!dialRef.current) return;

    const dial = dialRef.current;

    const handleMouseEnter = () => {
      gsap.to(dial, {
        scale: 1.05,
        rotation: 3,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(dial, {
        scale: 1,
        rotation: 0,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    dial.addEventListener('mouseenter', handleMouseEnter);
    dial.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      dial.removeEventListener('mouseenter', handleMouseEnter);
      dial.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center justify-center px-4">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl"></div>
      </div>

      {/* User Profile Display */}
      <div className="relative z-10 mb-12 text-center max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-bold text-indigo-50 mb-4">
          Welcome, {userProfile.name}
        </h2>
        <div className="space-y-2">
          <p className="text-slate-300 text-lg">
            <span className="text-cyan-400 font-semibold">University:</span> {userProfile.university}
          </p>
          <p className="text-slate-300 text-lg">
            <span className="text-cyan-400 font-semibold">Seeking:</span>{' '}
            {userProfile.desiredRoles.join(', ')}
          </p>
        </div>
      </div>

      {/* Control Dial - Circular Centerpiece */}
      <div className="relative z-10">
        <div
          ref={dialRef}
          onClick={onStartSearch}
          className="w-80 h-80 rounded-full border-4 border-cyan-400 
                     bg-gradient-to-br from-slate-900 to-slate-800
                     flex flex-col items-center justify-center
                     cursor-pointer
                     transition-shadow duration-200"
          style={{
            boxShadow: '0 0 30px rgba(34, 211, 238, 0.6)',
            willChange: 'transform, box-shadow',
            transformOrigin: 'center',
          }}
        >
          {/* Center Content */}
          <div className="text-center">
            <p className="text-4xl font-bold text-cyan-400 mb-3">
              Cast Your Net
            </p>
            <p className="text-slate-300 text-lg px-8">
              Click to begin your job search
            </p>
          </div>

          {/* Decorative elements */}
          <div className="absolute inset-0 rounded-full pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
                            w-64 h-64 border border-cyan-400/30 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
                            w-48 h-48 border border-cyan-400/20 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
                            w-32 h-32 border border-cyan-400/10 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="relative z-10 mt-12 text-center">
        <p className="text-slate-400 text-sm max-w-md">
          Our AI agent will search the open web for opportunities matching your profile
        </p>
      </div>
    </div>
  );
}
