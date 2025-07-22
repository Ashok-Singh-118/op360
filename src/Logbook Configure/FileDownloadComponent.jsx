import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

const FileDownloadComponent = ({ byteArray, fileNamePath }) => {
  console.log("My binary Array for download: ", byteArray);
  // console.log("My byte Array for download: ", byteArray);
  const [file, setFile] = useState(null);
  // console.log("My file ByteArr : ", byteArray);

  useEffect(() => {
    if (byteArray && byteArray !== "Query returned no results") {
      let uint8Array;

      if (typeof byteArray === "string") {
        // Decode Base64 string into Uint8Array
        const binaryString = atob(byteArray);
        uint8Array = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          uint8Array[i] = binaryString.charCodeAt(i);
        }
      } else if (Array.isArray(byteArray)) {
        // Convert number array into Uint8Array
        uint8Array = new Uint8Array(byteArray);
      } else {
        console.error("Invalid file content format.");
        setFile(null);
        return;
      }

      let mimeType = "application/octet-stream"; // Default MIME type
      let fileExtension = "bin"; // Default extension

      // Detect file type by magic numbers
      if (uint8Array[0] === 0x25 && uint8Array[1] === 0x50) {
        mimeType = "application/pdf";
        fileExtension = "pdf"; // PDF
      } else if (
        uint8Array[0] === 0xd0 &&
        uint8Array[1] === 0xcf &&
        uint8Array[2] === 0x11 &&
        uint8Array[3] === 0xe0
      ) {
        mimeType = "application/msword"; // .doc (Older format)
        fileExtension = "doc";
      } else if (
        uint8Array[0] === 0xd0 &&
        uint8Array[1] === 0xcf &&
        uint8Array[2] === 0x11 &&
        uint8Array[3] === 0xe0
      ) {
        mimeType = "application/vnd.ms-excel"; // .xls (Older format)
        fileExtension = "xls";
      } else if (uint8Array[0] === 0xff && uint8Array[1] === 0xd8) {
        mimeType = "image/jpeg";
        fileExtension = "jpg"; // JPEG
      } else if (uint8Array[0] === 0x89 && uint8Array[1] === 0x50) {
        mimeType = "image/png";
        fileExtension = "png"; // PNG
      } else if (uint8Array[0] === 0x47 && uint8Array[1] === 0x49) {
        mimeType = "image/gif";
        fileExtension = "gif"; // GIF
      } else if (uint8Array[0] === 0x50 && uint8Array[1] === 0x4b) {
        // ZIP-based formats (.docx, .xlsx, .pptx)
        const textDecoder = new TextDecoder();
        const zipContent = textDecoder.decode(uint8Array);

        if (zipContent.includes("word/")) {
          mimeType =
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"; // .docx
          fileExtension = "docx";
        } else if (zipContent.includes("xl/")) {
          mimeType =
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; // .xlsx
          fileExtension = "xlsx";
        } else if (zipContent.includes("ppt/")) {
          mimeType =
            "application/vnd.openxmlformats-officedocument.presentationml.presentation"; // .pptx
          fileExtension = "pptx";
        } else {
          mimeType = "application/zip";
          fileExtension = "zip";
        }
      }

      const blob = new Blob([uint8Array], { type: mimeType });
      const fileName =
        fileNamePath === undefined || fileNamePath === null
          ? file?.name
          : fileNamePath;
      const fileFromProps = new File([blob], fileName, { type: mimeType });

      setFile(fileFromProps);
    }
  }, [byteArray]);

  const handleDownload = () => {
    console.log("My File In component : ", file);
    if (file) {
      // console.log("File for download:", file); // Debugging to check the file object

      // Create a Blob with the correct MIME type
      const blob = new Blob([file], { type: file.type });
      // console.log("first")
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
            Download
          </button>
        </div>
      ) : (
        <p>File Not Available</p>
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
