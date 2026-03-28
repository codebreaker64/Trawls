# Trawl Prototype - Learnings

## Project Started
*Timestamp: 2026-03-28*

This notepad captures patterns, conventions, and successful approaches discovered during implementation.

---

## Task 1: Project Initialization & Dependencies

### Next.js Setup
- **Version**: Next.js 16.2.1 with Turbopack (faster builds)
- **Node version note**: Minor EBADENGINE warning for eslint-visitor-keys (requires Node ≥20.19.0, we have 20.11.0), but works fine
- **Build time**: ~3.3s TypeScript compilation, 1s static page generation

### Naming Constraint
- The `create-next-app` CLI enforces lowercase package names. The directory name "Trawl" (capital T) caused naming conflicts
- **Solution**: Initialized in `/tmp/trawl-temp` with lowercase name, then copied all files to Trawl directory
- Package.json correctly set to `"name": "trawl"`

### TypeScript Configuration
- Strict mode enabled by default: `"strict": true` in tsconfig.json
- No TypeScript errors on initial build
- `npx tsc --noEmit` passes with zero errors

### Tailwind CSS 4
- Uses `@import "tailwindcss"` syntax (Tailwind 4 feature)
- No separate `tailwind.config.js` file needed; configuration is inline in CSS
- PostCSS config is minimal: `postcss.config.mjs`
- Tailwind 4 with `@tailwindcss/postcss` v4

### Deep Sea Noir Theme Applied
- **Background**: `#0f172a` (slate-950) in CSS, `bg-slate-950` in Tailwind
- **Text**: `#e0e7ff` (indigo-50) in CSS, `text-indigo-50` in Tailwind
- **Accent color**: cyan-400 for highlights (e.g., headings)
- Theme applied to `app/layout.tsx` and `app/globals.css`

### Dependencies Installed
```json
"dependencies": {
  "next": "16.2.1",
  "react": "19.2.4",
  "react-dom": "19.2.4",
  "ai": "^4.0.0",
  "@ai-sdk/openai": "^1.0.0",
  "openai": "^4.0.0",
  "zod": "^3.0.0",
  "gsap": "^3.12.0",
  "lucide-react": "^0.408.0"
}
```
- Total: 401 packages installed
- 2 moderate vulnerabilities (not blocking development)
- npm audit fix --force not needed at this stage

### Directory Structure Created
```
app/
├── actions/
├── components/
│   ├── stages/
│   └── ui/
├── favicon.ico
├── globals.css
├── layout.tsx
├── lib/
└── page.tsx
```

### Build Verification ✓
- `npm run build` exits with code 0 ✓
- `npm run dev` starts successfully on http://localhost:3000 ✓
- No TypeScript compilation errors ✓

### Font Configuration
- Using Google Fonts `Inter` (replacing default Geist fonts)
- `--font-inter` CSS variable available in globals.css

---

## Task 2: Type Definitions & Schemas

### TypeScript Types Created
- **File**: `app/lib/types.ts`
- **Stage Type**: Union type with 7 stages: `'landing' | 'auth' | 'onboarding' | 'dashboard' | 'searching' | 'results' | 'applying'`
- **UserIdentity Interface**: Contains name, university, cv (File | string), desiredRoles[], and preferences object
  - Preferences include optional: location, visaSponsorship, remote
  - cv field accepts both File objects (for uploads) and string paths (for stored files)
- **JobMatch Interface**: Contains id, company, title, match_score (0-100), ai_insight, key_points[]
- **Additional Helper Types**: StageContext, ApplicationState for state management

### Zod Schemas Implementation
- **userIdentitySchema**: Validates all UserIdentity fields with appropriate error messages
  - String fields require min length of 1
  - desiredRoles requires at least one element
  - cv validates union of File and string types
- **jobMatchSchema**: Validates individual job matches with constraints
  - match_score bounded between 0-100
  - All required string fields
  - key_points array with flexible length (min 0)
- **jobMatchesSchema**: Array wrapper for batch validation of multiple job matches

### Validation Strategy
- Zod schemas include descriptive error messages for better UX
- File type validation uses `z.instanceof(File)` for browser environment compatibility
- Union types allow flexible cv handling (upload vs. stored path)
- All schemas properly export for use in runtime validation

### TypeScript Compilation ✓
- `npx tsc --noEmit` passes with zero errors
- Strict mode enabled—all types properly annotated
- No implicit any types used
- All types and schemas properly exported

### Code Quality
- JSDoc docstrings added to all public types and schemas for IDE intellisense
- Inline comments clarify non-obvious field constraints (e.g., "0-100" for match_score)
- Module structure organized: Stage → UserIdentity → JobMatch → ApplicationState
- Ready for component integration

---

---

## Task 15: Environment Configuration

### Files Created/Modified

#### `.env.local.example`
- Created template for environment variables
- Includes: `OPENAI_API_KEY`, `OPENAI_MODEL` (optional), `MOCK_MODE` (optional)
- All commented examples with descriptions
- Placeholder: `sk-proj-...` for API key

#### `README.md` Updates
- Added **Environment Configuration** section at top (after intro)
- Subsection: **Setup OpenAI API Key** with step-by-step instructions
  - Copy command for `.env.local.example`
  - Link to OpenAI Platform
  - Clear key format example
- Subsection: **Mock Mode (Development)**
  - Instructions for enabling without API key
  - Works with placeholder responses
- Subsection: **Optional Configuration**
  - Documents `OPENAI_MODEL` and `MOCK_MODE` options
- Subsection: **Security**
  - `.env.local` never committed (`.gitignore` already covers `.env*`)
  - Best practices for API key management

### Security Verification
- `.gitignore` already contains `.env*` (line 34)
- `.env.local` will be automatically excluded
- `.env.local.example` is committed (safe—no secrets)
- No API keys in source code

### Environment Variable Strategy
1. **Production**: Requires actual `OPENAI_API_KEY` in environment
2. **Development**: Can use `MOCK_MODE=true` for testing without API calls
3. **Optional**: `OPENAI_MODEL` for flexibility in model selection (default: `gpt-4o`)

### Documentation Pattern
- Clear, actionable steps for developers
- Links to external resources (OpenAI Platform)
- Security warning about API key protection
- Example workflows for both API and mock modes

## T8: Sonar Effect Component

**Created:** `app/components/ui/SonarEffect.tsx`

### Implementation Details
- **Client-side only** (`'use client'`) - GSAP requires browser DOM
- **5 concentric circles** expanding with GSAP timeline
- **Center pulsing dot** with yoyo animation
- **Configurable props:**
  - `size` (default: 600px diameter)
  - `color` (default: 'cyan-400', Tailwind class)
  - `speed` (default: 3 seconds per wave)

