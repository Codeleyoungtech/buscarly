import { IonApp } from "@ionic/react";
import { useMemo, useState } from "react";
import { DashboardPage } from "./pages/DashboardPage";
import { ProposalsPage } from "./pages/ProposalsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { JobDetailPage } from "./pages/JobDetailPage";
import { OnboardingPage } from "./pages/OnboardingPage";

type AppScreen = "dashboard" | "job" | "history" | "analytics" | "settings" | "onboarding";

const TABS: Array<{ id: AppScreen; label: string; icon: string }> = [
  { id: "dashboard", label: "Home", icon: "home" },
  { id: "job", label: "Review", icon: "description" },
  { id: "history", label: "History", icon: "history" },
  { id: "analytics", label: "Stats", icon: "monitoring" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "onboarding", label: "Profile", icon: "badge" }
];

export default function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState<AppScreen>("dashboard");

  const content = useMemo(() => {
    if (activeTab === "dashboard") return <DashboardPage />;
    if (activeTab === "job") return <JobDetailPage />;
    if (activeTab === "history") return <ProposalsPage />;
    if (activeTab === "analytics") return <AnalyticsPage />;
    if (activeTab === "onboarding") return <OnboardingPage />;
    return <SettingsPage />;
  }, [activeTab]);

  return (
    <IonApp>
      <div className="mobile-frame">
        <header className="topbar">
          <div className="topbar-left">
            <span className="material-symbols-outlined topbar-icon">analytics</span>
            <div>
              <h1>ProspectAI</h1>
              <p>Freelance Intelligence Agent</p>
            </div>
          </div>
          <div className="live-pill">
            <span className="dot-live" />
            <span>SYSTEM LIVE</span>
          </div>
        </header>

        <main className="app-body">{content}</main>

        <nav className="bottom-nav">
          {TABS.map((tab) => (
            <button key={tab.id} className={activeTab === tab.id ? "tab active" : "tab"} onClick={() => setActiveTab(tab.id)}>
              <span className="material-symbols-outlined">{tab.icon}</span>
              <small>{tab.label}</small>
            </button>
          ))}
        </nav>
      </div>
    </IonApp>
  );
}
