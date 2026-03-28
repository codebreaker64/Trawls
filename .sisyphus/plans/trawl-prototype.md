# Trawl Next.js GSAP Prototype Plan

## Project Overview
Build a high-fidelity prototype for "Trawl" - an autonomous career agent using Next.js 14+, GSAP animations, and OpenAI integration.

**Theme:** "Deep Sea Noir" (`bg-slate-950`, `text-indigo-50`, `accent-cyan-400`)

**Tech Stack:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- GSAP (primary animations)
- OpenAI SDK (GPT-4o) via Vercel AI SDK
- Zod, lucide-react

---

## TODOs

### T1: Project Initialization & Dependencies
- [x] Initialize Next.js 14+ project with TypeScript and Tailwind CSS
- [x] Install all required dependencies: `ai`, `@ai-sdk/openai`, `openai`, `zod`, `gsap`, `lucide-react`
- [x] Configure TypeScript with strict settings
- [x] Set up basic project structure (app/, components/, lib/, actions/)
- [x] Create root layout with "Deep Sea Noir" theme

**Acceptance Criteria:**
- Project builds without errors (`npm run build`)
- All dependencies installed and listed in package.json
- Tailwind CSS configured and working
- TypeScript strict mode enabled
- Basic folder structure in place

**Parallelizable:** No dependencies

### T2: Type Definitions & Schemas
- [x] Create `lib/types.ts` with all TypeScript interfaces
- [x] Define `UserIdentity` interface with name, university, cv, desiredRoles, preferences
- [x] Define `JobMatch` interface with id, company, title, match_score, ai_insight, key_points
- [x] Define `Stage` type: `'landing' | 'auth' | 'onboarding' | 'dashboard' | 'searching' | 'results' | 'applying'`
- [x] Create Zod schemas for runtime validation

**Acceptance Criteria:**
- All types properly exported
- Zod schemas match TypeScript interfaces
- No TypeScript errors

**Parallelizable:** No dependencies

### T3: Server Actions - Job Finding
- [x] Create `app/actions/findJobs.ts` server action
- [x] Implement OpenAI integration using Vercel AI SDK
- [x] Use `generateObject` with GPT-4o model
- [x] Define job schema with Zod (id, company, title, match_score, ai_insight, key_points)
- [x] Accept `UserIdentity` parameter and generate 5-8 realistic job matches
- [x] Handle errors gracefully with try/catch

**Acceptance Criteria:**
- Server action marked with `'use server'`
- Returns properly typed job matches
- AI prompt generates relevant, realistic results
- Error handling in place

**Parallelizable:** Depends on T2 (needs types)

### T4: Stage 0 - Landing Page Component
- [x] Create `app/components/stages/Landing.tsx`
- [x] Implement hero section with heading: "Stop Applying. Start Trawling."
- [x] Add sub-headline: "The first autonomous agent that doesn't just find jobs—it navigates the 'Open Web' to apply for you."
- [x] Create "Cast Your Net" CTA button
- [x] Implement GSAP timeline for character stagger-fade animation on headline
- [x] Create floating SVG net/sonar icon with mouse movement parallax effect
- [x] Apply "Deep Sea Noir" theme throughout

**Acceptance Criteria:**
- Component renders correctly
- GSAP headline animation plays on mount
- SVG icon responds to mouse movement
- CTA button triggers stage change
- Fully responsive design
- No console errors

**Parallelizable:** Depends on T2 (needs types)

### T5: Stage 1 - Auth Component
- [x] Create `app/components/stages/Auth.tsx`
- [x] Design minimalist auth card with sign-in/sign-up fields
- [x] Implement GSAP animation: card submerges from top with elastic bounce
- [x] Add form validation
- [x] Handle auth state (mock authentication is acceptable)
- [x] Style with "Deep Sea Noir" theme

**Acceptance Criteria:**
- Card animates in with elastic bounce using GSAP
- Form fields functional with validation
- Transitions to next stage on submit
- Clean, minimal UI
- No TypeScript errors

**Parallelizable:** Depends on T2 (needs types)

### T6: Stage 2 - Onboarding Component
- [x] Create `app/components/stages/Onboarding.tsx`
- [x] Build multi-step form for: Name, University, CV upload, Desired Roles, Preferences
- [x] Implement progress bar at top
- [x] Create GSAP liquid fill animation for progress bar as fields complete
- [x] Add form validation with Zod
- [x] Implement step transitions with slide effects
- [x] Store user profile in state

**Acceptance Criteria:**
- All form fields functional
- Progress bar fills smoothly with GSAP animation
- Form validation works correctly
- CV upload functional (or properly mocked)
- Data properly typed with UserIdentity interface
- Smooth transitions between steps

**Parallelizable:** Depends on T2 (needs types)