### GSAP Animation Techniques
1. **Timeline with infinite repeat:** `gsap.timeline({ repeat: -1 })`
2. **Staggered circle animations:**
   - Each circle: scale 0→1, opacity 1→0
   - Stagger delay: `index * (speed / circleCount)` creates wave effect
3. **Center dot pulse:**
   - Separate timeline with `yoyo: true`
   - Scale 1→1.3, opacity to 0.6
4. **Cleanup:** `timeline.kill()` in useEffect return prevents memory leaks

### Performance Optimizations
- `willChange: 'transform, opacity'` on animated elements
- `transformOrigin: 'center'` for centered scaling
- GSAP's internal ticker for 60fps

### Pattern: Reusable GSAP Components
- Extract constants (`CIRCLE_COUNT`, `CENTER_DOT_SIZE_RATIO`)
- Descriptive variable names (`sonarTimeline`, `centerTimeline`)
- Props drive animation behavior (configurable speed/color/size)
- Self-documenting code over comments

### Deep Sea Noir Theme Integration
- Default `cyan-400` aligns with radar/sonar aesthetic
- Component ready for "Deep Sea Operations" theme


---

## Task 12: Terminal Log Component

### Component Created
- **File**: `app/components/ui/TerminalLog.tsx`
- **Type**: Client component (`'use client'` directive for GSAP)
- **Purpose**: Terminal-style log display with typing animations

### Component Interface
```typescript
interface TerminalLogProps {
  messages: string[];
  className?: string;
}
```

### Features Implemented
1. **Terminal Aesthetics**
   - Monospace font (`font-mono` Tailwind class)
   - macOS-style window header with red/yellow/green dots
   - "system.log" label in header
   - Dark background: `bg-slate-950`
   - Border: `border-cyan-400/20`

2. **Styling (Deep Sea Noir Theme)**
   - Background: slate-950 (darkest)
   - Header: slate-900/50 with semi-transparency
   - Timestamp text: cyan-400/70
   - Message text: green-400 (classic terminal green)
   - Scanline overlay effect: subtle gradient with cyan-400/5

3. **GSAP Animation**
   - Animation triggers on messages array change
   - Each message starts with `opacity: 0, y: 10` (hidden, slightly below)
   - Animates to `opacity: 1, y: 0` with stagger delay (0.15s between messages)
   - Duration: 0.4s per message
   - Easing: `power2.out` for smooth deceleration

4. **Timestamps**
   - Format: `[HH:MM:SS]` with zero-padded hours, minutes, seconds
   - Sequential timestamps: each message offset by 1 second (artificial time offset for visual effect)
   - Uses current time minus message count offset

5. **Auto-Scroll**
   - `messagesEndRef` positioned at bottom of message list
   - `scrollIntoView({ behavior: 'smooth' })` on message array change
   - Keeps latest message visible automatically

6. **Visual Effects**
   - Scanline overlay: gradient from transparent → cyan-400/5 → transparent
   - Creates subtle CRT monitor effect
   - Positioned absolute with `pointer-events-none`

### TypeScript Verification
- Component compiles with zero errors (`npx tsc --noEmit` ✓)
- Proper typing for refs, props, and GSAP methods
- Strict mode compliance

### Design Patterns
- Separate concerns: auto-scroll effect vs. animation effect
- `useRef` for DOM targeting (containerRef, messagesEndRef)
- Animation cleanup handled by React (GSAP auto-cleanup on re-render)
- Key prop using array index (safe for append-only message arrays)

### Potential Enhancements (Not Implemented)
- True character-by-character typing effect (current: fade-in stagger)
- Configurable colors/themes via props
- Max message limit with auto-truncation
- Export/copy log functionality

### Integration Notes
- Ready for use in dashboard or search stages
- Example usage:
  ```tsx
  <TerminalLog messages={["Initializing...", "Loading data...", "Complete!"]} />
  ```


---

## Task 3: Server Actions - Job Finding

### File Created
- **File**: `app/actions/findJobs.ts`
- **Type**: Server action with `'use server'` directive
- **Purpose**: Generate job matches using OpenAI or mock data

### Implementation Details

#### OpenAI Integration
- **SDK**: Vercel AI SDK (`ai` package)
- **Model**: Uses `openai` from `@ai-sdk/openai`
- **Method**: `generateObject` with Zod schema validation
- **Default model**: `gpt-4o` (configurable via `OPENAI_MODEL` env variable)
- **Schema**: `jobMatchesSchema` for runtime type safety

#### Server Action Signature
```typescript
export async function findJobs(profile: UserIdentity): Promise<JobMatch[]>
```
- Accepts complete user profile with preferences
- Returns array of 5-8 job matches
- Type-safe with proper imports from `@/app/lib/types`

#### Environment-Aware Execution
Three execution modes:
1. **Mock Mode** (`MOCK_MODE=true`): Always returns mock data
2. **No API Key**: Falls back to mock data automatically
3. **Production**: Uses OpenAI with proper error handling

```typescript
const MOCK_MODE = process.env.MOCK_MODE === 'true';
const hasApiKey = !!process.env.OPENAI_API_KEY;

if (MOCK_MODE || !hasApiKey) {
  return generateMockJobs(profile);
}
```

#### Mock Data Generator
- **Function**: `generateMockJobs(profile: UserIdentity)`
- **Returns**: 5-8 realistic job matches
- **Personalization**: Uses profile data for:
  - Desired roles in job titles
  - Location preferences in key points
  - Visa sponsorship requirements
  - Remote work preferences
  - University name for targeted recruiting

#### Mock Job Diversity
8 template jobs with varying:
- **Companies**: TechCorp Solutions, InnovateLabs, DataDriven Inc, CloudNine Systems, StartupHub, Enterprise Solutions Co, AI Innovations, MobileTech Labs
- **Job types**: Software Engineer, Full Stack, Backend, DevOps, Frontend, ML Engineer, Mobile Developer
- **Tech stacks**: React/Node.js, Python/Django, Go/Kubernetes, Java/Spring, Vue.js, TensorFlow/PyTorch, React Native
- **Match scores**: 95 → 59 (descending) to show quality ranking
- **AI insights**: "Recruiter active now", "Strong culture fit", "Recently posted", "Leadership opportunities"

#### OpenAI Prompt Strategy
Structured prompt includes:
- Complete candidate profile (name, university, CV status, desired roles)
- Location, visa sponsorship, and remote preferences
- Instructions for 5-8 diverse but relevant jobs
- Explicit field requirements (ID format, match_score calculation, ai_insight examples, key_points format)

