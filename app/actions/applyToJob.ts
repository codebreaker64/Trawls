'use server';

import { TinyFish, RunStatus, BrowserProfile } from '@tiny-fish/sdk';

/**
 * Application result from Tinyfish API
 */
export interface ApplicationResult {
  jobId: string;
  status: 'success' | 'failed';
  message: string;
  runId?: string;
}

/**
 * Server action to apply to a job using the official TinyFish SDK.
 * @param jobUrl - URL of the job posting
 * @param jobId - ID of the job for tracking
 * @param goal - Application goal/description
 * @returns Application result with status and message
 */
export async function applyToJob(
  jobUrl: string,
  jobId: string,
  goal: string = 'Fill out the job application form with my details and submit it.'
): Promise<ApplicationResult> {
  const apiKey = process.env.TINYFISH_API_KEY;

  if (!apiKey) {
    return {
      jobId,
      status: 'failed',
      message: 'TINYFISH_API_KEY is not set. Cannot apply without it.',
    };
  }

  try {
    console.log(`[applyToJob] Applying to job: ${jobId} at ${jobUrl}`);

    const client = new TinyFish({ apiKey });

    const response = await client.agent.run({
      url: jobUrl,
      goal,
      browser_profile: BrowserProfile.STEALTH,
    });

    if (response.status === RunStatus.COMPLETED) {
      console.log(`[applyToJob] Application successful for job ${jobId}:`, response.run_id);
      return {
        jobId,
        status: 'success',
        message: 'Application submitted successfully.',
        runId: response.run_id ?? undefined,
      };
    }

    const errorMessage = response.error?.message ?? 'Unknown error from TinyFish';
    console.warn(`[applyToJob] Run did not complete for job ${jobId}: ${errorMessage}`);
    return {
      jobId,
      status: 'failed',
      message: `Application did not complete: ${errorMessage}`,
      runId: response.run_id ?? undefined,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[applyToJob] Error applying to job ${jobId}:`, errorMessage);
    return {
      jobId,
      status: 'failed',
      message: `Failed to apply: ${errorMessage}`,
    };
  }
}
