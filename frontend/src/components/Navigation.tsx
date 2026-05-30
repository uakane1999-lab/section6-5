import Link from 'next/link';

export default function Navigation() {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-5
                      bg-white/90 backdrop-blur-sm border-b border-[#e0dcd8]"
    >
      <span className="font-display text-xl tracking-widest text-[#e94709] font-light">
        PORTFOLIO
      </span>
      <div className="flex items-center gap-6 md:gap-10">
        <Link
          href="#about"
          className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block"
        >
          About
        </Link>
        <Link
          href="#achievements"
          className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block"
        >
          Works
        </Link>
        <Link
          href="#skills"
          className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block"
        >
          Skills
        </Link>
        <Link
          href="#contact"
          className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block"
        >
          Contact
        </Link>
        <Link
          href="/admin/login"
          className="label-sm px-4 py-2 border border-[#e94709]/40 text-[#e94709]/70
                           hover:border-[#e94709] hover:text-[#e94709] transition-all duration-300"
        >
          Admin
        </Link>
      </div>
    </nav>
  );
}
