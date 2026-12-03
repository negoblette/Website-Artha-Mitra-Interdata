'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react';

const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
};

const socialLabels = {
  facebook: 'Artha Mitra Interdata on Facebook',
  instagram: 'Artha Mitra Interdata on Instagram',
  linkedin: 'Artha Mitra Interdata on LinkedIn',
};

export default function Footer({ data, companyName, logo, tagline, contact }) {
  const staticCompanyName = 'Artha Mitra Interdata';
  const staticLogo = '/logo.png';
  const staticTagline = 'we optimize IT for you';
  const staticContact = {
    address: 'Jl. Dr. Makaliwe I No.24D, Jakarta 11450, Indonesia',
    phone: '+6221-56975111/5222',
    email: 'info@arthamitra.co.id',
  };
  const staticSocials = [
    { platform: 'facebook', href: 'https://www.facebook.com/arthamitrainterdatapt' },
    { platform: 'instagram', href: 'https://www.instagram.com/arthamitrainterdata?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==' },
    { platform: 'linkedin', href: 'https://www.linkedin.com/company/artha-mitra-interdata/' },
  ];
  const staticColumns = {
    quickLinks: [
      { href: '/', label: 'Home' },
      { href: '/about', label: 'About Us' },
      { href: '/products', label: 'Products' },
      { href: '/activities', label: 'Activities' },
      { href: '/insight', label: 'Insight' },
      { href: '/contact', label: 'Contact' },
    ],
    solutions: [
      { href: '/solution/network-infrastructure', label: 'Network Infrastructure' },
      { href: '/solution/network-performance-monitoring', label: 'Network Performance Monitoring' },
      { href: '/solution/network-security', label: 'Network Security' },
      { href: '/solution/data-security', label: 'Data Security' },
      { href: '/solution/application-security', label: 'Application Security' },
      { href: '/solution/endpoint-security', label: 'Endpoint Security' },
      { href: '/solution/information-security', label: 'Information Security' },
      { href: '/solution/security-management', label: 'Security Management' },
      { href: '/solution/cloud-security', label: 'Cloud Security' },
    ],
    careers: [
      { href: '/about', label: 'Life at AMI' },
      { href: '/about', label: 'Join Us' },
    ],
  };

  const socials = staticSocials.map((s) => ({ ...s, key: s.platform.toLowerCase() }));
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-white border-t border-[#d9d9d9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-9 md:pt-10 pb-24 lg:pb-2 md:min-h-[300px] flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <div className="relative w-44 sm:w-48 h-12 sm:h-14">
                <Image src={staticLogo} alt={staticCompanyName} fill sizes="180px" className="object-contain object-left" />
              </div>
            </Link>
            <p className="mt-2 text-[12px] sm:text-xs font-medium text-black/50">{staticTagline}</p>

            <div className="mt-5 flex gap-4 text-black/90">
              {socials.map((social) => {
                const Icon = socialIcons[social.key];
                if (!Icon) return null;

                return (
                  <Link
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={socialLabels[social.key]}
                    className="-m-2 inline-flex items-center justify-center p-2 text-black/90 transition-colors hover:text-[#0a0b85]"
                  >
                    <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Phones and tablets (below 1024px): Quick Links | Careers side by side, then Solutions and Contact at
              full width. The 5-column row only starts at lg: at tablet widths its columns were ~90px wide, which
              clipped the solution names and broke the address into single syllables. */}
          <div className="lg:col-span-8 grid grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-7">
            <div className="min-w-0 order-1 lg:order-none">
              <h4 className="text-[14px] font-bold uppercase tracking-wide text-black">Quick Links</h4>
              <ul className="mt-3 space-y-0.5 lg:space-y-2">
                {staticColumns.quickLinks.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="inline-block py-1.5 lg:py-0 text-[14px] leading-tight text-black/70 hover:text-[#0a0b85]">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 order-3 col-span-2 lg:order-none">
              <h4 className="text-left lg:text-center text-[14px] font-bold uppercase tracking-wide text-black">Solutions</h4>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 lg:gap-y-2">
                {staticColumns.solutions.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="py-1 lg:py-0 text-[14px] leading-snug text-black/70 hover:text-[#0a0b85] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 order-2 lg:order-none">
              <h4 className="text-[14px] font-bold uppercase tracking-wide text-black">Careers</h4>
              <ul className="mt-3 space-y-0.5 lg:space-y-2">
                {staticColumns.careers.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="inline-block py-1.5 lg:py-0 text-[14px] leading-tight text-black/70 hover:text-[#0a0b85]">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 order-4 col-span-2 lg:order-none lg:col-span-1">
              <h4 className="text-[14px] font-bold uppercase tracking-wide text-black">Contact</h4>
              <div className="mt-3 space-y-2.5 text-[14px] leading-snug text-black/70 [overflow-wrap:anywhere]">
                <p className="flex items-start gap-2"><MapPin size={13} className="mt-0.5 flex-shrink-0" />{staticContact.address}</p>
                <p className="flex items-start gap-2"><Phone size={13} className="mt-0.5 flex-shrink-0" />{staticContact.phone}</p>
                <p className="flex items-start gap-2"><Mail size={13} className="mt-0.5 flex-shrink-0" />{staticContact.email}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 border-t border-[#ececec] pt-3 text-center text-[12px] text-black/45">
          © {year} PT. {staticCompanyName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

