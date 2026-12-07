'use client';

import React from 'react';
import { Cloud, Code2, Cpu, Globe, Sparkles, Terminal } from 'lucide-react';

const GDG = {
  blue: '#4285F4',
  red: '#EA4335',
  yellow: '#FBBC05',
  green: '#34A853',
};

/**
 * Animated developer-community illustration for the homepage hero section.
 * Uses pure CSS keyframe animations that respect `prefers-reduced-motion`.
 */
export default function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[560px] mx-auto lg:ml-auto lg:mr-0 select-none py-4 sm:py-6"
    >
      {/* Ambient GDG 4-color radial glows */}
      <div
        className="absolute -top-6 -left-4 w-56 h-56 rounded-full blur-3xl pointer-events-none animate-hero-breathe"
        style={{ background: 'radial-gradient(circle, rgba(66,133,244,0.24) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-8 -right-4 w-60 h-60 rounded-full blur-3xl pointer-events-none animate-hero-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(52,168,83,0.22) 0%, transparent 70%)',
          animationDelay: '1.8s',
        }}
      />
      <div
        className="absolute top-1/3 right-1/4 w-44 h-44 rounded-full blur-3xl pointer-events-none animate-hero-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(251,188,5,0.18) 0%, rgba(234,67,53,0.12) 55%, transparent 75%)',
          animationDelay: '3.2s',
        }}
      />

      {/* Main Illustration Frame */}
      <div className="relative rounded-3xl bg-white/80 backdrop-blur-xl border border-gray-200/80 shadow-xl shadow-blue-950/5 p-5 sm:p-7 overflow-hidden">
        {/* Subtle dot-grid backdrop inside canvas */}
        <svg
          className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="gdg-hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#CBD5E1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gdg-hero-grid)" />
        </svg>

        {/* Animated connecting data arcs behind cards */}
        <svg
          viewBox="0 0 480 340"
          className="relative z-0 w-full h-auto block"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Orbiting dashed connection paths */}
          <path
            d="M 88 86 C 165 40, 295 42, 386 92"
            stroke={GDG.blue}
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="animate-hero-dash"
          />
          <path
            d="M 76 238 C 160 286, 308 286, 398 228"
            stroke={GDG.green}
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="animate-hero-dash"
            style={{ animationDirection: 'reverse' }}
          />
          <path
            d="M 96 164 C 160 164, 185 110, 240 110 C 295 110, 325 164, 390 164"
            stroke={GDG.yellow}
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="5 7"
            className="animate-hero-dash"
          />

          {/* Central Stylized Developer Workspace Card */}
          <g className="animate-hero-float-slow">
            <rect
              x="108"
              y="62"
              width="264"
              height="212"
              rx="20"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            {/* Top window bar */}
            <rect x="108" y="62" width="264" height="34" rx="20" fill="#F8FAFC" />
            <rect x="108" y="82" width="264" height="14" fill="#F8FAFC" />
            <line x1="108" y1="96" x2="372" y2="96" stroke="#E2E8F0" strokeWidth="1" />

            {/* Google 4-color window dots */}
            <circle cx="130" cy="79" r="4.5" fill={GDG.red} />
            <circle cx="144" cy="79" r="4.5" fill={GDG.yellow} />
            <circle cx="158" cy="79" r="4.5" fill={GDG.green} />
            <rect x="292" y="74" width="62" height="10" rx="5" fill="#E8F0FE" />

            {/* Stylized GDG < > Emblem */}
            <g transform="translate(132, 114)">
              <rect width="74" height="74" rx="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
              {/* Left bracket */}
              <path
                d="M 30 23 L 16 37 L 30 51"
                stroke={GDG.blue}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 30 23 L 21 32"
                stroke={GDG.red}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Right bracket */}
              <path
                d="M 44 23 L 58 37 L 44 51"
                stroke={GDG.green}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 44 23 L 53 32"
                stroke={GDG.yellow}
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>

            {/* Abstracted code & build progress bars */}
            <rect x="220" y="120" width="124" height="10" rx="5" fill="#DBEAFE" />
            <rect x="220" y="138" width="96" height="8" rx="4" fill="#E2E8F0" />
            <rect x="220" y="154" width="112" height="8" rx="4" fill="#DCFCE7" />
            <rect x="220" y="170" width="76" height="8" rx="4" fill="#FEF3C7" />

            {/* Lower visual architecture / activity waveform */}
            <rect x="132" y="202" width="216" height="52" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <path
              d="M 148 238 C 168 238, 174 214, 196 218 C 218 222, 224 242, 246 228 C 268 214, 282 212, 304 226 C 318 235, 326 220, 334 216"
              stroke="url(#gdg-wave-grad)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="196" cy="218" r="4" fill={GDG.blue} />
            <circle cx="246" cy="228" r="4" fill={GDG.red} />
            <circle cx="304" cy="226" r="4" fill={GDG.green} />
          </g>

          <defs>
            <linearGradient id="gdg-wave-grad" x1="148" y1="228" x2="334" y2="228" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={GDG.blue} />
              <stop offset="35%" stopColor={GDG.red} />
              <stop offset="70%" stopColor={GDG.yellow} />
              <stop offset="100%" stopColor={GDG.green} />
            </linearGradient>
          </defs>
        </svg>

        {/* Floating Satellite Visual Nodes (Cloudinary-inspired layered depth) */}
        <div
          className="hidden sm:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/95 border border-blue-100 shadow-lg shadow-blue-500/10 absolute top-6 left-5 animate-hero-float"
          style={{ animationDelay: '0.2s' }}
        >
          <Cloud className="w-6 h-6" style={{ color: GDG.blue }} />
        </div>

        <div
          className="hidden sm:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/95 border border-amber-100 shadow-lg shadow-amber-500/10 absolute top-7 right-5 animate-hero-float-alt"
          style={{ animationDelay: '0.9s' }}
        >
          <Sparkles className="w-6 h-6" style={{ color: GDG.yellow }} />
        </div>

        <div
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-2xl bg-white/95 border border-red-100 shadow-lg shadow-red-500/10 absolute bottom-7 left-6 animate-hero-float-alt"
          style={{ animationDelay: '1.4s' }}
        >
          <Code2 className="w-5 h-5" style={{ color: GDG.red }} />
        </div>

        <div
          className="hidden sm:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/95 border border-emerald-100 shadow-lg shadow-emerald-500/10 absolute bottom-6 right-6 animate-hero-float"
          style={{ animationDelay: '0.6s' }}
        >
          <Cpu className="w-6 h-6" style={{ color: GDG.green }} />
        </div>

        {/* Bottom-center subtle floating mini-dock */}
        <div className="mt-3 flex items-center justify-center gap-2.5">
          {[
            { icon: Globe, color: GDG.blue, bg: '#E8F0FE' },
            { icon: Terminal, color: GDG.red, bg: '#FCE8E6' },
            { icon: Sparkles, color: GDG.yellow, bg: '#FFF8E1' },
            { icon: Cloud, color: GDG.green, bg: '#E6F4EA' },
          ].map(({ icon: Icon, color, bg }, index) => (
            <div
              key={index}
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-white shadow-xs transition-transform duration-300 hover:scale-110"
              style={{ backgroundColor: bg }}
            >
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
