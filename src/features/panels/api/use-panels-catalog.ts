'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { MasterPanel, MasterParameter, CreatePanelDto, UpdatePanelDto } from '../types';

export const PANELS_CATALOG_QUERY_KEY = ['panels-catalog'] as const;

function normalizeCategory(category: string): string {
  if (!category) return 'General';
  if (/haematology/i.test(category)) return 'Hematology';
  if (/biochemistry/i.test(category)) return 'Biochemistry';
  if (/clinical pathology/i.test(category)) return 'Clinical Pathology';
  if (/serology/i.test(category)) return 'Serology';
  if (/endocrinology/i.test(category)) return 'Endocrinology';
  return category;
}

function derivePanelCode(name: string, category: string, index: number): string {
  const norm = name.toUpperCase();
  if (norm.includes('CBC') || norm.includes('COMPLETE BLOOD')) return 'HEM-01';
  if (norm.includes('ESR')) return 'HEM-02';
  if (norm.includes('BLOOD GROUP')) return 'HEM-03';
  if (norm.includes('PROTHROMBIN') || norm.includes('PT / INR')) return 'HEM-04';
  if (norm.includes('LIVER') || norm.includes('LFT')) return 'BIO-01';
  if (norm.includes('KIDNEY') || norm.includes('KFT') || norm.includes('RFT')) return 'BIO-02';
  if (norm.includes('LIPID')) return 'BIO-03';
  if (norm.includes('GLUCOSE') || norm.includes('SUGAR')) return 'BIO-04';
  if (norm.includes('HBA1C') || norm.includes('GLYCATED')) return 'BIO-05';
  if (norm.includes('CALCIUM')) return 'BIO-06';
  if (norm.includes('AMYLASE')) return 'BIO-07';
  if (norm.includes('URINE')) return 'CPATH-01';
  if (norm.includes('STOOL')) return 'CPATH-02';
  if (norm.includes('SEMEN')) return 'CPATH-03';
  if (norm.includes('WIDAL')) return 'SER-01';
  if (norm.includes('DENGUE')) return 'SER-02';
  if (norm.includes('MALARIA')) return 'SER-03';
  if (norm.includes('CRP') || norm.includes('C-REACTIVE')) return 'SER-04';
  if (norm.includes('RA') || norm.includes('RHEUMATOID')) return 'SER-05';
  if (norm.includes('VIRAL') || norm.includes('HIV') || norm.includes('HBSAG')) return 'SER-06';
  if (norm.includes('THYROID') || norm.includes('TSH')) return 'ENDO-01';
  if (norm.includes('VITAMIN D')) return 'ENDO-02';
  if (norm.includes('VITAMIN B12')) return 'ENDO-03';

  const prefix = (category || 'PAN').slice(0, 3).toUpperCase();
  return `${prefix}-${String(index + 1).padStart(2, '0')}`;
}

function deriveSpecimenType(name: string): string {
  const norm = name.toUpperCase();
  if (norm.includes('CBC') || norm.includes('HBA1C') || norm.includes('BLOOD GROUP') || norm.includes('MALARIA')) {
    return '2.0 mL EDTA Whole Blood (Purple Top)';
  }
  if (norm.includes('GLUCOSE') || norm.includes('SUGAR')) {
    return '2.0 mL Sodium Fluoride Plasma (Grey Top)';
  }
  if (norm.includes('PROTHROMBIN') || norm.includes('PT / INR')) {
    return '2.0 mL Sodium Citrate (Blue Top)';
  }
  if (norm.includes('ESR')) {
    return '1.6 mL Sodium Citrate (Black Top)';
  }
  if (norm.includes('URINE')) {
    return '15 mL Sterile Urine Container';
  }
  if (norm.includes('STOOL')) {
    return 'Sterile Stool Container';
  }
  if (norm.includes('SEMEN')) {
    return 'Seminal Fluid in Sterile Container';
  }
  if (norm.includes('VITAMIN D')) {
    return '3.0 mL Serum SST (Protected from Light)';
  }
  return '3.0 mL Plain Serum (Yellow / Red Top)';
}

function deriveTatMinutes(name: string): number {
  const norm = name.toUpperCase();
  if (norm.includes('URINE') || norm.includes('GLUCOSE') || norm.includes('MALARIA') || norm.includes('BLOOD GROUP')) return 30;
  if (norm.includes('CBC') || norm.includes('HBA1C') || norm.includes('ESR') || norm.includes('WIDAL') || norm.includes('DENGUE') || norm.includes('CRP')) return 45;
  if (norm.includes('LFT') || norm.includes('KFT') || norm.includes('LIPID') || norm.includes('PT / INR') || norm.includes('VIRAL')) return 60;
  if (norm.includes('THYROID') || norm.includes('SEMEN')) return 90;
  if (norm.includes('VITAMIN')) return 1440;
  return 60;
}

interface BackendParameter {
  id?: string;
  name: string;
  nameLocal?: string | null;
  unit?: string | null;
  inputType?: number | string;
  options?: string[] | null;
  method?: string | null;
  normalRange?: MasterParameter['normalRange'];
  referenceText?: string;
  sortOrder?: number;
}