### T7: Stage 3 - Dashboard Component
- [x] Create `app/components/stages/Dashboard.tsx`
- [x] Design circular "Control Dial" as centerpiece
- [x] Add user profile summary display
- [x] Implement GSAP pulsing glow effect on dial
- [x] Add hover interactions with scale/rotate transforms
- [x] Center dial click triggers transition to 'searching' stage

**Acceptance Criteria:**
- Control dial renders as circular element
- Pulsing glow animation continuous and smooth
- Hover effects work correctly
- Click handler transitions to search
- User profile displays correctly
- "Deep Sea Noir" theme applied

**Parallelizable:** Depends on T2 (needs types)

### T8: Sonar Effect Component (Reusable)
- [x] Create `app/components/ui/SonarEffect.tsx`
- [x] Implement concentric circles expanding from center using GSAP
- [x] Create continuous animation loop
- [x] Add pulsing center point
- [x] Make component reusable with props for size, color, speed
- [x] Optimize performance (use GSAP ticker, will-change CSS)

**Acceptance Criteria:**
- Circles expand smoothly and continuously
- Animation performs well (60fps)
- Component accepts customization props
- No memory leaks on unmount
- Visually matches "sonar" aesthetic

**Parallelizable:** No dependencies on other tasks

### T9: Stage 4 - Searching Component
- [x] Create `app/components/stages/Searching.tsx`
- [x] Integrate SonarEffect component full-screen
- [x] Create status ticker with rotating messages
- [x] Implement GSAP stagger animations for ticker text fade in/out
- [x] Add messages: "Trawling Workday nodes...", "Bypassing Greenhouse pop-ups...", "Analyzing Job Fit (GPT-4o)...", etc.
- [x] Call `findJobs()` server action on mount
- [x] Transition to 'results' stage when jobs loaded (3-5 second minimum)

**Acceptance Criteria:**
- Full-screen sonar effect renders
- Ticker messages rotate randomly with smooth animations
- Server action called and awaited
- Minimum 3-5 second display time even if API fast
- Smooth transition to results
- Loading state handled properly

**Parallelizable:** Depends on T3, T8 (needs server action and sonar component)

### T10: Job Card Component
- [x] Create `app/components/ui/JobCard.tsx`
- [x] Display: company name, job title, match score (%)
- [x] Show AI-generated insight/tip prominently
- [x] Add badges for: Tech Stack, Visa Sponsorship, Referral Probability
- [x] Implement checkbox for "Approve for Application"
- [x] Add GSAP hover effects (lift, shadow, scale)
- [x] Style with "Deep Sea Noir" theme

**Acceptance Criteria:**
- All job data displays correctly
- Badges render as styled chips/pills
- Checkbox state managed properly
- Hover animations smooth and subtle
- Card layout responsive
- Proper TypeScript typing

**Parallelizable:** Depends on T2 (needs types)

### T11: Stage 5 - Results Component
- [x] Create `app/components/stages/Results.tsx`
- [x] Implement horizontal scrollable container for job cards
- [x] Integrate JobCard component for each result
- [x] Add GSAP stagger animation: cards enter from right
- [x] Create "Apply to Selected" button (disabled if none selected)
- [x] Track selected jobs in state
- [x] Transition to 'applying' stage on button click

**Acceptance Criteria:**
- Cards stagger in from right with 0.2s delay between each
- Horizontal scroll works smoothly
- Selection state managed correctly
- Button state reflects selections
- Smooth transition to next stage
- Handles empty results gracefully

**Parallelizable:** Depends on T10 (needs JobCard)

### T12: Terminal Log Component
- [x] Create `app/components/ui/TerminalLog.tsx`
- [x] Design terminal-style display with monospace font
- [x] Implement typing effect for log messages using GSAP
- [x] Accept array of log messages as props
- [x] Add timestamp prefix to each line
- [x] Style with green/cyan text on dark background
- [x] Auto-scroll to bottom as new messages appear

**Acceptance Criteria:**
- Terminal aesthetic with appropriate styling
- Messages type in with stagger effect
- Auto-scroll functional
- Timestamps formatted correctly
- Component reusable and properly typed

**Parallelizable:** No dependencies on other tasks

### T13: Stage 6 - Applying Component
- [x] Create `app/components/stages/Applying.tsx`
- [x] Implement two-pane layout (left: terminal, right: checkmarks)
- [x] Integrate TerminalLog component for left pane
- [x] Generate log messages for each selected job application
- [x] Create animated checkmarks for right pane using GSAP
- [x] Implement "Mission Accomplished" final animation
- [x] Simulate application process with realistic timing

