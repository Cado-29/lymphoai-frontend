import { useEffect, useState } from "react";
import { saveAnalysis } from "../services/api";

function ResultPanel({ result, error, filename, onClear }) {
  const [caseId, setCaseId] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [savedForCurrentResult, setSavedForCurrentResult] = useState(false);

  const decimals = parseInt(localStorage.getItem("precisionDecimals") ?? "2", 10);

  const fmt = (val) => (typeof val === "number" ? val.toFixed(decimals) : val);

  const getProbs = (res) => {
    if (!res) return { real: 0, fake: 0 };
    if (res.details) return { real: res.details.real_prob, fake: res.details.fake_prob };
    if (res.probabilities) return { real: res.probabilities.real, fake: res.probabilities.fake };
    return { real: 0, fake: 0 };
  };

  const probs = getProbs(result);

  useEffect(() => {
    setSavedForCurrentResult(false);
    setSaveSuccess("");
    setSaveError("");
  }, [result]);

  const onSaveHistory = async () => {
    if (!result) return;
    if (!caseId.trim()) {
      setSaveError("Case ID is required.");
      return;
    }

    setSaveLoading(true);
    setSaveError("");
    setSaveSuccess("");

    try {
      await saveAnalysis({
        caseId: caseId.trim(),
        filename: filename || "",
        prediction: result.prediction,
        confidence: result.confidence,
        realProb: probs.real,
        fakeProb: probs.fake,
      });

      setSaveSuccess("Saved to history.");
      setSavedForCurrentResult(true);
    } catch (err) {
      setSaveError(err.message || "Failed to save history.");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="panel result-panel">
      <div className="panel-header">
        <h2>Diagnostic Report</h2>
      </div>

      {error && (
        <div className="error-toast">{error}</div>
      )}

      {!result ? (
        <div className="empty-state">
          <p>Awaiting analysis data...</p>
        </div>
      ) : (
        <div className="report-content">

          {/* Primary Classification */}
          <div className={`classification-banner ${result.prediction.toLowerCase()}`}>
            <span className="label">Classification</span>
            <span className="value">
              {result.prediction === "Fake" ? "SYNTHETIC" : "AUTHENTIC TISSUE"}
            </span>
          </div>

          {/* Confidence Metric */}
          <div className="metric-box">
            <div className="metric-header">
              <span>Model Confidence</span>
              <span className="metric-value">{fmt(result.confidence)}%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${result.confidence}%` }}
              ></div>
            </div>
          </div>

          {/* Probability Breakdown Table */}
          <div className="data-table">
            <div className="table-row header">
              <span>Class</span>
              <span>Probability</span>
            </div>
            <div className="table-row">
              <span className="dot real"></span> Authentic
              <span className="mono">{fmt(probs.real)}%</span>
            </div>
            <div className="table-row">
              <span className="dot fake"></span> Synthetic
              <span className="mono">{fmt(probs.fake)}%</span>
            </div>
          </div>

          <div className="disclaimer">
            AI-assisted result. Verify with clinical protocols.
          </div>

          <div className="save-history-box">
            <input
              type="text"
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="case-id-input"
              placeholder="Case ID (required)"
              disabled={savedForCurrentResult}
            />
            <button
              type="button"
              className="btn btn-primary save-history-btn"
              onClick={onSaveHistory}
              disabled={saveLoading || savedForCurrentResult || !caseId.trim()}
            >
              {savedForCurrentResult ? "Saved" : saveLoading ? "Saving..." : "Save to History"}
            </button>
            <button
              type="button"
              className="btn btn-secondary save-history-btn"
              onClick={onClear}
              disabled={saveLoading}
            >
              Clear
            </button>
            {saveSuccess && <p className="save-success">{saveSuccess}</p>}
            {saveError && <p className="save-error">{saveError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultPanel;