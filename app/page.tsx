'use client';

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import type { Stage, UserIdentity, JobMatch } from '@/app/lib/types';
import Landing from '@/app/components/stages/Landing';
import Auth from '@/app/components/stages/Auth';
import Onboarding from '@/app/components/stages/Onboarding';
import Dashboard from '@/app/components/stages/Dashboard';
import Searching from '@/app/components/stages/Searching';
import Results from '@/app/components/stages/Results';
import Applying from '@/app/components/stages/Applying';

export default function Home() {
  const [stage, setStage] = useState<Stage>('landing');
  const [userProfile, setUserProfile] = useState<UserIdentity | undefined>(undefined);
  const [jobResults, setJobResults] = useState<JobMatch[]>([]);
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const selectedJobs = useMemo(() => 
    jobResults.filter(job => selectedJobIds.includes(job.id)), 
    [jobResults, selectedJobIds]
  );

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, [stage]);

  const handleLandingContinue = useCallback(() => {
    setStage('auth');
  }, []);

  const handleAuthContinue = useCallback(() => {
    setStage('onboarding');
  }, []);

  const handleOnboardingComplete = useCallback((profile: UserIdentity) => {
    setUserProfile(profile);
    setStage('dashboard');
  }, []);

  const handleStartSearch = useCallback(() => {
    setStage('searching');
  }, []);

  const handleSearchComplete = useCallback((jobs: JobMatch[]) => {
    setJobResults(jobs);
    setStage('results');
  }, []);

  const handleApply = useCallback((selectedIds: string[]) => {
    setSelectedJobIds(selectedIds);
    setStage('applying');
  }, []);

  const handleApplyingComplete = useCallback(() => {
    setStage('landing');
    setUserProfile(undefined);
    setJobResults([]);
    setSelectedJobIds([]);
  }, []);

  const renderStage = () => {
    switch (stage) {
      case 'landing':
        return <Landing onContinue={handleLandingContinue} />;
      
      case 'auth':
        return <Auth onContinue={handleAuthContinue} />;
      
      case 'onboarding':
        return <Onboarding onComplete={handleOnboardingComplete} />;
      
      case 'dashboard':
        if (!userProfile) {
          setStage('onboarding');
          return null;
        }
        return (
          <Dashboard 
            userProfile={userProfile} 
            onStartSearch={handleStartSearch} 
          />
        );
      
      case 'searching':
        if (!userProfile) {
          setStage('onboarding');
          return null;
        }
        return (
          <Searching 
            userProfile={userProfile} 
            onSearchComplete={handleSearchComplete} 
          />
        );
      
      case 'results':
        return (
          <Results 
            jobs={jobResults} 
            onApply={handleApply} 
          />
        );
      
      case 'applying':
        return (
          <Applying 
            selectedJobs={selectedJobs} 
            onComplete={handleApplyingComplete} 
          />
        );
      
      default:
        return <Landing onContinue={handleLandingContinue} />;
    }
  };

  return (
    <main className="min-h-screen bg-slate-950">
      <div ref={containerRef} className="w-full">
        {renderStage()}
      </div>
    </main>
  );
}
