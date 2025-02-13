import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

const FileUploadComponent = ({ byteArray, onFileUpload }) => {
  const [file, setFile] = useState(null);
  const [showUpload, setShowUpload] = useState(true);

  useEffect(() => {
    if (!byteArray || file) return; // Prevent infinite loops

    let mimeType = "application/octet-stream"; // Default MIME type
    let fileName = "uploaded-file"; // Default file name

    if (byteArray[0] === 0x25 && byteArray[1] === 0x50) {
      mimeType = "application/pdf";
      fileName += ".pdf";
    } else if (byteArray[0] === 0x50 && byteArray[1] === 0x4b) {
      mimeType = "application/zip";
      fileName += ".zip";

      const byteString = String.fromCharCode(...byteArray);

      if (byteString.includes("word/document.xml")) {
        mimeType =
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        fileName = "uploaded-file.docx";
      } else if (byteString.includes("xl/workbook.xml")) {
        mimeType =
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        fileName = "uploaded-file.xlsx";
      }
    } else if (byteArray[0] === 0xd0 && byteArray[1] === 0xcf) {
      mimeType = "application/msword";
      fileName += ".doc";
    } else if (byteArray[0] === 0xff && byteArray[1] === 0xd8) {
      mimeType = "image/jpeg";
      fileName += ".jpg";
    } else if (byteArray[0] === 0x89 && byteArray[1] === 0x50) {
      mimeType = "image/png";
      fileName += ".png";
    }

    const blob = new Blob([new Uint8Array(byteArray)], { type: mimeType });
    const newFile = new File([blob], fileName, { type: mimeType });

    setFile(newFile); // ✅ This will only run once

    setShowUpload(false);
  }, [byteArray]); // ✅ Removed `file` from dependencies to prevent looping

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setShowUpload(false);

      const reader = new FileReader();
      reader.onload = (e) => {
        const arrayBuffer = e.target.result;
        const byteArray = Array.from(new Uint8Array(arrayBuffer));

        let mimeType = selectedFile.type || "application/octet-stream"; // Default MIME type
        let fileName = selectedFile.name;

        // Ensure proper extension for Excel files
        if (
          mimeType === "application/zip" ||
          mimeType === "application/octet-stream"
        ) {
          if (fileName.endsWith(".xlsx")) {
            mimeType =
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
          } else if (fileName.endsWith(".docx")) {
            mimeType =
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
          }
        }

        // Create new File with the corrected MIME type
        const correctedFile = new File([selectedFile], fileName, {
          type: mimeType,
        });

        setFile(correctedFile);

        if (onFileUpload) {
          onFileUpload(byteArray, correctedFile);
        }
      };

      reader.readAsArrayBuffer(selectedFile); // Read file as ArrayBuffer
    }
  };

  const handleDownload = () => {
    if (file) {
      console.log("File for download:", file); // Debugging to check the file object

      // Create a Blob with the correct MIME type
      const blob = new Blob([file], { type: file.type });

      let fileName = file.name; // Declare fileName with 'let' since we might modify it

      // Handle extension based on MIME type if the file doesn't already have one
      if (!fileName.includes(".")) {
        if (file.type === "application/pdf") {
          fileName += ".pdf";
        } else if (file.type === "application/msword") {
          fileName += ".doc";
        } else if (
          file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
          fileName += ".docx";
        } else if (
          file.type === "application/vnd.ms-excel" ||
          file.type === "application/excel" ||
          file.type === "application/x-excel" ||
          file.type === "application/x-msexcel"
        ) {
          fileName += ".xls";
        } else if (
          file.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ) {
          fileName += ".xlsx";
        } else if (file.type === "image/jpeg") {
          fileName += ".jpg";
        } else if (file.type === "image/png") {
          fileName += ".png";
        } else if (file.type === "image/gif") {
          fileName += ".gif";
        } else if (file.type === "application/zip") {
          fileName += ".zip";
        } else {
          fileName += ".bin"; // Default fallback
        }
      }

      // Create an object URL and trigger the download
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName; // Set the download filename
      a.click();
      URL.revokeObjectURL(url); // Cleanup
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setShowUpload(true);
    if (onFileUpload) {
      onFileUpload(null, null); // Notify parent that the file has been removed
    }
  };

  const styles = {
    container: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "20px",
      // border: "2px solid #f0f0f0",
      // borderRadius: "8px",
      // boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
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
            Selected File: <span style={styles.fileName}>{file?.name}</span>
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
            <i className="fas fa-times-circle"></i>
          </button>
        </div>
      )}
    </div>
  );
};

FileUploadComponent.propTypes = {
  byteArray: PropTypes.arrayOf(PropTypes.number), // Byte array to prepopulate a file
  onFileUpload: PropTypes.func, // Callback function when a file is uploaded
};

FileUploadComponent.defaultProps = {
  byteArray: null,
  onFileUpload: null,
};

export default FileUploadComponent;
