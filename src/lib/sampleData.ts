import type { PoFormatRules, ProjectData, ProjectIndex } from '../types/pec';
import { createEmptyProjectData, DEFAULT_PO_FORMAT } from '../types/pec';

export interface LoadedSampleBundle {
  index: ProjectIndex;
  projects: Record<string, ProjectData>;
  poFormat: PoFormatRules;
}

export async function loadAttachedSampleBundle(): Promise<LoadedSampleBundle> {
  const folder = 'My_Project';
  const name = 'My Project';
  const empty = createEmptyProjectData(name, '');
  const index: ProjectIndex = {
    layout: 2,
    projects: [{ id: 'p1', folder, name }],
  };
  const poFormat: PoFormatRules = { ...DEFAULT_PO_FORMAT };

  return {
    index,
    projects: { [folder]: empty },
    poFormat,
  };
}

export function resolveSamplePdfUrl(_relPath: string): string | null {
  return null;
}
