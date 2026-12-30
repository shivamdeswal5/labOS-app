import type { OutsourcedTestFilter } from '@/features/referrals/list-outsourced-tests/list-outsourced-tests.interface';
import { listOutsourcedTests } from '@/features/referrals/list-outsourced-tests/list-outsourced-tests.service';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatDateTime, todayInIndia } from '@/lib/formatters';
import { fetchAllPages } from '@/lib/page';
import { SEND_OUT_GROUPS } from '../../send-outs.formatter';

/** For checking the bills of the other labs. */
export async function exportSendOuts(filter: OutsourcedTestFilter) {
  const tests = await fetchAllPages((page) => listOutsourcedTests(filter, page));
  exportToCsv({
    filename: `tests-sent-out-${todayInIndia()}`,
    headers: ['Report', 'Patient', 'Test', 'Sent to', 'Taken by', 'Tracking number', 'Status', 'Cost (INR)', 'Sent on', 'Notes'],
    rows: tests.map((test) => [
      test.reportNumber,
      test.patientName,
      test.testName,
      test.referenceLabName,
      test.courierName,
      test.courierTrackingNumber,
      SEND_OUT_GROUPS.find(({ status }) => status === test.status)?.title,
      test.cost,
      test.sentAt && formatDateTime(test.sentAt),
      test.notes,
    ]),
  });
}
