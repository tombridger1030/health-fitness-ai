import { ToolCard } from "./tool-card";
import { GraduationCap, Newspaper, Sparkles, Zap } from "lucide-react";

const tools = [
  {
    href: "/deliberate-practice?new=1",
    icon: <GraduationCap className="h-6 w-6" />,
    title: "Deliberate Practice",
    description:
      "Master any skill with a structured 12-week program based on expert performance research.",
  },
  {
    href: "/fitness-plan?new=1",
    icon: <Zap className="h-6 w-6" />,
    title: "Fitness Transformation",
    description:
      "Analyze your physique with AI and get a personalized workout and nutrition plan.",
  },
  {
    href: "/skin-analysis?new=1",
    icon: <Sparkles className="h-6 w-6" />,
    title: "Skin Analysis",
    description:
      "Get dermatologist-level skin analysis with personalized product recommendations.",
  },
  {
    href: "/digest",
    icon: <Newspaper className="h-6 w-6" />,
    title: "Intelligence Digest",
    description:
      "Daily curated research papers across AI, robotics, and systems engineering.",
  },
];

export function ToolShowcase() {
  return (
    <section id="tools" className="py-24 md:py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#0a0f1a] mb-4">
            Choose Your Tool
          </h2>
          <p className="text-lg text-[#64748b] max-w-lg mx-auto">
            Four powerful AI tools to help you achieve your health and fitness
            goals.
          </p>
        </div>

        {/* Tool Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <ToolCard key={tool.href} {...tool} />
          ))}
        </div>
      </div>
    </section>
  );
}
