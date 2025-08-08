import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import { Button, IconButton, Typography, Box, Input } from "@mui/material";
import { CloudUpload, Download, Delete, Visibility } from "@mui/icons-material";

const getFileFromByteArray = (byteArray, fileNamePath) => {
  let uint8Array;

  if (typeof byteArray === "string") {
    const binaryString = atob(byteArray);
    uint8Array = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      uint8Array[i] = binaryString.charCodeAt(i);
    }
  } else if (Array.isArray(byteArray)) {
    uint8Array = new Uint8Array(byteArray);
  } else {
    return { file: null, mimeType: "", fileExtension: "" };
  }

  let mimeType = "application/octet-stream";
  let fileExtension = "bin";

  // Magic number detection
  if (uint8Array[0] === 0x25 && uint8Array[1] === 0x50) {
    mimeType = "application/pdf";
    fileExtension = "pdf";
  } else if (
    uint8Array[0] === 0xd0 &&
    uint8Array[1] === 0xcf &&
    uint8Array[2] === 0x11 &&
    uint8Array[3] === 0xe0
  ) {
    mimeType = "application/msword";
    fileExtension = "doc";
  } else if (uint8Array[0] === 0xff && uint8Array[1] === 0xd8) {
    mimeType = "image/jpeg";
    fileExtension = "jpg";
  } else if (uint8Array[0] === 0x89 && uint8Array[1] === 0x50) {
    mimeType = "image/png";
    fileExtension = "png";
  } else if (uint8Array[0] === 0x47 && uint8Array[1] === 0x49) {
    mimeType = "image/gif";
    fileExtension = "gif";
  } else if (uint8Array[0] === 0x50 && uint8Array[1] === 0x4b) {
    const textDecoder = new TextDecoder();
    const zipContent = textDecoder.decode(uint8Array);

    if (zipContent.includes("word/")) {
      mimeType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      fileExtension = "docx";
    } else if (zipContent.includes("xl/")) {
      mimeType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      fileExtension = "xlsx";
    } else if (zipContent.includes("ppt/")) {
      mimeType =
        "application/vnd.openxmlformats-officedocument.presentationml.presentation";
      fileExtension = "pptx";
    } else {
      mimeType = "application/zip";
      fileExtension = "zip";
    }
  } else if (
    uint8Array[0] === 0x7b || // {
    uint8Array[0] === 0x5b // [
  ) {
    mimeType = "application/json";
    fileExtension = "json";
  } else if (
    uint8Array[0] === 0x74 || // t
    uint8Array[0] === 0x54 // T
  ) {
    mimeType = "text/plain";
    fileExtension = "txt";
  }

  const fileName =
    fileNamePath?.split("/").pop() || `downloaded-file.${fileExtension}`;
  const blob = new Blob([uint8Array], { type: mimeType });
  const file = new File([blob], fileName, { type: mimeType });

  return { file, mimeType, fileExtension };
};

