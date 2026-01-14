import { useEffect, useRef, useState } from "react";

import "./App.css";
import { ChatPage } from "./pages/ChatPage";
import { DocumentsPage } from "./pages/DocumentsPage";
import { StatsPage } from "./pages/StatsPage";
import { API_BASE_URL } from "./services/apiClient";
import { getStats } from "./services/statsService";

function App() {
  const [status, setStatus] = useState("Ready.");
  const [showDocuments, setShowDocuments] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const focusChatInputRef = useRef<() => void>(() => {});
  const [docCount, setDocCount] = useState<number | null>(null);
  const [statsSummary, setStatsSummary] = useState({
    totalQuestions: "—",
    totalSources: "—",
    avgTime: "—",
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        focusChatInputRef.current();
      }
      if (isMeta && event.key === "/") {
        event.preventDefault();
        setSidebarHidden((current) => !current);
      }
      if (event.key === "Escape") {
        setShowDocuments(false);
        setShowStats(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await getStats();
        const stats = response.stats ?? {};
        const totalDocs = typeof stats.total_documents === "number" ? stats.total_documents : null;
        setDocCount(totalDocs);
        setStatsSummary({
          totalQuestions: "—",
          totalSources:
            stats.sources ? String(Object.keys(stats.sources).length) : "—",
          avgTime:
            typeof stats.average_document_length === "number"
              ? `${stats.average_document_length}`
              : "—",
        });
      } catch (error) {
        setDocCount(null);
      }
    };
    loadStats();
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div>
            <img
              src={new URL("./assets/Ragbot.png", import.meta.url).href}
              className="brand-title"
              alt="RagBot"
            />
            <p className="status">Backend: {API_BASE_URL}</p>
            <p className="status">{status}</p>
          </div>
        </div>
        <div className="header-stats">
          <span className="badge">
            Documents: {docCount ?? "—"}
          </span>
          <span className="badge">Secure & Private</span>
        </div>
        <div className="header-actions">
          <button className="secondary" onClick={() => setShowDocuments(true)}>
            Manage Documents
          </button>
          <button className="secondary" onClick={() => setShowStats(true)}>
            View Stats
          </button>
        </div>
      </header>
      <main className={`content single ${sidebarHidden ? "no-sidebar" : ""}`}>
        <section className="chat-panel">
          <ChatPage onStatus={setStatus} onRegisterFocus={focusChatInputRef} />
        </section>
        <aside className="sidebar">
          <div className="panel">
            <h3>Upload Documents</h3>
            <p className="status">Add new files or text entries.</p>
            <div className="actions">
              <button
                className="primary"
                onClick={() => setShowDocuments(true)}
              >
                Upload PDF
              </button>
              <button className="secondary" onClick={() => setShowDocuments(true)}>
                Add Text
              </button>
            </div>
          </div>
          <div className="panel">
            <h3>Manage Documents</h3>
            <div className="actions">
              <button
                className="secondary"
                onClick={() => setShowDocuments(true)}
              >
                View Documents
              </button>
              <button
                className="secondary"
                onClick={() => setStatus("History cleared.")}
              >
                Clear History
              </button>
            </div>
          </div>
          <div className="panel">
            <h3>Statistics</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-number">{statsSummary.totalQuestions}</span>
                <span className="stat-label">Questions</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{statsSummary.totalSources}</span>
                <span className="stat-label">Sources</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{statsSummary.avgTime}</span>
                <span className="stat-label">Avg. Time</span>
              </div>
            </div>
            <button className="secondary" onClick={() => setShowStats(true)}>
              View Stats & Health
            </button>
          </div>
          <div className="panel">
            <h3>History</h3>
            <p className="status">No previous conversations.</p>
          </div>
          <div className="panel">
            <h3>Information</h3>
            <div className="info-card">
              <strong>Secure Data</strong>
              <span>Processed securely and privately.</span>
            </div>
            <div className="info-card">
              <strong>Advanced AI</strong>
              <span>Powered by ChromaDB + LLMs.</span>
            </div>
            <div className="info-card">
              <strong>Semantic Search</strong>
              <span>Find relevant information quickly.</span>
            </div>
          </div>
          <div className="panel">
            <h3>Shortcuts</h3>
            <ul>
              <li>
                <kbd>Ctrl</kbd> + <kbd>K</kbd> focus input
              </li>
              <li>
                <kbd>Ctrl</kbd> + <kbd>/</kbd> toggle sidebar
              </li>
              <li>
                <kbd>Esc</kbd> close modals
              </li>
            </ul>
          </div>
        </aside>
      </main>

      {showDocuments ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <h2>Document Manager</h2>
              <button
                className="secondary"
                onClick={() => setShowDocuments(false)}
              >
                Close
              </button>
            </div>
            <DocumentsPage onStatus={setStatus} />
          </div>
        </div>
      ) : null}

      {showStats ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <h2>Stats & Health</h2>
              <button
                className="secondary"
                onClick={() => setShowStats(false)}
              >
                Close
              </button>
            </div>
            <StatsPage onStatus={setStatus} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
