import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
  getISOWeek,
  getYear,
  eachDayOfInterval,
} from "date-fns";
import { es } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getWeekId(date: Date): string {
  const week = getISOWeek(date);
  const year = getYear(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function getWeekDates(date: Date) {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function nextWeek(date: Date) {
  return addWeeks(date, 1);
}

export function prevWeek(date: Date) {
  return subWeeks(date, 1);
}

export function formatDayShort(date: Date): string {
  return format(date, "EEE d", { locale: es });
}

export function formatWeekRange(date: Date): string {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return `${format(start, "d MMM", { locale: es })} - ${format(end, "d MMM", { locale: es })}`;
}

export function normalizeIngredient(name: string): string {
  return name.trim().toLowerCase();
}

const DAY_KEYS = ["lun", "mar", "mie", "jue", "vie", "sab", "dom"] as const;
export type DayKey = (typeof DAY_KEYS)[number];
export { DAY_KEYS };
