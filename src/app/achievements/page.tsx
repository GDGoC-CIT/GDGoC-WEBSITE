'use client';

import React, { useState, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { db, Achievement } from '@/lib/db';
import { Award, Trophy, Bookmark, Sparkles, Filter, ExternalLink } from 'lucide-react';

const GDG_NODE_COLORS = [
  { border: 'border-gdg-blue', dot: 'bg-gdg-blue' },
  { border: 'border-gdg-red', dot: 'bg-gdg-red' },
  { border: 'border-gdg-yellow', dot: 'bg-gdg-yellow' },
  { border: 'border-gdg-green', dot: 'bg-gdg-green' },
];

function TimelineItem({
  ach,
  index,
  getCategoryColor,
  getCategoryIcon,
}: {
  ach: Achievement;
  index: number;
  getCategoryColor: (cat: string) => string;
  getCategoryIcon: (cat: string) => React.ComponentType<{ className?: string }>;
}) {
  const itemRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const el = itemRef.current;
    if (!el) return;

    // Only animate items that start below the initial viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const IconComp = getCategoryIcon(ach.category);
  const isLeft = index % 2 === 0;
  const nodeColor = GDG_NODE_COLORS[index % GDG_NODE_COLORS.length];

  return (
    <div
      ref={itemRef}
      className={`relative flex items-center transition-all duration-500 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {/* Milestone Node anchored directly to the timeline axis */}
      <div
        aria-hidden="true"
        className={`absolute left-4 md:left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-[3px] ${nodeColor.border} flex items-center justify-center shadow-sm z-10`}
      >
        <div className={`w-1.5 h-1.5 rounded-full ${nodeColor.dot}`} />
      </div>

      {/* Horizontal Connector extending from milestone node to card */}
      <div
        aria-hidden="true"
        className={`absolute top-1/2 -translate-y-1/2 h-0.5 bg-gray-200 left-4 w-6 ${
          isLeft ? 'md:left-auto md:right-1/2 md:w-8' : 'md:left-1/2 md:w-8'
        }`}
      />

      {/* Achievement Card */}
      <div
        className={`w-full pl-10 md:pl-0 md:w-[calc(50%-2rem)] ${
          isLeft ? 'md:mr-auto' : 'md:ml-auto'
        }`}
      >
        <article className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-150 p-6 shadow-sm hover:elevation-2 transition-material">
          <div className="mb-3">
            <span className="inline-block bg-blue-50 border border-blue-200 text-gdg-blue text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
              {ach.year} Milestone
            </span>
            <h3 className="text-lg font-bold text-gray-900 tracking-tight leading-snug">
              {ach.title}
            </h3>
          </div>

          <p className="text-xs text-gray-600 leading-relaxed mb-4">
            {ach.description}
          </p>

          {ach.student_names && ach.student_names.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {ach.student_names.map((name, i) => (
                <span
                  key={i}
                  className="bg-gray-150 px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-gray-600"
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <span
              className={`inline-flex items-center border px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getCategoryColor(
                ach.category
              )}`}
            >
              <IconComp className="w-3 h-3 mr-1" />
              {ach.category}
            </span>

            {ach.external_url && (
              <a
                href={ach.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs font-bold text-gdg-blue hover:underline"
              >
                Verify Project
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    async function loadData() {
      try {
        const data = await db.getAchievements();
        setAchievements(data);
      } catch (err) {
        console.error("Failed to load achievements:", err);
      }
    }
    loadData();
  }, []);

  // Filter criteria
  const categories = ['all', 'competition', 'certification', 'recognition', 'project'];
  const years = ['all', ...Array.from(new Set(achievements.map(a => a.year.toString())))];

  const filteredAchievements = achievements.filter(ach => {
    const matchesCat = selectedCategory === 'all' || ach.category === selectedCategory;
    const matchesYear = selectedYear === 'all' || ach.year.toString() === selectedYear;
    return matchesCat && matchesYear;
  });

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'competition': return 'bg-red-50 text-gdg-red border-red-200';
      case 'certification': return 'bg-blue-50 text-gdg-blue border-blue-200';
      case 'recognition': return 'bg-yellow-50 text-gdg-yellow border-yellow-250';
      case 'project': return 'bg-green-50 text-gdg-green border-green-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'competition': return Trophy;
      case 'certification': return Award;
      case 'recognition': return Sparkles;
      default: return Bookmark;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        {/* Banner Section */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight">
            Wall of Fame
          </h1>
          <p className="text-gray-500 text-sm mt-2 max-w-lg mx-auto">
            Showcasing competition trophies, global tech credentials, and technical project milestones earned by the student developer chapter at Coimbatore Institute of Technology.
          </p>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-150 p-6 flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-blue-50 text-gdg-blue rounded-xl">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Competitions Won</p>
              <h3 className="text-2xl font-extrabold text-gray-900 mt-1">4 Trophies</h3>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-150 p-6 flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-red-50 text-gdg-red rounded-xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Students Recognized</p>
              <h3 className="text-2xl font-extrabold text-gray-900 mt-1">28 Developers</h3>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-150 p-6 flex items-center space-x-4 shadow-sm">
            <div className="p-3 bg-green-50 text-gdg-green rounded-xl">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Chapter Rank</p>
              <h3 className="text-2xl font-extrabold text-gray-900 mt-1">Elite Chapter</h3>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-150 p-6 shadow-sm mb-12 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Categories */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center mr-2">
                <Filter className="w-3.5 h-3.5 mr-1" />
                Category:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider transition-material cursor-pointer ${
                    selectedCategory === cat 
                      ? 'bg-gdg-blue text-white elevation-1' 
                      : 'bg-gray-150 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {cat === 'all' ? 'All categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            {/* Years Selector */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Year:</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-750 focus:outline-none transition-material"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === 'all' ? 'All years' : y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Timeline Layout */}
        {filteredAchievements.length > 0 ? (
          <div className="relative py-4">
            {/* Continuous Vertical Timeline Axis */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-4 md:left-1/2 md:-translate-x-1/2 w-0.5 bg-gray-200"
            />

            <div className="space-y-8 md:space-y-12">
              {filteredAchievements.map((ach, index) => (
                <TimelineItem
                  key={ach.id}
                  ach={ach}
                  index={index}
                  getCategoryColor={getCategoryColor}
                  getCategoryIcon={getCategoryIcon}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-150">
            <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-gray-800 text-base font-semibold">No Achievements Found</h3>
            <p className="text-gray-500 text-sm mt-1">Try switching the year or category filtering dropdowns.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
