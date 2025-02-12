import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

const FileDownloadComponent = ({ byteArray }) => {
  console.log("My byte Array for download: ", byteArray);
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (byteArray) {
      let mimeType = "application/octet-stream"; // Default MIME type

      if (byteArray[0] === 0x25 && byteArray[1] === 0x50) {
        mimeType = "application/pdf"; // PDF file
      } else if (byteArray[0] === 0x50 && byteArray[1] === 0x4b) {
        if (byteArray[2] === 0x03 && byteArray[3] === 0x04) {
          mimeType =
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"; // .docx
        } else {
          mimeType = "application/zip";
        }
      } else if (
        byteArray[0] === 0xd0 &&
        byteArray[1] === 0xcf &&
        byteArray[2] === 0x11 &&
        byteArray[3] === 0xe0
      ) {
        mimeType = "application/msword"; // .doc (older format)
      } else if (byteArray[0] === 0xff && byteArray[1] === 0xd8) {
        mimeType = "image/jpeg"; // JPEG image
      } else if (byteArray[0] === 0x89 && byteArray[1] === 0x50) {
        mimeType = "image/png"; // PNG image
      } else if (byteArray[0] === 0x47 && byteArray[1] === 0x49) {
        mimeType = "image/gif"; // GIF image
      }

      const blob = new Blob([new Uint8Array(byteArray)], { type: mimeType });
      let fileName = "uploaded-file";

      if (mimeType === "application/pdf") {
        fileName += ".pdf";
      } else if (
        mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        fileName += ".docx";
      } else if (mimeType === "application/msword") {
        fileName += ".doc";
      } else if (mimeType === "application/zip") {
        fileName += ".zip";
      }

      const fileFromProps = new File([blob], fileName, { type: mimeType });
      setFile(fileFromProps);
      // setShowUpload(false);
    }
  }, [byteArray]);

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
        } else if (file.type === "application/vnd.ms-excel") {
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
          fileName += ".bin";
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

  const styles = {
    container: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "20px",
      maxWidth: "300px",
      margin: "0 auto",
    },
    fileInfoContainer: {
      textAlign: "center",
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
  };

  return (
    <div style={styles.container}>
      {file ? (
        <div style={styles.fileInfoContainer}>
          <p>
            File ready to download:{" "}
            <span style={styles.fileName}>{file.name}</span>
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
            <i className="pi pi-download" style={{ marginRight: "8px" }}></i>{" "}
            Download File
          </button>
        </div>
      ) : (
        <p>Preparing your file for download...</p>
      )}
    </div>
  );
};

FileDownloadComponent.propTypes = {
  byteArray: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.number),
    PropTypes.string,
  ]),
};

FileDownloadComponent.defaultProps = {
  byteArray: null,
};

export default FileDownloadComponent;
