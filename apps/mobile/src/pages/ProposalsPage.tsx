import { useEffect, useState } from "react";
import { getAllProposals } from "../services/api";
import type { Proposal } from "../services/api";

const statusColor = (status: string): string => {
  if (status === "won") return "status-won";
  if (status === "sent") return "status-sent";
  if (status === "dismissed") return "status-dismissed";
  return "status-pending";
};

export function ProposalsPage(): JSX.Element {
  const [rows, setRows] = useState<Proposal[]>([]);

  useEffect(() => {
    getAllProposals().then(setRows).catch(() => undefined);
  }, []);

  return (
    <section className="screen-wrap">
      <h2 className="section-title">Proposal History</h2>
      <div className="history-container">
        {rows.map((proposal) => (
          <div key={proposal.id} className="history-item">
            <span className={`status-dot ${statusColor(proposal.status)}`} />
            <div className="history-main">
              <h4>{proposal.title ?? proposal.job_id}</h4>
              <p>{proposal.status.toUpperCase()}</p>
            </div>
            <div className="history-score mono">{proposal.match_score ?? 0}</div>
          </div>
        ))}
        {!rows.length ? <div className="empty">No proposals yet</div> : null}
      </div>
    </section>
  );
}
