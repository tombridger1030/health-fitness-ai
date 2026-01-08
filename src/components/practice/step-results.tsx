"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  type PracticeProgram,
  type TechniqueNode,
  type Week,
  type Session,
  type Master,
} from "@/lib/types/practice-program";
import {
  Check,
  Download,
  RotateCcw,
  BookOpen,
  Target,
  Calendar,
  Users,
  ChevronRight,
} from "lucide-react";

interface StepResultsProps {
  result: PracticeProgram | null;
  rawText: string;
  onReset: () => void;
}

function TechniqueChain({ chain }: { chain: TechniqueNode[] }) {
  const levels = chain.reduce(
    (acc, node) => {
      if (!acc[node.level]) acc[node.level] = [];
      acc[node.level].push(node);
      return acc;
    },
    {} as Record<number, TechniqueNode[]>,
  );

  const levelKeys = Object.keys(levels)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {levelKeys.map((level) => (
        <div key={level}>
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">
            Level {level}
          </p>
          <div className="flex flex-wrap gap-3">
            {levels[level].map((node, idx) => (
              <React.Fragment key={node.id}>
                <div className="p-4 rounded-lg border border-[#eaeaea] bg-white">
                  <p className="font-medium text-black">{node.name}</p>
                  <p className="text-xs text-[#999] mt-1">
                    Weeks {node.weekRange}
                  </p>
                </div>
                {idx < levels[level].length - 1 && (
                  <ChevronRight className="h-5 w-5 text-[#999] self-center" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function WeekView({ week }: { week: Week }) {
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="rounded-lg border border-[#eaeaea] bg-white p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-medium text-black">Week {week.weekNumber}</h3>
          <p className="text-sm text-[#666]">{week.focus}</p>
        </div>
        <Badge
          variant={
            week.phase === 1
              ? "default"
              : week.phase === 2
                ? "default"
                : "success"
          }
        >
          Phase {week.phase}
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm mb-4">
        <div className="flex items-center gap-2 text-[#666]">
          <BookOpen className="h-4 w-4" />
          {week.studySessions} study sessions
        </div>
        <div className="flex items-center gap-2 text-[#666]">
          <Target className="h-4 w-4" />
          {week.practiceSessions} practice sessions
        </div>
      </div>
      <div className="space-y-2">
        {week.sessions.slice(0, 3).map((session) => (
          <SessionCard key={session.id} session={session} compact />
        ))}
        {week.sessions.length > 3 && (
          <p className="text-xs text-[#999]">
            + {week.sessions.length - 3} more sessions
          </p>
        )}
      </div>
    </div>
  );
}

function SessionCard({
  session,
  compact = false,
}: {
  session: Session;
  compact?: boolean;
}) {
  const dayNames = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  if (compact) {
    return (
      <div className="p-3 rounded-md bg-[#fafafa] border border-[#eaeaea]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge
              variant={session.sessionType === "study" ? "default" : "success"}
            >
              {session.sessionType}
            </Badge>
            <span className="text-sm text-black">{session.techniqueFocus}</span>
          </div>
          <span className="text-xs text-[#999]">
            {dayNames[session.dayOfWeek]} · {session.duration}m
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#eaeaea] bg-white p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-[#999]">
            Week {session.weekNumber} · {dayNames[session.dayOfWeek]}
          </p>
          <h3 className="font-medium text-black mt-1">
            Session {session.id.split("-")[1] || session.id}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={session.sessionType === "study" ? "default" : "success"}
          >
            {session.sessionType}
          </Badge>
          <span className="text-sm text-[#666]">{session.duration} min</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="p-3 rounded-md bg-[#fafafa]">
          <p className="text-xs font-medium text-[#999] uppercase mb-1">
            Technique
          </p>
          <p className="text-sm text-black">{session.techniqueFocus}</p>
        </div>
        <div className="p-3 rounded-md bg-[#fafafa]">
          <p className="text-xs font-medium text-[#999] uppercase mb-1">
            Quality Marker
          </p>
          <p className="text-sm text-black">{session.qualityMarker}</p>
        </div>
        <div className="p-3 rounded-md bg-[#fafafa]">
          <p className="text-xs font-medium text-[#999] uppercase mb-1">Goal</p>
          <p className="text-sm text-black">{session.quantityGoal}</p>
        </div>
        {session.resourceReference && (
          <div className="flex items-center gap-2 text-sm text-[#666]">
            <BookOpen className="h-4 w-4" />
            {session.resourceReference.resourceTitle} ·{" "}
            {session.resourceReference.chapterName}
          </div>
        )}
      </div>
    </div>
  );
}

function MasterCard({ master }: { master: Master }) {
  return (
    <div className="rounded-lg border border-[#eaeaea] bg-white p-4">
      <h3 className="font-medium text-black">{master.name}</h3>
      <p className="text-sm text-[#666] mt-1">{master.domain}</p>
      <p className="text-sm text-[#666] mt-3">{master.whyStudy}</p>
      {master.recommendedWorks.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-[#999] uppercase mb-2">
            Recommended Works
          </p>
          <div className="flex flex-wrap gap-2">
            {master.recommendedWorks.map((work, idx) => (
              <Badge key={idx} variant="default">
                {work}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PhaseView({
  weeks,
  phaseNumber,
}: {
  weeks: Week[];
  phaseNumber: number;
}) {
  const phaseWeeks = weeks.filter((w) => w.phase === phaseNumber);
  const phaseName =
    phaseNumber === 1
      ? "Foundation"
      : phaseNumber === 2
        ? "Connection"
        : "Pressure Testing";
  const phaseRatio =
    phaseNumber === 1 ? "60/40" : phaseNumber === 2 ? "50/50" : "30/70";

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-black">
            Phase {phaseNumber}: {phaseName}
          </h2>
          <Badge variant="default">Study/Practice: {phaseRatio}</Badge>
        </div>
        <p className="text-sm text-[#666] mt-1">
          Weeks {phaseWeeks[0]?.weekNumber} -{" "}
          {phaseWeeks[phaseWeeks.length - 1]?.weekNumber}
        </p>
      </div>
      <div className="grid gap-4">
        {phaseWeeks.map((week) => (
          <WeekView key={week.weekNumber} week={week} />
        ))}
      </div>
    </div>
  );
}

export function StepResults({ result, rawText, onReset }: StepResultsProps) {
  const handleDownload = () => {
    const date = new Date().toISOString().split("T")[0];
    const filename = `practice-program-${date}.txt`;

    let content = "";
    if (result) {
      content = `DELIBERATE PRACTICE PROGRAM
Generated: ${date}

SKILL: ${result.skillName}
WIN CONDITION: ${result.winCondition}
DURATION: 12 weeks (${result.startDate} - ${result.endDate})

TOTAL TIME:
- Study: ${result.totalStudyTime}
- Practice: ${result.totalPracticeTime}

---

TECHNIQUE CHAIN:
${result.techniqueChain.map((t) => `- ${t.name} (Weeks ${t.weekRange}): ${t.description}`).join("\n")}

---

MASTERS TO STUDY:
${result.masters.map((m) => `- ${m.name}: ${m.whyStudy}`).join("\n")}

---

WEEKLY SCHEDULE:
${result.weeks
  .map(
    (w) => `
Week ${w.weekNumber} (Phase ${w.phase}): ${w.focus}
${w.sessions
  .map(
    (s) =>
      `  - Day ${s.dayOfWeek}: ${s.sessionType.toUpperCase()} - ${s.techniqueFocus}
    Quality: ${s.qualityMarker}
    Goal: ${s.quantityGoal}`,
  )
  .join("\n")}`,
  )
  .join("\n")}

---

RAW ANALYSIS:
${rawText}
`;
    } else {
      content = rawText;
    }

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!result) {
    return (
      <div>
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <span className="text-xl">!</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
            Program Generation Issue
          </h1>
          <p className="text-[#666]">
            We couldn&apos;t parse the structured program, but you can still
            download the raw analysis.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Button onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Download Raw Analysis
          </Button>
          <Button variant="secondary" onClick={onReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Start Over
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-full bg-[#0ea371] text-white flex items-center justify-center mx-auto mb-4">
          <Check className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Your 12-Week Practice Program
        </h1>
        <p className="text-[#666]">{result.skillName}</p>
      </div>

      <Tabs defaultValue="chain">
        <TabsList className="mb-6">
          <TabsTrigger value="chain">Chain</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="phase1">Phase 1</TabsTrigger>
          <TabsTrigger value="phase2">Phase 2</TabsTrigger>
          <TabsTrigger value="phase3">Phase 3</TabsTrigger>
          <TabsTrigger value="masters">Masters</TabsTrigger>
        </TabsList>

        <TabsContent value="chain">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-black mb-2">
              Technique Chain
            </h2>
            <p className="text-sm text-[#666]">
              Your path from foundation to mastery
            </p>
          </div>
          <TechniqueChain chain={result.techniqueChain} />
        </TabsContent>

        <TabsContent value="calendar">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-black mb-2">
              12-Week Calendar
            </h2>
            <p className="text-sm text-[#666]">
              {result.startDate} to {result.endDate}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.weeks.map((week) => (
              <WeekView key={week.weekNumber} week={week} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="phase1">
          <PhaseView weeks={result.weeks} phaseNumber={1} />
        </TabsContent>

        <TabsContent value="phase2">
          <PhaseView weeks={result.weeks} phaseNumber={2} />
        </TabsContent>

        <TabsContent value="phase3">
          <PhaseView weeks={result.weeks} phaseNumber={3} />
        </TabsContent>

        <TabsContent value="masters">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-black mb-2">
              Masters to Study
            </h2>
            <p className="text-sm text-[#666]">
              Study their execution to build mental representations
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {result.masters.map((master, idx) => (
              <MasterCard key={idx} master={master} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-3 mt-8 pt-8 border-t border-[#eaeaea]">
        <Button onClick={handleDownload}>
          <Download className="h-4 w-4 mr-2" />
          Download Program
        </Button>
        <Button variant="secondary" onClick={onReset}>
          <RotateCcw className="h-4 w-4 mr-2" />
          New Program
        </Button>
      </div>
    </div>
  );
}
