import type { CollectionStatus } from '@/features/collections/collections.interface';

/** The events labOS-service sends; keep equal to its RealtimeChannelEnum. */
export enum RealtimeChannelEnum {
  REPORT_CREATED = 'report:created',
  REPORT_FINALIZED = 'report:finalized',
  REPORT_AMENDED = 'report:amended',
  COLLECTION_CREATED = 'collection:created',
  COLLECTION_ASSIGNED = 'collection:assigned',
  COLLECTION_STATUS_UPDATED = 'collection:status_updated',
  ALERT_CRITICAL_VALUE = 'alert:critical_value',
  BILLING_PAYMENT_RECORDED = 'billing:payment_recorded',
  SUBSCRIPTION_ACTIVATED = 'subscription:activated',
  SUBSCRIPTION_UPDATED = 'subscription:updated',
  SUBSCRIPTION_LOCKED = 'subscription:locked',
}

export type RealtimeConnectionStatus =
  | 'CONNECTING'
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'RECONNECTING';

export interface IReportFinalizedPayload {
  reportId: string;
  labId: string;
  patientId: string;
  patientName?: string;
  reportNumber: string;
  totalPrice: number;
  finalizedAt: string;
}

export interface ICriticalAlertPayload {
  reportId: string;
  labId: string;
  patientName: string;
  parameterName: string;
  value: string;
}

export interface ICollectionCreatedPayload {
  collectionId: string;
  labId: string;
  requestNumber: string;
  patientName: string;
  preferredDate: string;
  timeSlot: string;
}

export interface ICollectionAssignedPayload {
  collectionId: string;
  labId: string;
  requestNumber: string;
  phlebotomistId: string;
  phlebotomistName: string;
}

export interface ICollectionStatusUpdatedPayload {
  collectionId: string;
  labId: string;
  requestNumber: string;
  previousStatus: CollectionStatus;
  newStatus: CollectionStatus;
}

export interface IPaymentRecordedPayload {
  invoiceId: string;
  labId: string;
  invoiceNumber: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  paidAt: string;
}

/** What each event carries. Unknown: the app does not read it. */
export interface EventPayloads {
  [RealtimeChannelEnum.REPORT_CREATED]: unknown;
  [RealtimeChannelEnum.REPORT_FINALIZED]: IReportFinalizedPayload;
  [RealtimeChannelEnum.REPORT_AMENDED]: unknown;
  [RealtimeChannelEnum.COLLECTION_CREATED]: ICollectionCreatedPayload;
  [RealtimeChannelEnum.COLLECTION_ASSIGNED]: ICollectionAssignedPayload;
  [RealtimeChannelEnum.COLLECTION_STATUS_UPDATED]: ICollectionStatusUpdatedPayload;
  [RealtimeChannelEnum.ALERT_CRITICAL_VALUE]: ICriticalAlertPayload;
  [RealtimeChannelEnum.BILLING_PAYMENT_RECORDED]: IPaymentRecordedPayload;
  [RealtimeChannelEnum.SUBSCRIPTION_ACTIVATED]: unknown;
  [RealtimeChannelEnum.SUBSCRIPTION_UPDATED]: unknown;
  [RealtimeChannelEnum.SUBSCRIPTION_LOCKED]: unknown;
}

export interface EventMessage<E extends RealtimeChannelEnum = RealtimeChannelEnum> {
  channels: string[];
  event: E;
  timestamp: string;
  traceId: string;
  payload: EventPayloads[E];
}

/** One event in words a lab worker understands. */
export interface ActivityMessage {
  tone: 'critical' | 'success' | 'info';
  title: string;
  detail?: string;
  /** The page about it. */
  href?: string;
}
