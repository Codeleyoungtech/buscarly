import { useEffect, useState } from "react";
import type { Settings } from "../services/api";
import { getSettings, updateSettings } from "../services/api";

export function SettingsPage(): JSX.Element {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings).catch(() => undefined);
  }, []);

  if (!settings) return <section className="screen-wrap"><div className="empty">Loading settings...</div></section>;

  return (
    <section className="screen-wrap">
      <h2 className="section-title">Settings</h2>

      <div className="setting-group">
        <h4>AI Engine</h4>
        <label>Active model</label>
        <select value={settings.tonePreference} onChange={(e) => setSettings({ ...settings, tonePreference: e.target.value })}>
          <option value="conversational">Groq (Llama 3 70B)</option>
          <option value="formal">Gemini 1.5 Pro</option>
        </select>
      </div>

      <div className="setting-group">
        <h4>Automation</h4>
        <label>Daily Connect Budget</label>
        <input
          type="number"
          value={settings.dailyConnectBudget}
          onChange={(e) => setSettings({ ...settings, dailyConnectBudget: Number(e.target.value) })}
        />

        <label>Minimum Budget</label>
        <input type="number" value={settings.minBudget} onChange={(e) => setSettings({ ...settings, minBudget: Number(e.target.value) })} />
      </div>

      <button
        onClick={() =>
          void updateSettings(settings).then((next) => {
            setSettings(next);
            setSaved(true);
            setTimeout(() => setSaved(false), 1200);
          })
        }
      >
        Save Settings
      </button>
      {saved ? <p className="saved">Saved</p> : null}
    </section>
  );
}
