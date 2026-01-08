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
          <div className="icon-gradient-bg text-[#37352f]">{icon}</div>
          {badge && <span className="badge">{badge}</span>}
        </div>
        <h3 className="text-xl font-semibold tracking-tight text-[#191919] mb-3">
          {title}
        </h3>
        <p className="text-[#787774] text-[15px] leading-relaxed mb-8">
          {description}
        </p>
        <div className="flex items-center text-sm font-medium text-[#37352f] group-hover:text-[#191919] transition-colors">
          Get Started
          <svg
            className="ml-2 h-4 w-4 transition-all group-hover:translate-x-2"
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
