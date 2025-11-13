import React, { useState } from "react";
import "./styles/index.css";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first!");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:3001/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setMessage(data.message || "Upload complete!");
    } catch (err) {
      console.error(err);
      setMessage("Error uploading file");
    } finally {
      setLoading(false);
      setFile(null);
    }
  };

  return (
    <div className="app-container">
      <h1>Data Redundancy Removal App</h1>
      <p style={{ color: message.includes('Duplicate') ? 'red' : 'green' }}>Upload images or text files to detect duplicates efficiently.</p>
      


      <div className="upload-section">
        <input
          type="file"
          onChange={handleFileChange}
          accept="image/*,.txt,.pdf,.docx"
        />
        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {message && <div className="message-box">{message}</div>}
    </div>
  );
}

export default App;
