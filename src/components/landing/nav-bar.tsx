"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 20);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const tools = useMemo(
    () => [
      { href: "/deliberate-practice?new=1", label: "Deliberate Practice" },
      { href: "/fitness-plan?new=1", label: "Fitness Transformation" },
      { href: "/skin-analysis?new=1", label: "Skin Analysis" },
      { href: "/digest", label: "Intelligence Digest" },
    ],
    [],
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "nav-glass" : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-[#0a0a0a]"
          >
            HealthAI
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {/* Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
                className="flex items-center gap-1 text-sm text-[#64748b] hover:text-[#0a0f1a] transition-colors"
              >
                Tools
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div className="dropdown-animate absolute top-full left-0 mt-2 py-2 w-52 bg-white rounded-lg border border-[#e2e8f0] shadow-lg shadow-black/5">
                  {tools.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="block px-4 py-2.5 text-sm text-[#64748b] hover:text-[#0a0f1a] hover:bg-[#f1f5f9] transition-colors"
                    >
                      {tool.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* CTA Button */}
            <Link
              href="#tools"
              className="px-5 py-2.5 text-sm font-medium bg-[#0a0f1a] text-white rounded-lg hover:bg-[#334155] hover:shadow-md transition-all"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-[#64748b] hover:text-[#0a0f1a] transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="dropdown-animate md:hidden py-4 border-t border-[#e2e8f0]">
            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="block py-3 text-[#64748b] hover:text-[#0a0f1a] transition-colors"
              >
                {tool.label}
              </Link>
            ))}
            <Link
              href="#tools"
              className="block mt-4 px-5 py-2.5 text-center text-sm font-medium bg-[#0a0f1a] text-white rounded-lg hover:bg-[#334155] transition-colors"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
