import Link from "next/link";

interface ToolCardProps {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
  className?: string;
}

export function ToolCard({
  href,
  icon,
  title,
  description,
  badge,
  className = "",
}: ToolCardProps) {
  return (
    <Link href={href} className={`block group ${className}`}>
      <div className="glass-card-enhanced p-10 h-full">
        <div className="flex items-start justify-between mb-6">
          <div className="icon-gradient-bg">{icon}</div>
          {badge && <span className="badge">{badge}</span>}
        </div>
        <h3 className="text-xl font-semibold tracking-tight text-[#0a0f1a] mb-3">
          {title}
        </h3>
        <p className="text-[#64748b] text-[15px] leading-relaxed mb-8">
          {description}
        </p>
        <div className="flex items-center text-sm font-medium text-[#334155] group-hover:text-[#0ea5e9] transition-colors">
          Get Started
          <svg
            className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
}
