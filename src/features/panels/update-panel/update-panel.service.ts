import { api } from '@/config/api-client';
import { toMasterPanel, type PanelResponse } from '../panels.formatter';
import type { MasterPanel } from '../panels.interface';
import type { UpdatePanelRequest } from './update-panel.interface';

export const updatePanel = async ({ id, dto }: { id: string; dto: UpdatePanelRequest }): Promise<MasterPanel> =>
  toMasterPanel(await api.put<PanelResponse>(`/panels/${id}`, dto));
