import { type Coordinate, kilometres, useDevicePosition } from '@/lib/distance';
import { usePreferences } from '@/lib/preferences';
import type { Task } from '@/lib/tasks';

export type ListedTask = { task: Task; km: number | null };

/** Distances are measured from home, or from the device while no home is set. */
export function useTaskOrigin() {
  const { home, radiusKm } = usePreferences();
  const device = useDevicePosition(!home);
  return { home, radiusKm, origin: (home ?? device) as Coordinate | null };
}

/** Nearest first when there is an origin, else in their own order. */
export function nearestFirst(tasks: Task[], origin: Coordinate | null): ListedTask[] {
  const measured = tasks.map((task) => ({
    task,
    km: origin ? kilometres(origin, task.coordinate) : null,
  }));
  return origin ? measured.sort((a, b) => (a.km ?? 0) - (b.km ?? 0)) : measured;
}

export function matchesSearch(task: Task, query: string) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return true;
  return [task.title, task.place, task.address, task.category, task.client].some((field) =>
    field.toLocaleLowerCase().includes(needle),
  );
}
