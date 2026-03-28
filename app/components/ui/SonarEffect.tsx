'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface SonarEffectProps {
  size?: number;
  color?: string;
  speed?: number;
}

export default function SonarEffect({
  size = 600,
  color = 'cyan-400',
  speed = 3,
}: SonarEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const circlesRef = useRef<HTMLDivElement[]>([]);
  const centerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const circles = circlesRef.current.filter(Boolean);
    const centerDot = centerRef.current;

    const sonarTimeline = gsap.timeline({ repeat: -1 });

    circles.forEach((circle, index) => {
      const staggerDelay = index * (speed / circles.length);
      
      sonarTimeline.fromTo(
        circle,
        {
          scale: 0,
          opacity: 1,
        },
        {
          scale: 1,
          opacity: 0,
          duration: speed,
          ease: 'power1.out',
        },
        staggerDelay
      );
    });

    let centerTimeline: gsap.core.Timeline | null = null;
    if (centerDot) {
      centerTimeline = gsap.timeline({ repeat: -1, yoyo: true });
      centerTimeline.to(centerDot, {
        scale: 1.3,
        opacity: 0.6,
        duration: 1,
        ease: 'sine.inOut',
      });
    }

    return () => {
      sonarTimeline.kill();
      if (centerTimeline) centerTimeline.kill();
    };
  }, [speed]);

  const borderColorClass = `border-${color}`;
  const bgColorClass = `bg-${color}`;

  const CIRCLE_COUNT = 5;
  const CENTER_DOT_SIZE_RATIO = 0.03;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
      }}
    >
      {Array.from({ length: CIRCLE_COUNT }).map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            if (el) circlesRef.current[index] = el;
          }}
          className={`absolute rounded-full border-2 ${borderColorClass}`}
          style={{
            width: '100%',
            height: '100%',
            willChange: 'transform, opacity',
            transformOrigin: 'center',
          }}
        />
      ))}

      <div
        ref={centerRef}
        className={`absolute rounded-full ${bgColorClass}`}
        style={{
          width: size * CENTER_DOT_SIZE_RATIO,
          height: size * CENTER_DOT_SIZE_RATIO,
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
}
