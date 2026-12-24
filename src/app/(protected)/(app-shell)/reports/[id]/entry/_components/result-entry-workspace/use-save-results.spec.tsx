import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enterResults } from '@/features/reports/enter-results/enter-results.service';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { UnsavedResultsProvider, useUnsavedResults } from '@/providers/unsaved-results-provider';
import type { ResultEntryValues } from './result-entry-workspace.formatter';
import { useSaveResults } from './use-save-results';

vi.mock('@/features/reports/enter-results/enter-results.service', () => ({ enterResults: vi.fn() }));
const send = vi.mocked(enterResults);

const REPORT = {
  id: 'r-1',
  reportNumber: 'R-1',
  status: 'DRAFT',
  remarks: null,
  values: [{ parameterId: 'hb', value: '12' }],
} as unknown as DetailedReport;

const typed: ResultEntryValues = { results: {}, remarks: '' };

function Page({ report }: { report: DetailedReport }) {
  const { saveChanges, state } = useSaveResults(report, () => typed);
  return (
    <>
      <button onClick={saveChanges}>save</button>
      <output aria-label="page">{state.error ?? (state.isSaving ? 'saving' : 'saved')}</output>
    </>
  );
}

/** Stays when the page is left. */
function Shell({ report }: { report: DetailedReport }) {
  const [isPageOpen, setIsPageOpen] = useState(true);
  const { unsaved } = useUnsavedResults();
  return (
    <>
      <button onClick={() => setIsPageOpen(false)}>leave</button>
      <output aria-label="unsaved">{JSON.stringify(Object.values(unsaved).map(({ request, error }) => [request.values[0]?.value, error]))}</output>
      {isPageOpen && <Page report={report} />}
    </>
  );
}

const open = (report = REPORT) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <UnsavedResultsProvider>
        <Shell report={report} />
      </UnsavedResultsProvider>
    </QueryClientProvider>,
  );
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const shows = (label: string, text: string) => waitFor(() => expect(screen.getByLabelText(label).textContent).toBe(text));

describe('useSaveResults', () => {
  beforeEach(() => {
    typed.results = { hb: '12' };
    send.mockReset();
    send.mockResolvedValue(REPORT);
  });
  afterEach(cleanup);

  it('saves only when something changed, and only once', async () => {
    open();
    press('save');
    expect(send).not.toHaveBeenCalled();

    typed.results.hb = '13';
    press('save');
    press('save');
    await shows('page', 'saved');
    expect(send).toHaveBeenCalledExactlyOnceWith('r-1', { values: [{ parameterId: 'hb', value: '13' }], remarks: null });
    await shows('unsaved', '[]');
  });

  it('saves what was typed last when the page is left', async () => {
    open();
    typed.results.hb = '14';
    press('leave');
    await waitFor(() => expect(send).toHaveBeenCalledOnce());
  });

  it('keeps the results when a save fails after leaving, and says why', async () => {
    send.mockRejectedValue(new Error('No connection'));
    open();
    typed.results.hb = '14';
    press('leave');
    await shows('unsaved', '[["14","No connection"]]');
  });

  it('sends failed results again at the next try', async () => {
    send.mockRejectedValueOnce(new Error('No connection'));
    open();
    typed.results.hb = '14';
    press('save');
    await shows('page', 'No connection');
    press('save');
    await shows('page', 'saved');
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('never changes a signed report', () => {
    open({ ...REPORT, status: 'FINALIZED' });
    typed.results.hb = '99';
    press('save');
    press('leave');
    expect(send).not.toHaveBeenCalled();
  });
});
