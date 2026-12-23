/** Page check report (scripts/page_audit.py → page_audit.json) */
export interface AuditData {
  summary: string;
  issues: { type: string; confidence: string; message: string }[];
  pages: { scan: number; printed: string | null; kind: string; source: string; blank: boolean }[];
}

/** The page check report as readable text (the _audit.txt download). */
export function buildAuditText(bookFilename: string, data: AuditData): string {
  const lines: string[] = [];
  lines.push(`Page Audit Report: ${bookFilename}`);
  lines.push('='.repeat(40));
  lines.push('');
  lines.push(`Summary: ${data.summary}`);
  lines.push('');
  lines.push(`Issues (${data.issues.length}):`);
  for (const issue of data.issues) {
    const tag = issue.confidence === 'high' ? 'HIGH' : 'LOW';
    const prefix = issue.type === 'info' ? 'INFO' : tag;
    lines.push(`  [${prefix}] ${issue.message}`);
  }

  if (data.pages && data.pages.length > 0) {
    lines.push('');
    lines.push('Page mapping:');
    for (const p of data.pages) {
      const printed = p.printed ?? '(unnumbered)';
      const flags: string[] = [];
      if (p.blank) flags.push('blank');
      if (p.source === 'inferred') flags.push('inferred');
      const suffix = flags.length > 0 ? `  [${flags.join(', ')}]` : '';
      lines.push(`  Scan ${String(p.scan).padStart(4)} → ${printed}${suffix}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

/** Save text as a file in the browser. */
export function saveTextFile(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/plain; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => { document.body.removeChild(link); URL.revokeObjectURL(url); }, 300);
}