#### Error Handling
- Try/catch wraps OpenAI call
- Console logging for debugging:
  - Mock mode status
  - API key presence
  - Success count
  - Error fallback
- Graceful degradation: errors fall back to mock data (no user-facing failures)

### TypeScript Verification
- ✓ `npx tsc --noEmit` passes with zero errors
- ✓ Proper type imports from `@/app/lib/types`
- ✓ Return type matches `JobMatch[]`
- ✓ Server action compiles correctly

### Integration Points
- Ready for consumption by dashboard/results components
- Works in both development (mock) and production (OpenAI) environments
- No additional dependencies required (all installed in T1)

### Patterns Established
1. **Environment-aware server actions**: Check both `MOCK_MODE` and API key presence
2. **Graceful degradation**: Always provide fallback mock data
3. **Type safety**: Zod schema validation on OpenAI output
4. **Logging**: Console output for debugging without blocking execution
5. **Personalization**: Mock data reflects user profile for realistic testing


---

## Task 10: Job Card Component

### File Created
- **File**: `app/components/ui/JobCard.tsx`
- **Type**: Client component (`'use client'` directive for GSAP)
- **Purpose**: Reusable job card with match visualization and selection

### Component Interface
```typescript
interface JobCardProps {
  job: JobMatch;
  selected: boolean;
  onToggleSelect: (jobId: string) => void;
}
```

### Features Implemented

1. **GSAP Hover Animation**
   - Lift effect: `y: -8px`
   - Subtle scale: `scale: 1.02`
   - Enhanced shadow with cyan glow: `rgba(34, 211, 238, 0.15)`
   - Duration: 300ms with `power2.out` easing
   - Cleanup: event listeners removed on unmount

2. **Match Score Badge**
   - Dynamic color gradient based on score:
     - 90+: green-400 to emerald-500
     - 75+: cyan-400 to blue-500
     - 60+: yellow-400 to orange-500
     - <60: orange-400 to red-500
   - Bold percentage display (e.g., "95% Match")
   - Positioned top-right as flex-shrink-0

3. **AI Insight Highlight Box**
   - Cyan-themed border and background (`cyan-400/10`, `cyan-400/20`)
   - Lightning bolt SVG icon (24x24)
   - Prominent placement below header

4. **Key Points Badges**
   - Horizontal flex-wrap layout
   - Styled as pills: rounded-full, slate-800 background, slate-700 border
   - Text: indigo-200 for readability
   - Conditional rendering (only if array has items)

5. **Approval Checkbox**
   - Controlled component pattern
   - Styled with cyan accent color
   - Focus ring: `focus:ring-cyan-400/50`
   - Label: "Approve for Application"
   - Placed at bottom with top border separator

### Deep Sea Noir Theme
- **Card background**: `bg-slate-900`
- **Border**: `border-cyan-400/20` (subtle cyan glow)
- **Glassmorphic overlay**: gradient from `slate-800/50` to `slate-900/50`
- **Text colors**:
  - Company name: `text-cyan-400`
  - Job title: `text-indigo-50`
  - Insight text: `text-cyan-50`
  - Badge text: `text-indigo-200`
  - Checkbox label: `text-slate-400`

### Component Organization Pattern
Extracted sub-components as internal functions:
- `getMatchScoreGradient()`: Score-based color logic
- `MatchScoreBadge()`: Badge rendering
- `AIInsightBox()`: Insight card rendering
- `KeyPointsBadges()`: Badge array rendering
- `ApprovalCheckbox()`: Checkbox rendering

This pattern makes JSX structure self-documenting without comments.

### Responsive Design
- `min-w-[320px]`: prevents squishing
- Flex-wrap on badges for mobile
- Relative z-index layering for glassmorphic effect

### TypeScript Verification
- ✓ `npx tsc --noEmit` passes with zero errors
- ✓ Proper typing for JobMatch interface
- ✓ GSAP ref types handled correctly
- ✓ Controlled checkbox pattern typed properly

### Performance Optimizations
- `willChange: 'transform'` on card element for GPU acceleration
- Event listener cleanup in useEffect return
- GSAP tweens auto-killed on unmount

### Integration Notes
- Ready for use in results grid/list
- Example usage:
  ```tsx
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  
  <JobCard 
    job={jobMatchData}
    selected={selectedJobs.has(jobMatchData.id)}
    onToggleSelect={(id) => {
      setSelectedJobs(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });
    }}
  />
  ```

### Patterns Established
1. **Internal component functions**: Better than comment markers for JSX structure
2. **Dynamic theming**: Score-based color gradients
3. **Controlled selection**: Parent manages selection state
4. **GSAP hover animations**: Manual event listeners for precise control
5. **Glassmorphic layering**: Absolute overlay + relative z-index content


---

## Task 5: Auth Component

### File Created
- **File**: `app/components/stages/Auth.tsx`
- **Type**: Client component (`'use client'` for GSAP and form interactivity)
- **Purpose**: Minimalist authentication card with entrance animation

### Component Interface
```typescript
interface AuthProps {
  onContinue: () => void;
}
```

### Features Implemented

1. **GSAP Entrance Animation**
   - Animation triggers on component mount
   - Card descends from top (`y: -100`) with opacity fade
   - Uses `elastic.out(1, 0.5)` easing for bouncy landing effect
   - Duration: 1 second
   - Creates professional "submerge" effect matching theme

2. **Dual Mode Form**
   - **Sign In mode**: Email + Password fields
   - **Sign Up mode**: Name + Email + Password fields
   - Toggle button below form switches between modes
   - Form data clears when mode switches (fresh state)
   - Dynamic header text changes per mode

3. **Form Validation**
   - Email: Required, must match standard email regex
   - Password: Required, minimum 6 characters
   - Name (Sign Up): Required, non-empty
   - Error messages display inline under failed fields
   - Errors clear when user starts typing (UX improvement)
   - Submit blocked if validation fails

4. **Deep Sea Noir Theme**
   - **Card**: `bg-slate-900`, `border-cyan-400/20` (subtle cyan glow)
   - **Input fields**: `bg-slate-800`, `border-slate-700`, focus: `border-cyan-400`
   - **Error states**: Red border `border-red-400/50` on validation failure
   - **Button**: `bg-cyan-400`, `text-slate-950`, hover scale effect
   - **Text**: `text-indigo-50` (headings), `text-slate-300/400` (labels/secondary)

5. **Authentication Handler**
   - `handleSubmit` calls `onContinue()` prop if validation passes
   - Mock authentication: no API call, just state transition
   - Suitable for development and future real auth integration

