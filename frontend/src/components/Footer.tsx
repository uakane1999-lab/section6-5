export default function Footer() {
  return (
    <footer className="py-8 px-6 md:px-16 border-t border-[#e0dcd8] bg-white">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <span className="font-display text-sm text-[#ccc] tracking-widest">
          PORTFOLIO
        </span>
        <span className="label-sm text-[#ccc]">
          © {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  );
}
