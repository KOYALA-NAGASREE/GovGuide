import React from 'react';
import {
  Wheat,
  GraduationCap,
  HeartPulse,
  UserCheck,
  Briefcase,
  Home,
  ShieldCheck,
  Sparkles,
  LayoutGrid,
  HelpCircle,
  LucideProps
} from 'lucide-react';
import { Category, Language } from '../types';

export const CATEGORY_ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  agri: Wheat,
  edu: GraduationCap,
  health: HeartPulse,
  women: UserCheck,
  business: Briefcase,
  housing: Home,
  social: ShieldCheck,
  skills: Sparkles,
  all: LayoutGrid
};

export const CATEGORY_COLOR_MAP: Record<string, {
  bg: string;
  text: string;
  border: string;
  lightBg: string;
  badgeBg: string;
}> = {
  agri: {
    bg: 'bg-emerald-600',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    lightBg: 'bg-emerald-50',
    badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  edu: {
    bg: 'bg-blue-600',
    text: 'text-blue-700',
    border: 'border-blue-200',
    lightBg: 'bg-blue-50',
    badgeBg: 'bg-blue-100 text-blue-900 border-blue-300'
  },
  health: {
    bg: 'bg-rose-600',
    text: 'text-rose-700',
    border: 'border-rose-200',
    lightBg: 'bg-rose-50',
    badgeBg: 'bg-rose-100 text-rose-900 border-rose-300'
  },
  women: {
    bg: 'bg-pink-600',
    text: 'text-pink-700',
    border: 'border-pink-200',
    lightBg: 'bg-pink-50',
    badgeBg: 'bg-pink-100 text-pink-900 border-pink-300'
  },
  business: {
    bg: 'bg-amber-600',
    text: 'text-amber-700',
    border: 'border-amber-200',
    lightBg: 'bg-amber-50',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  housing: {
    bg: 'bg-indigo-600',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    lightBg: 'bg-indigo-50',
    badgeBg: 'bg-indigo-100 text-indigo-900 border-indigo-300'
  },
  social: {
    bg: 'bg-teal-600',
    text: 'text-teal-700',
    border: 'border-teal-200',
    lightBg: 'bg-teal-50',
    badgeBg: 'bg-teal-100 text-teal-900 border-teal-300'
  },
  skills: {
    bg: 'bg-violet-600',
    text: 'text-violet-700',
    border: 'border-violet-200',
    lightBg: 'bg-violet-50',
    badgeBg: 'bg-violet-100 text-violet-900 border-violet-300'
  },
  all: {
    bg: 'bg-slate-800',
    text: 'text-slate-700',
    border: 'border-slate-200',
    lightBg: 'bg-slate-50',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300'
  }
};

interface CategoryIconProps {
  categoryId?: string;
  className?: string;
  fallbackIcon?: React.ComponentType<LucideProps>;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  categoryId = 'all',
  className = 'w-4 h-4',
  fallbackIcon: Fallback = HelpCircle
}) => {
  const IconComponent = CATEGORY_ICON_MAP[categoryId] || Fallback;
  return <IconComponent className={className} />;
};

export function getCategoryBadgeClasses(categoryId?: string): string {
  const config = CATEGORY_COLOR_MAP[categoryId || 'all'] || CATEGORY_COLOR_MAP.all;
  return `border px-2 py-0.5 rounded-full font-semibold text-[11px] inline-flex items-center gap-1 ${config.badgeBg}`;
}
