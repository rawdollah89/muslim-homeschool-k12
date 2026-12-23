import {
  getCurriculumLessonById,
  getCurriculumLessonsForRange,
  isCurriculumLessonId,
} from "./kindergarten-curriculum";

export const SUBJECTS = [
  { value: "quran", label: "Quran" },
  { value: "arabic", label: "Arabic" },
  { value: "islamic-studies", label: "Islamic Studies" },
  { value: "math", label: "Math" },
  { value: "reading", label: "Reading & Writing" },
  { value: "science", label: "Science" },
  { value: "history", label: "History" },
  { value: "art", label: "Art & Life Skills" },
  { value: "other", label: "Other" },
] as const;

export const LESSON_STATUSES = [
  { value: "planned", label: "Planned", badge: "bg-stone-100 text-stone-700" },
  { value: "in_progress", label: "In progress", badge: "bg-amber-100 text-amber-800" },
  { value: "completed", label: "Completed", badge: "bg-emerald-100 text-emerald-800" },
] as const;

export type LessonStatus = (typeof LESSON_STATUSES)[number]["value"];

export type ChildLesson = {
  id: string;
  child_id: string;
  lesson_date: string;
  subject: string;
  title: string;
  notes: string | null;
  status: LessonStatus;
};

/** Built-in starter curriculum classes shown automatically if not yet saved in DB. */
export const STARTER_LESSONS: Array<{
  id: string;
  lesson_date: string;
  subject: string;
  title: string;
  notes: string;
  status: LessonStatus;
}> = [
  {
    id: "starter-math-2026-12-22",
    lesson_date: "2026-12-22",
    subject: "math",
    title: "Math Lesson 1: Learning Numbers 1–10",
    notes: "Watch and count along from 1 to 10 in the interactive lesson player above! Practice pointing to objects around the house and counting them together (1 sun, 2 apples, 3 stars). When you finish, click Mark lesson complete.",
    status: "planned",
  },
];

export const isStarterLessonId = (id: string) =>
  id.startsWith("starter-") || isCurriculumLessonId(id);

export function resolveVirtualLesson(
  lessonId: string,
  startIso?: string | null,
): {
  id: string;
  lesson_date: string;
  subject: string;
  title: string;
  notes: string;
  status: LessonStatus;
} | undefined {
  const starter = STARTER_LESSONS.find((s) => s.id === lessonId);
  if (starter) return starter;
  const found = getCurriculumLessonById(lessonId, startIso);
  if (!found) return undefined;
  return {
    id: found.lesson.id,
    lesson_date: found.day.date,
    subject: found.lesson.subject,
    title: found.lesson.title,
    notes: found.lesson.notes,
    status: "planned",
  };
}

export function mergeWithStarterLessons(
  childId: string,
  dbLessons: ChildLesson[],
  filter?: { date?: string; monthStart?: string; monthEnd?: string; startIso?: string | null },
): ChildLesson[] {
  const curriculumLessons = getCurriculumLessonsForRange(childId, filter);
  const starters = STARTER_LESSONS.filter((s) => {
    if (filter?.date && s.lesson_date !== filter.date) return false;
    if (filter?.monthStart && s.lesson_date < filter.monthStart) return false;
    if (filter?.monthEnd && s.lesson_date > filter.monthEnd) return false;
    return true;
  }).map((s) => ({ ...s, child_id: childId }));

  const virtualPool = [...curriculumLessons, ...starters].filter(
    (v) =>
      !dbLessons.some(
        (l) => l.lesson_date === v.lesson_date && l.subject === v.subject,
      ),
  );

  // Also avoid duplicates between curriculumLessons and starters on same date+subject
  const seen = new Set<string>();
  const dedupedVirtual: ChildLesson[] = [];
  for (const v of virtualPool) {
    const key = `${v.lesson_date}::${v.subject}`;
    if (!seen.has(key)) {
      seen.add(key);
      dedupedVirtual.push(v);
    }
  }

  return [...dedupedVirtual, ...dbLessons];
}

/** Extracts an embeddable video URL from freeform lesson notes if present. */
export function extractVideoEmbed(notes: string | null | undefined): { kind: "iframe" | "video"; src: string } | null {
  if (!notes) return null;
  const urlMatch = notes.match(/https?:\/\/[^\s)]+/);
  if (!urlMatch) return null;
  const raw = urlMatch[0];

  const ytWatch = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (ytWatch) {
    return { kind: "iframe", src: `https://www.youtube.com/embed/${ytWatch[1]}` };
  }

  const vimeo = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}` };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(raw)) {
    return { kind: "video", src: raw };
  }

  return null;
}

export const subjectLabel = (value: string) =>
  SUBJECTS.find((s) => s.value === value)?.label ?? "Other";

export const statusInfo = (value: string) =>
  LESSON_STATUSES.find((s) => s.value === value) ?? LESSON_STATUSES[0];

export const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
export const isIsoMonth = (value: string) => /^\d{4}-\d{2}$/.test(value);

export function formatIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatIsoMonth(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export function shiftMonth(year: number, monthIndex: number, delta: number) {
  const shifted = new Date(year, monthIndex + delta, 1);
  return {
    year: shifted.getFullYear(),
    monthIndex: shifted.getMonth(),
    param: formatIsoMonth(shifted.getFullYear(), shifted.getMonth()),
  };
}

export function readLessonForm(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const subject = String(form.get("subject") ?? "other");
  const lessonDate = String(form.get("lesson_date") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();

  if (!title) return { error: "Please enter a lesson title." } as const;
  if (!isIsoDate(lessonDate)) return { error: "Please choose a valid lesson date." } as const;

  return {
    values: {
      title: title.slice(0, 140),
      subject: SUBJECTS.some((s) => s.value === subject) ? subject : "other",
      lesson_date: lessonDate,
      notes: notes || null,
    },
  } as const;
}
