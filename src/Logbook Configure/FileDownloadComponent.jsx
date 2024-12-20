import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

const FileDownloadComponent = ({ byteArray }) => {
  const [file, setFile] = useState(null);

  useEffect(() => {
    let parsedByteArray;

    if (typeof byteArray === "string") {
      // Decode base64 string into a byte array
      const binaryString = atob(byteArray);
      parsedByteArray = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        parsedByteArray[i] = binaryString.charCodeAt(i);
      }
    } else if (Array.isArray(byteArray)) {
      // If byteArray is already an array of numbers
      parsedByteArray = new Uint8Array(byteArray);
    }

    if (parsedByteArray) {
      let mimeType = "application/octet-stream"; // Default MIME type

      // Check for PDF magic number (0x25 0x50 = %PDF)
      if (parsedByteArray[0] === 0x25 && parsedByteArray[1] === 0x50) {
        mimeType = "application/pdf";
      }
      // Check for ZIP file magic number (0x50 0x4b = PK)
      else if (parsedByteArray[0] === 0x50 && parsedByteArray[1] === 0x4b) {
        // Further check for Excel by checking the magic number and content
        if (parsedByteArray[2] === 0x03 && parsedByteArray[3] === 0x04) {
          mimeType =
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; // .xlsx MIME type
        } else {
          mimeType = "application/zip"; // Default ZIP MIME type
        }
      }
      // Handle image formats (e.g., .jpg, .png, .gif)
      else if (parsedByteArray[0] === 0xff && parsedByteArray[1] === 0xd8) {
        mimeType = "image/jpeg";
      } else if (parsedByteArray[0] === 0x89 && parsedByteArray[1] === 0x50) {
        mimeType = "image/png";
      } else if (parsedByteArray[0] === 0x47 && parsedByteArray[1] === 0x49) {
        mimeType = "image/gif";
      }

      // Create a Blob and File object
      const blob = new Blob([parsedByteArray], { type: mimeType });
      let fileName = "downloaded-file";

      // Handle the file extension based on MIME type
      if (mimeType === "application/pdf") {
        fileName += ".pdf";
      } else if (
        mimeType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      ) {
        fileName += ".xlsx";
      } else if (mimeType === "application/zip") {
        fileName += ".zip";
      } else if (mimeType === "image/jpeg") {
        fileName += ".jpg";
      } else if (mimeType === "image/png") {
        fileName += ".png";
      } else if (mimeType === "image/gif") {
        fileName += ".gif";
      }

      const fileFromProps = new File([blob], fileName, { type: mimeType });
      setFile(fileFromProps);
    }
  }, [byteArray]);

  const handleDownload = () => {
    if (file) {
      // Create a Blob with the correct MIME type
      const blob = new Blob([file], { type: file.type });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name; // Set the download filename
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
      //   border: "2px solid #f0f0f0",
      //   borderRadius: "8px",
      //   boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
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
      {file || (
        <div style={styles.fileInfoContainer}>
          {/* <p>
            Ready to Download: <span style={styles.fileName}>{file.name}</span>
          </p> */}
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
      )}
    </div>
  );
};

FileDownloadComponent.propTypes = {
  byteArray: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.number), // Byte array to prepopulate a file
    PropTypes.string, // Base64 encoded string
  ]),
};

FileDownloadComponent.defaultProps = {
  byteArray: null,
};

export default FileDownloadComponent;
