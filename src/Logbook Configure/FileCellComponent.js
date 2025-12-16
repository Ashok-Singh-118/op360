import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import PostalMime from "postal-mime";
import MsgReader from "msgreader";
import { Dialog } from "primereact/dialog";
import {
  Button,
  IconButton,
  Typography,
  Box,
  Input,
  Tabs,
  Tab,
  Divider,
  Chip,
  Paper,
} from "@mui/material";
import {
  CloudUpload,
  Download,
  Delete,
  Visibility,
  Email,
  Person,
  Subject,
  CalendarToday,
  AttachFile,
} from "@mui/icons-material";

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

  // PDF
  if (uint8Array[0] === 0x25 && uint8Array[1] === 0x50) {
    mimeType = "application/pdf";
    fileExtension = "pdf";
  }
  // DOC (OLE Compound Document)
  else if (
    uint8Array[0] === 0xd0 &&
    uint8Array[1] === 0xcf &&
    uint8Array[2] === 0x11 &&
    uint8Array[3] === 0xe0
  ) {
    // Check if it's MSG file by looking for specific patterns
    const headerString = new TextDecoder("utf-8", { fatal: false }).decode(
      uint8Array.slice(0, 2000)
    );
    if (
      headerString.includes("IPM.Note") ||
      headerString.includes("Microsoft Outlook") ||
      fileNamePath?.toLowerCase().endsWith(".msg")
    ) {
      mimeType = "application/vnd.ms-outlook";
      fileExtension = "msg";
    } else {
      mimeType = "application/msword";
      fileExtension = "doc";
    }
  }
  // JPEG
  else if (uint8Array[0] === 0xff && uint8Array[1] === 0xd8) {
    mimeType = "image/jpeg";
    fileExtension = "jpg";
  }
  // PNG
  else if (uint8Array[0] === 0x89 && uint8Array[1] === 0x50) {
    mimeType = "image/png";
    fileExtension = "png";
  }
  // GIF
  else if (uint8Array[0] === 0x47 && uint8Array[1] === 0x49) {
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
      mimeType = "application/zip";
      fileExtension = "zip";
    }
  }
  // EML file detection (starts with common email headers)
  else if (
    uint8Array[0] === 0x46 && uint8Array[1] === 0x72 && uint8Array[2] === 0x6f && uint8Array[3] === 0x6d // "From"
  ) {
    mimeType = "message/rfc822";
    fileExtension = "eml";
  }
  // Additional EML detection patterns
  else if (
    uint8Array[0] === 0x52 && uint8Array[1] === 0x65 && uint8Array[2] === 0x63 && uint8Array[3] === 0x65 // "Rece" (Received)
  ) {
    mimeType = "message/rfc822";
    fileExtension = "eml";
  }
  else if (
    uint8Array[0] === 0x4d && uint8Array[1] === 0x49 && uint8Array[2] === 0x4d && uint8Array[3] === 0x45 // "MIME"
  ) {
    mimeType = "message/rfc822";
    fileExtension = "eml";
  }
  // JSON
  else if (uint8Array[0] === 0x7b || uint8Array[0] === 0x5b) {
    mimeType = "application/json";
    fileExtension = "json";
  }
  // Text
  else if (uint8Array[0] === 0x74 || uint8Array[0] === 0x54) {
    mimeType = "text/plain";
    fileExtension = "txt";
  }

  // Check file extension from path as fallback
  if (fileNamePath) {
    const lowerPath = fileNamePath.toLowerCase();
    if (lowerPath.endsWith(".eml")) {
      mimeType = "message/rfc822";
      fileExtension = "eml";
    } else if (lowerPath.endsWith(".msg")) {
      mimeType = "application/vnd.ms-outlook";
      fileExtension = "msg";
    }
  }

  let rawName = fileNamePath?.split("/").pop() || "Attachment";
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
  const [isExcelPreview, setIsExcelPreview] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);
  const [excelError, setExcelError] = useState("");

  // Excel sheets state
  const [excelSheets, setExcelSheets] = useState([]);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);

  // Email preview state
  const [isEmailPreview, setIsEmailPreview] = useState(false);
  const [emailData, setEmailData] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [activeEmailTab, setActiveEmailTab] = useState(0);

  const excelPreviewRef = useRef(null);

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

  // Excel preview effect
  useEffect(() => {
    if (showModal && isExcelPreview && file) {
      setExcelLoading(true);
      setExcelError("");
      setExcelSheets([]);
      setActiveSheetIndex(0);

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });

          const sheets = workbook.SheetNames.map((sheetName, index) => {
            const worksheet = workbook.Sheets[sheetName];
            const html = XLSX.utils.sheet_to_html(worksheet, {
              id: `sheet-${index}`,
              editable: false,
            });

            const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
            const rowCount = range.e.r - range.s.r + 1;
            const colCount = range.e.c - range.s.c + 1;

            return {
              name: sheetName,
              html: html,
              rowCount: rowCount,
              colCount: colCount,
            };
          });

          setExcelSheets(sheets);
          setExcelLoading(false);
        } catch (err) {
          console.error("Error parsing Excel:", err);
          setExcelError("Failed to parse Excel file: " + err.message);
          setExcelLoading(false);
        }
      };

      reader.onerror = () => {
        setExcelError("Failed to read file");
        setExcelLoading(false);
      };

      reader.readAsArrayBuffer(file);
    }
  }, [showModal, isExcelPreview, file]);

  // Email preview effect (EML and MSG)
  useEffect(() => {
    if (showModal && isEmailPreview && file) {
      setEmailLoading(true);
      setEmailError("");
      setEmailData(null);
      setActiveEmailTab(0);

      const parseEmail = async () => {
        try {
          const arrayBuffer = await file.arrayBuffer();

          // Check if it's MSG or EML
          if (
            file.type === "application/vnd.ms-outlook" ||
            file.name.toLowerCase().endsWith(".msg")
          ) {
            // Parse MSG file
            await parseMsgFile(arrayBuffer);
          } else {
            // Parse EML file
            await parseEmlFile(arrayBuffer);
          }
        } catch (err) {
          console.error("Error parsing email:", err);
          setEmailError("Failed to parse email file: " + err.message);
          setEmailLoading(false);
        }
      };

      parseEmail();
    }
  }, [showModal, isEmailPreview, file]);

  // Parse EML file using postal-mime
  const parseEmlFile = async (arrayBuffer) => {
    try {
      const parser = new PostalMime();
      const email = await parser.parse(arrayBuffer);

      const emailInfo = {
        from: email.from?.text || email.from?.address || "Unknown",
        to: formatAddressList(email.to),
        cc: formatAddressList(email.cc),
        bcc: formatAddressList(email.bcc),
        subject: email.subject || "(No Subject)",
        date: email.date ? new Date(email.date).toLocaleString() : "Unknown",
        bodyText: email.text || "",
        bodyHtml: email.html || "",
        attachments: (email.attachments || []).map((att) => ({
          filename: att.filename || "Attachment",
          contentType: att.mimeType || "application/octet-stream",
          size: att.content?.length || 0,
          content: att.content,
        })),
        headers: email.headers || [],
      };

      setEmailData(emailInfo);
      setEmailLoading(false);
    } catch (err) {
      throw new Error("EML parsing failed: " + err.message);
    }
  };

  // Parse MSG file using msgreader
  const parseMsgFile = async (arrayBuffer) => {
    try {
      const msgReader = new MsgReader(arrayBuffer);
      const msgData = msgReader.getFileData();

      const emailInfo = {
        from: msgData.senderEmail
          ? `${msgData.senderName || ""} <${msgData.senderEmail}>`
          : msgData.senderName || "Unknown",
        to: formatMsgRecipients(msgData.recipients, "to"),
        cc: formatMsgRecipients(msgData.recipients, "cc"),
        bcc: formatMsgRecipients(msgData.recipients, "bcc"),
        subject: msgData.subject || "(No Subject)",
        date: msgData.messageDeliveryTime
          ? new Date(msgData.messageDeliveryTime).toLocaleString()
          : msgData.clientSubmitTime
          ? new Date(msgData.clientSubmitTime).toLocaleString()
          : "Unknown",
        bodyText: msgData.body || "",
        bodyHtml: msgData.bodyHTML || "",
        attachments: (msgData.attachments || []).map((att) => ({
          filename: att.fileName || att.name || "Attachment",
          contentType: att.mimeType || "application/octet-stream",
          size: att.contentLength || att.content?.length || 0,
          content: att.content,
          attachmentIndex: att.attachmentIndex,
        })),
        headers: [],
        importance: msgData.importance,
        messageClass: msgData.messageClass,
      };

      setEmailData(emailInfo);
      setEmailLoading(false);
    } catch (err) {
      throw new Error("MSG parsing failed: " + err.message);
    }
  };

  // Helper to format address list
  const formatAddressList = (addresses) => {
    if (!addresses) return "";
    if (Array.isArray(addresses)) {
      return addresses
        .map((addr) => {
          if (typeof addr === "string") return addr;
          if (addr.text) return addr.text;
          if (addr.address) {
            return addr.name ? `${addr.name} <${addr.address}>` : addr.address;
          }
          return "";
        })
        .filter(Boolean)
        .join(", ");
    }
    if (typeof addresses === "object") {
      return addresses.text || addresses.address || "";
    }
    return String(addresses);
  };

  // Helper to format MSG recipients
  const formatMsgRecipients = (recipients, type) => {
    if (!recipients || !Array.isArray(recipients)) return "";

    const typeMap = {
      to: "to",
      cc: "cc",
      bcc: "bcc",
    };

    return recipients
      .filter((r) => {
        if (type === "to") return !r.recipType || r.recipType === 1;
        if (type === "cc") return r.recipType === 2;
        if (type === "bcc") return r.recipType === 3;
        return false;
      })
      .map((r) => {
        if (r.email) {
          return r.name ? `${r.name} <${r.email}>` : r.email;
        }
        return r.name || "";
      })
      .filter(Boolean)
      .join(", ");
  };

  // Download email attachment
  const downloadEmailAttachment = (attachment) => {
    if (!attachment.content) {
      alert("Attachment content not available");
      return;
    }

    let blob;
    if (attachment.content instanceof Uint8Array) {
      blob = new Blob([attachment.content], { type: attachment.contentType });
    } else if (attachment.content instanceof ArrayBuffer) {
      blob = new Blob([new Uint8Array(attachment.content)], {
        type: attachment.contentType,
      });
    } else {
      blob = new Blob([attachment.content], { type: attachment.contentType });
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = attachment.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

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
        "message/rfc822": "eml",
        "application/vnd.ms-outlook": "msg",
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

  const handleCloseModal = () => {
    setShowModal(false);
    setIsExcelPreview(false);
    setIsEmailPreview(false);
    setExcelSheets([]);
    setActiveSheetIndex(0);
    setExcelError("");
    setEmailData(null);
    setEmailError("");
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSheetChange = (event, newValue) => {
    setActiveSheetIndex(newValue);
  };

  const handleEmailTabChange = (event, newValue) => {
    setActiveEmailTab(newValue);
  };

  const handleView = () => {
    if (!file) return;

    // Email preview (EML or MSG)
    if (
      file.type === "message/rfc822" ||
      file.type === "application/vnd.ms-outlook" ||
      file.name.toLowerCase().endsWith(".eml") ||
      file.name.toLowerCase().endsWith(".msg")
    ) {
      setIsEmailPreview(true);
      setIsExcelPreview(false);
      setFileType(file.type);
      setShowModal(true);
      return;
    }

    // Excel preview
    if (
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.type === "application/vnd.ms-excel" ||
      file.name.endsWith(".xlsx") ||
      file.name.endsWith(".xls")
    ) {
      setIsExcelPreview(true);
      setIsEmailPreview(false);
      setFileType(file.type);
      setShowModal(true);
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
      setFileType(file.type);
      setIsExcelPreview(false);
      setIsEmailPreview(false);
      setShowModal(true);
    } else {
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Excel table styles
  const excelTableStyles = `
    .excel-table-container table {
      border-collapse: collapse;
      width: 100%;
      min-width: 600px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 13px;
    }
    .excel-table-container th,
    .excel-table-container td {
      border: 1px solid #d0d0d0;
      padding: 6px 10px;
      text-align: left;
      white-space: nowrap;
    }
    .excel-table-container th {
      background-color: #f0f0f0;
      font-weight: 600;
      position: sticky;
      top: 0;
      z-index: 1;
    }
    .excel-table-container tr:nth-child(even) {
      background-color: #f9f9f9;
    }
    .excel-table-container tr:hover {
      background-color: #e8f4fc;
    }
    .excel-table-container td:first-child {
      background-color: #f5f5f5;
      font-weight: 500;
    }
  `;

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
            <></>
          )
        ) : (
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

      {/* Preview Modal */}
      {showModal && (
        <Dialog
          header={`File Preview - ${file?.name || ""}`}
          visible={showModal}
          onHide={handleCloseModal}
          modal
          dismissableMask
          resizable
          maximizable
          style={{
            width: isExcelPreview || isEmailPreview ? "90vw" : "auto",
            maxWidth: "95vw",
          }}
          contentStyle={{ padding: "0" }}
        >
          <div style={{ minHeight: 200 }}>
            {/* Image Preview */}
            {fileType.startsWith("image/") &&
              !isExcelPreview &&
              !isEmailPreview && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "70vh",
                    display: "block",
                    margin: "0 auto",
                    padding: "10px",
                  }}
                />
              )}

            {/* PDF Preview */}
            {fileType === "application/pdf" &&
              !isExcelPreview &&
              !isEmailPreview && (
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

            {/* Text/JSON Preview */}
            {(fileType === "text/plain" || fileType === "application/json") &&
              !isExcelPreview &&
              !isEmailPreview && (
                <pre
                  style={{
                    maxWidth: "100%",
                    maxHeight: "70vh",
                    overflow: "auto",
                    background: "#f8f9fa",
                    padding: 10,
                    borderRadius: 4,
                    margin: "10px",
                  }}
                >
                  {textContent}
                </pre>
              )}

            {/* Excel Preview with Sheet Tabs */}
            {isExcelPreview && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "75vh",
                  backgroundColor: "#fff",
                }}
              >
                {excelLoading && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "#666",
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        border: "4px solid #f3f3f3",
                        borderTop: "4px solid #217346",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                        "@keyframes spin": {
                          "0%": { transform: "rotate(0deg)" },
                          "100%": { transform: "rotate(360deg)" },
                        },
                      }}
                    />
                    <Typography sx={{ mt: 2 }}>
                      Loading Excel preview...
                    </Typography>
                  </Box>
                )}

                {excelError && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "red",
                    }}
                  >
                    <Typography>❌ {excelError}</Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleDownload}
                      startIcon={<Download />}
                      sx={{ mt: 2 }}
                    >
                      Download File Instead
                    </Button>
                  </Box>
                )}

                {!excelLoading && !excelError && excelSheets.length > 0 && (
                  <>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 16px",
                        backgroundColor: "#217346",
                        color: "white",
                      }}
                    >
                      <Typography variant="body2">
                        📊 {excelSheets.length} Sheet
                        {excelSheets.length > 1 ? "s" : ""} |{" "}
                        {excelSheets[activeSheetIndex]?.rowCount} Rows ×{" "}
                        {excelSheets[activeSheetIndex]?.colCount} Columns
                      </Typography>
                      <Typography variant="body2">
                        Sheet: {activeSheetIndex + 1} of {excelSheets.length}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        flex: 1,
                        overflow: "auto",
                        backgroundColor: "#fff",
                      }}
                    >
                      <style>{excelTableStyles}</style>
                      <div
                        className="excel-table-container"
                        dangerouslySetInnerHTML={{
                          __html: excelSheets[activeSheetIndex]?.html || "",
                        }}
                      />
                    </Box>

                    <Box
                      sx={{
                        borderTop: "1px solid #d0d0d0",
                        backgroundColor: "#f0f0f0",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {excelSheets.length > 5 && (
                        <Box sx={{ display: "flex", px: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              setActiveSheetIndex((prev) =>
                                Math.max(0, prev - 1)
                              )
                            }
                            disabled={activeSheetIndex === 0}
                          >
                            ◀
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() =>
                              setActiveSheetIndex((prev) =>
                                Math.min(excelSheets.length - 1, prev + 1)
                              )
                            }
                            disabled={
                              activeSheetIndex === excelSheets.length - 1
                            }
                          >
                            ▶
                          </IconButton>
                        </Box>
                      )}

                      <Tabs
                        value={activeSheetIndex}
                        onChange={handleSheetChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{
                          minHeight: "36px",
                          "& .MuiTab-root": {
                            minHeight: "36px",
                            textTransform: "none",
                            fontSize: "13px",
                            fontWeight: 400,
                            color: "#333",
                            backgroundColor: "#e0e0e0",
                            borderRight: "1px solid #c0c0c0",
                            borderTop: "1px solid #c0c0c0",
                            marginRight: "2px",
                            borderRadius: "4px 4px 0 0",
                            padding: "6px 16px",
                            "&.Mui-selected": {
                              backgroundColor: "#fff",
                              color: "#217346",
                              fontWeight: 600,
                              borderBottom: "2px solid #217346",
                            },
                            "&:hover": {
                              backgroundColor: "#f5f5f5",
                            },
                          },
                          "& .MuiTabs-indicator": {
                            display: "none",
                          },
                        }}
                      >
                        {excelSheets.map((sheet, index) => (
                          <Tab
                            key={index}
                            label={
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <span>📄</span>
                                <span>{sheet.name}</span>
                              </Box>
                            }
                          />
                        ))}
                      </Tabs>

                      <Box
                        sx={{
                          px: 1,
                          color: "#666",
                          cursor: "default",
                          fontSize: "18px",
                        }}
                      >
                        ⊕
                      </Box>
                    </Box>
                  </>
                )}
              </Box>
            )}

            {/* Email Preview (EML/MSG) */}
            {isEmailPreview && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "75vh",
                  backgroundColor: "#f5f5f5",
                }}
              >
                {/* Loading State */}
                {emailLoading && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "#666",
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        border: "4px solid #f3f3f3",
                        borderTop: "4px solid #1976d2",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                        "@keyframes spin": {
                          "0%": { transform: "rotate(0deg)" },
                          "100%": { transform: "rotate(360deg)" },
                        },
                      }}
                    />
                    <Typography sx={{ mt: 2 }}>
                      Loading email preview...
                    </Typography>
                  </Box>
                )}

                {/* Error State */}
                {emailError && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "red",
                    }}
                  >
                    <Typography>❌ {emailError}</Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleDownload}
                      startIcon={<Download />}
                      sx={{ mt: 2 }}
                    >
                      Download File Instead
                    </Button>
                  </Box>
                )}

                {/* Email Content */}
                {!emailLoading && !emailError && emailData && (
                  <>
                    {/* Email Header Bar */}
                    <Box
                      sx={{
                        backgroundColor: "#1976d2",
                        color: "white",
                        padding: "12px 16px",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Email />
                      <Typography variant="h6" sx={{ fontWeight: 500 }}>
                        Email Preview
                      </Typography>
                      {file.name.toLowerCase().endsWith(".msg") && (
                        <Chip
                          label="MSG"
                          size="small"
                          sx={{
                            backgroundColor: "rgba(255,255,255,0.2)",
                            color: "white",
                            ml: 1,
                          }}
                        />
                      )}
                      {file.name.toLowerCase().endsWith(".eml") && (
                        <Chip
                          label="EML"
                          size="small"
                          sx={{
                            backgroundColor: "rgba(255,255,255,0.2)",
                            color: "white",
                            ml: 1,
                          }}
                        />
                      )}
                    </Box>

                    {/* Email Metadata */}
                    <Paper
                      elevation={0}
                      sx={{
                        margin: "16px",
                        marginBottom: "8px",
                        padding: "16px",
                        borderRadius: "8px",
                        backgroundColor: "#fff",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      {/* Subject */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          mb: 2,
                        }}
                      >
                        <Subject
                          sx={{ color: "#666", mr: 1, mt: 0.5, fontSize: 20 }}
                        />
                        <Box>
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            display="block"
                          >
                            Subject
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {emailData.subject}
                          </Typography>
                        </Box>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      {/* From */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          mb: 1.5,
                        }}
                      >
                        <Person
                          sx={{ color: "#666", mr: 1, mt: 0.5, fontSize: 20 }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            display="block"
                          >
                            From
                          </Typography>
                          <Typography variant="body2">
                            {emailData.from}
                          </Typography>
                        </Box>
                      </Box>

                      {/* To */}
                      {emailData.to && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            mb: 1.5,
                            ml: 3.5,
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="caption"
                              color="textSecondary"
                              display="block"
                            >
                              To
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ wordBreak: "break-word" }}
                            >
                              {emailData.to}
                            </Typography>
                          </Box>
                        </Box>
                      )}

                      {/* CC */}
                      {emailData.cc && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            mb: 1.5,
                            ml: 3.5,
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="caption"
                              color="textSecondary"
                              display="block"
                            >
                              CC
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ wordBreak: "break-word" }}
                            >
                              {emailData.cc}
                            </Typography>
                          </Box>
                        </Box>
                      )}

                      {/* Date */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          ml: 3.5,
                        }}
                      >
                        <CalendarToday
                          sx={{ color: "#666", mr: 1, mt: 0.5, fontSize: 16 }}
                        />
                        <Box>
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            display="block"
                          >
                            Date
                          </Typography>
                          <Typography variant="body2">
                            {emailData.date}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>

                    {/* Tabs for Body and Attachments */}
                    <Box sx={{ px: 2 }}>
                      <Tabs
                        value={activeEmailTab}
                        onChange={handleEmailTabChange}
                        sx={{
                          "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 500,
                          },
                        }}
                      >
                        <Tab label="📝 Body" />
                        <Tab
                          label={`📎 Attachments (${
                            emailData.attachments?.length || 0
                          })`}
                        />
                      </Tabs>
                    </Box>

                    {/* Tab Content */}
                    <Box
                      sx={{
                        flex: 1,
                        overflow: "auto",
                        margin: "0 16px 16px 16px",
                        backgroundColor: "#fff",
                        borderRadius: "0 0 8px 8px",
                        border: "1px solid #e0e0e0",
                        borderTop: "none",
                      }}
                    >
                      {/* Body Tab */}
                      {activeEmailTab === 0 && (
                        <Box sx={{ p: 2 }}>
                          {emailData.bodyHtml ? (
                            <div
                              dangerouslySetInnerHTML={{
                                __html: emailData.bodyHtml,
                              }}
                              style={{
                                fontFamily: "Arial, sans-serif",
                                fontSize: "14px",
                                lineHeight: "1.6",
                              }}
                            />
                          ) : emailData.bodyText ? (
                            <pre
                              style={{
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                                fontFamily: "Arial, sans-serif",
                                fontSize: "14px",
                                lineHeight: "1.6",
                                margin: 0,
                              }}
                            >
                              {emailData.bodyText}
                            </pre>
                          ) : (
                            <Typography
                              color="textSecondary"
                              sx={{ fontStyle: "italic" }}
                            >
                              No email body content available
                            </Typography>
                          )}
                        </Box>
                      )}

                      {/* Attachments Tab */}
                      {activeEmailTab === 1 && (
                        <Box sx={{ p: 2 }}>
                          {emailData.attachments &&
                          emailData.attachments.length > 0 ? (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 1,
                              }}
                            >
                              {emailData.attachments.map((attachment, index) => (
                                <Paper
                                  key={index}
                                  elevation={0}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "12px 16px",
                                    backgroundColor: "#f9f9f9",
                                    border: "1px solid #e0e0e0",
                                    borderRadius: "8px",
                                    "&:hover": {
                                      backgroundColor: "#f0f0f0",
                                    },
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 2,
                                    }}
                                  >
                                    <AttachFile sx={{ color: "#666" }} />
                                    <Box>
                                      <Typography
                                        variant="body2"
                                        sx={{ fontWeight: 500 }}
                                      >
                                        {attachment.filename}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        color="textSecondary"
                                      >
                                        {attachment.contentType} •{" "}
                                        {formatFileSize(attachment.size)}
                                      </Typography>
                                    </Box>
                                  </Box>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<Download />}
                                    onClick={() =>
                                      downloadEmailAttachment(attachment)
                                    }
                                    disabled={!attachment.content}
                                  >
                                    Download
                                  </Button>
                                </Paper>
                              ))}
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                py: 4,
                                color: "#999",
                              }}
                            >
                              <AttachFile sx={{ fontSize: 48, mb: 1 }} />
                              <Typography>No attachments</Typography>
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>
                  </>
                )}
              </Box>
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