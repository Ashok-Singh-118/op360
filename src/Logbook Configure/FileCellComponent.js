import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import { Dialog } from "primereact/dialog";
import { Button, IconButton, Typography, Box, Input } from "@mui/material";
import { CloudUpload, Download, Delete, Visibility } from "@mui/icons-material";

const getFileFromByteArray = async (byteArray, fileNamePath) => {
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
  }
  // ZIP or Office OpenXML (docx/xlsx/pptx)
  else if (uint8Array[0] === 0x50 && uint8Array[1] === 0x4b) {
    try {
      const zip = await JSZip.loadAsync(uint8Array);
      const files = Object.keys(zip.files);

      if (files.some((f) => f.startsWith("word/"))) {
        mimeType =
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        fileExtension = "docx";
      } else if (files.some((f) => f.startsWith("xl/"))) {
        mimeType =
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        fileExtension = "xlsx";
      } else if (files.some((f) => f.startsWith("ppt/"))) {
        mimeType =
          "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        fileExtension = "pptx";
      } else {
        mimeType = "application/zip";
        fileExtension = "zip";
      }
    } catch (e) {
      // Fail-safe: treat as zip
      mimeType = "application/zip";
      fileExtension = "zip";
    }
  }
  // JSON
  else if (uint8Array[0] === 0x7b || uint8Array[0] === 0x5b) {
    mimeType = "application/json";
    fileExtension = "json";
  }
  // text
  else if (uint8Array[0] === 0x74 || uint8Array[0] === 0x54) {
    mimeType = "text/plain";
    fileExtension = "txt";
  }

  // Remove path & extension
  let rawName = fileNamePath?.split("/").pop() || "downloaded-file";
  rawName = rawName.replace(/\.[^/.]+$/, "");

  const fileName = `${rawName}.${fileExtension}`;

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

  // Handle byteArray → File conversion
  useEffect(() => {
    if (byteArray) {
      (async () => {
        const { file, mimeType } = await getFileFromByteArray(
          byteArray,
          fileNamePath
        );
        setFile(file);
        setFileType(mimeType);
        setShowUpload(false);
      })();
    } else {
      setFile(null);
      setShowUpload(editable);
    }
  }, [byteArray, fileNamePath, editable]);

  // Load text preview when needed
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

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setShowUpload(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      const byteArray = Array.from(new Uint8Array(e.target.result));
      if (onFileUpload) onFileUpload(byteArray, selectedFile);
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleDownload = () => {
    if (!file) return;

    const blob = new Blob([file], { type: file.type });
    let fileName = file.name;

    if (!fileName.includes(".")) {
      const extMap = {
        "application/pdf": "pdf",
        "application/msword": "doc",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          "docx",
        "application/vnd.ms-excel": "xls",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
          "xlsx",
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/gif": "gif",
        "application/zip": "zip",
        "application/json": "json",
        "text/plain": "txt",
      };
      const ext = extMap[file.type] || "bin";
      fileName += "." + ext;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setShowUpload(true);
    if (onFileUpload) onFileUpload(null, "");
  };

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
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const html = XLSX.utils.sheet_to_html(worksheet);

        const newTab = window.open();
        newTab.document.write(`
          <html>
            <body>
              <h2>${file.name}</h2>
              ${html}
            </body>
          </html>
        `);
        newTab.document.close();
      };
      reader.readAsArrayBuffer(file);
      return;
    }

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
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" p={2}>
     {showUpload ? (
  <>
    {elem?.requiredfield && (
      <Typography component="span" color="error">
        *
      </Typography>
    )}
    <Button
      component="label"
      variant="contained"
      color="primary"
      startIcon={<CloudUpload />}
      disabled={elem.disabled}
      sx={{
        border:
          error &&
          (elem.value === null ||
            elem.value === undefined ||
            elem.value === "")
            ? "2px solid red"
            : "none",
      }}
    >
      Upload File
      <Input
        type="file"
        onChange={handleFileChange}
        sx={{ display: "none" }}
        disabled={elem.disabled}
      />
    </Button>
  </>
) : file ? (
  file.type === "application/octet-stream" ? (
    // 👇 Unknown/bin file handling
    editable ? (
      <Box textAlign="center" mt={2}>
        <Typography variant="body1" fontWeight="bold">
          {file.name}
        </Typography>

        <Box display="flex" justifyContent="center" mt={1}>
          <Button
            size="small"
            variant="contained"
            color="success"
            startIcon={<Download />}
            disabled
            sx={{ mx: 1 }}
          >
            Download
          </Button>

          <Button
            size="small"
            variant="contained"
            color="info"
            startIcon={<Visibility />}
            disabled
            sx={{ mx: 1 }}
          >
            View
          </Button>

          <IconButton onClick={handleRemoveFile} color="error">
            <Delete />
          </IconButton>
        </Box>
      </Box>
    ) : (
      // Not editable → show nothing at all
      <></>
    )
  ) : (
    // Normal known file types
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
  )
) : null}


      {/* Modal */}
      {showModal && (
        <Dialog
          header="File Preview"
          visible={showModal}
          onHide={() => setShowModal(false)}
          modal
          dismissableMask
          resizable
          maximizable
          contentStyle={{ padding: 0 }}
        >
          <div style={{ minHeight: 200 }}>
            {fileType.startsWith("image/") && (
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  maxWidth: "100%",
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
                  width: "100%",
                  height: "80vh",
                  border: "none",
                }}
              />
            )}

            {(fileType === "text/plain" ||
              fileType === "application/json") && (
              <pre
                style={{
                  maxWidth: "100%",
                  maxHeight: "70vh",
                  overflow: "auto",
                  background: "#f8f9fa",
                  padding: 10,
                  borderRadius: 4,
                }}
              >
                {textContent}
              </pre>
            )}
          </div>
        </Dialog>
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
