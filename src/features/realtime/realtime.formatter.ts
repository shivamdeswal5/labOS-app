import { COLLECTION_STATUS_LABELS } from '@/lib/collection-labels';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { RealtimeChannelEnum, type ActivityMessage, type EventMessage, type EventPayloads } from './realtime.interface';

/** The words for each event. A new event does not compile until its words are written here. */
const DESCRIPTIONS: { [E in RealtimeChannelEnum]: (payload: EventPayloads[E]) => ActivityMessage } = {
  [RealtimeChannelEnum.ALERT_CRITICAL_VALUE]: ({ parameterName, value, patientName, reportId }) => ({
    tone: 'critical',
    title: 'Critical result',
    detail: `${parameterName}: ${value} (${patientName})`,
    href: `/reports/${reportId}/entry`,
  }),
  [RealtimeChannelEnum.REPORT_CREATED]: () => ({ tone: 'info', title: 'Sample registered', href: '/accessions' }),
  [RealtimeChannelEnum.REPORT_FINALIZED]: ({ reportNumber, reportId }) => ({
    tone: 'success',
    title: 'Report signed',
    detail: reportNumber,
    href: `/reports/${reportId}/preview`,
  }),
  [RealtimeChannelEnum.REPORT_AMENDED]: () => ({ tone: 'info', title: 'Report corrected', href: '/accessions' }),
  [RealtimeChannelEnum.COLLECTION_CREATED]: ({ patientName, preferredDate, timeSlot, collectionId }) => ({
    tone: 'info',
    title: 'Home collection booked',
    detail: `${patientName}, ${formatDate(preferredDate)}, ${timeSlot}`,
    href: `/collections?booking=${collectionId}`,
  }),
  [RealtimeChannelEnum.COLLECTION_ASSIGNED]: ({ requestNumber, phlebotomistName, collectionId }) => ({
    tone: 'info',
    title: 'Home collection assigned',
    detail: `${requestNumber}: ${phlebotomistName}`,
    href: `/collections?booking=${collectionId}`,
  }),
  [RealtimeChannelEnum.COLLECTION_STATUS_UPDATED]: ({ requestNumber, newStatus, collectionId }) => ({
    tone: 'info',
    title: 'Home collection updated',
    detail: `${requestNumber}: ${COLLECTION_STATUS_LABELS[newStatus] ?? newStatus}`,
    href: `/collections?booking=${collectionId}`,
  }),
  [RealtimeChannelEnum.BILLING_PAYMENT_RECORDED]: ({ invoiceNumber, amount }) => ({
    tone: 'success',
    title: 'Payment recorded',
    detail: `${invoiceNumber}: ${formatCurrency(amount)}`,
    href: '/billing',
  }),
  [RealtimeChannelEnum.SUBSCRIPTION_ACTIVATED]: () => ({ tone: 'success', title: 'Your plan is active' }),
  [RealtimeChannelEnum.SUBSCRIPTION_UPDATED]: () => ({ tone: 'info', title: 'Your plan was updated' }),
  [RealtimeChannelEnum.SUBSCRIPTION_LOCKED]: () => ({
    tone: 'critical',
    title: 'Your plan has ended',
    detail: 'New samples cannot be registered.',
  }),
};

/** Puts a live event into words, for the pop-up and the activity list. */
export const describeEvent = <E extends RealtimeChannelEnum>({ event, payload }: EventMessage<E>): ActivityMessage =>
  DESCRIPTIONS[event](payload);
