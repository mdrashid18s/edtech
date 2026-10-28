'use client';

import { useState } from 'react';
import { Briefcase, CheckCircle2, Sparkles, Edit3, Layers, Plus } from 'lucide-react';

export default function AdminServicesView() {
  const [services, setServices] = useState([
    {
      id: 'exhibition-stands',
      title: 'Exhibition Design & Fabrication',
      slug: '/services#exhibitions',
      status: 'active',
      inquiriesCount: 24,
      description: 'Custom bespoke exhibition stands, modular aluminum framing, large format high-res graphics, and turn-key site build.',
      tags: ['Custom Woodwork', 'Truss & Lighting', 'CNC Fabrication', 'Project Management'],
    },
    {
      id: 'custom-pavilions',
      title: 'Country & Corporate Pavilions',
      slug: '/services#pavilions',
      status: 'active',
      inquiriesCount: 16,
      description: 'High-capacity country pavilions (200 to 1,000+ sqm) with multi-exhibitor pods, central VIP lounge, and AV synchronization.',
      tags: ['Multi-Exhibitor', 'Country Delegations', 'B2B Lounges', 'Structural Engineering'],
    },
    {
      id: 'mezzanine-builds',
      title: 'Mezzanine & Double-Decker Stalls',
      slug: '/services#mezzanines',
      status: 'active',
      inquiriesCount: 12,
      description: 'Certified 2-tier architectural structures maximizing vertical booth footprint with upstairs conference rooms and glass railings.',
      tags: ['Load Tested', 'Structural Certs', 'VIP Upper Deck', 'Fire-Retardant'],
    },
    {
      id: 'retail-activations',
      title: 'Brand Activations & Retail Kiosks',
      slug: '/services#activations',
      status: 'active',
      inquiriesCount: 14,
      description: 'Experiential marketing activations, mall kiosks, and interactive retail product display systems.',
      tags: ['Interactive Kiosks', 'Pop-Up Stores', 'Customer Engagement', 'Quick Assembly'],
    },
    {
      id: 'event-production',
      title: 'Turnkey Event Production & Tech',
      slug: '/services#production',
      status: 'active',
      inquiriesCount: 9,
      description: 'Stage backdrops, 4K curved LED walls, intelligent lighting rigs, spatial sound, and live technical control.',
      tags: ['LED Video Walls', 'Intelligent Rigging', 'Sound Systems', 'Live Direction'],
    },
  ]);

  const toggleStatus = (id) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Services &amp; Capabilities Manager
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            BrandBits core exhibition capabilities displayed on the public website.
          </p>
        </div>

        <div className="text-xs text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs font-semibold flex items-center gap-1.5 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>5 Active Service Lines</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-extrabold flex items-center justify-center text-sm shrink-0">
                    <Briefcase className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{svc.title}</h3>
                    <span className="text-[11px] font-mono text-slate-400">{svc.slug}</span>
                  </div>
                </div>

                <button
                  onClick={() => toggleStatus(svc.id)}
                  className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    svc.status === 'active'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {svc.status === 'active' ? 'Active' : 'Paused'}
                </button>
              </div>

              <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                {svc.description}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {svc.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-medium bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">
                <strong className="text-slate-900 font-bold">{svc.inquiriesCount}</strong> leads generated
              </span>
              <span className="text-[11px] text-amber-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Line
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
