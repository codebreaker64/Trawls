'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface LandingProps {
  onContinue: () => void;
}

export default function Landing({ onContinue }: LandingProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!headlineRef.current) return;

    const headlineText = "Stop Applying.\nStart Trawling.";
    const chars = headlineText.split('');

    headlineRef.current.innerHTML = chars
      .map((char) => {
        if (char === '\n') {
          return '<br />';
        }
        if (char === ' ') {
          return '<span class="inline-block">&nbsp;</span>';
        }
        return `<span class="inline-block opacity-0">${char}</span>`;
      })
      .join('');

    const tl = gsap.timeline({ delay: 0.3 });
    tl.to(headlineRef.current.children, {
      opacity: 1,
      duration: 0.8,
      stagger: 0.03,
      ease: 'power2.out',
    });

    return () => {
      tl.kill();
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;

    gsap.to(svgRef.current, {
      x: mousePosition.x * 30,
      y: mousePosition.y * 30,
      duration: 0.6,
      ease: 'power2.out',
    });
  }, [mousePosition]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex items-center justify-center px-4">
      <div className="absolute top-1/4 right-1/4 pointer-events-none">
        <svg
          ref={svgRef}
          width="200"
          height="200"
          viewBox="0 0 200 200"
          className="opacity-20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-cyan-400"
          />
          <circle
            cx="100"
            cy="100"
            r="60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-cyan-400"
          />
          <circle
            cx="100"
            cy="100"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-cyan-400"
          />
          <circle
            cx="100"
            cy="100"
            r="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-cyan-400"
          />
          <line
            x1="100"
            y1="20"
            x2="100"
            y2="180"
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-cyan-400"
          />
          <line
            x1="20"
            y1="100"
            x2="180"
            y2="100"
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-cyan-400"
          />
          <path
            d="M 60 100 Q 80 80 100 80 T 140 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-cyan-400"
          />
          <path
            d="M 60 100 Q 80 120 100 120 T 140 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-cyan-400"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <h1
          ref={headlineRef}
          className="text-5xl md:text-7xl lg:text-8xl font-bold text-indigo-50 mb-6 leading-tight"
        >
          Stop Applying. Start Trawling.
        </h1>

        <p className="text-xl md:text-2xl lg:text-3xl text-slate-300 mb-12 max-w-3xl mx-auto">
          The first autonomous agent that doesn&apos;t just find jobs. It
          navigates the &apos;Open Web&apos; to apply for you.
        </p>

        <button
          onClick={onContinue}
          className="group relative px-8 py-4 bg-cyan-400 text-slate-950 font-semibold text-lg rounded-lg 
                     hover:bg-cyan-300 transition-all duration-300 transform hover:scale-105 
                     shadow-lg shadow-cyan-400/50 hover:shadow-cyan-300/70"
        >
          <span className="relative z-10">Cast Your Net</span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-cyan-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </button>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
