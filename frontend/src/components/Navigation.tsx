//src/components/Navigation.tsx
'use client'; // クリックの「状態(useState)」を使うため追加

import { useState } from 'react';
import Link from 'next/link';

export default function Navigation() {
  // メニューが開いているかどうかの状態（true = 開いている / false = 閉じている）
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-5
                   bg-[#fdece4]/60 backdrop-blur-sm border-b border-[#e0dcd8]"
      >
        <span className="font-display text-xl tracking-widest text-[#e94709] font-light">
          PORTFOLIO
        </span>

        {/* 右側のメニューエリア */}
        <div className="flex items-center gap-6 md:gap-10">
          {/* PC用リンク: 画面幅 md(768px) 以上のときだけ表示 */}
          <div className="hidden md:flex items-center gap-10">
            <Link
              href="#about"
              className="label-sm text-[#999] hover:text-[#e94709] transition-colors"
            >
              About
            </Link>
            <Link
              href="#achievements"
              className="label-sm text-[#999] hover:text-[#e94709] transition-colors"
            >
              Works
            </Link>
            <Link
              href="#skills"
              className="label-sm text-[#999] hover:text-[#e94709] transition-colors"
            >
              Skills
            </Link>
            <Link
              href="#contact"
              className="label-sm text-[#999] hover:text-[#e94709] transition-colors"
            >
              Contact
            </Link>
          </div>

          {/* Adminボタン: これはスマホでもPCでも常に表示 */}
          <Link
            href="/admin/login"
            className="label-sm px-4 py-2 border border-[#e94709]/40 text-[#e94709]/70
                       hover:border-[#e94709] hover:text-[#e94709] transition-all duration-300"
          >
            Admin
          </Link>

          {/* スマホ用ハンバーガーボタン: md(768px) 未満のときだけ表示 */}
          <button
            onClick={toggleMenu}
            className="flex flex-col justify-center items-center w-6 h-6 gap-1.5 md:hidden z-50 focus:outline-none"
            aria-label="メニューを開閉"
          >
            <span
              className={`h-0.5 w-6 bg-[#e94709] transition-all duration-300 ${
                isOpen ? 'rotate-45 translate-y-2' : ''
              }`}
            />
            <span
              className={`h-0.5 w-6 bg-[#e94709] transition-all duration-300 ${
                isOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`h-0.5 w-6 bg-[#e94709] transition-all duration-300 ${
                isOpen ? '-rotate-45 -translate-y-2' : ''
              }`}
            />
          </button>
        </div>
      </nav>

      {/* スマホ用フルスクリーンメニュー・ドロワー */}
      <div
        className={`fixed inset-0 bg-white/95 z-40 md:hidden flex flex-col items-center justify-center gap-8
                   transition-all duration-300 ${
                     isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
                   }`}
      >
        <Link
          href="#about"
          onClick={closeMenu}
          className="text-xl text-[#3a3a3a] hover:text-[#e94709]"
        >
          About
        </Link>
        <Link
          href="#achievements"
          onClick={closeMenu}
          className="text-xl text-[#3a3a3a] hover:text-[#e94709]"
        >
          Works
        </Link>
        <Link
          href="#skills"
          onClick={closeMenu}
          className="text-xl text-[#3a3a3a] hover:text-[#e94709]"
        >
          Skills
        </Link>
        <Link
          href="#contact"
          onClick={closeMenu}
          className="text-xl text-[#3a3a3a] hover:text-[#e94709]"
        >
          Contact
        </Link>
      </div>
    </>
  );
}