const FileCellComponent = ({
  elem,
  byteArray,
  onFileUpload,
  fileNamePath,
  error,
  editable,
}) => {
  const [file, setFile] = useState(null);
  const [showUpload, setShowUpload] = useState(editable);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [fileType, setFileType] = useState("");
  const [textContent, setTextContent] = useState("");

  // Handle byteArray to file conversion
  useEffect(() => {
    if (byteArray) {
      const { file, mimeType } = getFileFromByteArray(byteArray, fileNamePath);
      setFile(file);
      setFileType(mimeType);
      setShowUpload(false);
    } else {
      setFile(null);
      setShowUpload(editable);
    }
  }, [byteArray, fileNamePath, editable]);

  // Handle text preview for txt/json
  useEffect(() => {
    if (
      showModal &&
      previewUrl &&
      (fileType === "text/plain" || fileType === "application/json")
    ) {
      fetch(previewUrl)
        .then((res) => res.text())
        .then((txt) => setTextContent(txt));
    } else {
      setTextContent("");
    }
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [showModal, previewUrl, fileType]);

  // Upload handler
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setShowUpload(false);

      const reader = new FileReader();
      reader.onload = (e) => {
        const byteArray = Array.from(new Uint8Array(e.target.result));
        if (onFileUpload) {
          onFileUpload(byteArray, selectedFile);
        }
      };
      reader.readAsArrayBuffer(selectedFile);
    }
  };

  // Download handler
  const handleDownload = () => {
    if (file) {
      const blob = new Blob([file], { type: file.type });
      let fileName = file.name;
      if (!fileName.includes(".")) {
        // Add extension if missing
        if (file.type === "application/pdf") fileName += ".pdf";
        else if (file.type === "application/msword") fileName += ".doc";
        else if (
          file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
          fileName += ".docx";
        else if (file.type === "application/vnd.ms-excel") fileName += ".xls";
        else if (
          file.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
          fileName += ".xlsx";
        else if (file.type === "image/jpeg") fileName += ".jpg";
        else if (file.type === "image/png") fileName += ".png";
        else if (file.type === "image/gif") fileName += ".gif";
        else if (file.type === "application/zip") fileName += ".zip";
        else if (file.type === "application/json") fileName += ".json";
        else if (file.type === "text/plain") fileName += ".txt";
        else fileName += ".bin";
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Remove file handler
  const handleRemoveFile = () => {
    setFile(null);
    setShowUpload(true);
    if (onFileUpload) {
      onFileUpload(null, "");
    }
  };

  // View/Preview handler
  const handleView = () => {
    if (!file) return;

    // Excel preview
    if (
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.type === "application/vnd.ms-excel"
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const html = XLSX.utils.sheet_to_html(worksheet);

        // Open in new tab
        const newTab = window.open();
        newTab.document.write(`
          <html>
            <head>
              <title>Excel Preview</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ccc; padding: 8px; }
                th { background: #f5f5f5; }
              </style>
            </head>
            <body>
              <h2>Excel Preview: ${file.name}</h2>
              ${html}
            </body>
          </html>
        `);
        newTab.document.close();
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    // For images, pdf, text, json: show modal preview
    const blob = new Blob([file], { type: file.type });
    const url = URL.createObjectURL(blob);

    if (
      file.type.startsWith("image/") ||
      file.type === "application/pdf" ||
      file.type === "text/plain" ||
      file.type === "application/json"
    ) {
      setPreviewUrl(url);
      setShowModal(true);
    } else {
      // For other types, open in new tab
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 1000 * 60);
    }
  };

  // UI
  return (
    <Box display="flex" flexDirection="column" alignItems="center" p={2}>
      {showUpload ? (
        <>
          {elem?.requiredfield && (
            <Typography component="span" color="error" sx={{ ml: 0.5 }}>
              *
            </Typography>
          )}
          <Button
            sx={{
              border:
                error &&
                (elem.value === null ||
                  elem.value === undefined ||
                  elem.value === "")
                  ? "2px solid red"
                  : "none",
            }}
            component="label"
            variant="contained"
            color="primary"
            startIcon={<CloudUpload />}
          >
            Upload File
            <Input
              type="file"
              onChange={handleFileChange}
              sx={{ display: "none" }}
            />
          </Button>
        </>
      ) : file ? (
        <Box textAlign="center" mt={2}>
          <Typography variant="body1" fontWeight="bold">
            {file.name}
          </Typography>
          <Box display="flex" justifyContent="center" mt={1}>
            <Button
            size="small"
              onClick={handleDownload}
              variant="contained"
              color="success"
              startIcon={<Download />}
              sx={{ mx: 1 }}
            >
              Download
            </Button>
            <Button
            size="small"
              onClick={handleView}
              variant="contained"
              color="info"
              startIcon={<Visibility />}
              sx={{ mx: 1 }}
            >
              View
            </Button>
            {editable && (
              <IconButton onClick={handleRemoveFile} color="error">
                <Delete />
              </IconButton>
            )}
          </Box>
        </Box>
      ) : null}

      {/* Modal for preview */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "8px",
              maxWidth: "90vw",
              maxHeight: "90vh",
              overflow: "auto",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                background: "#dc3545",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "30px",
                height: "30px",
                cursor: "pointer",
                fontSize: "18px",
              }}
              onClick={() => setShowModal(false)}
            >
              &times;
            </button>
            {fileType.startsWith("image/") && (
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  maxWidth: "80vw",
                  maxHeight: "70vh",
                  display: "block",
                  margin: "0 auto",
                }}
              />
            )}
            {fileType === "application/pdf" && (
              <iframe
                src={previewUrl}
                title="PDF Preview"
                style={{
                  maxWidth: "80vw",
                  maxHeight: "70vh",
                  display: "block",
                  margin: "0 auto",
                }}
                width="600"
                height="500"
              />
            )}
            {(fileType === "text/plain" ||
              fileType === "application/json") && (
              <pre
                style={{
                  maxWidth: "80vw",
                  maxHeight: "70vh",
                  overflow: "auto",
                  background: "#f8f9fa",
                  padding: "10px",
                  borderRadius: "4px",
                  fontFamily: "monospace",
                  fontSize: "14px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {textContent}
              </pre>
            )}
          </div>
        </div>
      )}
    </Box>
  );
};

FileCellComponent.propTypes = {
  elem: PropTypes.object,
  byteArray: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.number),
    PropTypes.string,
  ]),
  onFileUpload: PropTypes.func,
  fileNamePath: PropTypes.string,
  error: PropTypes.bool,
  editable: PropTypes.bool,
};

FileCellComponent.defaultProps = {
  byteArray: null,
  onFileUpload: null,
  fileNamePath: "",
  error: false,
  editable: false,
};

export default FileCellComponent;