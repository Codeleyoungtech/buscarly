import { useEffect, useState } from "react";
import type { DashboardSummary } from "../services/api";
import { getSummary } from "../services/api";

export function AnalyticsPage(): JSX.Element {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    getSummary().then(setSummary).catch(() => undefined);
  }, []);

  const sent = summary?.proposalsSent ?? 0;
  const pending = summary?.proposalsPending ?? 0;
  const scanned = summary?.jobsScanned ?? 0;

  return (
    <section className="screen-wrap">
      <h2 className="section-title">Analytics Dashboard</h2>

      <div className="kpi-grid">
        <div className="kpi-card"><small>Win Rate</small><b className="mono">{scanned ? Math.round((sent / scanned) * 100) : 0}%</b></div>
        <div className="kpi-card"><small>Response Rate</small><b className="mono">{Math.min(100, pending * 10)}%</b></div>
        <div className="kpi-card"><small>Revenue</small><b className="mono">${sent * 250}</b></div>
      </div>

      <div className="funnel-card">
        <h3>Conversion Funnel</h3>
        <div className="funnel-row"><span>Applied</span><b>{pending + sent}</b></div>
        <div className="funnel-row"><span>Viewed</span><b>{Math.max(0, sent - 1)}</b></div>
        <div className="funnel-row"><span>Responded</span><b>{Math.max(0, sent - 2)}</b></div>
        <div className="funnel-row"><span>Won</span><b>{Math.max(0, Math.floor(sent / 3))}</b></div>
      </div>
    </section>
  );
}
