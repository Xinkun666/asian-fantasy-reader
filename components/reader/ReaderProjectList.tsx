import type { ReaderProject } from "@/lib/reader/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReaderProjectCard } from "./ReaderProjectCard";

interface ReaderProjectListProps {
  projects: ReaderProject[];
  labels: {
    emptyTitle: string;
    emptyDescription: string;
    chapters: string;
    characters: string;
  };
}

export function ReaderProjectList({
  projects,
  labels,
}: ReaderProjectListProps) {
  if (projects.length === 0) {
    return (
      <EmptyState
        title={labels.emptyTitle}
        description={labels.emptyDescription}
      />
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ReaderProjectCard
          key={project.id}
          project={project}
          labels={{
            chapters: labels.chapters,
            characters: labels.characters,
          }}
        />
      ))}
    </div>
  );
}
