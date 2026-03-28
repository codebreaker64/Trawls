'use server';

import type { UserIdentity, JobMatch } from '@/app/lib/types';

/**
 * Generate realistic mock job matches based on user profile
 */
function generateMockJobs(profile: UserIdentity): JobMatch[] {
  const role = profile.desiredRoles[0] || 'Software Engineer';
  const location = profile.preferences.location || 'Singapore';

  const mockJobs: JobMatch[] = [
    {
      id: 'job-1',
      company: 'GovTech Singapore',
      title: role,
      match_score: 97,
      ai_insight: 'Recruiter active now — High response rate',
      key_points: [
        'Tech Stack: React, TypeScript, Python, AWS',
        `Location: ${location}`,
        profile.preferences.visaSponsorship ? 'Visa: Sponsorship available' : 'Singapore citizens preferred',
        'Benefits: Competitive salary, medical, flexi-hours',
        'Team: Agile squad of 8, collaborative culture',
      ],
    },
    {
      id: 'job-2',
      company: 'Sea Group (Shopee)',
      title: profile.desiredRoles[1] || role,
      match_score: 91,
      ai_insight: 'Strong culture fit — Fast-paced startup environment',
      key_points: [
        'Tech Stack: Go, Kafka, Kubernetes, PostgreSQL',
        profile.preferences.remote ? 'Hybrid-remote friendly' : `Office: One-north, ${location}`,
        'Scale: 500M+ users across Southeast Asia',
        'Growth: Rapid promotion cycles',
        'Perks: RSU grants, unlimited learning budget',
      ],
    },
    {
      id: 'job-3',
      company: 'Grab',
      title: 'Senior ' + role,
      match_score: 86,
      ai_insight: 'Recently posted — Early applicant advantage',
      key_points: [
        'Tech Stack: Golang, gRPC, Spark, Flink',
        'Team: Platform Engineering, 20+ engineers',
        'Impact: Serving 35M users daily',
        'Compensation: Top-of-market + equity',
        'Visa: Work pass sponsorship offered',
      ],
    },
    {
      id: 'job-4',
      company: 'DBS Bank',
      title: 'AI/ML ' + role,
      match_score: 82,
      ai_insight: 'Great for your university background',
      key_points: [
        'Tech Stack: Python, TensorFlow, Azure, Databricks',
        'Sector: Fintech / Banking',
        `University hire programme from: ${profile.university}`,
        'Benefits: 25 days leave, insurance, gym subsidy',
        'Team: Digital Transformation Office',
      ],
    },
    {
      id: 'job-5',
      company: 'Carousell',
      title: role,
      match_score: 78,
      ai_insight: 'Leadership opportunity — Small team, high ownership',
      key_points: [
        'Tech Stack: React Native, Node.js, GCP',
        'Stage: Series D — Pre-IPO',
        profile.preferences.remote ? 'Fully remote option available' : `Hybrid, ${location}`,
        'Culture: Flat hierarchy, ship fast',
        'Equity: Generous ESOP for early hires',
      ],
    },
    {
      id: 'job-6',
      company: 'Thoughtworks',
      title: 'Principal ' + role,
      match_score: 74,
      ai_insight: 'Consulting exposure across multiple industries',
      key_points: [
        'Tech Stack: Varied — Java, Python, React, cloud-agnostic',
        'Travel: Client-site projects, occasional travel',
        'Learning: Dedicated training budget & internal university',
        'WLB: Structured hours, no on-call',
        'Community: Strong tech community events',
      ],
    },
    {
      id: 'job-7',
      company: 'Stripe',
      title: role,
      match_score: 70,
      ai_insight: 'World-class eng culture — High bar, high reward',
      key_points: [
        'Tech Stack: Ruby, Scala, React, Sorbet',
        'Office: Singapore APAC HQ',
        'Compensation: Tier-1 global pay bands',
        profile.preferences.visaSponsorship ? 'Visa: Employment Pass sponsored' : 'PR / Citizens preferred',
        'Mission: Increase the GDP of the internet',
      ],
    },
    {
      id: 'job-8',
      company: 'Shopback',
      title: 'Staff ' + role,
      match_score: 65,
      ai_insight: 'Skills transferable — Mentorship provided',
      key_points: [
        'Tech Stack: Kotlin, Swift, React, AWS',
        'Products: 40M+ users across Asia-Pacific',
        'Growth: Mobile team expanding rapidly',
        'Learning: Mentorship + conference budget',
        `Location: ${location}, hybrid`,
      ],
    },
  ];

  // Return 5–8 jobs
  const count = Math.floor(Math.random() * 4) + 5;
  return mockJobs.slice(0, count);
}

/**
 * Server action — returns mock job matches for demo purposes.
 */
export async function findJobs(profile: UserIdentity): Promise<JobMatch[]> {
  // Simulate a realistic search delay (2–3 seconds)
  await new Promise((resolve) => setTimeout(resolve, 2500));
  return generateMockJobs(profile);
}
