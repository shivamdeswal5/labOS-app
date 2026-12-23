/** Saves a report PDF through the browser's download, under the lab's usual file name. */
export function saveReportPdf(pdf: Blob, reportNumber: string): void {
  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `Report-${reportNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
