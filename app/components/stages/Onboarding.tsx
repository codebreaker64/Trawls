'use client';

import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import type { UserIdentity } from '@/app/lib/types';
import { userIdentitySchema } from '@/app/lib/types';
import { z } from 'zod';

interface OnboardingProps {
  onComplete: (profile: UserIdentity) => void;
}

type FormData = {
  name: string;
  university: string;
  cv: File | null;
  desiredRoles: string;
  location: string;
  visaSponsorship: boolean;
  remote: boolean;
};

const TOTAL_STEPS = 4;

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    university: '',
    cv: null,
    desiredRoles: '',
    location: '',
    visaSponsorship: false,
    remote: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');

  const progressBarRef = useRef<HTMLDivElement>(null);
  const stepContainerRef = useRef<HTMLDivElement>(null);

  const progress = (currentStep / TOTAL_STEPS) * 100;
  useEffect(() => {
    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        scaleX: progress / 100,
        duration: 0.6,
        ease: 'power2.out',
        transformOrigin: 'left center',
      });
    }
  }, [progress]);

  useEffect(() => {
    if (stepContainerRef.current) {
      const direction = slideDirection === 'forward' ? 100 : -100;
      gsap.fromTo(
        stepContainerRef.current,
        { x: direction, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [currentStep, slideDirection]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.university.trim()) newErrors.university = 'University is required';
        break;
      case 2:
        if (!formData.desiredRoles.trim()) {
          newErrors.desiredRoles = 'At least one desired role is required';
        }
        break;
      case 3:
        if (!formData.cv) {
          newErrors.cv = 'CV is required';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setSlideDirection('forward');
      if (currentStep < TOTAL_STEPS) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleBack = () => {
    setSlideDirection('backward');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    if (validateStep(currentStep)) {
      const userIdentity: UserIdentity = {
        name: formData.name,
        university: formData.university,
        cv: formData.cv || '',
        desiredRoles: formData.desiredRoles
          .split(',')
          .map((role) => role.trim())
          .filter((role) => role.length > 0),
        preferences: {
          location: formData.location || undefined,
          visaSponsorship: formData.visaSponsorship,
          remote: formData.remote,
        },
      };

      try {
        userIdentitySchema.parse(userIdentity);
        onComplete(userIdentity);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const zodErrors: Record<string, string> = {};
          error.errors.forEach((err) => {
            const path = err.path.join('.');
            zodErrors[path] = err.message;
          });
          setErrors(zodErrors);
        }
      }
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-2">Personal Information</h2>
            <p className="text-gray-400 mb-6">Let's start with the basics</p>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="John Doe"
              />
              {errors.name && <p className="text-red-400 text-sm mt-2">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="university" className="block text-sm font-medium text-gray-300 mb-2">
                University *
              </label>
              <input
                id="university"
                type="text"
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="e.g., Stanford University"
              />
              {errors.university && <p className="text-red-400 text-sm mt-2">{errors.university}</p>}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-2">Career Interests</h2>
            <p className="text-gray-400 mb-6">What roles are you interested in?</p>

            <div>
              <label htmlFor="desiredRoles" className="block text-sm font-medium text-gray-300 mb-2">
                Desired Roles *
              </label>
              <input
                id="desiredRoles"
                type="text"
                value={formData.desiredRoles}
                onChange={(e) => setFormData({ ...formData, desiredRoles: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="e.g., Software Engineer, Data Scientist, Product Manager"
              />
              <p className="text-gray-500 text-xs mt-2">Separate multiple roles with commas</p>
              {errors.desiredRoles && <p className="text-red-400 text-sm mt-2">{errors.desiredRoles}</p>}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-2">Upload Your CV</h2>
            <p className="text-gray-400 mb-6">Help us understand your experience</p>

            <div>
              <label htmlFor="cv" className="block text-sm font-medium text-gray-300 mb-2">
                CV / Resume *
              </label>
              <div className="relative">
                <input
                  id="cv"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setFormData({ ...formData, cv: file });
                  }}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer hover:file:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {formData.cv && (
                  <p className="text-green-400 text-sm mt-2">✓ {formData.cv.name}</p>
                )}
              </div>
              {errors.cv && <p className="text-red-400 text-sm mt-2">{errors.cv}</p>}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-2">Your Preferences</h2>
            <p className="text-gray-400 mb-6">Help us find the perfect match</p>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-300 mb-2">
                Preferred Location
              </label>
              <input
                id="location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="e.g., San Francisco, New York, Remote"
              />
            </div>

            <div className="space-y-4">
              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.visaSponsorship}
                  onChange={(e) => setFormData({ ...formData, visaSponsorship: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-gray-300 group-hover:text-white transition-colors">
                  I require visa sponsorship
                </span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.remote}
                  onChange={(e) => setFormData({ ...formData, remote: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-gray-300 group-hover:text-white transition-colors">
                  Open to remote opportunities
                </span>
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex flex-col">
      <div className="w-full bg-gray-800/50 h-2 relative overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 absolute left-0 top-0"
          style={{ transformOrigin: 'left center', transform: 'scaleX(0)' }}
        />
      </div>

      <div className="py-8 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-center space-x-2">
          {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
            <div key={index} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  index + 1 === currentStep
                    ? 'bg-blue-600 text-white scale-110'
                    : index + 1 < currentStep
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {index + 1 < currentStep ? '✓' : index + 1}
              </div>
              {index < TOTAL_STEPS - 1 && (
                <div
                  className={`w-12 h-1 mx-2 transition-all ${
                    index + 1 < currentStep ? 'bg-green-600' : 'bg-gray-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-2xl bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-2xl">
          <div ref={stepContainerRef}>{renderStep()}</div>

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-700">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Back
            </button>

            {currentStep < TOTAL_STEPS ? (
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/50"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-lg font-medium hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg hover:shadow-cyan-500/50"
              >
                Complete Onboarding
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
