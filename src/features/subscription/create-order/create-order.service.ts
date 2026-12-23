import { api } from '@/config/api-client';
import type { CreateOrderRequest, GatewayOrderResponse } from './create-order.interface';

export const createOrder = (request: CreateOrderRequest): Promise<GatewayOrderResponse> =>
  api.post<GatewayOrderResponse>('/billing/orders', request);
