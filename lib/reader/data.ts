import { getAuthStatus } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { calculateReaderMetrics } from "./metrics";
import type {
  AIJobRecord,
  ProjectCharacter,
  ProjectGlossaryTerm,
  ReaderChapter,
  ReaderProject,
  ReaderProjectDetails,
} from "./types";

export async function getReaderProjectsForCurrentUser() {
  const auth = await getAuthStatus();

  if (!auth.configured || !auth.user) {
    return {
      configured: auth.configured,
      authenticated: Boolean(auth.user),
      projects: [] as ReaderProject[],
      metrics: calculateReaderMetrics({
        projects: [],
        jobs: [],
        glossaryTerms: 0,
      }),
    };
  }

  const supabase = await createClient();
  const [{ data: projects }, { data: jobs }, { data: glossary }] =
    await Promise.all([
      supabase
        .from("reader_projects")
        .select("*")
        .eq("user_id", auth.user.id)
        .order("last_read_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false }),
      supabase.from("ai_jobs").select("*").eq("user_id", auth.user.id),
      supabase
        .from("project_glossary_terms")
        .select("id")
        .eq("user_id", auth.user.id),
    ]);

  const readerProjects = (projects ?? []) as ReaderProject[];
  const aiJobs = (jobs ?? []) as AIJobRecord[];

  return {
    configured: true,
    authenticated: true,
    projects: readerProjects,
    metrics: calculateReaderMetrics({
      projects: readerProjects,
      jobs: aiJobs,
      glossaryTerms: glossary?.length ?? 0,
    }),
  };
}

export async function getReaderProjectDetails(
  projectId: string
): Promise<ReaderProjectDetails | null> {
  const auth = await getAuthStatus();

  if (!auth.configured || !auth.user) return null;

  const supabase = await createClient();
  const { data: project } = await supabase
    .from("reader_projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!project) return null;

  const [
    { data: chapters },
    { data: glossaryTerms },
    { data: characters },
    { data: jobs },
  ] = await Promise.all([
    supabase
      .from("reader_chapters")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", auth.user.id)
      .order("chapter_number", { ascending: true }),
    supabase
      .from("project_glossary_terms")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", auth.user.id)
      .order("is_locked", { ascending: false })
      .order("source_priority", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("project_characters")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("ai_jobs")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", auth.user.id),
  ]);

  return {
    project: project as ReaderProject,
    chapters: (chapters ?? []) as ReaderChapter[],
    glossaryTerms: (glossaryTerms ?? []) as ProjectGlossaryTerm[],
    characters: (characters ?? []) as ProjectCharacter[],
    metrics: calculateReaderMetrics({
      projects: [project as ReaderProject],
      jobs: (jobs ?? []) as AIJobRecord[],
      glossaryTerms: glossaryTerms?.length ?? 0,
    }),
  };
}

export async function getReaderReadData(projectId: string, chapterId?: string) {
  const details = await getReaderProjectDetails(projectId);

  if (!details) return null;

  const selectedChapter =
    details.chapters.find((chapter) => chapter.id === chapterId) ??
    details.chapters.find(
      (chapter) => chapter.id === details.project.last_read_chapter_id
    ) ??
    details.chapters.find(
      (chapter) => chapter.translation_status === "translated"
    ) ??
    details.chapters[0] ??
    null;

  return { ...details, selectedChapter };
}
