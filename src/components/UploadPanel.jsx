import { predictImage } from "../services/api";

function UploadPanel({
  selectedFile,
  setSelectedFile,
  setSelectedFilename,
  preview,
  setPreview,
  loading,
  setLoading,
  setResult,
  setError,
  error,
}) {
  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setSelectedFilename(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);

    setResult(null);
    setError(null);
  };

  const onUpload = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);

    try {
      const data = await predictImage(selectedFile);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to communicate with the analysis server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel upload-panel">
      <div className="panel-header">
        <h2>Histology Input</h2>
        <span className="badge-status">Ready</span>
      </div>

      <div className="image-stage">
        {preview ? (
          <img src={preview} alt="Histology Slide" className="slide-image" />
        ) : (
          <div className="drop-zone">
            <span className="drop-icon">⏏</span>
            <p>Load Slide Image</p>
          </div>
        )}
      </div>

      <div className="controls">
        <input
          type="file"
          id="file-upload"
          onChange={onFileChange}
          accept="image/*"
          hidden
        />
        <label htmlFor="file-upload" className="btn btn-secondary">
          {selectedFile ? "Replace File" : "Select File"}
        </label>

        <button
          className="btn btn-primary"
          onClick={onUpload}
          disabled={!selectedFile || loading}
        >
          {loading ? "Processing..." : "Run Analysis"}
        </button>
      </div>

      {error && <div className="error-toast">{error}</div>}
    </div>
  );
}

export default UploadPanel;
