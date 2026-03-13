import { useEffect, useState } from "react";
import { dismissProposal, getPendingProposals, sendProposal } from "../services/api";
import type { Proposal } from "../services/api";

export function JobDetailPage(): JSX.Element {
  const [proposal, setProposal] = useState<Proposal | null>(null);

  async function refresh(): Promise<void> {
    const pending = await getPendingProposals();
    setProposal(pending[0] ?? null);
  }

  useEffect(() => {
    void refresh();
  }, []);

  if (!proposal) return <section className="screen-wrap"><div className="empty">No pending proposal.</div></section>;

  return (
    <section className="screen-wrap">
      <h2 className="section-title">Job Detail & Proposal</h2>
      <div className="detail-card">
        <h3>{proposal.title ?? proposal.job_id}</h3>
        <p>Verified Client · Score {proposal.match_score ?? 0} · ${proposal.budget ?? 0}</p>
      </div>
      <div className="detail-card">
        <h4>Why this matched</h4>
        <div className="signal-grid">
          <div>Skill Match +35</div>
          <div>Budget +20</div>
          <div>Payment Verified +20</div>
          <div>Recency +15</div>
        </div>
      </div>
      <div className="detail-card">
        <h4>Generated Proposal</h4>
        <p>{proposal.content}</p>
      </div>
      <div className="action-row">
        <button onClick={() => void sendProposal(proposal.id).then(refresh)}>Send Now</button>
        <button className="ghost" onClick={() => void dismissProposal(proposal.id).then(refresh)}>Dismiss</button>
      </div>
    </section>
  );
}
