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
  ArrowRight
} from 'lucide-react';
import { Category, Language, Scheme } from '../types';
import { CATEGORIES } from '../data/categories';

interface CategoriesBrowserProps {
  categories: Category[];
  schemes: Scheme[];
  language: Language;
  onSelectCategory: (categoryId: string) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Wheat,
  GraduationCap,
  HeartPulse,
  UserCheck,
  Briefcase,
  Home,
  ShieldCheck,
  Sparkles
};

export const CategoriesBrowser: React.FC<CategoriesBrowserProps> = ({
  categories,
  schemes,
  language,
  onSelectCategory
}) => {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Browse Schemes by Welfare Category
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Explore government welfare programs categorized by sector, target beneficiary group, and developmental purpose.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Sparkles;
          const matchingCount = schemes.filter(s => s.category_id === cat.category_id).length;
          const localizedName = cat.category_name[language] || cat.category_name.en;
          const localizedDesc = cat.description[language] || cat.description.en;

          return (
            <div
              key={cat.category_id}
              onClick={() => onSelectCategory(cat.category_id)}
              className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {localizedName}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {localizedDesc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                  {matchingCount} Schemes
                </span>
                <span className="text-xs font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Browse</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