interface BackendSection {
  id?: string;
  name: string;
  sortOrder?: number;
  parameters?: BackendParameter[];
}

interface BackendPanel {
  id: string;
  name: string;
  category?: string;
  code?: string;
  price?: number | string;
  specimenType?: string;
  tatMinutes?: number;
  tatText?: string;
  loincCode?: string | null;
  snomedCode?: string | null;
  sortOrder?: number;
  updatedAt?: string;
  sections?: BackendSection[];
}

function adaptBackendPanelToMasterPanel(panel: BackendPanel, index: number): MasterPanel {
  const category = normalizeCategory(panel.category || 'General');
  const tat = panel.tatMinutes ? Number(panel.tatMinutes) : deriveTatMinutes(panel.name || '');
  const tatText = panel.tatText || (tat >= 60 ? `${(tat / 60).toFixed(1)} hrs` : `${tat} min`);

  return {
    id: panel.id,
    code: panel.code || derivePanelCode(panel.name || '', category, index),
    name: panel.name,
    category,
    price: Number(panel.price || 0),
    specimenType: panel.specimenType || deriveSpecimenType(panel.name || ''),
    tatMinutes: tat,
    tatText,
    loincCode: panel.loincCode || null,
    snomedCode: panel.snomedCode || null,
    sortOrder: panel.sortOrder || index + 1,
    lastRevisedAt: panel.updatedAt ? new Date(panel.updatedAt).toLocaleDateString('en-IN') : 'Standard Spec',
    revisedBy: 'Lab Administrator',
    sections: (panel.sections || []).map((sec: BackendSection, sIdx: number) => ({
      id: sec.id || `sec-${sIdx + 1}`,
      panelId: panel.id,
      name: sec.name || `Section ${sIdx + 1}`,
      sortOrder: sec.sortOrder || sIdx + 1,
      parameters: (sec.parameters || []).map((p: BackendParameter, pIdx: number) => {
        let referenceText = p.referenceText;
        if (!referenceText && p.normalRange) {
          if (p.normalRange.type === 'numeric' && p.normalRange.min !== undefined && p.normalRange.max !== undefined) {
            referenceText = `${p.normalRange.min} - ${p.normalRange.max} ${p.unit || ''}`;
          } else if (p.normalRange.type === 'gender_specific' && p.normalRange.male && p.normalRange.female) {
            referenceText = `M: ${p.normalRange.male.min}-${p.normalRange.male.max} / F: ${p.normalRange.female.min}-${p.normalRange.female.max} ${p.unit || ''}`;
          } else if (p.normalRange.type === 'text' && p.normalRange.text) {
            referenceText = p.normalRange.text;
          }
        }
        return {
          id: p.id || `param-${pIdx + 1}`,
          sectionId: sec.id,
          code: `PAR-${String(pIdx + 1).padStart(2, '0')}`,
          name: p.name,
          nameLocal: p.nameLocal ?? null,
          unit: p.unit ?? null,
          inputType: typeof p.inputType === 'string' ? (p.inputType as MasterParameter['inputType']) : (p.inputType === 2 ? 'TEXT' : p.inputType === 3 ? 'DROPDOWN' : 'NUMBER'),
          options: p.options ?? null,
          method: p.method ?? null,
          normalRange: p.normalRange ?? null,
          referenceText: referenceText || '-',
          sortOrder: p.sortOrder || pIdx + 1,
        };
      }),
    })),
  };
}

export function usePanelsCatalog(category?: string) {
  return useQuery<MasterPanel[]>({
    queryKey: [...PANELS_CATALOG_QUERY_KEY, category].filter(Boolean),
    queryFn: async () => {
      try {
        const res = await api.get<BackendPanel[]>('/panels');
        if (Array.isArray(res)) {
          const adapted = res.map((panel, idx) => adaptBackendPanelToMasterPanel(panel, idx));
          if (category && category !== 'All') {
            return adapted.filter((p) => p.category.toLowerCase() === category.toLowerCase());
          }
          return adapted;
        }
        return [];
      } catch (err) {
        console.warn('[usePanelsCatalog] Failed to fetch /panels:', err);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreatePanel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: CreatePanelDto) => {
      return api.post<MasterPanel>('/panels', dto);
    },
    onSuccess: (newPanel) => {
      queryClient.setQueryData<MasterPanel[]>(PANELS_CATALOG_QUERY_KEY, (old) =>
        old ? [...old, newPanel] : [newPanel],
      );
      queryClient.invalidateQueries({ queryKey: PANELS_CATALOG_QUERY_KEY });
    },
  });
}

export function useUpdatePanel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: UpdatePanelDto }) => {
      return api.put<MasterPanel>(`/panels/${id}`, dto);
    },
    onSuccess: (_, variables) => {
      queryClient.setQueryData<MasterPanel[]>(PANELS_CATALOG_QUERY_KEY, (old) =>
        old ? old.map((p) => (p.id === variables.id ? { ...p, ...variables.dto } : p)) : [],
      );
      queryClient.invalidateQueries({ queryKey: PANELS_CATALOG_QUERY_KEY });
    },
  });
}
