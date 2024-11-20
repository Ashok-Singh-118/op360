import React, { useState } from "react";
import { FileUpload } from "primereact/fileupload";
import { Button } from "primereact/button";
import axios from "axios";

const FileUploadComponent = () => {
  const [file, setFile] = useState(null);
  const [showUpload, setShowUpload] = useState(true); // State to control the visibility of the upload component

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      console.log(selectedFile.name); // Print file name to console

      // Read the file as a byte array (ArrayBuffer)
      const reader = new FileReader();
      reader.onload = function (event) {
        const arrayBuffer = event.target.result;
        const byteArray = new Uint8Array(arrayBuffer); // Convert ArrayBuffer to Uint8Array (byte array)
        console.log(byteArray); // Print the byte array to console
      };
      reader.readAsArrayBuffer(selectedFile); // Read the file as an array buffer
      setShowUpload(false); // Hide the upload component after file is selected
    }
  };

  const handleDownload = () => {
    if (file) {
      const url = URL.createObjectURL(file); // Create a URL for the file
      const a = document.createElement("a"); // Create a temporary anchor tag
      a.href = url;
      a.download = file.name; // Set the filename for download
      a.click(); // Programmatically click the anchor tag to trigger download
      URL.revokeObjectURL(url); // Clean up the URL object
    }
  };

  const handleRemoveFile = () => {
    setFile(null); // Remove the file from state
    setShowUpload(true); // Show the upload component again
  };

  const styles = {
    container: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "20px",
      border: "2px solid #f0f0f0",
      borderRadius: "8px",
      boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
      maxWidth: "300px",
      margin: "0 auto",
    },
    uploadButtonContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    },
    uploadLabel: {
      fontSize: "16px",
      fontWeight: "bold",
      cursor: "pointer",
      color: "#007bff",
      backgroundColor: "#f8f9fa",
      padding: "10px 20px",
      borderRadius: "4px",
      border: "1px solid #ddd",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
    },
    fileInput: {
      display: "none",
    },
    fileInfoContainer: {
      textAlign: "center",
      marginTop: "20px",
    },
    fileName: {
      fontWeight: "bold",
    },
    downloadButton: {
      backgroundColor: "#28a745",
      color: "white",
      padding: "8px 16px",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      fontSize: "14px",
      marginTop: "10px",
    },
    downloadButtonHover: {
      backgroundColor: "#218838",
    },
    removeButton: {
      backgroundColor: "transparent",
      border: "none",
      color: "red",
      fontSize: "20px",
      cursor: "pointer",
      marginTop: "10px",
    },
    removeButtonHover: {
      color: "#dc3545",
    },
  };

  return (
    <div style={styles.container}>
      {showUpload && (
        <div style={styles.uploadButtonContainer}>
          <label htmlFor="file-upload" style={styles.uploadLabel}>
            <i className="fas fa-upload"></i> Upload File
          </label>
          <input
            type="file"
            id="file-upload"
            onChange={handleFileChange}
            accept="*/*"
            style={styles.fileInput}
          />
        </div>
      )}

      {file && !showUpload && (
        <div style={styles.fileInfoContainer}>
          <p>
            Selected File: <span style={styles.fileName}>{file.name}</span>
          </p>
          <button
            onClick={handleDownload}
            style={styles.downloadButton}
            onMouseOver={(e) =>
              (e.target.style.backgroundColor =
                styles.downloadButtonHover.backgroundColor)
            }
            onMouseOut={(e) =>
              (e.target.style.backgroundColor =
                styles.downloadButton.backgroundColor)
            }
          >
            Download File
          </button>
          <button
            onClick={handleRemoveFile}
            style={styles.removeButton}
            onMouseOver={(e) =>
              (e.target.style.color = styles.removeButtonHover.color)
            }
            onMouseOut={(e) =>
              (e.target.style.color = styles.removeButton.color)
            }
          >
            <i className="fas fa-times-circle"></i>{" "}
            {/* Font Awesome cross icon */}
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUploadComponent;
