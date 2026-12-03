"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  Server,
  Shield,
  Phone,
  Cpu,
  Database,
  Network,
  ShieldAlert,
  ShieldCheck,
  Siren,
  FileWarning,
  GitBranch,
  Handshake,
  Rocket,
  Headphones,
  Search,
  Lock,
  CloudCog,
  ShieldPlus,
  Cloud,
} from 'lucide-react';

const leftIcons = [Server, Shield, Phone, Cpu, Database, Network, ShieldAlert, ShieldCheck, Siren, FileWarning, GitBranch];
const rightIcons = [Handshake, Rocket, Headphones, Search, Cloud, Cpu, Shield, CloudCog, ShieldPlus, Lock];

const solutionIconMap = {
  "Network Security": Network,
  "Network Infrastructure": Server,
  "Network Monitoring": Siren,
  "Data Security": Database,
  "Application Security": ShieldCheck,
  "Endpoint Security": Cpu,
  "Information Security": FileWarning,
  "Security Management": Shield,
  "Network Performance Monitoring": Siren,
  "Cloud Security": Cloud,
};

const serviceIconMap = {
  "Assessment": Search,
  "Design": GitBranch,
  "Implementation": Rocket,
  "Maintenance & Support": Headphones,
  "Training": Handshake,
  "Security Audit": ShieldAlert,
  "Asset Disposal Service": Server,
  "Awareness Event": ShieldPlus,
};

function OfferColumn({ eyebrow, title, items = [], icons = [], iconMap }) {
  // Items flagged `_visible: false` in homepage.json are hidden (the flag survives reference resolution).
  const normalizedItems = Array.isArray(items)
    ? items.filter((item) => item?._visible !== false).map((item) => {
        if (typeof item === 'string') {
          return { name: item, description: 'Enterprise-grade support tailored for your operations.' };
        }

        return {
          ...item,
          name: item?.name || item?.title || item?.label || '',
          description: item?.description ?? item?.shortDescription ?? item?.fullDescription ?? '',
        };
      })
    : [];

  return (
    <div className="h-full min-h-0 flex flex-col px-3 sm:px-7 py-4 sm:py-6">
      {/* Content sits in a centred max-width column instead of a fixed 200px padding on each side,
          which squeezed the text to ~90px wide on laptops with Windows scaling. */}
      <div className="sticky top-0 z-10 bg-[#f4f5f7]/92 backdrop-blur-sm pb-3">
        <div className="mx-auto w-full max-w-lg">
          <p className="text-[0.75rem] font-bold tracking-[0.22em] text-[rgb(13,27,94)] uppercase">{eyebrow}</p>
          <h3 className="mt-1.5 text-2xl sm:text-4xl md:text-5xl font-extrabold text-[rgb(13,27,94)]">{title}</h3>
        </div>
      </div>

      <div className="no-scrollbar mt-1.5 overflow-y-auto flex-1 min-h-0">
        <div className="mx-auto w-full max-w-lg space-y-3 sm:space-y-4">
        {normalizedItems.map((item, i) => {
          const Icon = iconMap?.[item.name] ?? icons[i % icons.length] ?? icons[0];

          return (
            <div key={`${item.name}-${i}`}>
              <p className="flex items-start gap-2 sm:gap-2.5 font-bold text-[rgb(13,27,94)] leading-tight">
                <Icon size={16} className="mt-1 text-[#007f99] sm:hidden flex-shrink-0" />
                <Icon size={19} className="mt-1 text-[#007f99] hidden sm:block flex-shrink-0" />
                <span className="text-[0.9375rem] sm:text-[1.125rem] md:text-[1.3125rem]">{item.name}</span>
              </p>
              <p className="ml-6 sm:ml-7 text-[0.75rem] sm:text-[0.875rem] text-black mt-0.5 leading-snug">{item.description}</p>
            </div>
          );
        })}
        </div>
      </div>

      {/* The list only scrolls from md up (fixed-height section); on mobile it is fully expanded */}
      <p className="hidden md:block text-center mt-3 text-sm sm:text-base font-bold text-[rgb(13,27,94)]">Scroll For More</p>
      <div className="text-center mt-2">
        <Link href="/solution" className="inline-flex rounded-full border-2 border-black px-5 sm:px-6 py-1.5 text-black text-sm sm:text-base font-semibold hover:bg-[rgba(13,27,94)] hover:text-white transition-colors">
          Learn More
        </Link>
      </div>
    </div>
  );
}

export default function OfferingsSection({ data }) {
  const [hovered, setHovered] = useState(null);

  return (
    <section className="relative w-full bg-transparent border-t border-[#bebebe73] py-[clamp(3.5rem,8vh,6rem)] md:h-[max(28rem,70svh)] md:py-0 md:my-[clamp(3.5rem,8vh,6rem)]">
      <div className="w-full h-full border-y border-[#dbdbdb] bg-white/22 backdrop-blur-[0.125rem] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 h-full">
          <div
            className={`border-b md:border-b-0 md:border-r border-[#dbdbdb] bg-[#f4f5f7]/82 h-full min-h-0 transition-all duration-300 ${hovered === 'right' ? 'md:opacity-45' : 'md:opacity-100'}`}
            onMouseEnter={() => setHovered('left')}
            onMouseLeave={() => setHovered(null)}
          >
            <OfferColumn
              eyebrow="The Infrastructure"
              title="Solutions"
              items={data.tabs[0].items}
              icons={leftIcons}
              iconMap={solutionIconMap}
            />
          </div>
          <div
            className={`bg-[#f2f3f5]/82 h-full min-h-0 transition-all duration-300 ${hovered === 'left' ? 'md:opacity-45' : 'md:opacity-100'}`}
            onMouseEnter={() => setHovered('right')}
            onMouseLeave={() => setHovered(null)}
          >
            <OfferColumn
              eyebrow="The Expertise"
              title="Services"
              items={data.tabs[1].items}
              icons={rightIcons}
              iconMap={serviceIconMap}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
