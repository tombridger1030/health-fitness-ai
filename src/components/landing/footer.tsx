import Link from "next/link";

export function Footer() {
  const tools = [
    { href: "/deliberate-practice?new=1", label: "Deliberate Practice" },
    { href: "/fitness-plan?new=1", label: "Fitness Transformation" },
    { href: "/skin-analysis?new=1", label: "Skin Analysis" },
  ];

  return (
    <footer className="py-16 px-6 border-t border-[#e2e8f0]">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-[#0a0f1a] mb-4 block"
            >
              HealthAI
            </Link>
            <p className="text-sm text-[#64748b] leading-relaxed max-w-sm">
              AI-powered tools to help you master skills, transform your
              physique, and achieve radiant skin.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h4 className="text-sm font-semibold text-[#0a0f1a] mb-4">Tools</h4>
            <ul className="space-y-3">
              {tools.map((tool) => (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    className="text-sm text-[#64748b] hover:text-[#0ea5e9] transition-colors"
                  >
                    {tool.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-[#0a0f1a] mb-4">Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="#"
                  className="text-sm text-[#64748b] hover:text-[#0ea5e9] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-sm text-[#64748b] hover:text-[#0ea5e9] transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#e2e8f0] flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[#94a3b8]">
            © {new Date().getFullYear()} HealthAI. All rights reserved.
          </p>
          <p className="text-sm text-[#94a3b8] text-center md:text-right">
            Powered by Claude AI. Not a substitute for professional medical
            advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
