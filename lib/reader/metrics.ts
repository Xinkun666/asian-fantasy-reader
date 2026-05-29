import type { AIJobRecord, ReaderMetrics, ReaderProject } from "./types";

export function calculateReaderMetrics({
  projects,
  jobs,
  glossaryTerms,
}: {
  projects: ReaderProject[];
  jobs: AIJobRecord[];
  glossaryTerms: number;
}): ReaderMetrics {
  const parsedProjects = projects.filter((project) =>
    ["parsed", "ready", "translating"].includes(project.status)
  ).length;
  const translationJobs = jobs.filter(
    (job) => job.job_type === "translate_chapter"
  );
  const completedJobs = translationJobs.filter(
    (job) => job.status === "completed"
  );
  const failedJobs = translationJobs.filter((job) => job.status === "failed");
  const attempts = completedJobs.length + failedJobs.length;
  const completedWithDuration = completedJobs.filter(
    (job) => job.duration_ms > 0
  );

  return {
    parsedProjects,
    totalProjects: projects.length,
    parseSuccessRate: ratio(parsedProjects, projects.length),
    translatedChapters: completedJobs.length,
    failedTranslations: failedJobs.length,
    translationAttempts: attempts,
    translationSuccessRate: ratio(completedJobs.length, attempts),
    averageDurationMs: average(
      completedWithDuration.map((job) => job.duration_ms)
    ),
    averagePromptTokens: average(completedJobs.map((job) => job.prompt_tokens)),
    averageCompletionTokens: average(
      completedJobs.map((job) => job.completion_tokens)
    ),
    averageTotalTokens: average(
      completedJobs.map((job) => job.prompt_tokens + job.completion_tokens)
    ),
    glossaryTerms,
  };
}

function ratio(value: number, total: number) {
  if (total === 0) return 0;
  return Math.round((value / total) * 1000) / 10;
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length
  );
}
