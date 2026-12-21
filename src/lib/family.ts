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
};

export const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

/** Reads and validates the shared child form fields. */
export function readChildForm(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const grade = String(form.get("grade") ?? "");
  const birthDate = String(form.get("birth_date") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();

  if (!name) return { error: "Please enter your child's name." } as const;
  if (!isGrade(grade)) return { error: "Please choose a grade." } as const;

  return {
    values: {
      name,
      grade,
      birth_date: /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? birthDate : null,
      notes: notes || null,
    },
  } as const;
}
