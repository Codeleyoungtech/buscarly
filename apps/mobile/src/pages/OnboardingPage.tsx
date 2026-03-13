import { useState } from "react";

export function OnboardingPage(): JSX.Element {
  const [skills, setSkills] = useState("React Native, TypeScript, GraphQL, Python");
  const [budget, setBudget] = useState(2500);

  return (
    <section className="screen-wrap">
      <h2 className="section-title">Build Your Profile</h2>
      <p className="step">Step 2 of 3 · 66% COMPLETE</p>

      <label>Skills</label>
      <textarea value={skills} onChange={(e) => setSkills(e.target.value)} rows={4} />

      <label>Minimum Budget: ${budget}+</label>
      <input type="range" min={500} max={10000} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />

      <label>Tone Preference</label>
      <select>
        <option>Conversational</option>
        <option>Formal</option>
        <option>Bold</option>
      </select>

      <button>Continue</button>
    </section>
  );
}