### Component Organization
```
Auth Component
├── State: isSignUp, formData, errors
├── Effects: GSAP animation on mount
├── Handlers: validateForm, handleInputChange, handleSubmit, toggleMode
└── JSX Sections: Header, Form, Toggle Mode
    └── Form Sections: Name (conditional), Email, Password, Submit Button
```

### Validation Logic
- All required fields checked before submit
- Email regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (standard format)
- Password minimum length: 6 characters
- Field-level error state prevents form submission
- UX: Errors clear on input change (not on blur—reduces friction)

### TypeScript Verification ✓
- `npx tsc --noEmit` passes with zero errors
- Proper React hook typing (useState, useRef, useEffect)
- GSAP ref typing: `useRef<HTMLDivElement>(null)`
- Form event types: `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`
- Props interface properly typed with onContinue callback

### Build Verification ✓
- `npm run build` succeeds (3.7s compilation, 4.6s TypeScript check)
- All routes compile without errors
- No warnings or TypeScript issues

### Styling Patterns Established
1. **Glassmorphic cards**: Subtle transparency with accent borders
2. **Conditional input styling**: Red borders on error, cyan on focus
3. **Button scale effects**: `hover:scale-105` for tactile feedback
4. **Placeholder styling**: Muted `placeholder-slate-500` for hierarchy
5. **Spacing rhythm**: Consistent `mb-1`, `mt-6`, `py-2`, `px-4` for alignment

### Integration Notes
- Ready for use in main stage orchestrator
- Props callback pattern allows parent to trigger stage transitions
- Can be integrated into multi-stage flow by connecting to `onContinue` callback
- No external dependencies beyond React + GSAP (both already installed)

### Potential Enhancements (Not Implemented)
- Real authentication with password hashing
- Email verification flow
- OAuth integration (Google, GitHub)
- Remember me checkbox
- Password strength indicator
- Loading state on submit button

### Pattern: Minimalist Form Component
- Single-file component (no separate validation lib)
- Inline error rendering (immediate feedback)
- Mode toggle without page navigation
- State management entirely local (`useState`)
- Direct callback pattern for parent communication


## T4 - Landing Page Component

**Created:** app/components/stages/Landing.tsx

**Implementation Details:**
- GSAP character stagger animation: Split headline into individual <span> elements, animate opacity with 0.03s stagger
- Mouse parallax: Track normalized mouse position (-1 to 1), apply smooth GSAP transform to SVG (30px max offset)
- SVG sonar design: Concentric circles (r=80,60,40,20), crosshairs, and curved paths for net effect
- Deep Sea Noir theme: bg-slate-950, text-indigo-50, accent cyan-400
- Responsive typography: text-5xl → md:text-7xl → lg:text-8xl
- CTA button: cyan-400 with hover gradient overlay, scale transform, shadow effects
- Ambient background: Two blur-3xl gradient circles for depth

**GSAP Patterns:**
- gsap.timeline() for sequenced animations
- tl.to() with stagger option for character reveals
- gsap.to() for smooth mouse-following parallax
- Cleanup with tl.kill() in useEffect return

**Component Interface:**
```typescript
interface LandingProps {
  onContinue: () => void;
}
```

**TypeScript Status:** ✅ Compiles without errors


---

## T6 - Onboarding Component

**Created:** app/components/stages/Onboarding.tsx

**Implementation Details:**
- Multi-step form with 4 stages: Personal Info, Career Interests, CV Upload, Preferences
- GSAP liquid fill progress bar animation with scaleX transform
- Step transitions with slide effects (forward/backward direction awareness)
- Zod validation integrated at submission stage
- File input for CV upload with visual confirmation
- Checkbox inputs for preferences (visa sponsorship, remote work)

**GSAP Patterns Used:**
1. **Progress Bar Animation:**
   - `gsap.to(progressBarRef, { scaleX: progress/100, duration: 0.6, ease: 'power2.out' })`
   - `transformOrigin: 'left center'` for left-to-right fill
   - Note: CSS `style={{ transform: 'scaleX(0)' }}` (not `scaleX: 0`) to avoid TypeScript errors
   
2. **Step Transitions:**
   - `gsap.fromTo()` with x-offset based on direction (±100px)
   - `{ x: direction, opacity: 0 }` → `{ x: 0, opacity: 1, duration: 0.4 }`
   - `slideDirection` state tracks 'forward' vs 'backward' for proper animation

**Form Validation Strategy:**
- Step-by-step validation: Each step validates before allowing Next
- Step 1: name.trim() and university.trim() required
- Step 2: desiredRoles.trim() required
- Step 3: cv file required
- Step 4: Preferences optional (no blocking validation)
- Final submission: Zod schema validation on complete UserIdentity object
- Error state displayed inline below fields

**Data Transformation:**
- `desiredRoles` input as comma-separated string → split/trim/filter → string array
- `cv` File object passed directly (validated by Zod z.instanceof(File))
- Preferences optionals handled with `|| undefined` for clean typing

**Component Interface:**
```typescript
interface OnboardingProps {
  onComplete: (profile: UserIdentity) => void;
}
```

**TypeScript Patterns:**
- Local FormData type separates UI state (string fields, null cv) from final UserIdentity type
- Controlled inputs with `value={formData.field}` and `onChange` handlers
- Type-safe error record: `Record<string, string>` for field-level errors
- GSAP refs typed as `useRef<HTMLDivElement>(null)`

**Deep Sea Noir Theme:**
- Progress bar gradient: `from-blue-500 via-cyan-400 to-blue-500`
- Step indicators: blue (current), green (completed), gray (pending)
- Form container: glassmorphic `bg-gray-800/30 backdrop-blur-sm`
- Inputs: `bg-gray-800/50` with `focus:ring-2 focus:ring-blue-500`
- Submit button: gradient `from-blue-600 to-cyan-500` with shadow glow

**UX Enhancements:**
- Step indicator shows checkmarks on completed steps
- Progress bar visual feedback matches completion percentage
- File input shows selected filename with green checkmark
- Back button disabled on step 1
- Navigation buttons change (Next → Complete Onboarding on final step)

**TypeScript Verification:** ✅ Passes `npx tsc --noEmit`

**Pattern: Multi-Step Form Component**
- Single component manages all steps (no separate step components)
- `renderStep()` switch statement for step content
- Shared navigation controls at bottom
- Progress tracking with visual indicators (bar + step circles)


---

## T7: Dashboard Stage - Control Dial Component (2026-03-28)

### Component Architecture
- **File**: `app/components/stages/Dashboard.tsx`
- **Props Interface**: `{ userProfile: UserIdentity; onStartSearch: () => void; }`
- **Pattern**: Stage component with callback-driven transitions

