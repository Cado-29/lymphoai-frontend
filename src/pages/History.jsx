import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { clearAnalysisHistory, deleteAnalysisHistoryItem, getAnalysisHistory } from "../services/api";

function History() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return localStorage.getItem("sidebarOpen") === "true";
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setHistoryError("");
      try {
        const records = await getAnalysisHistory();
        setHistory(Array.isArray(records) ? records : []);
      } catch (err) {
        setHistoryError(err.message || "Failed to load history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  useEffect(() => {
    localStorage.setItem("sidebarOpen", String(sidebarOpen));
  }, [sidebarOpen]);

  const clearHistory = async () => {
    try {
      await clearAnalysisHistory();
      setHistory([]);
    } catch (err) {
      setHistoryError(err.message || "Failed to clear history.");
    }
  };

  const deleteOneHistory = async (id) => {
    if (!id) return;
    try {
      await deleteAnalysisHistoryItem(id);
      setHistory((prev) => prev.filter((entry) => entry.id !== id));
    } catch (err) {
      setHistoryError(err.message || "Failed to delete history item.");
    }
  };

  return (
    <div className="layout">
      <Sidebar sidebarOpen={sidebarOpen} />

      <main className="main-content">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Analysis History"
        />

        <div className="page-content">

          <div className="page-toolbar">
            <span className="record-count">
              {loading ? "Loading records..." : `${history.length} record${history.length !== 1 ? "s" : ""}`}
            </span>
            {history.length > 0 && (
              <button className="btn-history-delete" onClick={clearHistory}>
                Clear History
              </button>
            )}
          </div>

          {historyError && <div className="error-toast">{historyError}</div>}

          {!loading && history.length === 0 ? (
            <div className="empty-page-state">
              <span className="empty-icon">🗂</span>
              <p>No analysis records yet.</p>
              <p>Run an analysis from the dashboard and save it to see results here.</p>
            </div>
          ) : !loading ? (
            <div className="history-table">
              <div className="history-row history-header">
                <span>#</span>
                <span>Case ID</span>
                <span>File</span>
                <span>Result</span>
                <span>Confidence</span>
                <span>Date</span>
                <span>Action</span>
              </div>
              {history.map((entry, i) => (
                <div className="history-row" key={entry.id || i}>
                  <span className="row-num">{history.length - i}</span>
                  <span className="row-caseid">{entry.caseId || "-"}</span>
                  <span className="row-filename" title={entry.filename}>
                    {entry.filename}
                  </span>
                  <span className={`row-badge ${entry.prediction.toLowerCase()}`}>
                    {entry.prediction === "Fake" ? "SYNTHETIC" : "AUTHENTIC"}
                  </span>
                  <span className="row-confidence">{entry.confidence}%</span>
                  <span className="row-date">
                    {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ""}
                  </span>
                  <span>
                    <button
                      type="button"
                      className="btn-history-delete"
                      onClick={() => deleteOneHistory(entry.id)}
                      disabled={!entry.id}
                    >
                      Delete
                    </button>
                  </span>
                </div>
              ))}
            </div>
          ) : null}

        </div>
      </main>
    </div>
  );
}

export default History;
