import React, { useState } from "react";
import "./Exc.css"; // External CSS

export default function WordTools() {
  const [file, setFile] = useState(null);
  const [convertedType, setConvertedType] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState("");

  const converters = [
    { id: "pdf", title: "Word to PDF", desc: "Convert .doc or .docx file to PDF.", color: "#e74c3c" },
    { id: "text", title: "Word to Text", desc: "Extract plain text from Word document.", color: "#27ae60" },
    { id: "excel", title: "Word to Excel", desc: "Convert table data from Word to Excel.", color: "#f39c12" },
    { id: "html", title: "Word to HTML", desc: "Convert Word document to HTML format.", color: "#8e44ad" },
  ];

  const handleCardClick = (format) => {
    setSelectedFormat(format);
    document.getElementById("wordFileInput").click();
  };

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile || !selectedFormat) return;

    setFile(selectedFile);
    setPreviewUrl(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    let endpoint = "";
    if (selectedFormat === "pdf") endpoint = "to-pdf";
    else if (selectedFormat === "text") endpoint = "to-text";
    else if (selectedFormat === "excel") endpoint = "to-excel";
    else if (selectedFormat === "html") endpoint = "to-html";

    try {
      const res = await fetch(`http://localhost:5000/api/words/${endpoint}`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Conversion failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      setPreviewUrl(url);
      setConvertedType(selectedFormat);
      setShowModal(true);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      e.target.value = "";
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `converted.${convertedType}`;
    a.click();
  };

  return (
    <div className="word-tools-container">
      <h2 className="page-title">Word Converter</h2>

      <div className="card-container">
        {converters.map((item) => (
          <div
            key={item.id}
            className="converter-card"
            onClick={() => handleCardClick(item.id)}
          >
            <div className="card-icon" style={{ backgroundColor: item.color }}>
              {item.id.toUpperCase()}
            </div>
            <h3 className="card-title">{item.title}</h3>
            <p className="card-desc">{item.desc}</p>
          </div>
        ))}
      </div>

      <input
        id="wordFileInput"
        type="file"
        accept=".doc,.docx"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="close-btn" onClick={() => setShowModal(false)}>
              ✕
            </button>
            <h3>Converted File Preview</h3>

            {convertedType === "pdf" && (
              <iframe src={previewUrl} className="pdf-preview" title="PDF Preview" />
            )}

            {convertedType === "text" && (
              <iframe src={previewUrl} className="pdf-preview" title="Text Preview" />
            )}

            {convertedType === "html" && (
              <iframe src={previewUrl} className="pdf-preview" title="HTML Preview" />
            )}

            {!["pdf", "text", "html"].includes(convertedType) && (
              <p>
                Preview not supported.{" "}
                <a href={previewUrl} download>
                  Download File
                </a>
              </p>
            )}

            <div className="download-section">
              <button className="download-btn" onClick={handleDownload}>
                Download {convertedType.toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}









