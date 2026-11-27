'use client';

import { useMemo, useState } from 'react';
import { FlaskConical, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PanelsHeader } from '@/features/panels/components/panels-header';
import { PanelsDirectoryList } from '@/features/panels/components/panels-directory-list';
import { PanelConfigEditor } from '@/features/panels/components/panel-config-editor';
import { CreatePanelModal } from '@/features/panels/components/create-panel-modal';
import { Button } from '@/components/ui/button';
import {
  usePanelsCatalog,
  useCreatePanel,
  useUpdatePanel,
} from '@/features/panels/api/use-panels-catalog';
import { RoleGate } from '@/features/auth/components/role-gate';
import { AccessDeniedView } from '@/features/auth/components/access-denied';
import type { MasterPanel } from '@/features/panels/types';

export default function PanelsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeMobileView, setActiveMobileView] = useState<'list' | 'editor'>('list');

  const { data: panels = [], isLoading } = usePanelsCatalog(selectedCategory);
  const createPanelMutation = useCreatePanel();
  const updatePanelMutation = useUpdatePanel();

  const filteredPanels = useMemo(() => {
    return panels.filter((panel) => {
      const q = searchQuery.toLowerCase();
      return (
        panel.name.toLowerCase().includes(q) ||
        panel.code.toLowerCase().includes(q) ||
        panel.category.toLowerCase().includes(q)
      );
    });
  }, [panels, searchQuery]);

  const selectedPanel = useMemo(() => {
    return panels.find((p) => p.id === selectedPanelId) ?? panels[0] ?? null;
  }, [panels, selectedPanelId]);

  const handleSelectPanel = (id: string) => {
    setSelectedPanelId(id);
    setActiveMobileView('editor');
  };

  const handleSavePanel = (updated: Partial<MasterPanel>) => {
    if (!selectedPanel) return;
    updatePanelMutation.mutate({
      id: selectedPanel.id,
      dto: updated,
    });
  };

  return (
    <AppShell variant="workspace">
      <RoleGate
        allowedRoles={['OWNER']}
        fallback={
          <AccessDeniedView
            requiredRoles={['OWNER']}
            customMessage="Master diagnostic test definitions, parameter configurations, and retail price catalogs are restricted to the Lab Director / Owner."
          />
        }
      >
        <div className="flex flex-col w-full h-full min-h-0 overflow-hidden">
          <PanelsHeader
            totalCount={panels.length}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onCreateClick={() => setIsCreateModalOpen(true)}
          />

          <div className="xl:hidden flex items-center bg-muted/60 p-1 mx-4 mt-2 mb-1 rounded-lg border border-border shrink-0">
            <button
              type="button"
              onClick={() => setActiveMobileView('list')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeMobileView === 'list'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Panel Directory ({filteredPanels.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveMobileView('editor')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeMobileView === 'editor'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Config Editor ({selectedPanel?.code || 'None'})
            </button>
          </div>

          <main className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 overflow-hidden divide-y xl:divide-y-0 xl:divide-x divide-border">
            <div
              className={`xl:col-span-4 2xl:col-span-3.5 h-full min-h-0 overflow-hidden ${
                activeMobileView === 'list' ? 'flex flex-col' : 'hidden xl:flex xl:flex-col'
              }`}
            >
              <PanelsDirectoryList
                panels={filteredPanels}
                selectedPanelId={selectedPanel?.id || ''}
                onSelectPanel={handleSelectPanel}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </div>

            <div
              className={`xl:col-span-8 2xl:col-span-8.5 h-full min-h-0 overflow-y-auto bg-muted/10 ${
                activeMobileView === 'editor' ? 'block' : 'hidden xl:block'
              }`}
            >
              <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
                {isLoading ? (
                  <div className="bg-card rounded-lg p-12 border border-border flex items-center justify-center font-mono text-xs text-muted-foreground">
                    <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin mr-3" />
                    Loading panel configuration...
                  </div>
                ) : !selectedPanel ? (
                  <div className="bg-card rounded-xl p-12 border border-border text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-muted mx-auto flex items-center justify-center text-muted-foreground">
                      <FlaskConical className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">
                      No diagnostic panels configured yet
                    </h3>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      Create your first test panel with custom parameters, units, biological
                      reference intervals, and INR pricing.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setIsCreateModalOpen(true)}
                      className="gap-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Diagnostic Panel</span>
                    </Button>
                  </div>
                ) : (
                  <PanelConfigEditor
                    key={selectedPanel.id}
                    panel={selectedPanel}
                    onSave={handleSavePanel}
                    onBack={() => setActiveMobileView('list')}
                    isSaving={updatePanelMutation.isPending}
                  />
                )}
              </div>
            </div>
          </main>

          <CreatePanelModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onCreate={(dto) => createPanelMutation.mutate(dto)}
            isCreating={createPanelMutation.isPending}
          />
        </div>
      </RoleGate>
    </AppShell>
  );
}
