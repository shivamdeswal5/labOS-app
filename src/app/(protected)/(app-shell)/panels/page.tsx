'use client';

import { Suspense, useState } from 'react';
import { ArrowLeft, FlaskConical, Plus } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { EmptyState, PageHeader, QueryErrorState, TableSkeleton } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { CreatePanelModal } from './_components/create-panel-modal';
import { DiscardChangesModal } from './_components/discard-changes-modal';
import { PanelEditor } from './_components/panel-editor';
import { PanelList } from './_components/panel-list';

/** The opened test lives in the URL. On phones the list and the editor take turns on the screen. */
function Panels() {
  const { data: panels = [], isLoading, error, refetch, isFetching } = useListPanels();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  /** Where the owner wants to go while the editor holds unsaved changes. A null id is the list. */
  const [pendingMove, setPendingMove] = useState<{ panelId: string | null } | null>(null);

  const category = getParam('category');
  const term = search.trim().toLowerCase();
  const matchingPanels = panels.filter(
    (panel) =>
      (!category || panel.category === category) &&
      [panel.name, panel.code, panel.category].some((text) => (text ?? '').toLowerCase().includes(term)),
  );
  const categories = [...new Set(panels.map((panel) => panel.category))].sort();
  const openedPanel = panels.find((panel) => panel.id === getParam('panel'));
  const shownPanel = openedPanel ?? panels[0];

  const openPanel = (panelId: string | null) => {
    if (hasUnsavedChanges && panelId !== shownPanel?.id) setPendingMove({ panelId });
    else setParams({ panel: panelId });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tests & Prices"
        subtitle="The tests your lab offers, with their prices and normal ranges"
        icon={<FlaskConical className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Tests & Prices' }]}
        actions={
          <Button type="button" onClick={() => setIsCreateOpen(true)} className="gap-1.5 text-xs">
            <Plus className="w-4 h-4" />
            New test
          </Button>
        }
      />

      {error && <QueryErrorState title="The tests could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton columns={3} />}
      {!isLoading && !error && panels.length === 0 && (
        <EmptyState
          icon={FlaskConical}
          title="No tests yet"
          description="Add the first test with its price, parameters and normal ranges."
          action={
            <Button type="button" size="sm" onClick={() => setIsCreateOpen(true)}>
              New test
            </Button>
          }
        />
      )}

      {shownPanel && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className={cn('xl:col-span-4 xl:block space-y-3', openedPanel && 'hidden')}>
            <SearchInput value={search} onChange={setSearch} label="Search tests" placeholder="Search by name or code" />
            <Select
              aria-label="Category"
              value={category}
              onChange={(event) => setParams({ category: event.target.value, page: null })}
            >
              <option value="">All categories</option>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            {matchingPanels.length > 0 ? (
              <PanelList panels={matchingPanels} selectedId={shownPanel.id} onSelect={openPanel} />
            ) : (
              <EmptyState icon={FlaskConical} title="No test matches your search" description="Change the search or the category." />
            )}
          </div>

          <div className={cn('xl:col-span-8 xl:block space-y-3', !openedPanel && 'hidden')}>
            <Button type="button" variant="ghost" onClick={() => openPanel(null)} className="xl:hidden gap-1.5 text-xs">
              <ArrowLeft className="w-4 h-4" />
              All tests
            </Button>
            <PanelEditor key={shownPanel.id} panel={shownPanel} onUnsavedChange={setHasUnsavedChanges} />
          </div>
        </div>
      )}

      {isCreateOpen && (
        <CreatePanelModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={(panelId) => {
            setIsCreateOpen(false);
            openPanel(panelId);
          }}
        />
      )}
      {pendingMove && shownPanel && (
        <DiscardChangesModal
          panelName={shownPanel.name}
          onKeepEditing={() => setPendingMove(null)}
          onDiscard={() => {
            setPendingMove(null);
            setHasUnsavedChanges(false);
            setParams({ panel: pendingMove.panelId });
          }}
        />
      )}
    </div>
  );
}

export default function PanelsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/panels']} showDeniedView>
        <Suspense>
          <Panels />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
