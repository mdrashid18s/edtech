'use client';

import { useState } from 'react';
import { Layers, MapPin, Calendar } from 'lucide-react';
import { asset } from '@/lib/asset';

export default function AdminPortfolioView() {
  const [projects] = useState([
    {
      id: 'proj_1',
      title: 'Azelis India Mega Pavilion',
      category: 'Pharmaceuticals & Chemicals',
      venue: 'CPHI India, India Expo Centre, Greater Noida',
      year: '2025',
      area: '180 Sq. M.',
      status: 'Featured',
      image: '/assets/theme/slider1.jpg',
    },
    {
      id: 'proj_2',
      title: 'HAMARA Experiential Pavilion',
      category: 'Consumer & Retail Tech',
      venue: 'Pragati Maidan, New Delhi',
      year: '2025',
      area: '140 Sq. M.',
      status: 'Featured',
      image: '/assets/theme/slider2.jpg',
    },
    {
      id: 'proj_3',
      title: 'AeroTech Systems Mezzanine Suite',
      category: 'Defence & Aerospace',
      venue: 'DefExpo India, Gandhinagar',
      year: '2026',
      area: '220 Sq. M. (Double Decker)',
      status: 'Active',
      image: '/assets/theme/slider3.jpg',
    },
    {
      id: 'proj_4',
      title: 'TechCorp Annual Summit Arena',
      category: 'Technology & Enterprise',
      venue: 'JW Marriott Aerocity, New Delhi',
      year: '2026',
      area: '8,000 Sq. Ft. Hall',
      status: 'Active',
      image: '/assets/theme/slider1.jpg',
    },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Portfolio
        </h2>

        <div className="text-sm text-slate-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs font-semibold flex items-center gap-2 self-start sm:self-auto">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>{projects.length} Projects Listed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow group flex flex-col justify-between"
          >
            <div className="relative h-56 bg-slate-100 overflow-hidden">
              <img
                src={asset(proj.image)}
                alt={proj.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute top-3 right-3">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-600 text-white shadow-xs">
                  {proj.status}
                </span>
              </div>
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <span className="text-xs uppercase tracking-wider font-semibold text-blue-300">
                  {proj.category}
                </span>
                <h3 className="text-lg font-bold truncate mt-0.5">{proj.title}</h3>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{proj.venue}</span>
              </div>

              <div className="flex items-center justify-between text-sm text-slate-500 pt-3 border-t border-slate-100 font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" /> Year {proj.year}
                </span>
                <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-md text-xs sm:text-sm">
                  {proj.area}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