**Acceptance Criteria:**
- Two-pane layout renders correctly
- Terminal shows realistic application logs
- Checkmarks animate in sequence with bounce/scale
- Final celebration animation plays
- Process feels realistic (not instant)
- Both panes responsive

**Parallelizable:** Depends on T12 (needs TerminalLog)

### T14: Main Page Integration
- [x] Create/update `app/page.tsx` as main entry point
- [x] Implement state machine with all 7 stages
- [x] Add state management for: current stage, user profile, job results, selected jobs
- [x] Conditionally render stage components based on current state
- [x] Implement smooth transitions between stages
- [x] Add stage transition animations with GSAP
- [x] Ensure state persists appropriately during session

**Acceptance Criteria:**
- State machine works correctly for all 7 stages
- All stage transitions functional
- State management clean and typed
- No prop drilling (use context if needed)
- Smooth GSAP transitions between stages
- Full user flow works end-to-end

**Parallelizable:** Depends on T4, T5, T6, T7, T9, T11, T13 (needs all stage components)

### T15: Environment Configuration
- [x] Create `.env.local.example` with required variables
- [x] Add `OPENAI_API_KEY` configuration
- [x] Document environment setup in README
- [x] Add fallback/mock mode if API key not provided
- [x] Ensure no secrets committed to git

**Acceptance Criteria:**
- `.env.local.example` created with all required vars
- README documents env setup clearly
- App works in mock mode without API key
- `.env.local` in .gitignore
- No secrets in source code

**Parallelizable:** No dependencies

### T16: Final Polish & Responsiveness
- [x] Test all animations on different screen sizes
- [x] Ensure mobile responsiveness for all stages
- [x] Add loading states where appropriate
- [x] Implement error boundaries for error handling
- [x] Add keyboard navigation support where relevant
- [x] Optimize GSAP animations for performance
- [x] Add meta tags for SEO (title, description)

**Acceptance Criteria:**
- Works smoothly on mobile, tablet, desktop
- No janky animations on any screen size
- Error boundaries catch and display errors gracefully
- Loading states provide feedback
- Keyboard navigation functional
- Lighthouse performance score >80

**Parallelizable:** Depends on T14 (needs full integration)

---

## Final Verification Wave

### F1: Code Quality Review
- [x] Run TypeScript compiler with zero errors (`tsc --noEmit`)
- [x] Verify all components properly typed
- [x] Check for console errors in browser
- [x] Ensure proper use of `'use client'` directives
- [x] Verify server actions marked with `'use server'`
- [x] Code follows Next.js 14+ best practices

**Evidence Required:**
- Screenshot of `tsc --noEmit` with zero errors
- Browser console screenshot showing no errors
- Confirmation all directives properly placed

### F2: Animation Quality Review
- [x] All GSAP animations smooth and performant (60fps)
- [x] Landing headline character stagger works
- [x] Floating SVG mouse parallax functional
- [x] Auth card elastic bounce animation
- [x] Onboarding progress bar liquid fill
- [x] Sonar effect continuous and smooth
- [x] Job cards stagger from right
- [x] Application checkmarks animate sequentially
- [x] "Mission Accomplished" celebration animation

**Evidence Required:**
- Screen recording showing all major animations
- Performance profiler showing 60fps during animations
- Confirmation of GSAP usage (not CSS transitions)

### F3: User Flow Integration Test
- [x] Complete full user journey from landing to application
- [x] All stage transitions work correctly
- [x] Data persists across stages appropriately
- [x] Form validation works in all forms
- [x] Selection/deselection of jobs works
- [x] Application process completes successfully
- [x] No breaking errors in any stage

**Evidence Required:**
- Screen recording of complete user flow
- List of stages tested with outcomes
- Confirmation of data flow between stages

### F4: Theme & Design Consistency
- [x] "Deep Sea Noir" theme consistent throughout
- [x] All backgrounds use `bg-slate-950`
- [x] All text uses `text-indigo-50`
- [x] Accent color `accent-cyan-400` used appropriately
- [x] Typography consistent and readable
- [x] Spacing and layout follow design system
- [x] No visual inconsistencies or glitches

**Evidence Required:**
- Screenshots of each stage showing theme
- Confirmation of Tailwind color classes
- Visual design checklist completed

---

## Definition of Done

**Project is complete when:**
1. All TODO checkboxes marked complete
2. All Final Verification Wave tasks pass
3. Application runs with `npm run dev` without errors
4. Full user flow works from landing through application
5. All animations implemented with GSAP and performing smoothly
6. "Deep Sea Noir" theme consistent throughout
7. TypeScript compilation succeeds with zero errors
8. Code quality and best practices verified

**Deliverable:**
A fully functional Next.js 14+ application demonstrating the complete "Trawl" autonomous job agent experience with high-fidelity GSAP animations and OpenAI integration.
