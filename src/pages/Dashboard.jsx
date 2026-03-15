import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import UploadPanel from "../components/UploadPanel";
import ResultPanel from "../components/ResultPanel";

function Dashboard() {
  const DASHBOARD_STATE_KEY = "dashboardAnalysisState";

  const dataUrlToFile = async (dataUrl, filename) => {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const safeName = filename && filename.trim() ? filename : "restored-image.png";
    return new File([blob], safeName, { type: blob.type || "image/png" });
  };

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFilename, setSelectedFilename] = useState("");
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [dashboardStateReady, setDashboardStateReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return localStorage.getItem("sidebarOpen") === "true";
  });

  useEffect(() => {
    localStorage.setItem("sidebarOpen", String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => {
    const restoreDashboardState = async () => {
      try {
        const savedRaw = localStorage.getItem(DASHBOARD_STATE_KEY);
        if (!savedRaw) return;

        const saved = JSON.parse(savedRaw);
        const restoredPreview = saved.preview || null;
        const restoredFilename = saved.selectedFilename || "";

        setPreview(restoredPreview);
        setResult(saved.result || null);
        setSelectedFilename(restoredFilename);

        // Restore a File object so "Run Analysis" remains enabled after tab switches.
        if (restoredPreview && restoredPreview.startsWith("data:")) {
          const restoredFile = await dataUrlToFile(restoredPreview, restoredFilename);
          setSelectedFile(restoredFile);
        }
      } catch {
        localStorage.removeItem(DASHBOARD_STATE_KEY);
      } finally {
        setDashboardStateReady(true);
      }
    };

    restoreDashboardState();
  }, []);

  useEffect(() => {
    if (!dashboardStateReady) return;

    const snapshot = {
      preview,
      result,
      selectedFilename,
    };
    localStorage.setItem(DASHBOARD_STATE_KEY, JSON.stringify(snapshot));
  }, [dashboardStateReady, preview, result, selectedFilename]);

  const clearAnalysisFields = () => {
    setSelectedFile(null);
    setSelectedFilename("");
    setPreview(null);
    setResult(null);
    setError(null);
    setLoading(false);
    localStorage.removeItem(DASHBOARD_STATE_KEY);
  };

  return (
    <div className="layout">

      <Sidebar sidebarOpen={sidebarOpen} />

      <main className="main-content">

        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="New Analysis"
        />

        <div className="dashboard-grid">

          <UploadPanel
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            setSelectedFilename={setSelectedFilename}
            preview={preview}
            setPreview={setPreview}
            loading={loading}
            setLoading={setLoading}
            setResult={setResult}
            error={error}
            setError={setError}
          />

          <ResultPanel
            result={result}
            error={error}
            filename={selectedFile ? selectedFile.name : selectedFilename}
            onClear={clearAnalysisFields}
          />

        </div>

      </main>
    </div>
  );
}

export default Dashboard;