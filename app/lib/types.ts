import { z } from 'zod';

/**
 * Application Stage Type
 * Defines all possible stages in the user journey
 */
export type Stage = 'landing' | 'auth' | 'onboarding' | 'dashboard' | 'searching' | 'results' | 'applying';

/**
 * UserIdentity Interface
 * Represents a user's profile information
 */
export interface UserIdentity {
  name: string;
  university: string;
  cv: File | string; // File for upload, string for stored path
  desiredRoles: string[];
  preferences: {
    location?: string;
    visaSponsorship?: boolean;
    remote?: boolean;
  };
}

/**
 * Zod Schema for UserIdentity
 * Runtime validation schema for user profile data
 */
export const userIdentitySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  university: z.string().min(1, 'University is required'),
  cv: z.union([z.instanceof(File), z.string()], {
    errorMap: () => ({ message: 'CV must be a file or string path' }),
  }),
  desiredRoles: z.array(z.string().min(1)).min(1, 'At least one desired role is required'),
  preferences: z.object({
    location: z.string().optional(),
    visaSponsorship: z.boolean().optional(),
    remote: z.boolean().optional(),
  }),
});

/**
 * JobMatch Interface
 * Represents a matched job opportunity with scoring and insights
 */
export interface JobMatch {
  id: string;
  company: string;
  title: string;
  match_score: number; // 0-100
  ai_insight: string; // e.g., "Recruiter active now"
  key_points: string[]; // e.g., ["Tech Stack: React, Node.js", "Visa: Sponsored"]
}

/**
 * Zod Schema for JobMatch
 * Runtime validation schema for individual job match
 */
export const jobMatchSchema = z.object({
  id: z.string().min(1, 'Job ID is required'),
  company: z.string().min(1, 'Company name is required'),
  title: z.string().min(1, 'Job title is required'),
  match_score: z.number().min(0).max(100, 'Match score must be between 0 and 100'),
  ai_insight: z.string().min(1, 'AI insight is required'),
  key_points: z.array(z.string().min(1)).min(0, 'Key points must be an array of strings'),
});

/**
 * Zod Schema for Multiple JobMatches
 * Runtime validation schema for array of job matches
 */
export const jobMatchesSchema = z.array(jobMatchSchema);

/**
 * StageContext Type
 * Helper type for tracking stage-related state
 */
export interface StageContext {
  currentStage: Stage;
  previousStage?: Stage;
  timestamp: number;
}

/**
 * ApplicationState Type
 * Represents the overall application state
 */
export interface ApplicationState {
  stage: Stage;
  userIdentity?: UserIdentity;
  jobMatches: JobMatch[];
  isLoading: boolean;
  error?: string;
}