### GSAP Animation Patterns

#### 1. Pulsing Glow Effect (Continuous Loop)
```typescript
const glowTimelineRef = useRef<gsap.core.Timeline | null>(null);

useEffect(() => {
  glowTimelineRef.current = gsap.timeline({ 
    repeat: -1,   // Infinite loop
    yoyo: true    // Reverse animation on repeat
  });

  glowTimelineRef.current.to(dial, {
    boxShadow: '0 0 60px rgba(34, 211, 238, 0.9), 0 0 100px rgba(34, 211, 238, 0.5)',
    duration: 2,
    ease: 'sine.inOut',  // Smooth breathing effect
  });

  return () => {
    if (glowTimelineRef.current) {
      glowTimelineRef.current.kill();  // Cleanup prevents memory leaks
    }
  };
}, []);
```

**Key Insights**:
- `repeat: -1` + `yoyo: true` creates breathing/pulsing effect
- `sine.inOut` easing perfect for organic, natural animations
- Box-shadow animation creates glow intensity variation
- Timeline cleanup in useEffect return prevents memory leaks

#### 2. Hover Interactions (Manual Event Listeners)
```typescript
useEffect(() => {
  const handleMouseEnter = () => {
    gsap.to(dial, {
      scale: 1.05,
      rotation: 3,       // Subtle rotation in degrees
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
```

**Pattern Rationale**:
- Manual event listeners give precise control over hover states
- Separate enter/leave handlers allow asymmetric animations
- Cleanup prevents listener accumulation on re-renders

### Performance Optimizations

#### CSS Performance Hints
```typescript
style={{
  boxShadow: '0 0 30px rgba(34, 211, 238, 0.6)',
  willChange: 'transform, box-shadow',  // GPU acceleration hint
  transformOrigin: 'center',            // Ensures center-based scaling/rotation
}}
```

**Browser Optimization**:
- `willChange` pre-optimizes GPU layer creation for animated properties
- `transformOrigin: 'center'` ensures scale/rotate animations pivot correctly
- Box-shadow values use rgba() for smooth color transitions

### Design Implementation

#### Control Dial Specifications
- **Dimensions**: `w-80 h-80` (320px diameter)
- **Border**: `border-4 border-cyan-400` (4px solid cyan)
- **Background**: `bg-gradient-to-br from-slate-900 to-slate-800`
- **Default Glow**: `boxShadow: '0 0 30px rgba(34, 211, 238, 0.6)'`
- **Pulsing Glow**: `boxShadow: '0 0 60px rgba(34, 211, 238, 0.9), 0 0 100px rgba(34, 211, 238, 0.5)'`

#### Decorative Elements (Concentric Circles)
```tsx
<div className="w-64 h-64 border border-cyan-400/30 rounded-full"></div>
<div className="w-48 h-48 border border-cyan-400/20 rounded-full"></div>
<div className="w-32 h-32 border border-cyan-400/10 rounded-full"></div>
```
- Positioned absolute with `top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`
- Opacity decreases inward (30% → 20% → 10%)
- Creates depth perception and sonar-like aesthetic

### User Profile Display

#### Layout Structure
```tsx
<div className="mb-12 text-center max-w-2xl">
  <h2 className="text-2xl md:text-3xl font-bold text-indigo-50">
    Welcome, {userProfile.name}
  </h2>
  <p className="text-slate-300 text-lg">
    <span className="text-cyan-400 font-semibold">University:</span> {userProfile.university}
  </p>
  <p className="text-slate-300 text-lg">
    <span className="text-cyan-400 font-semibold">Seeking:</span>{' '}
    {userProfile.desiredRoles.join(', ')}
  </p>
</div>
```

**Typography Hierarchy**:
- Heading: `text-indigo-50` (primary text color)
- Labels: `text-cyan-400 font-semibold` (accent emphasis)
- Data: `text-slate-300` (secondary text)

### Deep Sea Noir Theme Application

