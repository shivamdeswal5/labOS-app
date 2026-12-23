import { COLLECTION_STATUS_LABELS } from '@/lib/collection-labels';
import { formatCurrency, formatDate } from '@/lib/formatters';
import {
  RealtimeChannelEnum,
  type ActivityMessage,
  type EventMessage,
  type ICollectionAssignedPayload,
  type ICollectionCreatedPayload,
  type ICollectionStatusUpdatedPayload,
  type ICriticalAlertPayload,
  type IPaymentRecordedPayload,
  type IReportFinalizedPayload,
} from './realtime.interface';

/** Puts a live event into words, for the pop-up and the activity list. */
export function describeEvent({ event, payload }: EventMessage): ActivityMessage {
  switch (event) {
    case RealtimeChannelEnum.ALERT_CRITICAL_VALUE: {
      const { parameterName, value, patientName, reportId } = payload as ICriticalAlertPayload;
      return {
        tone: 'critical',
        title: 'Critical result',
        detail: `${parameterName}: ${value} (${patientName})`,
        href: `/reports/${reportId}/entry`,
      };
    }
    case RealtimeChannelEnum.REPORT_FINALIZED: {
      const { reportNumber, reportId } = payload as IReportFinalizedPayload;
      return { tone: 'success', title: 'Report signed', detail: reportNumber, href: `/reports/${reportId}/preview` };
    }
    case RealtimeChannelEnum.REPORT_CREATED:
      return { tone: 'info', title: 'Sample registered', href: '/accessions' };
    case RealtimeChannelEnum.REPORT_AMENDED:
      return { tone: 'info', title: 'Report corrected', href: '/accessions' };
    case RealtimeChannelEnum.COLLECTION_CREATED: {
      const { patientName, preferredDate, timeSlot, collectionId } = payload as ICollectionCreatedPayload;
      return {
        tone: 'info',
        title: 'Home collection booked',
        detail: `${patientName}, ${formatDate(preferredDate)}, ${timeSlot}`,
        href: `/collections?booking=${collectionId}`,
      };
    }
    case RealtimeChannelEnum.COLLECTION_ASSIGNED: {
      const { requestNumber, phlebotomistName, collectionId } = payload as ICollectionAssignedPayload;
      return {
        tone: 'info',
        title: 'Home collection assigned',
        detail: `${requestNumber}: ${phlebotomistName}`,
        href: `/collections?booking=${collectionId}`,
      };
    }
    case RealtimeChannelEnum.COLLECTION_STATUS_UPDATED: {
      const { requestNumber, newStatus, collectionId } = payload as ICollectionStatusUpdatedPayload;
      return {
        tone: 'info',
        title: 'Home collection updated',
        detail: `${requestNumber}: ${COLLECTION_STATUS_LABELS[newStatus] ?? newStatus}`,
        href: `/collections?booking=${collectionId}`,
      };
    }
    case RealtimeChannelEnum.BILLING_PAYMENT_RECORDED: {
      const { invoiceNumber, amount } = payload as IPaymentRecordedPayload;
      return { tone: 'success', title: 'Payment recorded', detail: `${invoiceNumber}: ${formatCurrency(amount)}`, href: '/billing' };
    }
    case RealtimeChannelEnum.SUBSCRIPTION_ACTIVATED:
      return { tone: 'success', title: 'Your plan is active' };
    case RealtimeChannelEnum.SUBSCRIPTION_LOCKED:
      return { tone: 'critical', title: 'Your plan has ended', detail: 'New samples cannot be registered.' };
    default:
      return { tone: 'info', title: 'Your plan was updated' };
  }
}
