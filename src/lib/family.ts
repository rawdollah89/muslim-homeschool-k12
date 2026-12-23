import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SCHOOL_START_DATE } from "./kindergarten-curriculum";

export const GRADES = [
  { value: "kindergarten", label: "Kindergarten" },
  { value: "grade-1", label: "1st Grade" },
  { value: "grade-2", label: "2nd Grade" },
  { value: "grade-3", label: "3rd Grade" },
  { value: "grade-4", label: "4th Grade" },
  { value: "grade-5", label: "5th Grade" },
] as const;

export const isGrade = (value: string) => GRADES.some((g) => g.value === value);

export const gradeLabel = (value: string | null | undefined) =>
  GRADES.find((g) => g.value === value)?.label ?? "No grade";

export type Child = {
  id: string;
  name: string;
  grade: string;
  birth_date: string | null;
  notes: string | null;
  school_start_date?: string | null;
};

export const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

export function effectiveSchoolStartDate(child: Pick<Child, "school_start_date">): string {
  return child.school_start_date && /^\d{4}-\d{2}-\d{2}$/.test(child.school_start_date)
    ? child.school_start_date
    : DEFAULT_SCHOOL_START_DATE;
}

/**
 * Fetches one child profile, gracefully falling back if `school_start_date`
 * has not yet been added in Supabase.
 */
export async function fetchChild(supabase: SupabaseClient, childId: string, parentId: string): Promise<Child | null> {
  const first = await supabase
    .from("children")
    .select("id, name, grade, birth_date, notes, school_start_date")
    .eq("id", childId)
    .eq("parent_id", parentId)
    .maybeSingle<Child>();

  if (!first.error) return first.data;
  if (first.error.message.includes("school_start_date")) {
    const fallback = await supabase
      .from("children")
      .select("id, name, grade, birth_date, notes")
      .eq("id", childId)
      .eq("parent_id", parentId)
      .maybeSingle<Child>();
    return fallback.data ? { ...fallback.data, school_start_date: DEFAULT_SCHOOL_START_DATE } : null;
  }
  return null;
}

/**
 * Fetches all children for a parent, gracefully falling back if `school_start_date`
 * has not yet been migrated in Supabase.
 */
export async function fetchChildren(supabase: SupabaseClient): Promise<Child[]> {
  const first = await supabase
    .from("children")
    .select("id, name, grade, birth_date, notes, school_start_date")
    .order("created_at")
    .overrideTypes<Child[], { merge: false }>();

  if (!first.error) return first.data ?? [];
  if (first.error.message.includes("school_start_date")) {
    const fallback = await supabase
      .from("children")
      .select("id, name, grade, birth_date, notes")
      .order("created_at")
      .overrideTypes<Child[], { merge: false }>();
    return (fallback.data ?? []).map((c) => ({ ...c, school_start_date: DEFAULT_SCHOOL_START_DATE }));
  }
  return [];
}

/** Reads and validates the shared child form fields. */
export function readChildForm(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const grade = String(form.get("grade") ?? "");
  const birthDate = String(form.get("birth_date") ?? "").trim();
  const schoolStartDate = String(form.get("school_start_date") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();

  if (!name) return { error: "Please enter your child's name." } as const;
  if (!isGrade(grade)) return { error: "Please choose a grade." } as const;

  return {
    values: {
      name,
      grade,
      birth_date: /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? birthDate : null,
      school_start_date: /^\d{4}-\d{2}-\d{2}$/.test(schoolStartDate)
        ? schoolStartDate
        : DEFAULT_SCHOOL_START_DATE,
      notes: notes || null,
    },
  } as const;
}
