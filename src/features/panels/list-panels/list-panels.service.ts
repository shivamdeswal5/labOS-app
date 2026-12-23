import { api } from '@/config/api-client';
import { toMasterPanel, type PanelResponse } from '../panels.formatter';
import type { MasterPanel } from '../panels.interface';

export const listPanels = async (): Promise<MasterPanel[]> => (await api.get<PanelResponse[]>('/panels')).map(toMasterPanel);
