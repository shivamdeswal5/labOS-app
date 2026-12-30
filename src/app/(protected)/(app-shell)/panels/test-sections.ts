import type { MasterPanel, MasterSection } from '@/features/panels/panels.interface';
import type { PanelSectionRequest } from '@/features/panels/update-panel/update-panel.interface';

export type ResultRequest = Omit<PanelSectionRequest['parameters'][number], 'sortOrder'>;

/** The sections as the backend takes them: numbered in this order, without headings that have nothing left under them. */
const toRequest = (sections: { id?: string; name: string; parameters: ResultRequest[] }[]): PanelSectionRequest[] =>
  sections
    .filter(({ parameters }) => parameters.length > 0)
    .map(({ id, name, parameters }, sectionIndex) => ({
      id,
      name,
      sortOrder: sectionIndex + 1,
      parameters: parameters.map((parameter, index) => ({ ...parameter, sortOrder: index + 1 })),
    }));

const toRows = (sections: MasterSection[]) =>
  sections.map(({ id, name, parameters }) => ({
    id,
    name,
    parameters: parameters.map(({ id: parameterId, name: parameterName, nameLocal, unit, inputType, options, method, normalRange }): ResultRequest => ({
      id: parameterId,
      name: parameterName,
      nameLocal,
      unit,
      inputType,
      options,
      method,
      normalRange,
    })),
  }));

/** With this result saved under this heading. It keeps its place, unless the heading changed. */
export function withResult({ sections }: Pick<MasterPanel, 'sections'>, result: ResultRequest, heading: string): PanelSectionRequest[] {
  const rows = toRows(sections);
  const current = rows.find(({ parameters }) => result.id && parameters.some(({ id }) => id === result.id));
  if (current?.name === heading) {
    current.parameters = current.parameters.map((parameter) => (parameter.id === result.id ? result : parameter));
    return toRequest(rows);
  }
  if (current) current.parameters = current.parameters.filter(({ id }) => id !== result.id);
  const target = rows.find(({ name }) => name === heading);
  if (target) target.parameters.push(result);
  return toRequest(target ? rows : [...rows, { name: heading, parameters: [result] }]);
}

export const withoutResult = ({ sections }: Pick<MasterPanel, 'sections'>, resultId: string): PanelSectionRequest[] =>
  toRequest(toRows(sections).map((section) => ({ ...section, parameters: section.parameters.filter(({ id }) => id !== resultId) })));

/** With this result one place higher under its heading. */
export const withResultMovedUp = ({ sections }: Pick<MasterPanel, 'sections'>, resultId: string): PanelSectionRequest[] =>
  toRequest(
    toRows(sections).map((section) => {
      const index = section.parameters.findIndex(({ id }) => id === resultId);
      if (index < 1) return section;
      const parameters = [...section.parameters];
      [parameters[index - 1], parameters[index]] = [parameters[index], parameters[index - 1]];
      return { ...section, parameters };
    }),
  );
