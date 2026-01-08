"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { WizardNavigation } from "@/components/wizard";
import {
  type Resource,
  type SkillLevel,
  type ResourceSearchStep,
  RESOURCE_TYPE_LABELS,
  parseResourceSearchSteps,
  getAllResourceSearchStepsWithStatus,
  extractResourceSearchJson,
  RESOURCE_SEARCH_STEP_ORDER,
} from "@/lib/types/practice-program";
import {
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  Book,
  Video,
  FileText,
  Check,
  Loader2,
} from "lucide-react";

interface StepResourcesProps {
  skillName: string;
  currentLevel: SkillLevel | null;
  resources: Resource[];
  isSearching: boolean;
  onResourcesChange: (resources: Resource[]) => void;
  onAddResource: (resource: Resource) => void;
  onRemoveResource: (id: string) => void;
  onToggleChapter: (resourceId: string, chapterId: string) => void;
  onSearchingChange: (isSearching: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}

function ResourceIcon({ type }: { type: string }) {
  switch (type) {
    case "book":
      return <Book className="h-5 w-5" />;
    case "video-series":
    case "course":
      return <Video className="h-5 w-5" />;
    default:
      return <FileText className="h-5 w-5" />;
  }
}

function SearchStepIndicator({ step }: { step: ResourceSearchStep }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
          step.status === "complete"
            ? "bg-[#0ea371] text-white"
            : step.status === "in_progress"
              ? "bg-black text-white"
              : "bg-[#fafafa] text-[#999] border border-[#eaeaea]"
        }`}
      >
        {step.status === "complete" ? (
          <Check className="h-3.5 w-3.5" />
        ) : step.status === "in_progress" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <span className="text-xs">
            {RESOURCE_SEARCH_STEP_ORDER.indexOf(step.stepId) + 1}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium ${
            step.status === "pending" ? "text-[#999]" : "text-black"
          }`}
        >
          {step.title}
        </p>
        {step.insight && step.status !== "pending" && (
          <p className="text-xs text-[#666] mt-0.5 line-clamp-2">
            {step.insight}
          </p>
        )}
      </div>
    </div>
  );
}

