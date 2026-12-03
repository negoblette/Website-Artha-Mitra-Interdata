'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';


const MotionLink = motion.create(Link);

export default function Navbar({ data }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isTransparentTopPage = pathname === '/' || pathname === '/about' || pathname === '/insight' || pathname === '/solution' || pathname === '/activities' || pathname === '/products';
  const showSolidNavbar = scrolled || !isTransparentTopPage;
  const navItems = data.nav;

  const handleLogoClick = (event) => {
    if (pathname === '/') {
      event.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    router.push('/');
  };
  

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mobile menu auto-close when navigating: onClick on every mobile link closes it,
  // and this backstop closes it whenever the route changes (state adjusted during render,
  // React's recommended alternative to calling setState inside an effect).
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMobileOpen(false);
  }

  // Lock page scroll while the mobile menu is open. The lock goes on <html>: globals.css sets
  // overflow-x on both html and body, so the browser ignores an overflow lock on body alone.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      root.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          showSolidNavbar
            ? 'bg-white/96 backdrop-blur-xl py-3 shadow-sm'
            : 'px-0 pt-0 pb-0'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="relative w-full">
          {!showSolidNavbar && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-full border-b border-white/30 bg-[linear-gradient(180deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.16)_42%,rgba(255,255,255,0.10)_100%)] backdrop-blur-2xl shadow-[0_10px_24px_rgba(255,255,255,0.12)] ring-1 ring-white/20" />
          )}

          <div
            className={`relative z-10 mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 ${
              showSolidNavbar ? 'px-4 sm:px-6' : 'px-4 sm:px-6 py-2.5'
            }`}
          >
            <Link href="/" onClick={handleLogoClick} className="flex items-center group justify-self-start">
              <motion.div
                className="relative w-44 sm:w-48 h-12 sm:h-14 overflow-hidden"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.2 }}
              >
                <Image src={data.logo} alt={data.companyName} fill sizes="180px" className="object-contain object-left" priority />
              </motion.div>
            </Link>

            <motion.div
              className="hidden lg:flex h-12 items-center gap-0.5 bg-[rgb(13,27,94)] rounded-full px-2.5 shadow-[0_4px_10px_rgba(0,0,0,0.25)]"
            >
              {navItems.map((item) => (
                <motion.div
                  key={item.href}
                  className="rounded-full"
                  whileTap={{ boxShadow: '0 6px 14px rgba(0,0,0,0.32)' }}
                  transition={{ duration: 0.12 }}
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`group relative inline-flex h-10 items-center px-5 rounded-full text-[13px] font-semibold transition-colors ${
                      pathname === item.href
                        ? 'text-white'
                        : 'text-white hover:text-white'
                    }`}
                  >
                    <span className="inline-block transition-transform duration-150 group-hover:-translate-y-0.5">
                      {item.label}
                    </span>
                    <span
                      className={`pointer-events-none absolute left-5 right-5 bottom-1 h-0.5 origin-center rounded-full transition-transform duration-200 ${
                        pathname === item.href
                          ? 'scale-x-100 bg-white'
                          : 'scale-x-0 bg-white/90 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                </motion.div>
              ))}
            </motion.div>

            {/* col-start-3 keeps this block in the right column even when the centre nav is hidden */}
            <div className="col-start-3 flex items-center justify-self-end gap-2">
              <MotionLink
                href="/contact"
                onClick={() => setMobileOpen(false)}
                whileTap={{ boxShadow: '0 6px 14px rgba(0,0,0,0.32)'}}
                transition={{ duration: 0.12 }}
                className="group hidden sm:inline-flex h-12 items-center rounded-full bg-[rgb(13,27,94)] px-8 text-[13px] font-semibold text-white shadow-[0_4px_10px_rgba(0,0,0,0.25)] transition-colors hover:bg-[#1e1f92]"
              >
                <span className="inline-block transition-transform duration-150 group-hover:-translate-y-0.5">
                  Contact Us
                </span>
              
              </MotionLink>

              <motion.button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
                whileTap={{ scale: 0.9 }}
                className="lg:hidden p-3 text-[#111827] hover:bg-[#0a0b85] hover:text-white rounded-full transition-colors"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-gradient-to-b from-white via-[#fafbfc] to-[#f6f7fa] backdrop-blur-2xl"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(1,2,104,0.08),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(115,115,115,0.08),_transparent_24%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(17,24,39,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(17,24,39,0.04)_1px,transparent_1px)] bg-[size:34px_34px]" />

            <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-4 pb-10 pt-28 sm:px-6">
              {navItems.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ delay: i * 0.08 }}
                  className="text-center"
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`text-2xl sm:text-3xl tracking-wide transition-colors ${
                      pathname === item.href ? 'text-[#0a0b85] font-bold' : 'text-[#111827] hover:text-[#0a0b85]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <MotionLink
                href="/contact"
                onClick={() => setMobileOpen(false)}
                whileTap={{ boxShadow: '0 6px 14px rgba(0,0,0,0.32)'}}
                transition={{ duration: 0.12 }}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#0a0b85] px-8 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(10,11,133,0.18)]"
              >
                
                Contact Us
             
              </MotionLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
