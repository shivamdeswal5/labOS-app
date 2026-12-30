'use client';

import { useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { ChoiceButton } from '@/components/ui/choice-group';
import { SearchInput } from '@/components/ui/search-input';
import type { MasterPanel } from '@/features/panels/panels.interface';
import type { BookVisitValues } from '../../book-visit-drawer.schema';

const FEW_TESTS = 12;

/** The lab's tests as buttons. With many tests, the chosen ones stay in sight while searching for the next. */
export function TestsField({ control, panels }: { control: Control<BookVisitValues>; panels: MasterPanel[] }) {
  const { field, fieldState } = useController({ control, name: 'testNames' });
  const [search, setSearch] = useState('');
  const chosen: string[] = field.value;
  const toggle = (name: string) => field.onChange(chosen.includes(name) ? chosen.filter((test) => test !== name) : [...chosen, name]);
  const names = panels.map(({ name }) => name);
  const found = names.filter((name) => !chosen.includes(name) && name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">Tests</p>
      {names.length > FEW_TESTS && (
        <SearchInput value={search} onChange={setSearch} label="Search tests" placeholder="Search tests" className="mb-2.5" />
      )}
      <div role="group" aria-label="Tests" className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
        {[...chosen, ...found].map((name) => (
          <ChoiceButton key={name} isChosen={chosen.includes(name)} onClick={() => toggle(name)}>
            {name}
          </ChoiceButton>
        ))}
      </div>
      {fieldState.error && (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          {fieldState.error.message}
        </p>
      )}
    </div>
  );
}
