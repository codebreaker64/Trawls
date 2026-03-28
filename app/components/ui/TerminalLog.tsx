'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface TerminalLogProps {
  messages: string[];
  className?: string;
}

export default function TerminalLog({ messages, className = '' }: TerminalLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (!containerRef.current) return;

    const messageElements = containerRef.current.querySelectorAll('.terminal-message');
    
    gsap.set(messageElements, { opacity: 0, y: 10 });

    gsap.to(messageElements, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.15,
      ease: 'power2.out',
    });
  }, [messages]);

  const formatTimestamp = (index: number): string => {
    const now = new Date();
    const offsetTime = new Date(now.getTime() - (messages.length - index - 1) * 1000);
    const hours = String(offsetTime.getHours()).padStart(2, '0');
    const minutes = String(offsetTime.getMinutes()).padStart(2, '0');
    const seconds = String(offsetTime.getSeconds()).padStart(2, '0');
    return `[${hours}:${minutes}:${seconds}]`;
  };

  return (
    <div
      className={`relative w-full h-full bg-slate-950 border border-cyan-400/20 rounded-lg overflow-hidden ${className}`}
    >
      <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 border-b border-cyan-400/20">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/60"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/60"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/60"></div>
        </div>
        <span className="text-xs text-cyan-400/60 font-mono ml-2">system.log</span>
      </div>

      <div className="h-[calc(100%-3rem)] overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-cyan-400/20 scrollbar-track-transparent">
        <div ref={containerRef} className="space-y-1">
          {messages.map((message, index) => (
            <div
              key={index}
              className="terminal-message font-mono text-sm leading-relaxed"
            >
              <span className="text-cyan-400/70">{formatTimestamp(index)}</span>
              <span className="text-green-400 ml-2">{message}</span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent opacity-30"></div>
    </div>
  );
}