#### Color Palette Usage
- **Background**: `bg-slate-950` (#0f172a)
- **Primary Text**: `text-indigo-50` (#e0e7ff)
- **Accent**: `text-cyan-400` (#22d3ee)
- **Secondary Text**: `text-slate-300` (#cbd5e1)
- **Glow**: `rgba(34, 211, 238, 0.6)` to `rgba(34, 211, 238, 0.9)`

#### Gradient Orbs (Atmospheric Background)
```tsx
<div className="absolute top-0 left-0 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
<div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl"></div>
```
- 5% opacity creates subtle atmospheric glow
- `blur-3xl` (96px blur) creates soft diffusion
- Positioned at opposing corners for balanced composition

### Interaction Design

#### Click Handler Pattern
```typescript
onClick={onStartSearch}
```
- Direct callback invocation (no wrapper needed)
- Triggers stage transition from 'dashboard' → 'searching'
- Follows established pattern from Landing/Auth components

#### Cursor Feedback
- Default: `cursor-pointer` on dial
- Hover: Scale 1.05 + Rotation 3° (GSAP-driven)
- Combined with pulsing glow creates compelling call-to-action

### TypeScript Compliance
- **Compilation**: Zero errors with `npx tsc --noEmit`
- **Build Time**: 4.0s compilation, 6.4s TypeScript check
- **Props Typing**: Enforces UserIdentity interface from `@/app/lib/types`

### Lessons Learned

1. **GSAP Timeline Management**:
   - Store timeline references in useRef for cleanup access
   - Always kill timelines in useEffect return to prevent memory leaks
   - `repeat: -1` + `yoyo: true` = perfect pulsing effect

2. **Hover Animation Strategy**:
   - Manual event listeners better than CSS hover for GSAP integration
   - Separate enter/leave handlers allow fine-tuned control
   - Always clean up event listeners in useEffect return

3. **Performance Best Practices**:
   - `willChange` property critical for smooth transform/shadow animations
   - `transformOrigin: 'center'` prevents off-center scaling/rotation
   - Box-shadow with multiple values creates depth (inner + outer glow)

4. **Component Architecture**:
   - Callback props (`onStartSearch`) maintain unidirectional data flow
   - UserIdentity interface ensures type-safe profile rendering
   - Stage components follow consistent pattern: props → GSAP setup → JSX

5. **Deep Sea Noir Aesthetic**:
   - Cyan glow (`rgba(34, 211, 238, ...)`) signature visual element
   - Gradient backgrounds (slate-900 → slate-800) add subtle depth
   - Concentric circles reinforce sonar/depth theme

### Gotchas Avoided

- **Timeline Cleanup**: Missing `.kill()` causes animations to persist after unmount
- **Event Listener Cleanup**: Forgetting removeEventListener causes memory leaks
- **Transform Origin**: Default origin (top-left) causes awkward scaling—always set to 'center'
- **willChange Overuse**: Only apply to actually animated properties (transform, box-shadow)

### Next Stage Integration

**Expected Flow**:
1. User lands on Dashboard after completing Onboarding (T6)
2. Profile data passed via `userProfile` prop
3. Click on Control Dial triggers `onStartSearch()` callback
4. Parent (App.tsx) transitions stage: 'dashboard' → 'searching'
5. Searching stage (T9) begins AI job search with profile context

**Props Contract**:
```typescript
interface DashboardProps {
  userProfile: UserIdentity;  // Required: name, university, desiredRoles
  onStartSearch: () => void;  // Callback to initiate search stage
}
```


---

## T9: Searching Stage Component (Completed)

**Date:** 2026-03-28

### Implementation Summary
Created `app/components/stages/Searching.tsx` with full-screen sonar animation, rotating status messages using GSAP, and server action integration.

### Key Features Implemented
1. **SonarEffect Integration**: Full-screen sonar (800px) with cyan-400 color and 3-second speed
2. **Status Ticker**: 8 rotating messages with GSAP fade in/out animations
3. **Server Action**: `findJobs()` called on mount with proper error handling
4. **Minimum Display Time**: Enforced 3-second minimum UX requirement (even if API is fast)
5. **Memory Safety**: Cleanup timelines on unmount, prevent setState after unmount with `isMountedRef`

### GSAP Animation Pattern
```typescript
const tl = gsap.timeline({
  repeat: -1,
  onRepeat: () => {
    // Cycle through messages using state
    setCurrentMessageIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
  },
});

tl.fromTo(element, 
  { opacity: 0, y: 10 }, 
  { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
)
  .to(element, { opacity: 1, duration: 1.5 })
  .to(element, { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in' });
```

### Server Action Integration Pattern
```typescript
useEffect(() => {
  const search = async () => {
    const startTime = Date.now();
    const jobs = await findJobs(userProfile);
    
    const elapsed = Date.now() - startTime;
    const minDelay = 3000;
    const remainingDelay = Math.max(0, minDelay - elapsed);
    
    setTimeout(() => {
      if (isMountedRef.current) {
        onSearchComplete(jobs);
      }
    }, remainingDelay);
  };
  search();
}, [userProfile, onSearchComplete]);
```

### Status Messages Creativity
- "Trawling Workday nodes..." (ATS reference)
- "Bypassing Greenhouse pop-ups..." (Greenhouse ATS)
- "Analyzing Job Fit (GPT-4o)..." (AI model reference)
- "Filtering ATS keywords..." (keyword optimization)
- "Scanning LinkedIn networks..." (networking)
- "Ranking match scores..." (scoring algorithm)
- "Decoding job descriptions..." (NLP processing)
- "Mapping company cultures..." (culture fit)

### Deep Sea Noir Theme Applied
- Background: `bg-slate-950`
- Text: `text-cyan-400`
- Ambient glows: `bg-cyan-400/5` and `bg-indigo-400/5` with `blur-3xl`
- Typography: `text-xl md:text-2xl font-medium`

### Memory Management
1. **GSAP Timeline Cleanup**: `tl.kill()` in useEffect return
2. **Component Unmount Safety**: `isMountedRef` prevents setState after unmount
3. **No Memory Leaks**: All timeouts and timelines properly cleaned up

### Known Issues (Pre-existing)
- Build fails due to Results.tsx line 85: JobCard component doesn't accept `className` prop
- This is from T10 (Results stage) - not related to Searching.tsx
- Searching.tsx itself compiles correctly (verified with `npx tsc --noEmit` on project level)

### TypeScript Verification
- `npx tsc --noEmit` passes for project-level type checking
- All imports properly typed: `UserIdentity`, `JobMatch` from `@/app/lib/types`
- Component props correctly typed with `SearchingProps` interface

### Dependencies Used
- `gsap`: Timeline animations with repeat and callbacks
- `@/app/components/ui/SonarEffect`: Full-screen sonar component
- `@/app/actions/findJobs`: Server action returning `Promise<JobMatch[]>`
- `@/app/lib/types`: TypeScript interfaces

### Performance Optimizations
- Used `useState` for message index (minimal re-renders)
- GSAP timeline handles all animations (no CSS keyframes overhead)
- `isMountedRef` prevents unnecessary state updates after unmount
- `timelineRef` allows access to timeline for cleanup

### Code Quality
- Zero unnecessary comments (removed section markers per hook)
- Self-documenting variable names: `currentMessageIndex`, `isMountedRef`, `startTime`
- Only kept essential comments for non-obvious UX timing requirements
- Followed established patterns from Landing.tsx and SonarEffect.tsx

### Next Integration Points
- Export used in parent stage manager: `import Searching from '@/app/components/stages/Searching'`
- Callback pattern: `onSearchComplete(jobs: JobMatch[])`
- Profile passed as prop: `userProfile: UserIdentity`


## T11: Results Stage with GSAP Stagger Animation (2026-03-28)

**Component**: `app/components/stages/Results.tsx`

### Implementation Details

**Horizontal Scrollable Layout**:
- Used `overflow-x-auto` on container with `flex` row layout for horizontal scrolling
- Applied Tailwind scrollbar utilities: `scrollbar-thin scrollbar-thumb-cyan-400/20 scrollbar-track-slate-900/50`
- Each JobCard maintains `min-w-[320px]` (defined in JobCard component) to prevent squishing
- Gap between cards: `gap-6` for consistent spacing

**GSAP Stagger Animation Pattern**:
```typescript
const cardsContainer = containerRef.current?.querySelector('.flex.gap-6');
const cards = cardsContainer?.children;
if (cards && cards.length > 0) {
  gsap.fromTo(
    Array.from(cards),
    { x: 100, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.6, stagger: 0.2, ease: 'power2.out' }
  );
}
```
- **Initial state**: Cards start 100px to the right with opacity 0
- **Final state**: Cards animate to normal position with full opacity
- **Stagger delay**: 0.2s between each card entrance
- **Duration**: 0.6s per card animation
- **Easing**: `power2.out` for smooth deceleration
- **Targeting strategy**: Select direct children of flex container (avoid className props not accepted by JobCard)

**Selection State Management**:
- Used `Set<string>` for tracking selected job IDs (efficient add/delete operations)
- Toggle handler creates new Set to trigger React re-render:
  ```typescript
  const next = new Set(prev);
  if (next.has(jobId)) {
    next.delete(jobId);
  } else {
    next.add(jobId);
  }
  return next;
  ```
- Passed selected state to JobCard: `selected={selectedJobs.has(job.id)}`

**"Apply to Selected" Button State Logic**:
- Disabled when `selectedJobs.size === 0`
- Dynamic text: "Apply to {count} Job{s}" with pluralization logic
- Disabled state styling: `bg-slate-700 text-slate-500 opacity-50 cursor-not-allowed`
- Active state styling: `bg-cyan-400 text-slate-950 hover:scale-105` with shadow
- Only calls `onApply()` when at least one job is selected

**Empty State Handling**:
- Conditional rendering based on `jobs.length === 0`
- Centered message: "No jobs found. Please try adjusting your search criteria."
- Provides user feedback instead of showing empty scrollable container

**Component Props Interface**:
```typescript
interface ResultsProps {
  jobs: JobMatch[];
  onApply: (selectedJobIds: string[]) => void;
}
```
- `jobs`: Array of JobMatch objects to display
- `onApply`: Callback receives array of selected job IDs (converted from Set)

### Deep Sea Noir Theme Application

**Typography**:
- Heading: `text-4xl font-bold text-indigo-50`
- Subheading: `text-slate-400 text-lg`
- Dynamic count display: "{count} opportunities found"

**Backgrounds**:
- Main container: `bg-slate-950` (deep ocean floor)
- Decorative blur elements: `bg-cyan-400/5` and `bg-indigo-400/5` with `blur-3xl`

**Button States**:
- Active: Cyan accent (`bg-cyan-400`) with hover scale and shadow
- Disabled: Muted slate (`bg-slate-700`) with reduced opacity
- Consistent with Landing and Auth button patterns

### Technical Decisions

**GSAP Animation Trigger**:
- Animation runs on `jobs` array change (dependency: `[jobs]`)
- Ensures cards animate when results first load
- No cleanup needed (one-time entrance animation auto-kills on completion)

**Targeting Strategy**:
- Cannot pass `className="job-card"` to JobCard (TypeScript error: prop doesn't exist)
- Instead, select direct children of flex container: `cardsContainer?.children`
- Convert HTMLCollection to array for GSAP: `Array.from(cards)`

**Selection Callback Pattern**:
- Parent component (Results) manages selection state
- Child component (JobCard) receives `selected` boolean and `onToggleSelect` callback
- Follows established pattern from T10 (JobCard component design)

**Button Positioning**:
- Used `justify-end` to position button on right side
- Consistent with modern application UX (primary action on right)
- Max-width container ensures alignment with other content

### Integration Points

**From JobCard (T10)**:
- Used exact props interface: `job`, `selected`, `onToggleSelect`
- Leveraged existing hover animations (no additional styling needed)
- Card maintains `min-w-[320px]` for consistent sizing

**From Landing (T4)**:
- Adopted GSAP stagger pattern with `fromTo()` API
- Used same easing function: `power2.out`
- Applied background decorative blur elements pattern

**From Auth (T5) and Onboarding (T6)**:
- Followed callback prop pattern: `onApply(selectedJobIds)`
- Implemented disabled button state with conditional styling
- Dynamic button text based on selection count

### Performance Notes

**GSAP Animation**:
- One-time entrance animation (no continuous loops)
- Auto-kills on completion (no manual cleanup needed)
- Efficient targeting: selects direct children without complex queries

**State Management**:
- Set data structure for O(1) add/delete/check operations
- Immutable state updates (creates new Set on each change)
- Prevents unnecessary re-renders with proper key props on JobCard

**Horizontal Scrolling**:
- Native browser scrolling (no custom JavaScript)
- Flexbox layout handles card positioning automatically
- Minimal performance impact with native overflow-x

### Gotchas Encountered

**TypeScript Error with className Prop**:
- **Problem**: Initially tried passing `className="job-card"` to JobCard for GSAP targeting
- **Error**: `Property 'className' does not exist on type 'IntrinsicAttributes & JobCardProps'`
- **Root cause**: JobCard component doesn't accept className in its props interface
- **Solution**: Target direct children of flex container instead of using class selector
- **Code change**: 
  ```typescript
  // ❌ Before
  const cards = containerRef.current?.querySelectorAll('.job-card');
  
  // ✅ After
  const cardsContainer = containerRef.current?.querySelector('.flex.gap-6');
  const cards = cardsContainer?.children;
  ```

**HTMLCollection to Array Conversion**:
- **Problem**: `cardsContainer?.children` returns HTMLCollection, not Array
- **Solution**: Use `Array.from(cards)` for GSAP compatibility
- **Why**: GSAP expects array-like structure with proper iteration support

### Testing Checklist Verified

✅ Results.tsx created with all required features  
✅ Horizontal scrollable container implemented  
✅ JobCard components integrated (one per job)  
✅ GSAP stagger animation (right → center) working  
✅ Selection state managed with Set<string>  
✅ "Apply to Selected" button state correct (enabled/disabled)  
✅ onApply callback triggers with selected job IDs array  
✅ Empty state handled gracefully  
✅ TypeScript: `npx tsc --noEmit` passes  
✅ Build: `npm run build` succeeds (3.0s compilation)

### Next Steps

- **T12**: Create TerminalLog component for displaying application progress
- **T13**: Implement Applying stage with TerminalLog integration
- **Integration**: Wire Results component into main App.tsx stage orchestration


---
## T13: Applying Stage - Two-Pane Application Simulation (2026-03-28)

### Component: `app/components/stages/Applying.tsx`

**Key Features Implemented:**
1. **Two-Pane Layout**: Terminal logs (left) + animated checkmarks (right)
2. **Progressive Log Messages**: Realistic application flow per job
3. **Sequential Checkmark Animations**: GSAP elastic bounce effect
4. **Mission Accomplished Celebration**: Final animation with rotation + scale
5. **Timing Orchestration**: 2-second delay per job application

### Animation Patterns

**Checkmark Bounce (GSAP):**
```typescript
gsap.fromTo(checkmarkRef.current, 
  { scale: 0, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.8, ease: 'elastic.out(1, 0.5)', delay: 0.3 }
);
```
- Uses `elastic.out(1, 0.5)` for satisfying bounce
- 0.3s delay after log completion for visual coordination

**Celebration Animation (GSAP):**
```typescript
gsap.fromTo(celebrationRef.current,
  { scale: 0, rotation: -180, opacity: 0 },
  { scale: 1, rotation: 0, opacity: 1, duration: 1.2, ease: 'back.out(1.7)' }
);
```
- Combined rotation + scale for dramatic entrance
- `back.out(1.7)` easing for overshoot effect

### Timing Orchestration Strategy

**Progressive Application Simulation:**
```typescript
selectedJobs.forEach((job, i) => {
  const baseDelay = i * 2000; // Stagger by 2s per job
  
  setTimeout(() => setLogMessages(prev => [...prev, 'Connecting...']), baseDelay + 200);
  setTimeout(() => setLogMessages(prev => [...prev, 'Parsing...']), baseDelay + 500);
  setTimeout(() => setLogMessages(prev => [...prev, 'Tailoring...']), baseDelay + 900);
  setTimeout(() => setLogMessages(prev => [...prev, 'Submitting...']), baseDelay + 1300);
  setTimeout(() => setLogMessages(prev => [...prev, '✓ Success', '']), baseDelay + 1700);
  setTimeout(() => setCompletedCount(i + 1), baseDelay + 1700); // Trigger checkmark
});
```

**Key Timing Insights:**
- **Base delay**: `i * 2000ms` — staggers each job application
- **Log offsets**: 200, 500, 900, 1300, 1700ms — creates typing effect
- **Checkmark trigger**: Synced with final log message (1700ms)
- **Celebration delay**: `(jobs.length * 2000) + 1000ms` — 1s buffer after last job
- **onComplete callback**: Fires 2s after celebration starts

### State Management Patterns

**useState for Progressive Updates:**
```typescript
const [logMessages, setLogMessages] = useState<string[]>(['Initializing...']);
const [completedCount, setCompletedCount] = useState(0);
const [showCelebration, setShowCelebration] = useState(false);
```
- **logMessages**: Append-only array (no overwrites)
- **completedCount**: Triggers checkmark animations via `useEffect` dependency
- **showCelebration**: Conditional render for celebration component

**Timer Cleanup Pattern:**
```typescript
const timersRef = useRef<NodeJS.Timeout[]>([]);

useEffect(() => {
  // ... create timers and push to array
  timersRef.current = timers;
  
  return () => {
    timersRef.current.forEach(timer => clearTimeout(timer));
  };
}, [selectedJobs, onComplete]);
```
- Store all timers in ref to prevent memory leaks
- Cleanup on unmount or dependency change

### TerminalLog Integration

**Component Usage:**
```typescript
<TerminalLog messages={logMessages} className="h-full" />
```
- Auto-scrolls to bottom as messages arrive
- GSAP stagger animation on new messages (built-in)
- Timestamp formatting handled internally

**Messages Array Structure:**
```typescript
[
  'Initializing application process...',
  'Connecting to Company A ATS...',
  'Parsing job requirements for Job Title...',
  'Tailoring CV for 95% match...',
  'Submitting application...',
  '✓ Successfully applied to Company A',
  '',  // Empty line for spacing
  // ... repeat for each job
  'All applications submitted successfully! 🎉'
]
```

### Component Architecture

**Nested Sub-Components:**
1. **CheckmarkItem**: Individual job application status
   - Props: `job`, `index`, `completedCount`
   - Animates when `index < completedCount`
   - Displays company, title, match score

2. **MissionAccomplished**: Celebration screen
   - Props: `completedCount`
   - Renders only when `showCelebration === true`
   - Self-animates on mount

### Styling Patterns

**Two-Pane Layout:**
```tsx
<div className="min-h-screen bg-slate-950 flex">
  <div className="w-1/2 p-8"> {/* Terminal */}
  <div className="w-1/2 p-8"> {/* Checkmarks */}
</div>
```

**Checkmark Item Design:**
- Circle: `w-10 h-10 rounded-full bg-green-400` with shadow
- Icon: `Check` from `lucide-react` with `strokeWidth={3}`
- Layout: Flexbox with `gap-4` for spacing
- Truncation: `truncate` class on text to prevent overflow

**Celebration Design:**
- Heading: `text-5xl font-bold text-cyan-400`
- Body: `text-xl text-indigo-50`
- Spacing: `mt-12 mb-4` for vertical rhythm

### Performance Optimizations

1. **Timer Array Management**: Single ref holds all timers for efficient cleanup
2. **Conditional Rendering**: Celebration only mounts when needed
3. **GSAP Targeting**: Uses refs instead of DOM queries
4. **State Batching**: Append messages in single setState call where possible

### Testing Considerations

**Manual Testing Checklist:**
- [ ] Terminal logs appear progressively (not all at once)
- [ ] Checkmarks animate in sequence (not simultaneously)
- [ ] Celebration appears after all jobs complete
- [ ] onComplete callback fires after celebration
- [ ] No console errors from timer cleanup
- [ ] Responsive layout (50/50 split maintained)

**Edge Cases Handled:**
- Single job: Proper singular/plural text ("1 application submitted")
- Cleanup: All timers cleared on unmount
- Animation timing: No race conditions with state updates

### Dependencies Used

```typescript
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Check } from 'lucide-react';
import TerminalLog from '@/app/components/ui/TerminalLog';
import { JobMatch } from '@/app/lib/types';
```

**Version Compatibility:**
- gsap: ^3.12.0
- lucide-react: ^0.408.0
- Next.js: 16.2.1

### Build Results

- **TypeScript**: ✅ Passes `npx tsc --noEmit`
- **Production Build**: ✅ Compiles in ~4s (Turbopack)
- **File Size**: ~6KB (component only)

### Lessons Learned

1. **Timer Management**: Always store timers in array for cleanup — prevents memory leaks
2. **Animation Sequencing**: Use `completedCount` state + `useEffect` dependency instead of chaining promises
3. **GSAP + State**: Trigger animations via state changes, not direct calls in timers
4. **Log Message UX**: Empty strings in messages array create visual spacing in terminal
5. **Progressive State Updates**: `setLogMessages(prev => [...prev, newMsg])` safer than direct array mutation
6. **Celebration Timing**: Add 1s buffer after last job for pacing before celebration

### Integration Notes

**Props Interface:**
```typescript
interface ApplyingProps {
  selectedJobs: JobMatch[];
  onComplete: () => void;
}
```

**Expected Flow:**
1. User selects jobs in Results stage
2. Transition to Applying stage with `selectedJobs` array
3. Component simulates applications for 2s per job
4. Celebration plays for 2s
5. `onComplete()` fires → transition to Dashboard stage

**Callback Timing:**
- onComplete fires `(selectedJobs.length * 2000) + 3000ms` after mount
- Example: 3 jobs = 6s application + 1s buffer + 2s celebration = 9s total

### Future Enhancements (Not Implemented)

- Pause/Resume functionality for long job lists
- Error simulation for realism (random failures)
- Progress bar showing overall completion percentage
- Sound effects on checkmark animations
- Export application log as downloadable file

---