export function StepResources({
  skillName,
  currentLevel,
  resources,
  isSearching,
  onResourcesChange,
  onAddResource,
  onRemoveResource,
  onToggleChapter,
  onSearchingChange,
  onBack,
  onNext,
}: StepResourcesProps) {
  const [expandedResources, setExpandedResources] = React.useState<Set<string>>(
    new Set(),
  );
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newResource, setNewResource] = React.useState({
    title: "",
    author: "",
    type: "course" as Resource["type"],
    url: "",
  });
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [streamedText, setStreamedText] = React.useState("");

  // Search for resources on mount if none exist
  React.useEffect(() => {
    if (resources.length === 0 && !isSearching && skillName) {
      searchResources();
    }
  }, []);

  const searchResources = async () => {
    onSearchingChange(true);
    setSearchError(null);
    setStreamedText("");

    try {
      const response = await fetch("/api/search-resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillName,
          skillCategory: null,
          currentLevel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to search resources");
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader available");

      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setStreamedText(fullText);
      }

      // Parse the final result
      const result = extractResourceSearchJson(fullText);

      if (result && result.resources && Array.isArray(result.resources)) {
        onResourcesChange(result.resources);
        // Auto-expand first resource
        if (result.resources.length > 0) {
          setExpandedResources(new Set([result.resources[0].id]));
        }
      } else {
        throw new Error("Failed to parse resources from response");
      }
    } catch (error) {
      console.error("Resource search error:", error);
      setSearchError(
        "Failed to search for resources. You can add them manually.",
      );
    } finally {
      onSearchingChange(false);
    }
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedResources);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedResources(newExpanded);
  };

  const handleAddResource = () => {
    if (!newResource.title.trim()) return;

    const resource: Resource = {
      id: `custom-${Date.now()}`,
      type: newResource.type,
      title: newResource.title.trim(),
      author: newResource.author.trim(),
      url: newResource.url.trim() || undefined,
      totalDuration: "Unknown",
      aiSuggested: false,
      chapters: [
        {
          id: `ch-${Date.now()}-1`,
          name: "Main Content",
          duration: "Unknown",
          included: true,
        },
      ],
    };

    onAddResource(resource);
    setNewResource({ title: "", author: "", type: "course", url: "" });
    setShowAddForm(false);
    setExpandedResources(new Set([...expandedResources, resource.id]));
  };

  const getIncludedChapterCount = (resource: Resource) => {
    return resource.chapters.filter((c) => c.included).length;
  };

  const hasIncludedChapters = resources.some((r) =>
    r.chapters.some((c) => c.included),
  );

  // Parse steps from streamed text for progress display
  const parsedSteps = parseResourceSearchSteps(streamedText);
  const allSteps = getAllResourceSearchStepsWithStatus(parsedSteps);
  const completedCount = allSteps.filter((s) => s.status === "complete").length;
  const progress = (completedCount / allSteps.length) * 100;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Curate Your Resources
        </h1>
        <p className="text-[#666]">AI-suggested resources for {skillName}</p>
      </div>

      {isSearching && (
        <div className="mb-6 rounded-lg border border-[#eaeaea] bg-white overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-[#666]">Finding resources</span>
              <span className="text-[#666]">
                {completedCount} of {allSteps.length} steps
              </span>
            </div>
            <Progress value={progress} className="h-1 mb-6" />

            <div className="space-y-4">
              {allSteps.map((step) => (
                <SearchStepIndicator key={step.stepId} step={step} />
              ))}
            </div>
          </div>

          {streamedText && (
            <div className="border-t border-[#eaeaea] bg-[#fafafa] p-4">
              <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-2">
                Live Progress
              </p>
              <div className="text-xs text-[#666] font-mono max-h-24 overflow-y-auto whitespace-pre-wrap">
                {streamedText.slice(-400)}
              </div>
            </div>
          )}
        </div>
      )}

      {searchError && (
        <div className="mb-6 p-4 rounded-lg border border-amber-200 bg-amber-50">
          <p className="text-sm text-amber-800">{searchError}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={searchResources}
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}

      {!isSearching && resources.length > 0 && (
        <div className="space-y-4 mb-6">
          {resources.map((resource) => (
            <div
              key={resource.id}
              className="rounded-lg border border-[#eaeaea] bg-white overflow-hidden"
            >
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-md bg-[#fafafa] text-[#666]">
                    <ResourceIcon type={resource.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-black truncate">
                          {resource.title}
                        </h3>
                        <p className="text-sm text-[#666]">{resource.author}</p>
                      </div>
                      <button
                        onClick={() => onRemoveResource(resource.id)}
                        className="p-1 text-[#999] hover:text-black hover:bg-[#fafafa] rounded"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-[#999]">
                      <span>{RESOURCE_TYPE_LABELS[resource.type]}</span>
                      <span>·</span>
                      <span>{resource.totalDuration}</span>
                      {resource.aiSuggested && (
                        <>
                          <span>·</span>
                          <span className="text-[#0070f3]">AI Suggested</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => toggleExpanded(resource.id)}
                  className="flex items-center gap-2 mt-3 text-sm text-[#666] hover:text-black"
                >
                  {expandedResources.has(resource.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  {resource.chapters.length} chapters
                  {getIncludedChapterCount(resource) > 0 && (
                    <span className="text-[#0ea371]">
                      ({getIncludedChapterCount(resource)} selected)
                    </span>
                  )}
                </button>
              </div>

              {expandedResources.has(resource.id) && (
                <div className="border-t border-[#eaeaea] bg-[#fafafa] p-4">
                  <div className="space-y-2">
                    {resource.chapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="flex items-center gap-3 text-sm"
                      >
                        <Checkbox
                          checked={chapter.included}
                          onChange={() =>
                            onToggleChapter(resource.id, chapter.id)
                          }
                        />
                        <span
                          className={
                            chapter.included ? "text-black" : "text-[#999]"
                          }
                        >
                          {chapter.name}
                        </span>
                        <span className="text-[#999] ml-auto">
                          {chapter.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!showAddForm ? (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full p-4 rounded-lg border border-dashed border-[#eaeaea] text-[#666] hover:border-[#999] hover:text-black transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Custom Resource
        </button>
      ) : (
        <div className="p-4 rounded-lg border border-[#eaeaea] bg-[#fafafa]">
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-4">
            Add Custom Resource
          </p>
          <div className="space-y-4">
            <div>
              <Label htmlFor="resourceTitle">Title</Label>
              <Input
                id="resourceTitle"
                value={newResource.title}
                onChange={(e) =>
                  setNewResource({ ...newResource, title: e.target.value })
                }
                placeholder="Resource title"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="resourceAuthor">Author</Label>
              <Input
                id="resourceAuthor"
                value={newResource.author}
                onChange={(e) =>
                  setNewResource({ ...newResource, author: e.target.value })
                }
                placeholder="Author name"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="resourceUrl">URL (optional)</Label>
              <Input
                id="resourceUrl"
                value={newResource.url}
                onChange={(e) =>
                  setNewResource({ ...newResource, url: e.target.value })
                }
                placeholder="https://..."
                className="mt-1.5"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleAddResource}
                disabled={!newResource.title.trim()}
              >
                Add Resource
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowAddForm(false);
                  setNewResource({
                    title: "",
                    author: "",
                    type: "course",
                    url: "",
                  });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!hasIncludedChapters && !isSearching}
        nextLabel="Generate Program"
      />
    </div>
  );
}
