import { useEffect, useState } from "react";
import type { DashboardSummary, Proposal } from "../services/api";
import { getPendingProposals, getSummary } from "../services/api";

export function DashboardPage(): JSX.Element {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [jobs, setJobs] = useState<Proposal[]>([]);

  useEffect(() => {
    Promise.all([getSummary(), getPendingProposals()])
      .then(([s, p]) => {
        setSummary(s);
        setJobs(p.slice(0, 4));
      })
      .catch(() => undefined);
  }, []);

  return (
    <section className="screen-wrap">
      <div className="stats-strip mono">
        <span><b>{summary?.jobsScanned ?? 0}</b> scanned</span>
        <span><b>{summary?.proposalsPending ?? 0}</b> ready</span>
        <span><b>{summary?.proposalsSent ?? 0}</b> sent</span>
      </div>

      <div className="title-row">
        <span className="title-dot" />
        <h2>Top Matches Today</h2>
      </div>

      <div className="stack">
        {jobs.map((job) => (
          <article key={job.id} className="match-card">
            <div className="match-card-head">
              <div>
                <span className="chip">High Quality</span>
                <h3>{job.title ?? job.job_id}</h3>
              </div>
              <div className="score-circle mono">{job.match_score ?? 0}</div>
            </div>
            <p>{job.content.slice(0, 130)}...</p>
            <div className="match-card-foot">
              <span className="mono">${job.budget ?? 0}</span>
              <button>View Match</button>
            </div>
          </article>
        ))}
        {!jobs.length ? <div className="empty">No matches yet</div> : null}
      </div>
    </section>
  );
}
