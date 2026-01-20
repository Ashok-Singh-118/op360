import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  Grid,
  LinearProgress,
  Modal,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  styled,
  tableCellClasses,
} from "@mui/material";
import { Button as PrimeButton } from "primereact/button";
import EditIcon from "@mui/icons-material/Edit";
import KeyboardIcon from "@mui/icons-material/Keyboard";
import { Button as PrimeReactButton } from "primereact/button";
// import {
//   DatePicker,
//   DateTimePicker,
//   LocalizationProvider,
//   TimePicker,
// } from "@mui/x-date-pickers";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DownloadForOfflineIcon from "@mui/icons-material/DownloadForOffline";
import dayjs from "dayjs";
import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { updateJobStatus } from "../../ActivityReviewer/ActivityReviewerAPI";
// import CommentBox from "../../components/shared/CommentBox/CommentBox.component";
import DateField from "../../components/shared/DateField/DateField.component";
import DateTimeField from "../../components/shared/DateField/DateTimeField.component";
import TimeField from "../../components/shared/DateField/TimeField.component";
import Dropdown from "../../components/shared/Dropdown/Dropdown.component";
import Image from "../../components/shared/Image/Image.component";
import Label from "../../components/shared/Label/Label.component";
import LabelApi from "../../components/shared/LabelApi/LabelApi.component";
import NumberBox from "../../components/shared/NumberBox/NumberBox.component";
import InputTextBox from "../../components/shared/TextBox/InputTextBox.component";
import {
  decryptTokenId,
  extendTokenExpiration,
} from "../../helper/AuthService";
import {
  sendMailForNextActivities,
  updateActivityStatus,
} from "../../JobPerformer/JobPerformerAPI";
import { updateJobTime } from "../../SelfJobCreation/SelfJobCreationAPI";
import {
  SaveTransactionToMongo,
  SaveTransaction,
  getAllCellInfoByFormNameAndVersion,
  getAllTransactions,
  getAttachmentsByTransactionId,
  getCellEditHistory,
  getFormInfoByFormName,
  getQueryResult,
  getQueryResultForGlobalCellUpdate,
  getRestData,
  handleSaveTransactionAttachment,
} from "../LogbookApi";
import LogbookSkeleton from "./LogbookSkeleton";
import FileDownloadComponent from "../../Logbook Configure/FileDownloadComponent";
import SwitchButton from "../../Logbook Configure/SwitchButton";
import MicOffIcon from "@mui/icons-material/MicOff";
import MicIcon from "@mui/icons-material/Mic";
import SwitchMicButton from "../../Logbook Configure/SwitchMicButton";
import FileUploadComponent from "../../Logbook Configure/FileUploadComponent";
import SnackbarComponent from "../../components/shared/snackbar/customSnackbar";
import ScrollToTop from "react-scroll-to-top";
// import NavigationGuard from "../../NavigationGuard";
import CustomScrollBottom from "../../Logbook Configure/CustomScrollBottom";
import { Affix } from "antd";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputTextarea } from "primereact/inputtextarea";
import { Paginator } from "primereact/paginator";
import FileCellComponent from "../../Logbook Configure/FileCellComponent";
import { emailPerformerForNextActivities } from "../../JobPerformer/JobHelper";
import HandwritingToggle from "../../Logbook Configure/HandwritingToggle";
import axios from "axios";

// import { deepClone } from "@mui/x-data-grid/internals";

/**
 * LogbookForm Component
 *
 * This component is responsible for rendering a dynamic form that allows users to input,
 * edit, and save various types of data entries. It fetches cell information based on the
 * provided form name and version number, and displays this data in a grid format using
 * Material-UI components for styling and layout.
 *
 * Key Features:
 * - Dynamic rendering of form fields based on the fetched data, supporting various field types
 *   such as text, dropdowns, dates, comments, and images.
 * - Modal dialogs for displaying change history and confirming changes before saving.
 * - State management for handling form data, transaction history, pagination, and modal visibility.
 * - Event handlers to manage user interactions, including input changes, checkbox toggling,
 *   and button clicks.
 * - Integration with API functions to fetch and save data, ensuring that the form remains
 *   up-to-date with the backend.
 * - Pagination for managing large sets of transaction history and remarks, enhancing user experience.
 *
 * This component is designed to be part of a larger application, such as a logbook or data
 * entry system, where tracking changes and maintaining a history of transactions is essential.
 */
function LogbookForm({ logData }) {
  // const [logData, setLogData] = useState(cellData || null);
  console.log("LogbookForm History State : ", window.history.state);
  console.log("Hii i am Logbook Form");
  console.log("logdata : ", logData);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  // const { state } = useLocation();

  // const { search } = useLocation();

  // const params = new URLSearchParams(search);

  // const queryObject = Object.fromEntries(params.entries());

  const { search } = useLocation();

  // Remove starting "?" and split by "?" to handle malformed URL
  const queryParts = search.substring(1).split("?");

  // First part is selectedLogbook
  const selectedLogbookPart = queryParts[0]; // e.g., "selectedLogbook=RFP%20Dashboard"

  // Second part is version (if exists)
  const versionPart = queryParts[1]; // e.g., "version=1"

  // Parse them using URLSearchParams
  // const selectedLogbook = new URLSearchParams(selectedLogbookPart).get("selectedLogbook");
  // const version = versionPart ? new URLSearchParams(versionPart).get("version") : null;
  const querySelectedLogbook = new URLSearchParams(selectedLogbookPart).get(
    "selectedLogbook"
  );
  const queryVersion = versionPart
    ? new URLSearchParams(versionPart).get("version")
    : null;

  console.log("Selected Logbook:", querySelectedLogbook);
  console.log("Version:", queryVersion);
  let { state } = useLocation();

  if (logData) state = {};
  const [isProcessing, setIsProcessing] = useState(false);
  console.log("state", state);
  console.log("My logData : ", logData);

  const jobId = state?.[process.env.REACT_APP_JOBID] ?? null;
  const activityId = state?.[process.env.REACT_APP_ACTIVITYID] ?? null;
  // const formName = state?.[process.env.REACT_APP_FORMNAME] ?? null;
  // const versionNumber = state?.[process.env.REACT_APP_VERSIONNUMBER] ?? null;
  const formName =
    state?.[process.env.REACT_APP_FORMNAME] ?? querySelectedLogbook ?? null;
  const versionNumber =
    state?.[process.env.REACT_APP_VERSIONNUMBER] ?? queryVersion ?? null;

  // const transactionData = state.transactionData;

  // console.log("User Id in Logbook : ", state.userId);
  // console.log("transactionData ", transactionData);

  const [gridDataTest, setGridDataTest] = useState([]); //to store the overall JSOn Structure of the Logbook
  const [colTot, setColTot] = useState(); //total column  number of the Logbook
  const [open, setOpen] = useState(false);
  const [cellObj, setCellObj] = useState({});
  const [remarkDiag, setRemarkDiag] = useState(false);
  const [cellHistoryRows, setCellHistoryRows] = useState([]);
  const [cellChanges, setCellChanges] = useState([]);
  const [newTransacData, setNewTransacData] = useState({});
  // const [transactionData, setTransactionData] = useState(state.transactionData);
  const [transactionData, setTransactionData] = useState({}); //to store the transaction data
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [pageRemarksTable, setPageRemarksTable] = React.useState(0);
  const [rowsPerPageTable, setRowsPerPageTable] = React.useState(10);
  const [gridProperties, setGridPropertes] = useState({
    maxColNum: 0,
    occupiedGrid: [],
  });
  const [selectedFileContent, setSelectedFileContent] = useState(null);
  const [isPublicAccess, setIsPublicAccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isHandwritingMode, setIsHandwritingMode] = useState(false);
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  const [currentEditingCell, setCurrentEditingCell] = useState(null);
  const [snackbarText, setSnackbarText] = useState("Data saved !"); // Text for the snackbar notification
  const [snackbarSeverity, setsnackbarSeverity] = useState("success"); // Severity level for the snackbar (success, error, etc.)
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Boolean to control snackbar visibility

  const [sqlErrorList, setsqlErrorList] = useState([]);
  // const [isHandwritingMode, setIsHandwritingMode] = useState(false);
  // const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  // const [pollObj, setPollObj] = useState([
  // {
  //   autoRefresh: false,
  //   refreshInterval: null,
  //   cell: null,
  // },
  // ]);

  //   const [isHandwritingMode, setIsHandwritingMode] = useState(false);
  // const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  // const [currentEditingCell, setCurrentEditingCell] = useState(null);
  const [isProcessingHandwriting, setIsProcessingHandwriting] = useState(false);
  const [ocrError, setOcrError] = useState(null);
  const [ocrSuccess, setOcrSuccess] = useState(false);
  const [pollObj, setPollObj] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [openError, setOpenError] = useState(false);

  // useEffect(() => {
  //   const loadData = async () => {
  //     if (selectedLogbook && version) {
  //       const response = await fetchCellData(
  //        selectedLogbook,
  //         version
  //       );
  //       console.log(response);

  //       setLogData(response); // ✅ update state, NOT props
  //     }
  //   };

  //   loadData();
  // }, []);

  const fetchCellData = async (formName, versionNumber) => {
    return await getAllCellInfoByFormNameAndVersion(formName, versionNumber);
  };

  useEffect(() => {
    if (sqlErrorList.length > 0) {
      setCurrentIndex(0);
      setOpenError(true);
    }
  }, [sqlErrorList]);

  const handleCloseError = () => {
    setOpenError(false);
    if (currentIndex < sqlErrorList.length - 1) {
      // Show next snackbar after short delay
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setOpenError(true);
      }, 300); // Delay between snackbars
    }
  };

  function cellIdToExcelReference(cellId) {
    // Split the cellId into row and column parts
    const parts = cellId.split("_"); // Assuming the format is '_row_column'

    // Extract the row and column numbers from the parts
    const row = parts[1]; // Row number
    let col = parseInt(parts[2]); // Column number (convert to integer)

    // Convert column number to Excel letter
    let columnLetter = "";
    while (col > 0) {
      col--; // Adjusting to 0-based index
      columnLetter = String.fromCharCode((col % 26) + 65) + columnLetter; // Insert the letter at the beginning
      col = Math.floor(col / 26); // Reassign col to handle cases like AA, AB, etc.
    }

    // Return the Excel-style cell reference
    return columnLetter + row;
  }

  /**
   * Retrieves the tenant ID from session storage, decrypts it, and returns it along
   * with the user ID in the same object.
   * @returns {{tenant: string, userId: string}} Object containing the decrypted
   * tenant ID and user ID.
   */
  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    console.log("Tenant Varaible from env : ", env_tenant);
    const encryptedTenant = localStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);

    const userId = decryptTokenId(
      localStorage.getItem(process.env.REACT_APP_USERID)
    );
    console.log("userId", userId);
    return { tenant, userId };
  };
  const userId = getTenantID().userId;

  /**
   * Updates the boolean value (tickVal) of a specific cell in the grid data test.
   *
   * @param {Object} e - The event object from the boolean input change.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   */
  const onBooleanChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true); // ← Prevent re-renders during async operations
      setLoading(true);

      console.log("🟢 onBooleanChange triggered for:", elem.cellId);
      const newValue = e.target.checked;
      console.log("🟢 Checkbox value:", newValue);

      // 1️⃣ Update boolean value
      let updatedGridDataTest = gridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) =>
          cell.cellId === elem.cellId ? { ...cell, value: newValue } : cell
        ),
      }));

      console.log("📦 Step 1: Updated boolean value to:", newValue);

      // 2️⃣ GLOBAL EXPRESSION LOGIC (if defined)
      if (elem.globalExpressionLogic?.trim()) {
        try {
          console.log("🌐 [Step 2] Processing global expression");

          const sql = await findSQL(
            elem.globalExpressionLogic,
            elem,
            updatedGridDataTest
          );

          console.log("🌐 [Step 2] Global expression SQL:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🌐 [Step 2] SQL Result:", sqlResult);

          const changedCells = [];

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              const newVal =
                sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

              if (newVal !== undefined) {
                const isFile = ["Image", "File"].includes(cell.fieldType);
                const hasChanged = isFile
                  ? cell.fileContent !== newVal
                  : cell.value !== newVal;

                if (hasChanged) {
                  console.log(
                    "🌐 [Step 2] Cell changed:",
                    cell.cellId,
                    "from",
                    isFile ? cell.fileContent : cell.value,
                    "to",
                    newVal
                  );
                  changedCells.push({ ...cell }); // Clone to avoid reference issues

                  return isFile
                    ? { ...cell, fileContent: newVal, value: newVal }
                    : { ...cell, value: newVal };
                }
              }

              return cell;
            }),
          }));

          console.log(
            "📦 Step 2: Applied global expressions, changed cells:",
            changedCells.length
          );

          // 3️⃣ Passive updates for changed cells (sequential)
          for (const changed of changedCells) {
            console.log(
              "🔄 [Step 2] Running passive update for:",
              changed.cellId
            );

            try {
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {}, // Don't update state yet
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
                console.log(
                  "✅ [Step 2] Passive update completed for:",
                  changed.cellId
                );
              }
            } catch (passiveError) {
              console.error(
                "❌ [Step 2] Passive update failed for:",
                changed.cellId,
                passiveError
              );
            }
          }

          console.log("📦 Step 3: Passive updates complete");
        } catch (error) {
          console.error("❌ [Step 2] Error in global expression logic:", error);
        }
      }

      // 4️⃣ DEPENDENT FIELD UPDATES (SEQUENTIAL, NOT PARALLEL!)
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "📌 [Step 4] Processing",
          elem.dependentFields.length,
          "dependent fields SEQUENTIALLY"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (let i = 0; i < elem.dependentFields.length; i++) {
          const dependentItem = elem.dependentFields[i];

          console.log(
            `🔄 [Step 4] [${i + 1}/${
              elem.dependentFields.length
            }] Processing dependent field:`,
            dependentItem.cellId
          );

          try {
            const depResult = await onDependentCellUpdate(
              dependentItem,
              updatedGridDataTest, // ← Use the latest data
              () => {}, // ← Don't update state yet
              [elem.cellId],
              false // ← Mark as NOT top level
            );

            if (Array.isArray(depResult)) {
              updatedGridDataTest = depResult; // ← Use the result immediately
              console.log(
                `✅ [Step 4] [${i + 1}/${
                  elem.dependentFields.length
                }] Dependent field updated:`,
                dependentItem.cellId
              );
            } else {
              console.error(
                "⚠️ [Step 4] Dependent update returned invalid data for:",
                dependentItem.cellId
              );
            }
          } catch (error) {
            console.error(
              `❌ [Step 4] Error processing dependent field ${dependentItem.cellId}:`,
              error
            );
          }
        }

        console.log("📦 Step 4: All dependent fields processed");
      }

      // 5️⃣ DISABLE LOGIC (Expression or SQL)
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Step 5] Processing disable expression for:",
          elem.cellId
        );

        try {
          const isExpr = elem.disabledExpType === "Expression";

          const disableVal = isExpr
            ? await (async () => {
                const expr = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable expression:", expr);
                try {
                  const result = eval(expr);
                  console.log("🔒 [Step 5] Disable expression result:", result);
                  return result;
                } catch (evalError) {
                  console.error("🔒 [Step 5] Eval error:", evalError);
                  return false;
                }
              })()
            : await (async () => {
                const sql = await findSQL(
                  elem.disableExpressionLogic, // ← Fixed: was elem.depExpressionLogic
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable SQL:", sql);
                const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                console.log("🔒 [Step 5] Disable SQL Result:", sqlRes);
                return sqlRes ? Object.values(sqlRes)[0] : 0;
              })();

          const isDisabled =
            disableVal === 1 || disableVal === "1" || disableVal === true;

          console.log("🔒 [Step 5] Checkbox will be disabled:", isDisabled);

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) =>
              cell.cellId === elem.cellId
                ? { ...cell, disabled: isDisabled }
                : cell
            ),
          }));

          console.log("📦 Step 5: Disable logic applied");
        } catch (error) {
          console.error(
            "❌ [Step 5] Error in disable expression logic:",
            error
          );
        }
      }

      // 6️⃣ POLL LOGIC
      try {
        console.log("⏱️ [Step 6] Processing polling logic");

        for (const item of pollObj ?? []) {
          const { cell } = item;
          if (!cell?.cellId) continue;

          try {
            // Expression-based polling
            if (cell.pollStartExpType === "Expression") {
              const startExp = await findSQL(
                cell.pollStartExpressionLogic,
                cell,
                updatedGridDataTest
              );
              const stopExp = cell.pollStopExpressionLogic
                ? await findSQL(
                    cell.pollStopExpressionLogic,
                    cell,
                    updatedGridDataTest
                  )
                : "false";

              const shouldStart = eval(startExp);
              const shouldStop = eval(stopExp);

              if (shouldStart) {
                setPollObj((prevPolls) =>
                  prevPolls.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: true,
                          pollInterval: cell.pollInterval,
                        }
                      : poll
                  )
                );
              }

              if (shouldStop) {
                setPollObj((prevPolls) =>
                  prevPolls.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? { ...poll, autoRefresh: false }
                      : poll
                  )
                );
              }
            }

            // SQL-based polling
            if (cell.pollStartExpType === "SQL") {
              const startSQL = await findSQL(
                cell.pollStartExpressionLogic,
                cell,
                updatedGridDataTest
              );
              const stopSQL = cell.pollStopExpressionLogic
                ? await findSQL(
                    cell.pollStopExpressionLogic,
                    cell,
                    updatedGridDataTest
                  )
                : null;

              const startRes = await getQueryResultForGlobalCellUpdate(
                startSQL
              );
              const stopRes = stopSQL
                ? await getQueryResultForGlobalCellUpdate(stopSQL)
                : null;

              const shouldStart = ["1", 1, "true", true].includes(
                Object.values(startRes ?? {})[0]
              );
              const shouldStop = stopRes
                ? ["1", 1, "true", true].includes(Object.values(stopRes)[0])
                : false;

              if (shouldStart) {
                setPollObj((prevPolls) =>
                  prevPolls.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: true,
                          pollInterval: cell.pollInterval,
                        }
                      : poll
                  )
                );
              }

              if (shouldStop) {
                setPollObj((prevPolls) =>
                  prevPolls.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? { ...poll, autoRefresh: false }
                      : poll
                  )
                );
              }
            }
          } catch (pollError) {
            console.error(
              "❌ [Step 6] Error processing poll for cell:",
              cell.cellId,
              pollError
            );
          }
        }

        console.log("📦 Step 6: Polling logic complete");
      } catch (error) {
        console.error("❌ [Step 6] Error in polling logic:", error);
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log("💾 [FINAL] About to update state with all changes");

      // Deep clone to ensure React detects the change
      const finalGridData = updatedGridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((c) => ({
          ...c,
          // Ensure dropDownFields is preserved if present
          dropDownFields: c.dropDownFields ? [...c.dropDownFields] : [],
        })),
      }));

      console.log("💾 [FINAL] Calling setGridDataTest");
      setGridDataTest(finalGridData);

      console.log("✅ onBooleanChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onBooleanChange:", error);
      console.error("❌ Error stack:", error.stack);

      // Show error to user
      alert(
        `Error processing checkbox change: ${error.message}\n\nCheck console for details.`
      );
    } finally {
      setLoading(false);
      setIsProcessing(false); // ← Allow re-renders again
    }
  };

  /**
   * Updates the value of a specific cell in the grid data test based on the date
   * change event from the date picker component.
   *
   * @param {Object} e - The event object from the date picker component.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   */
  const onDateChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true); // ← Prevent re-renders during async operations
      setLoading(true);

      console.log("📅 onDateChange triggered for:", elem.cellId);
      console.log("📅 Date picker event:", e);

      // Format the date
      let formattedDate = "";
      if (elem.fieldType === "Date") {
        formattedDate = dayjs(new Date(e.value)).format("YYYY-MM-DD");
        console.log("📅 Formatted date:", formattedDate);
      }

      // 1️⃣ Update the Date value for the cell
      let updatedGridDataTest = gridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              value: formattedDate,
            };
          }
          return cell;
        }),
      }));

      console.log("📦 Step 1: Updated date value to:", formattedDate);

      // 2️⃣ GLOBAL EXPRESSION LOGIC (if present)
      if (elem.globalExpressionLogic?.trim()) {
        try {
          console.log("🌐 [Step 2] Processing global expression");

          const sql = await findSQL(
            elem.globalExpressionLogic,
            elem,
            updatedGridDataTest
          );

          console.log("🌐 [Step 2] Global expression SQL:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🌐 [Step 2] SQL Result:", sqlResult);

          // Apply the SQL result to matching cells
          const changedCells = [];
          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              const newVal =
                sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

              if (newVal !== undefined) {
                const isFile = ["Image", "File"].includes(cell.fieldType);
                const hasChanged = isFile
                  ? cell.fileContent !== newVal
                  : cell.value !== newVal;

                if (hasChanged) {
                  console.log(
                    "🌐 [Step 2] Cell changed:",
                    cell.cellId,
                    "from",
                    isFile ? cell.fileContent : cell.value,
                    "to",
                    newVal
                  );
                  changedCells.push({ ...cell }); // Clone to avoid reference issues

                  return isFile
                    ? { ...cell, fileContent: newVal, value: newVal }
                    : { ...cell, value: newVal };
                }
              }
              return cell;
            }),
          }));

          console.log(
            "📦 Step 2: Applied global expressions, changed cells:",
            changedCells.length
          );

          // 3️⃣ Trigger PASSIVE update for changedCells (sequential)
          for (const changed of changedCells) {
            console.log(
              "🔄 [Step 2] Running passive update for:",
              changed.cellId
            );

            try {
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {}, // Don't update state yet
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
                console.log(
                  "✅ [Step 2] Passive update completed for:",
                  changed.cellId
                );
              }
            } catch (passiveError) {
              console.error(
                "❌ [Step 2] Passive update failed for:",
                changed.cellId,
                passiveError
              );
            }
          }

          console.log("📦 Step 3: Passive updates complete");
        } catch (error) {
          console.error("❌ [Step 2] Error in global expression logic:", error);
        }
      }

      // 4️⃣ Run DEPENDENT FIELD Updates (SEQUENTIAL, NOT PARALLEL!)
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "📌 [Step 4] Processing",
          elem.dependentFields.length,
          "dependent fields SEQUENTIALLY"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (let i = 0; i < elem.dependentFields.length; i++) {
          const itm = elem.dependentFields[i];

          console.log(
            `🔄 [Step 4] [${i + 1}/${
              elem.dependentFields.length
            }] Processing dependent field:`,
            itm.cellId
          );

          try {
            const depResult = await onDependentCellUpdate(
              itm,
              updatedGridDataTest, // ← Use the latest data
              () => {}, // ← Don't update state yet
              [elem.cellId],
              false // ← Mark as NOT top level
            );

            if (Array.isArray(depResult)) {
              updatedGridDataTest = depResult; // ← Use the result immediately
              console.log(
                `✅ [Step 4] [${i + 1}/${
                  elem.dependentFields.length
                }] Dependent field updated:`,
                itm.cellId
              );
            } else {
              console.error(
                "⚠️ [Step 4] Dependent update returned invalid data for:",
                itm.cellId
              );
            }
          } catch (error) {
            console.error(
              `❌ [Step 4] Error processing dependent field ${itm.cellId}:`,
              error
            );
          }
        }

        console.log("📦 Step 4: All dependent fields processed");
      }

      // 5️⃣ DISABLED STATE LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Step 5] Processing disable expression for:",
          elem.cellId
        );

        try {
          const isExpr = elem.disabledExpType === "Expression";

          const disableVal = isExpr
            ? await (async () => {
                const expr = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable expression:", expr);
                try {
                  const result = eval(expr);
                  console.log("🔒 [Step 5] Disable expression result:", result);
                  return result;
                } catch (evalError) {
                  console.error("🔒 [Step 5] Eval error:", evalError);
                  return false;
                }
              })()
            : await (async () => {
                const sql = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable SQL:", sql);
                const res = await getQueryResultForGlobalCellUpdate(sql);
                console.log("🔒 [Step 5] Disable SQL Result:", res);
                return res ? Object.values(res)[0] : 0;
              })();

          const isDisabled =
            disableVal === 1 || disableVal === "1" || disableVal === true;

          console.log("🔒 [Step 5] Date field will be disabled:", isDisabled);

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) =>
              cell.cellId === elem.cellId
                ? { ...cell, disabled: isDisabled }
                : cell
            ),
          }));

          console.log("📦 Step 5: Disable logic applied");
        } catch (error) {
          console.error(
            "❌ [Step 5] Error in disable expression logic:",
            error
          );
        }
      }

      // 6️⃣ POLLING LOGIC
      try {
        console.log("⏱️ [Step 6] Processing polling logic");

        for (const item of pollObj ?? []) {
          const cell = item.cell;
          if (!cell?.cellId) continue;

          try {
            const shouldStart = async () => {
              if (cell.pollStartExpType === "Expression") {
                const exp = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                return eval(exp);
              } else {
                const sql = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                return ["1", 1, "true", true].includes(
                  Object.values(sqlRes)[0]
                );
              }
            };

            const shouldStop = async () => {
              if (!cell.pollStopExpressionLogic?.trim()) return false;

              const logic = await findSQL(
                cell.pollStopExpressionLogic,
                cell,
                updatedGridDataTest
              );

              if (cell.pollStartExpType === "Expression") {
                return eval(logic);
              } else {
                const stopRes = await getQueryResultForGlobalCellUpdate(logic);
                return ["1", 1, "true", true].includes(
                  Object.values(stopRes)[0]
                );
              }
            };

            const start = await shouldStart();
            const stop = await shouldStop();

            setPollObj((prevPolls) =>
              prevPolls.map((poll) =>
                poll.cell.cellId === cell.cellId
                  ? {
                      ...poll,
                      autoRefresh: stop ? false : start,
                      pollInterval: start
                        ? cell.pollInterval
                        : poll.pollInterval,
                    }
                  : poll
              )
            );
          } catch (pollError) {
            console.error(
              "❌ [Step 6] Error processing poll for cell:",
              cell.cellId,
              pollError
            );
          }
        }

        console.log("📦 Step 6: Polling logic complete");
      } catch (error) {
        console.error("❌ [Step 6] Error in polling logic:", error);
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log("💾 [FINAL] About to update state with all changes");

      // Deep clone to ensure React detects the change
      const finalGridData = updatedGridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((c) => ({
          ...c,
          // Ensure dropDownFields is preserved if present
          dropDownFields: c.dropDownFields ? [...c.dropDownFields] : [],
        })),
      }));

      console.log("💾 [FINAL] Calling setGridDataTest");
      setGridDataTest(finalGridData);

      console.log("✅ onDateChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onDateChange:", error);
      console.error("❌ Error stack:", error.stack);

      // Show error to user
      alert(
        `Error processing date change: ${error.message}\n\nCheck console for details.`
      );
    } finally {
      setLoading(false);
      setIsProcessing(false); // ← Allow re-renders again
    }
  };

  /**
   * Updates the value of a specific cell in the grid data test based on the date
   * and time change event from the date time picker component.
   *
   * @param {Object} e - The event object from the date time picker component.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   */
  // const onDateTimeChange = async (e, elem, gridDataTest, setGridDataTest) => {
  //   if (!e?.value || !gridDataTest) return;

  //   const dayjsObj = dayjs(e.value); // PrimeReact returns JS Date, so this is safe

  //   if (!dayjsObj.isValid()) {
  //     console.warn("Invalid date selected");
  //     return;
  //   }

  //   // Format options
  //   const displayFormat = "DD-MM-YYYY hh:mm:ss A";
  //   const storageFormat = "YYYY-MM-DD HH:mm:ss"; // ✔ good for backend & native JS Date()

  //   const formattedDisplay = dayjsObj.format(displayFormat); // optional for UI only
  //   const formattedStorage = dayjsObj.format(storageFormat); // ✅ store this
  //   // OR use toISOString if full UTC timestamp is needed: dayjsObj.toISOString()

  //   let updatedGridDataTest = gridDataTest.map((item) => ({
  //     ...item,
  //     cellData: item.cellData.map((cell) => {
  //       if (cell.cellId === elem.cellId) {
  //         // console.log("text value : ", e.target.value);
  //         return {
  //           ...cell,
  //           value: formattedStorage, // 👈 change here if you want to store ISO or display
  //           displayValue: formattedDisplay, // (optional)
  //         };
  //       }
  //       return cell;
  //     }),
  //   }));
  //   console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
  //   await setGridDataTest(updatedGridDataTest);

  //   console.log("my elim : ", elem);

  //   if (elem.globalExpressionLogic) {
  //     // Get SQL query result
  //     const sql = await findSQL(
  //       elem.globalExpressionLogic,
  //       elem,
  //       updatedGridDataTest
  //     );
  //     const sqltest = await getQueryResultForGlobalCellUpdate(sql);
  //     console.log("sql query => ", sql, "sql result => ", sqltest);

  //     // Update cell values based on SQL test result
  //     updatedGridDataTest = updatedGridDataTest.map((item) => ({
  //       ...item,
  //       cellData: item.cellData.map((cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           // console.log("cell.aliasId", cell.aliasId);
  //           return {
  //             ...cell,
  //             value: sqltest[cell.cellId] || null,
  //             // sqltest[cell.cellId] !== undefined
  //             //   ? sqltest[cell.cellId]
  //             //   : sqltest[cell.aliasId],
  //           };
  //         }
  //         return cell;
  //       }),
  //     }));

  //     await setGridDataTest(updatedGridDataTest);
  //     console.log("before calling the passive value change");
  //     await updatedGridDataTest.forEach((item) => ({
  //       ...item,
  //       cellData: item.cellData.forEach(async (cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           await onPassiveFieldChange(
  //             // await onPassiveFieldChangeDep
  //             cell,
  //             updatedGridDataTest,
  //             setGridDataTest,
  //             pollObj,
  //             setPollObj
  //           );
  //         }
  //       }),
  //     }));
  //   }
  //   if (elem.dependentFields) {
  //     setLoading(true);
  //     await Promise.all(
  //       elem.dependentFields.map((itm) =>
  //         onDependentCellUpdate(
  //           itm,
  //           updatedGridDataTest,
  //           setGridDataTest,
  //           [elem.cellId] // seed path
  //         )
  //       )
  //     );
  //     setLoading(false);
  //   }

  //   if (
  //     elem.disableExpressionLogic &&
  //     elem.disableExpressionLogic.trim().length > 0
  //   ) {
  //     console.log("disable Exp logic type : ", elem.disabledExpType);
  //     if (elem.disabledExpType === "Expression") {
  //       let exp = await findSQL(
  //         elem.disableExpressionLogic,
  //         elem,
  //         updatedGridDataTest
  //       );
  //       console.log("disable Exp : ", exp);
  //       let expop = eval(exp);
  //       await setGridDataTest((prevArray) => {
  //         return prevArray.map((item) => ({
  //           ...item,
  //           cellData: item.cellData.map((cell) => {
  //             if (cell.cellId === elem.cellId) {
  //               return {
  //                 ...cell,
  //                 disabled: expop ? true : false,
  //               };
  //             }
  //             return cell;
  //           }),
  //         }));
  //       });
  //       // elem.disabled = expop ? true : false;
  //     } else {
  //       let disableSql = elem.disableExpressionLogic.trim();

  //       if (disableSql.length) {
  //         let sql = await findSQL(
  //           elem.depExpressionLogic,
  //           elem,
  //           updatedGridDataTest
  //         );
  //         let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //         let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
  //         await setGridDataTest((prevArray) => {
  //           return prevArray.map((item) => ({
  //             ...item,
  //             cellData: item.cellData.map((cell) => {
  //               if (cell.cellId === elem.cellId) {
  //                 return {
  //                   ...cell,
  //                   disabled: disabled === 1 ? true : false,
  //                 };
  //               }
  //               return cell;
  //             }),
  //           }));
  //         });
  //         // elem.disabled = disabled === 1 ? true : false;
  //       }
  //     }
  //   }
  // };

  const onDateTimeChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true); // ← Prevent re-renders during async operations
      setLoading(true);

      console.log("🕐 onDateTimeChange triggered for:", elem.cellId);
      console.log("🕐 DateTime picker event:", e);

      // Validate input
      if (!e?.value || !gridDataTest) {
        console.warn("⚠️ Invalid datetime input or gridData");
        return;
      }

      const dayjsObj = dayjs(e.value); // PrimeReact provides Date object

      if (!dayjsObj.isValid()) {
        console.warn("❌ Invalid date/time selected");
        return;
      }

      // ✅ Define formats
      const displayFormat = "DD-MM-YYYY hh:mm:ss A";
      const storageFormat = "YYYY-MM-DD HH:mm:ss";

      const formattedDisplay = dayjsObj.format(displayFormat);
      const formattedStorage = dayjsObj.format(storageFormat);

      console.log("🕐 Formatted display:", formattedDisplay);
      console.log("🕐 Formatted storage:", formattedStorage);

      // 1️⃣ Update selected cell
      let updatedGridDataTest = gridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((cell) =>
          cell.cellId === elem.cellId
            ? {
                ...cell,
                value: formattedStorage,
                displayValue: formattedDisplay,
              }
            : cell
        ),
      }));

      console.log("📦 Step 1: Updated datetime value to:", formattedStorage);

      // 2️⃣ GLOBAL EXPRESSION LOGIC (if present)
      if (elem.globalExpressionLogic?.trim()) {
        try {
          console.log("🌐 [Step 2] Processing global expression");

          const sql = await findSQL(
            elem.globalExpressionLogic,
            elem,
            updatedGridDataTest
          );

          console.log("🌐 [Step 2] Global expression SQL:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🌐 [Step 2] SQL Result:", sqlResult);

          const changedCells = [];

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              const newVal =
                sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

              if (newVal !== undefined) {
                const isFile = ["Image", "File"].includes(cell.fieldType);
                const hasChanged = isFile
                  ? cell.fileContent !== newVal
                  : cell.value !== newVal;

                if (hasChanged) {
                  console.log(
                    "🌐 [Step 2] Cell changed:",
                    cell.cellId,
                    "from",
                    isFile ? cell.fileContent : cell.value,
                    "to",
                    newVal
                  );
                  changedCells.push({ ...cell }); // Clone to avoid reference issues

                  return isFile
                    ? { ...cell, fileContent: newVal, value: newVal }
                    : { ...cell, value: newVal };
                }
              }

              return cell;
            }),
          }));

          console.log(
            "📦 Step 2: Applied global expressions, changed cells:",
            changedCells.length
          );

          // 3️⃣ Passive Changes (sequential)
          for (const changed of changedCells) {
            console.log(
              "🔄 [Step 2] Running passive update for:",
              changed.cellId
            );

            try {
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {}, // Don't update state yet
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
                console.log(
                  "✅ [Step 2] Passive update completed for:",
                  changed.cellId
                );
              }
            } catch (passiveError) {
              console.error(
                "❌ [Step 2] Passive update failed for:",
                changed.cellId,
                passiveError
              );
            }
          }

          console.log("📦 Step 3: Passive updates complete");
        } catch (error) {
          console.error("❌ [Step 2] Error in global expression logic:", error);
        }
      }

      // 4️⃣ DEPENDENT FIELDS (SEQUENTIAL, NOT PARALLEL!)
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "📌 [Step 4] Processing",
          elem.dependentFields.length,
          "dependent fields SEQUENTIALLY"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (let i = 0; i < elem.dependentFields.length; i++) {
          const dep = elem.dependentFields[i];

          console.log(
            `🔄 [Step 4] [${i + 1}/${
              elem.dependentFields.length
            }] Processing dependent field:`,
            dep.cellId
          );

          try {
            const depResult = await onDependentCellUpdate(
              dep,
              updatedGridDataTest, // ← Use the latest data
              () => {}, // ← Don't update state yet
              [elem.cellId],
              false // ← Mark as NOT top level
            );

            if (Array.isArray(depResult)) {
              updatedGridDataTest = depResult; // ← Use the result immediately
              console.log(
                `✅ [Step 4] [${i + 1}/${
                  elem.dependentFields.length
                }] Dependent field updated:`,
                dep.cellId
              );
            } else {
              console.error(
                "⚠️ [Step 4] Dependent update returned invalid data for:",
                dep.cellId
              );
            }
          } catch (error) {
            console.error(
              `❌ [Step 4] Error processing dependent field ${dep.cellId}:`,
              error
            );
          }
        }

        console.log("📦 Step 4: All dependent fields processed");
      }

      // 5️⃣ DISABLE LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Step 5] Processing disable expression for:",
          elem.cellId
        );

        try {
          const isExpression = elem.disabledExpType === "Expression";

          const disableVal = isExpression
            ? await (async () => {
                const expr = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable expression:", expr);
                try {
                  const result = eval(expr);
                  console.log("🔒 [Step 5] Disable expression result:", result);
                  return result;
                } catch (evalError) {
                  console.error("🔒 [Step 5] Eval error:", evalError);
                  return false;
                }
              })()
            : await (async () => {
                const sql = await findSQL(
                  elem.disableExpressionLogic, // ← Fixed: was elem.depExpressionLogic
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable SQL:", sql);
                const res = await getQueryResultForGlobalCellUpdate(sql);
                console.log("🔒 [Step 5] Disable SQL Result:", res);
                return res ? Object.values(res)[0] : 0;
              })();

          const isDisabled =
            disableVal === 1 || disableVal === "1" || disableVal === true;

          console.log(
            "🔒 [Step 5] DateTime field will be disabled:",
            isDisabled
          );

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) =>
              cell.cellId === elem.cellId
                ? { ...cell, disabled: isDisabled }
                : cell
            ),
          }));

          console.log("📦 Step 5: Disable logic applied");
        } catch (error) {
          console.error(
            "❌ [Step 5] Error in disable expression logic:",
            error
          );
        }
      }

      // 6️⃣ POLLING LOGIC
      try {
        console.log("⏱️ [Step 6] Processing polling logic");

        for (const item of pollObj ?? []) {
          const cell = item.cell;
          if (!cell?.cellId) continue;

          try {
            const shouldStart = async () => {
              if (cell.pollStartExpType === "Expression") {
                const exp = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                return eval(exp);
              } else {
                const sql = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                return ["1", 1, "true", true].includes(
                  Object.values(sqlRes)[0]
                );
              }
            };

            const shouldStop = async () => {
              if (!cell.pollStopExpressionLogic?.trim()) return false;

              const logic = await findSQL(
                cell.pollStopExpressionLogic,
                cell,
                updatedGridDataTest
              );

              if (cell.pollStartExpType === "Expression") {
                return eval(logic);
              } else {
                const stopRes = await getQueryResultForGlobalCellUpdate(logic);
                return ["1", 1, "true", true].includes(
                  Object.values(stopRes)[0]
                );
              }
            };

            const start = await shouldStart();
            const stop = await shouldStop();

            setPollObj((prevPolls) =>
              prevPolls.map((poll) =>
                poll.cell.cellId === cell.cellId
                  ? {
                      ...poll,
                      autoRefresh: stop ? false : start,
                      pollInterval: start
                        ? cell.pollInterval
                        : poll.pollInterval,
                    }
                  : poll
              )
            );
          } catch (pollError) {
            console.error(
              "❌ [Step 6] Error processing poll for cell:",
              cell.cellId,
              pollError
            );
          }
        }

        console.log("📦 Step 6: Polling logic complete");
      } catch (error) {
        console.error("❌ [Step 6] Error in polling logic:", error);
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log("💾 [FINAL] About to update state with all changes");

      // Deep clone to ensure React detects the change
      const finalGridData = updatedGridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((c) => ({
          ...c,
          // Ensure dropDownFields is preserved if present
          dropDownFields: c.dropDownFields ? [...c.dropDownFields] : [],
        })),
      }));

      console.log("💾 [FINAL] Calling setGridDataTest");
      setGridDataTest(finalGridData);

      console.log("✅ onDateTimeChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onDateTimeChange:", error);
      console.error("❌ Error stack:", error.stack);

      // Show error to user
      alert(
        `Error processing datetime change: ${error.message}\n\nCheck console for details.`
      );
    } finally {
      setLoading(false);
      setIsProcessing(false); // ← Allow re-renders again
    }
  };
  /**
   * Updates the value of a specific cell in the grid data test based on the change event
   * from the comment text area component.
   *
   * @param {Object} e - The event object from the comment text area component.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   */
  const onCommentChange = (e, elem, gridDataTest, setGridDataTest) => {
    setGridDataTest((prevArray) => {
      return prevArray.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              value: e.target.value,
            };
          }
          return cell;
        }),
      }));
    });
  };

  /**
   * Handles number input changes for a specific cell in the grid data.
   * Updates the cell value, evaluates and executes any global or dependent
   * expression logic, and handles enabling or disabling of cells based on
   * expression logic.
   *
   * @param {Object} e - The event object from the input component.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   * @param {Object} pollObj - The polling object for additional operations.
   * @param {Function} setPollObj - The state updater function to update the polling object.
   */
  // const onNumberChange = async (
  //   e,
  //   elem,
  //   gridDataTest,
  //   setGridDataTest,
  //   pollObj,
  //   setPollObj
  // ) => {
  //   // setGridDataTest((prevArray) => {
  //   //   return prevArray.map((item) => ({
  //   //     ...item,
  //   //     cellData: item.cellData.map((cell) => {
  //   //       if (cell.cellId === elem.cellId) {
  //   //         return {
  //   //           ...cell,
  //   //           value: e.target.value,
  //   //         };
  //   //       }
  //   //       return cell;
  //   //     }),
  //   //   }));
  //   // });

  //   // Update the cell value in the gridDataTest
  //   let updatedGridDataTest = gridDataTest.map((item) => ({
  //     ...item,
  //     cellData: item.cellData.map((cell) => {
  //       if (cell.cellId === elem.cellId) {
  //         return {
  //           ...cell,
  //           value: e.target.value ? e.target.value : 0,
  //         };
  //       }
  //       return cell;
  //     }),
  //   }));
  //   await setGridDataTest(updatedGridDataTest);

  //   if (elem.globalExpressionLogic) {
  //     // Get proper sql query in string format after replacing cell ID (eg : {{_2_3}} --> value of cell _2_3)
  //     const sql = await findSQL(
  //       elem.globalExpressionLogic,
  //       elem,
  //       updatedGridDataTest
  //     );
  //     const sqltest = await getQueryResultForGlobalCellUpdate(sql); //use to execute the sql and get the result from the
  //     console.log("sql query => ", sql, "sql result => ", sqltest);

  //     // Update cell values based on SQL test result
  //     updatedGridDataTest = updatedGridDataTest.map((item) => ({
  //       ...item,
  //       cellData: item.cellData.map((cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           // console.log("cell.aliasId", cell.aliasId);
  //           return {
  //             ...cell,
  //             value: sqltest[cell.cellId] || null,
  //             // ? sqltest[cell.cellId]
  //             // : sqltest[cell.aliasId],
  //           };
  //         }
  //         return cell;
  //       }),
  //     }));
  //     await setGridDataTest(updatedGridDataTest);

  //     await updatedGridDataTest.forEach((item) => ({
  //       ...item,
  //       cellData: item.cellData.forEach(async (cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           await onPassiveFieldChange(
  //             // await onPassiveFieldChangeDep(
  //             cell,
  //             updatedGridDataTest,
  //             setGridDataTest,
  //             pollObj,
  //             setPollObj
  //           );
  //         }
  //       }),
  //     }));
  //   }

  //   // if (elem.dependentFields) {
  //   //   elem.dependentFields.map(async (item, index) => {
  //   //     if (item.depExpressionLogic) {
  //   //       if (item.depExpressionType === "Expression") {
  //   //         const sql = await findSQL(
  //   //           item.depExpressionLogic,
  //   //           item,
  //   //           updatedGridDataTest
  //   //         );
  //   //         let val = eval(sql);
  //   //         await setGridDataTest((prevArray) => {
  //   //           return prevArray.map((itm) => ({
  //   //             ...itm,
  //   //             cellData: itm.cellData.map((cell) => {
  //   //               if (cell.cellId === item.cellId) {
  //   //                 return {
  //   //                   ...cell,
  //   //                   value: val,
  //   //                 };
  //   //               }
  //   //               return cell;
  //   //             }),
  //   //           }));
  //   //         });
  //   //       } else {
  //   //         const sql = await findSQL(
  //   //           item.depExpressionLogic,
  //   //           item,
  //   //           updatedGridDataTest
  //   //         );
  //   //         const sqlres =
  //   //           item.fieldType === "Dropdown"
  //   //             ? await getQueryResult(sql)
  //   //             : await getQueryResultForGlobalCellUpdate(sql);
  //   //         // if (sqlres === null) {
  //   //         //   console.log("fieldType", item.fieldType);
  //   //         //   console.log("sql", sql);
  //   //         //   console.log("sqlres", sqlres);
  //   //         // }
  //   //         updatedGridDataTest = updatedGridDataTest.map((i) => ({
  //   //           ...i,
  //   //           cellData: i.cellData.map((cell) => {
  //   //             if (cell.cellId === item.cellId) {
  //   //               if (item.fieldType === "Dropdown") {
  //   //                 return {
  //   //                   ...cell,
  //   //                   dropDownFields: sqlres,
  //   //                 };
  //   //               } else {
  //   //                 return {
  //   //                   ...cell,
  //   //                   value: sqlres === null ? " " : Object.values(sqlres)[0],
  //   //                 };
  //   //               }
  //   //             }
  //   //             return cell;
  //   //           }),
  //   //         }));
  //   //         setGridDataTest(updatedGridDataTest);
  //   //       }
  //   //     }
  //   //   });
  //   // }
  //   if (elem.dependentFields) {
  //     setLoading(true);
  //     console.log("dependent Persent ");
  //     await Promise.all(
  //       elem.dependentFields.map((itm) =>
  //         onDependentCellUpdate(
  //           itm,
  //           updatedGridDataTest,
  //           setGridDataTest,
  //           [elem.cellId] // seed path
  //         )
  //       )
  //     );
  //     setLoading(false);
  //   }
  //   console.log("my elem : ", elem);

  //   if (
  //     elem.disableExpressionLogic &&
  //     elem.disableExpressionLogic.trim().length > 0
  //   ) {
  //     console.log("disabledExpType : ", elem.disabledExpType);
  //     if (elem.disabledExpType === "Expression") {
  //       let exp = await findSQL(
  //         elem.disableExpressionLogic,
  //         elem,
  //         updatedGridDataTest
  //       );
  //       console.log("My disable exp : ", exp);
  //       let expop = eval(exp);
  //       await setGridDataTest((prevArray) => {
  //         return prevArray.map((item) => ({
  //           ...item,
  //           cellData: item.cellData.map((cell) => {
  //             if (cell.cellId === elem.cellId) {
  //               return {
  //                 ...cell,
  //                 disabled: expop ? true : false,
  //               };
  //             }
  //             return cell;
  //           }),
  //         }));
  //       });
  //       // elem.disabled = expop ? true : false;
  //     } else {
  //       let disableSql = elem.disableExpressionLogic.trim();
  //       console.log(
  //         "elem.disableExpressionLogic.trim() : ",
  //         elem.disableExpressionLogic.trim()
  //       );
  //       if (disableSql.length) {
  //         let sql = await findSQL(
  //           elem.depExpressionLogic,
  //           elem,
  //           updatedGridDataTest
  //         );
  //         let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //         let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
  //         await setGridDataTest((prevArray) => {
  //           return prevArray.map((item) => ({
  //             ...item,
  //             cellData: item.cellData.map((cell) => {
  //               if (cell.cellId === elem.cellId) {
  //                 return {
  //                   ...cell,
  //                   disabled: disabled === 1 ? true : false,
  //                 };
  //               }
  //               return cell;
  //             }),
  //           }));
  //         });
  //         // elem.disabled = disabled === 1 ? true : false;
  //       }
  //     }
  //   }

  //   //added by Ashok
  //   pollObj?.forEach(async (item, index) => {
  //     console.log("first cell poll : ", item.cell);
  //     if (item.cell && item.cell.pollStartExpType === "Expression") {
  //       let startExp = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log(
  //         "My Start In Text Change Exp : ",
  //         startExp,
  //         " -->  ",
  //         eval(startExp)
  //       );

  //       let stopExp = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       if (eval(startExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //         // setPollObj((prevPollObj) => ({
  //         //   ...prevPollObj,
  //         //   autoRefresh: true,
  //         //   refreshInterval: pollObj.cell.refreshInterval,
  //         //   // cell: element,
  //         // }));
  //       }

  //       if (eval(stopExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //     }

  //     if (item.cell && item.cell.pollStartExpType === "SQL") {
  //       let startSql = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log("My Start In Text Change SQL : ", startSql);

  //       console.log("outer final sql is : ", startSql);
  //       let sqlRes = "";
  //       sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",

  //       let result =
  //         startSqlRes === 1 ||
  //         startSqlRes === "1" ||
  //         startSqlRes === "true" ||
  //         startSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //       }

  //       let stopSql = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",
  //       let result1 =
  //         stopSqlRes === 1 ||
  //         stopSqlRes === "1" ||
  //         stopSqlRes === "true" ||
  //         stopSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result1) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //       // if (eval(startExp)) {
  //       //   setPollObj((prevPollObj) =>
  //       //     prevPollObj.map((poll) => {
  //       //       if (poll.cell.cellId === item.cell.cellId) {
  //       //         return {
  //       //           ...poll,
  //       //           autoRefresh: true,
  //       //           pollInterval: poll.cell.pollInterval,
  //       //         };
  //       //       }
  //       //       return poll;
  //       //     })
  //       //   );
  //       // setPollObj((prevPollObj) => ({
  //       //   ...prevPollObj,
  //       //   autoRefresh: true,
  //       //   refreshInterval: pollObj.cell.refreshInterval,
  //       //   // cell: element,
  //       // }));
  //     }
  //   });
  // };
  const onNumberChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true); // ← Prevent re-renders during async operations
      setLoading(true);

      console.log("🔢 onNumberChange triggered for:", elem.cellId);
      const newValue = e.target.value ? Number(e.target.value) : 0;

      // 1️⃣ Update the Number value for the cell
      let updatedGridDataTest = gridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((cell) =>
          cell.cellId === elem.cellId ? { ...cell, value: newValue } : cell
        ),
      }));

      console.log("📦 Step 1: Updated number value to:", newValue);

      // 2️⃣ GLOBAL EXPRESSION LOGIC (if present)
      if (elem.globalExpressionLogic?.trim()) {
        try {
          console.log("🌐 [Step 2] Processing global expression");

          const sql = await findSQL(
            elem.globalExpressionLogic,
            elem,
            updatedGridDataTest
          );

          console.log("🌐 [Step 2] Global expression SQL:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🌐 [Step 2] SQL Result:", sqlResult);

          // Apply the SQL result to matching cells
          const changedCells = [];
          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              const newVal =
                sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

              if (newVal !== undefined) {
                const isFile = ["Image", "File"].includes(cell.fieldType);
                const hasChanged = isFile
                  ? cell.fileContent !== newVal
                  : cell.value !== newVal;

                if (hasChanged) {
                  console.log(
                    "🌐 [Step 2] Cell changed:",
                    cell.cellId,
                    "from",
                    isFile ? cell.fileContent : cell.value,
                    "to",
                    newVal
                  );
                  changedCells.push({ ...cell }); // Clone to avoid reference issues

                  return isFile
                    ? { ...cell, fileContent: newVal, value: newVal }
                    : { ...cell, value: newVal };
                }
              }
              return cell;
            }),
          }));

          console.log(
            "📦 Step 2: Applied global expressions, changed cells:",
            changedCells.length
          );

          // 3️⃣ Trigger PASSIVE update for changedCells (sequential)
          for (const changed of changedCells) {
            console.log(
              "🔄 [Step 2] Running passive update for:",
              changed.cellId
            );

            try {
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {}, // Don't update state yet
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
                console.log(
                  "✅ [Step 2] Passive update completed for:",
                  changed.cellId
                );
              }
            } catch (passiveError) {
              console.error(
                "❌ [Step 2] Passive update failed for:",
                changed.cellId,
                passiveError
              );
            }
          }

          console.log("📦 Step 3: Passive updates complete");
        } catch (error) {
          console.error("❌ [Step 2] Error in global expression logic:", error);
        }
      }

      // 4️⃣ Run DEPENDENT FIELD Updates (SEQUENTIAL, NOT PARALLEL!)
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "📌 [Step 4] Processing",
          elem.dependentFields.length,
          "dependent fields SEQUENTIALLY"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (let i = 0; i < elem.dependentFields.length; i++) {
          const depField = elem.dependentFields[i];

          console.log(
            `🔄 [Step 4] [${i + 1}/${
              elem.dependentFields.length
            }] Processing dependent field:`,
            depField.cellId
          );

          try {
            const depResult = await onDependentCellUpdate(
              depField,
              updatedGridDataTest, // ← Use the latest data
              () => {}, // ← Don't update state yet
              [elem.cellId],
              false // ← Mark as NOT top level
            );

            if (Array.isArray(depResult)) {
              updatedGridDataTest = depResult; // ← Use the result immediately
              console.log(
                `✅ [Step 4] [${i + 1}/${
                  elem.dependentFields.length
                }] Dependent field updated:`,
                depField.cellId
              );
            } else {
              console.error(
                "⚠️ [Step 4] Dependent update returned invalid data for:",
                depField.cellId
              );
            }
          } catch (error) {
            console.error(
              `❌ [Step 4] Error processing dependent field ${depField.cellId}:`,
              error
            );
          }
        }

        console.log("📦 Step 4: All dependent fields processed");
      }

      // 5️⃣ DISABLED STATE LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Step 5] Processing disable expression for:",
          elem.cellId
        );

        try {
          const isExpr = elem.disabledExpType === "Expression";

          const disableVal = isExpr
            ? await (async () => {
                const expr = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable expression:", expr);
                try {
                  const result = eval(expr);
                  console.log("🔒 [Step 5] Disable expression result:", result);
                  return result;
                } catch (evalError) {
                  console.error("🔒 [Step 5] Eval error:", evalError);
                  return false;
                }
              })()
            : await (async () => {
                const sql = await findSQL(
                  elem.disableExpressionLogic, // ← Fixed: was elem.depExpressionLogic
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable SQL:", sql);
                const res = await getQueryResultForGlobalCellUpdate(sql);
                console.log("🔒 [Step 5] Disable SQL Result:", res);
                return res ? Object.values(res)[0] : 0;
              })();

          const isDisabled =
            disableVal === 1 || disableVal === "1" || disableVal === true;

          console.log("🔒 [Step 5] Number field will be disabled:", isDisabled);

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) =>
              cell.cellId === elem.cellId
                ? { ...cell, disabled: isDisabled }
                : cell
            ),
          }));

          console.log("📦 Step 5: Disable logic applied");
        } catch (error) {
          console.error(
            "❌ [Step 5] Error in disable expression logic:",
            error
          );
        }
      }

      // 6️⃣ POLLING LOGIC
      try {
        console.log("⏱️ [Step 6] Processing polling logic");

        for (const item of pollObj ?? []) {
          const cell = item.cell;
          if (!cell?.cellId) continue;

          try {
            const shouldStart = async () => {
              if (cell.pollStartExpType === "Expression") {
                const exp = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                return eval(exp);
              } else {
                const sql = await findSQL(
                  cell.pollStartExpressionLogic,
                  cell,
                  updatedGridDataTest
                );
                const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                return ["1", 1, "true", true].includes(
                  Object.values(sqlRes)[0]
                );
              }
            };

            const shouldStop = async () => {
              if (!cell.pollStopExpressionLogic?.trim()) return false;

              const logic = await findSQL(
                cell.pollStopExpressionLogic,
                cell,
                updatedGridDataTest
              );

              if (cell.pollStartExpType === "Expression") {
                return eval(logic);
              } else {
                const stopRes = await getQueryResultForGlobalCellUpdate(logic);
                return ["1", 1, "true", true].includes(
                  Object.values(stopRes)[0]
                );
              }
            };

            const start = await shouldStart();
            const stop = await shouldStop();

            setPollObj((prevPolls) =>
              prevPolls.map((poll) =>
                poll.cell.cellId === cell.cellId
                  ? {
                      ...poll,
                      autoRefresh: stop ? false : start,
                      pollInterval: start
                        ? cell.pollInterval
                        : poll.pollInterval,
                    }
                  : poll
              )
            );
          } catch (pollError) {
            console.error(
              "❌ [Step 6] Error processing poll for cell:",
              cell.cellId,
              pollError
            );
          }
        }

        console.log("📦 Step 6: Polling logic complete");
      } catch (error) {
        console.error("❌ [Step 6] Error in polling logic:", error);
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log("💾 [FINAL] About to update state with all changes");

      // Deep clone to ensure React detects the change
      const finalGridData = updatedGridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((c) => ({
          ...c,
          // Ensure dropDownFields is preserved if present
          dropDownFields: c.dropDownFields ? [...c.dropDownFields] : [],
        })),
      }));

      console.log("💾 [FINAL] Calling setGridDataTest");
      setGridDataTest(finalGridData);

      console.log("✅ onNumberChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onNumberChange:", error);
      console.error("❌ Error stack:", error.stack);

      // Show error to user
      alert(
        `Error processing number change: ${error.message}\n\nCheck console for details.`
      );
    } finally {
      setLoading(false);
      setIsProcessing(false); // ← Allow re-renders again
    }
  };
  const onValueNumberChange = (e, elem, gridDataTest, setGridDataTest) => {
    console.log("Elem for number : ", elem);
    let value = e.target.value;

    // Restrict the number of decimal points based on elem.decimalPoints
    if (elem.decimalPoints !== undefined && elem.decimalPoints > 0) {
      // Create a regex pattern to allow the number up to the decimal limit
      const regex = new RegExp(`^\\d*(\\.\\d{0,${elem.decimalPoints}})?$`);
      if (!regex.test(value)) {
        // If the value doesn't match the pattern, revert to the previous value
        return;
      }
    }

    const updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) =>
        cell.cellId === elem.cellId ? { ...cell, value: value } : cell
      ),
    }));

    setGridDataTest(updatedGridDataTest); // Immediate updates for real-time feedback
  };

  /**
   * Handles the text change event for a specific cell in the grid data test.
   *
   * Updates the cell value in the gridDataTest based on the event value. If global
   * expression logic is provided, it retrieves the SQL query result and updates cell
   * values accordingly. It also handles dependent fields by fetching their SQL results
   * and updating their values or dropdown options. Additionally, it evaluates disable
   * expressions to update the disabled state of cells. If polling logic is defined,
   * it adjusts the auto-refresh state based on start and stop expressions.
   *
   * @param {Object} e - The event object from the text input change.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   * @param {Array} pollObj - The polling object array for managing auto-refresh intervals.
   * @param {Function} setPollObj - The state updater function to update the polling object.
   */
  // const onTextChange = async (
  //   e,
  //   elem,
  //   gridDataTest,
  //   setGridDataTest,
  //   pollObj,
  //   setPollObj
  // ) => {
  //   console.log("inside the text change ");
  //   let updatedGridDataTest = gridDataTest.map((item) => ({
  //     ...item,
  //     cellData: item.cellData.map((cell) => {
  //       if (cell.cellId === elem.cellId) {
  //         // console.log("text value : ", e.target.value);
  //         return {
  //           ...cell,
  //           value: e.target.value,
  //         };
  //       }
  //       return cell;
  //     }),
  //   }));
  //   console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
  //   await setGridDataTest(updatedGridDataTest);

  //   console.log("my elim : ", elem);

  //   if (elem.globalExpressionLogic) {
  //     // Get SQL query result
  //     const sql = await findSQL(
  //       elem.globalExpressionLogic,
  //       elem,
  //       updatedGridDataTest
  //     );
  //     const sqltest = await getQueryResultForGlobalCellUpdate(sql);
  //     console.log("sql query => ", sql, "sql result => ", sqltest);

  //     // Update cell values based on SQL test result
  //     updatedGridDataTest = updatedGridDataTest.map((item) => ({
  //       ...item,
  //       cellData: item.cellData.map((cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           // console.log("cell.aliasId", cell.aliasId);
  //           return {
  //             ...cell,
  //             value: sqltest[cell.cellId] || null,
  //             // sqltest[cell.cellId] !== undefined
  //             //   ? sqltest[cell.cellId]
  //             //   : sqltest[cell.aliasId],
  //           };
  //         }
  //         return cell;
  //       }),
  //     }));

  //     await setGridDataTest(updatedGridDataTest);
  //     console.log("before calling the passive value change");
  //     await updatedGridDataTest.forEach((item) => ({
  //       ...item,
  //       cellData: item.cellData.forEach(async (cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           await onPassiveFieldChange(
  //             // await onPassiveFieldChangeDep
  //             cell,
  //             updatedGridDataTest,
  //             setGridDataTest,
  //             pollObj,
  //             setPollObj
  //           );
  //         }
  //       }),
  //     }));
  //   }
  //   if (elem.dependentFields) {
  //     setLoading(true);
  //     await Promise.all(
  //       elem.dependentFields.map((itm) =>
  //         onDependentCellUpdate(
  //           itm,
  //           updatedGridDataTest,
  //           setGridDataTest,
  //           [elem.cellId] // seed path
  //         )
  //       )
  //     );
  //     setLoading(false);
  //   }

  //   if (
  //     elem.disableExpressionLogic &&
  //     elem.disableExpressionLogic.trim().length > 0
  //   ) {
  //     console.log("disable Exp logic type : ", elem.disabledExpType);
  //     if (elem.disabledExpType === "Expression") {
  //       let exp = await findSQL(
  //         elem.disableExpressionLogic,
  //         elem,
  //         updatedGridDataTest
  //       );
  //       console.log("disable Exp : ", exp);
  //       let expop = eval(exp);
  //       await setGridDataTest((prevArray) => {
  //         return prevArray.map((item) => ({
  //           ...item,
  //           cellData: item.cellData.map((cell) => {
  //             if (cell.cellId === elem.cellId) {
  //               return {
  //                 ...cell,
  //                 disabled: expop ? true : false,
  //               };
  //             }
  //             return cell;
  //           }),
  //         }));
  //       });
  //       // elem.disabled = expop ? true : false;
  //     } else {
  //       let disableSql = elem.disableExpressionLogic.trim();

  //       if (disableSql.length) {
  //         let sql = await findSQL(
  //           elem.depExpressionLogic,
  //           elem,
  //           updatedGridDataTest
  //         );
  //         let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //         let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
  //         await setGridDataTest((prevArray) => {
  //           return prevArray.map((item) => ({
  //             ...item,
  //             cellData: item.cellData.map((cell) => {
  //               if (cell.cellId === elem.cellId) {
  //                 return {
  //                   ...cell,
  //                   disabled: disabled === 1 ? true : false,
  //                 };
  //               }
  //               return cell;
  //             }),
  //           }));
  //         });
  //         // elem.disabled = disabled === 1 ? true : false;
  //       }
  //     }
  //   }

  //   //modified by Ashok
  //   pollObj.forEach(async (item, index) => {
  //     console.log("first cell poll : ", item.cell);
  //     if (item.cell && item.cell.pollStartExpType === "Expression") {
  //       let startExp = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log(
  //         "My Start In Text Change Exp : ",
  //         startExp,
  //         " -->  ",
  //         eval(startExp)
  //       );

  //       let stopExp = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       if (eval(startExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //         // setPollObj((prevPollObj) => ({
  //         //   ...prevPollObj,
  //         //   autoRefresh: true,
  //         //   refreshInterval: pollObj.cell.refreshInterval,
  //         //   // cell: element,
  //         // }));
  //       }

  //       if (eval(stopExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //     }

  //     if (item.cell && item.cell.pollStartExpType === "SQL") {
  //       let startSql = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log("My Start In Text Change SQL : ", startSql);

  //       console.log("outer final sql is : ", startSql);
  //       let sqlRes = "";
  //       sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",

  //       let result =
  //         startSqlRes === 1 ||
  //         startSqlRes === "1" ||
  //         startSqlRes === "true" ||
  //         startSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //       }

  //       let stopSql = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",
  //       let result1 =
  //         stopSqlRes === 1 ||
  //         stopSqlRes === "1" ||
  //         stopSqlRes === "true" ||
  //         stopSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result1) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //       // if (eval(startExp)) {
  //       //   setPollObj((prevPollObj) =>
  //       //     prevPollObj.map((poll) => {
  //       //       if (poll.cell.cellId === item.cell.cellId) {
  //       //         return {
  //       //           ...poll,
  //       //           autoRefresh: true,
  //       //           pollInterval: poll.cell.pollInterval,
  //       //         };
  //       //       }
  //       //       return poll;
  //       //     })
  //       //   );
  //       // setPollObj((prevPollObj) => ({
  //       //   ...prevPollObj,
  //       //   autoRefresh: true,
  //       //   refreshInterval: pollObj.cell.refreshInterval,
  //       //   // cell: element,
  //       // }));
  //     }
  //   });
  // };
  const onTextChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true);
      setLoading(true);

      console.log("📝 onTextChange triggered for:", elem.cellId);
      const newValue = e.target.value;

      // 1️⃣ Update the value of the current cell
      let updatedGridDataTest = gridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((cell) =>
          cell.cellId === elem.cellId ? { ...cell, value: newValue } : cell
        ),
      }));
      console.log(
        "📦 Step 1: Updated current cell value:",
        updatedGridDataTest
      );

      // 2️⃣ GLOBAL EXPRESSION LOGIC
      if (elem.globalExpressionLogic?.trim()) {
        const sql = await findSQL(
          elem.globalExpressionLogic,
          elem,
          updatedGridDataTest
        );
        const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
        console.log("🌐 [Global Expression SQL]", sql);
        console.log("🧩 Result =>", sqlResult);

        // Apply new values from global expression result
        const changedCells = [];
        updatedGridDataTest = updatedGridDataTest.map((form) => ({
          ...form,
          cellData: form.cellData.map((cell) => {
            const newVal =
              sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];
            if (newVal !== undefined) {
              const isFile = ["Image", "File"].includes(cell.fieldType);
              const hasChanged = isFile
                ? cell.fileContent !== newVal
                : cell.value !== newVal;

              if (hasChanged) {
                changedCells.push({ ...cell }); // Clone to avoid reference issues
                return {
                  ...cell,
                  ...(isFile
                    ? { fileContent: newVal, value: newVal }
                    : { value: newVal }),
                };
              }
            }
            return cell;
          }),
        }));
        console.log(
          "📦 Step 2: Applied global expressions:",
          updatedGridDataTest
        );

        // 3️⃣ Run PASSIVE update for changed cells (sequentially)
        for (const changed of changedCells) {
          console.log("🔄 Running passive update for:", changed.cellId);
          const passiveResult = await onPassiveFieldChange(
            changed,
            updatedGridDataTest,
            () => {}, // Don't update state yet
            pollObj,
            setPollObj,
            [elem.cellId]
          );

          // Update with the result
          if (Array.isArray(passiveResult)) {
            updatedGridDataTest = passiveResult;
          }
        }
        console.log(
          "📦 Step 3: Passive updates complete:",
          updatedGridDataTest
        );
      }

      // 4️⃣ Run DEPENDENT FIELD updates (SEQUENTIALLY, NOT IN PARALLEL!)
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "🔄 Processing",
          elem.dependentFields.length,
          "dependent fields"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (const dep of elem.dependentFields) {
          console.log("🔄 Processing dependent field:", dep.cellId);

          const depResult = await onDependentCellUpdate(
            dep,
            updatedGridDataTest, // ← Pass the latest data
            () => {}, // ← Don't update state yet
            [elem.cellId],
            false // ← Mark as NOT top level
          );

          // Update with the latest result
          if (Array.isArray(depResult)) {
            updatedGridDataTest = depResult;
            console.log("✅ Dependent field updated:", dep.cellId);
          }
        }

        console.log(
          "📦 Step 4: All dependent fields processed:",
          updatedGridDataTest
        );
      }

      // 5️⃣ DISABLE EXPRESSION LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log("🔒 Processing disable expression for:", elem.cellId);
        const isExpr = elem.disabledExpType === "Expression";

        const disableVal = isExpr
          ? eval(
              await findSQL(
                elem.disableExpressionLogic,
                elem,
                updatedGridDataTest
              )
            )
          : await (async () => {
              const sql = await findSQL(
                elem.disableExpressionLogic,
                elem,
                updatedGridDataTest
              );
              console.log("🔒 Disable SQL:", sql);
              const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
              console.log("🔒 Disable SQL Result:", sqlRes);
              return sqlRes ? Object.values(sqlRes)[0] : 0;
            })();

        const isDisabled =
          disableVal === 1 || disableVal === "1" || disableVal === true;
        console.log("🔒 Field will be disabled:", isDisabled);

        updatedGridDataTest = updatedGridDataTest.map((form) => ({
          ...form,
          cellData: form.cellData.map((cell) =>
            cell.cellId === elem.cellId
              ? { ...cell, disabled: isDisabled }
              : cell
          ),
        }));
        console.log("📦 Step 5: Disable logic applied:", updatedGridDataTest);
      }

      // 6️⃣ POLL CONFIG: check polling conditions
      for (const item of pollObj) {
        const { cell } = item;
        if (!cell?.cellId) continue;

        const shouldStart = async () => {
          if (cell.pollStartExpType === "Expression") {
            const exp = await findSQL(
              cell.pollStartExpressionLogic,
              cell,
              updatedGridDataTest
            );
            return eval(exp);
          }

          // SQL-based start
          const sql = await findSQL(
            cell.pollStartExpressionLogic,
            cell,
            updatedGridDataTest
          );
          const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
          const result = sqlRes ? Object.values(sqlRes)[0] : 0;
          return result === 1 || result === "1" || result === true;
        };

        const shouldStop = async () => {
          if (!cell.pollStopExpressionLogic) return false;

          const expOrSql = await findSQL(
            cell.pollStopExpressionLogic,
            cell,
            updatedGridDataTest
          );

          if (cell.pollStartExpType === "Expression") {
            return eval(expOrSql);
          } else {
            const sqlRes = await getQueryResultForGlobalCellUpdate(expOrSql);
            const result = sqlRes ? Object.values(sqlRes)[0] : 0;
            return result === 1 || result === "1" || result === true;
          }
        };

        const start = await shouldStart();
        const stop = await shouldStop();

        setPollObj((prevState) =>
          prevState.map((poll) =>
            poll.cell.cellId === cell.cellId
              ? {
                  ...poll,
                  autoRefresh: stop ? false : start,
                  pollInterval: start ? cell.pollInterval : poll.pollInterval,
                }
              : poll
          )
        );
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log(
        "💾 Final state update with all changes:",
        updatedGridDataTest
      );
      setGridDataTest(
        updatedGridDataTest.map((form) => ({
          ...form,
          cellData: form.cellData.map((c) => ({ ...c })),
        }))
      );

      console.log("✅ onTextChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onTextChange:", error);
      console.error("Stack:", error.stack);
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };

  const onValueTextChange = async (e, elem, gridDataTest, setGridDataTest) => {
    const updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) =>
        cell.cellId === elem.cellId ? { ...cell, value: e.target.value } : cell
      ),
    }));
    console.log(
      "upadetd gridDataTest  in onValueTextChange : ",
      updatedGridDataTest
    );
    await setGridDataTest(updatedGridDataTest); // Update state without async/await for real-time typing
  };

  const onCellValueChange2 = async (e, elem, gridDataTest, setGridDataTest) => {
    // Update the cell value in the gridDataTest
    if (elem.fieldType === "Dropdown") {
      let updatedGridDataTest = gridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              value: e.target.value,
            };
          }
          return cell;
        }),
      }));
      setGridDataTest(updatedGridDataTest);

      if (elem.globalExpressionLogic) {
        // Get SQL query result
        const sql = await findSQL(
          elem.globalExpressionLogic,
          elem,
          updatedGridDataTest
        );
        const sqltest = await getQueryResultForGlobalCellUpdate(sql);
        // console.log(sqltest);

        // Update cell values based on SQL test result
        updatedGridDataTest = updatedGridDataTest.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (
              sqltest.hasOwnProperty(cell.cellId) ||
              sqltest.hasOwnProperty(cell.aliasId)
            ) {
              return {
                ...cell,
                value:
                  sqltest[cell.cellId] !== undefined
                    ? sqltest[cell.cellId]
                    : sqltest[cell.aliasId],
              };
            }
            return cell;
          }),
        }));
        setGridDataTest(updatedGridDataTest);
      }
      if (elem.dependentFields) {
        elem.dependentFields.map(async (item, index) => {
          if (item.depExpressionLogic) {
            const sql = await findSQL(
              item.depExpressionLogic,
              item,
              updatedGridDataTest
            );
            const sqlres = await getQueryResultForGlobalCellUpdate(sql);
            updatedGridDataTest = updatedGridDataTest.map((i) => ({
              ...i,
              cellData: i.cellData.map((cell) => {
                if (cell.cellId === item.cellId) {
                  return {
                    ...cell,
                    value: Object.values(sqlres)[0],
                  };
                }
                return cell;
              }),
            }));
            setGridDataTest(updatedGridDataTest);
          }
        });
      }
    }
  };

  const processDependentFields = async (dependentFields, updatedGridData) => {
    console.log("DepeFields in processDependentFields: ", dependentFields);
    for (const item of dependentFields) {
      try {
        if (item.depExpressionLogic) {
          const sql = await findSQL(
            item.depExpressionLogic,
            item,
            updatedGridData
          );
          console.log("Dropdown Sql:", sql);

          const sqlres =
            item.fieldType === "Dropdown"
              ? await getQueryResult(sql)
              : await getQueryResultForGlobalCellUpdate(sql);

          updatedGridData = updatedGridData.map((i) => ({
            ...i,
            cellData: i.cellData.map((cell) => {
              if (cell.cellId === item.cellId) {
                return item.fieldType === "Dropdown"
                  ? { ...cell, dropDownFields: sqlres }
                  : {
                      ...cell,
                      value: sqlres ? Object.values(sqlres)[0] : " ",
                    };
              }
              return cell;
            }),
          }));

          // Recursively process nested dependent fields
          console.log("My Item in Dropdown : ", item);
          if (item.dependentFields) {
            updatedGridData = await processDependentFields(
              item.dependentFields,
              updatedGridData
            );
          }
        }

        if (item.disableExpressionLogic) {
          if (item.disabledExpType === "Expression") {
            console.log("Expression is true: ", item);
            let exp = await findSQL(
              item.disableExpressionLogic,
              item,
              updatedGridData
            );
            console.log("final disable exp item : ", item);
            console.log("final disable exp : ", exp);
            let expop = eval(exp);

            console.log("my expop : ", expop);
            console.log(
              "my expop status : ",
              expop === "1" || expop ? true : false
            );
            item.disabled = expop === "1" || expop ? true : false;
            const updatedData = updatedGridData?.map((form) => ({
              ...form,
              cellData: form.cellData.map(
                (c) =>
                  c.cellId === item.cellId
                    ? {
                        ...c,
                        disabled: expop === "1" || expop ? true : false,
                      } // Update the object with the new cellName
                    : c // Keep the original object if condition is not met
              ),
            }));
            console.log("final updated data : ", updatedData);

            updatedGridData = updatedData;
          } else {
            let disableSql = item.disableExpressionLogic.trim();
            console.log("disable sql : ", disableSql);
            if (disableSql.length) {
              let sql = await findSQL(
                item.disableExpressionLogic,
                item,
                updatedGridData
              );
              console.log("outer final sql is : ", sql);
              let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
              console.log("my new sqlRes : ", sqlRes);
              let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
              console.log("disabled : ", disabled);
              item.disabled =
                disabled === 1 ||
                disabled === "1" ||
                disabled === "true" ||
                disabled === true;
              console.log(
                "disabeled status : ",
                disabled === 1 ||
                  disabled === "1" ||
                  disabled === "true" ||
                  disabled === true
              );
              console.log("final item : ", item);
              const updatedData = updatedGridData?.map((form) => ({
                ...form,
                cellData: form.cellData.map(
                  (c) =>
                    c.cellId === item.cellId
                      ? {
                          ...c,
                          disabled:
                            disabled === 1 ||
                            disabled === "1" ||
                            disabled === "true" ||
                            disabled === "" ||
                            disabled === true,
                        } // Update the object with the new cellName
                      : c // Keep the original object if condition is not met
                ),
              }));
              console.log("final updated data : ", updatedData);

              updatedGridData = updatedData;
            }
          }
        }
      } catch (error) {
        console.error("Error processing dependent field:", item, error);
      }
    }

    return updatedGridData;
  };

  /**
   * Handles cell value changes in the grid data test and updates the values
   * of dependent cells based on expression logic.
   *
   * @param {Object} e - The event object from the input component.
   * @param {Object} elem - The element representing the cell whose value is being updated.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   * @param {Object} pollObj - The polling object for additional operations.
   * @param {Function} setPollObj - The state updater function to update the polling object.
   */
  // const onCellValueChange = async (
  //   e,
  //   elem,
  //   gridDataTest,
  //   setGridDataTest,
  //   pollObj,
  //   setPollObj
  // ) => {
  //   setLoading(true);
  //   console.log("DropDown Change", elem);
  //   // Update the cell value in the gridDataTest
  //   let updatedGridDataTest = gridDataTest.map((item) => ({
  //     ...item,
  //     cellData: item.cellData.map((cell) => {
  //       if (cell.cellId === elem.cellId) {
  //         return {
  //           ...cell,
  //           value: e.target.value === undefined ? "" : e.target.value,
  //         };
  //       }
  //       return cell;
  //     }),
  //   }));
  //   setGridDataTest(updatedGridDataTest);

  //   // if (elem.globalExpressionLogic) {
  //   //   // Get SQL query result
  //   //   const sql = await findSQL(
  //   //     elem.globalExpressionLogic,
  //   //     elem,
  //   //     updatedGridDataTest
  //   //   );
  //   //   const sqltest = await getQueryResultForGlobalCellUpdate(sql);
  //   //   console.log("sql query => ", sql, "sql result => ", sqltest);

  //   //   // Update cell values based on SQL test result
  //   //   updatedGridDataTest = updatedGridDataTest.map((item) => ({
  //   //     ...item,
  //   //     cellData: item.cellData.map((cell) => {
  //   //       if (
  //   //         sqltest.hasOwnProperty(cell.cellId) ||
  //   //         sqltest.hasOwnProperty(cell.aliasId)
  //   //       ) {
  //   //         return {
  //   //           ...cell,
  //   //           value:
  //   //             sqltest[cell.cellId] !== undefined
  //   //               ? sqltest[cell.cellId]
  //   //               : sqltest[cell.aliasId],
  //   //         };
  //   //       }
  //   //       return cell;
  //   //     }),
  //   //   }));
  //   //   setGridDataTest(updatedGridDataTest);
  //   // }
  //   if (elem.globalExpressionLogic) {
  //     // Get SQL query result
  //     const sql = await findSQL(
  //       elem.globalExpressionLogic,
  //       elem,
  //       updatedGridDataTest
  //     );
  //     const sqltest = await getQueryResultForGlobalCellUpdate(sql);
  //     console.log("sql query => ", sql, "sql result => ", sqltest);

  //     // Update cell values based on SQL test result
  //     updatedGridDataTest = updatedGridDataTest.map((item) => ({
  //       ...item,
  //       cellData: item.cellData.map((cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           // console.log("cell.aliasId", cell.aliasId);
  //           return {
  //             ...cell,
  //             value:
  //               sqltest[cell.cellId] !== undefined
  //                 ? sqltest[cell.cellId]
  //                 : sqltest[cell.aliasId],
  //           };
  //         }
  //         return cell;
  //       }),
  //     }));

  //     await setGridDataTest(updatedGridDataTest);
  //     console.log("before calling the passive value change");
  //     await updatedGridDataTest.forEach((item) => ({
  //       ...item,
  //       cellData: item.cellData.forEach(async (cell) => {
  //         if (
  //           sqltest.hasOwnProperty(cell.cellId) ||
  //           sqltest.hasOwnProperty(cell.aliasId)
  //         ) {
  //           await onPassiveFieldChange(
  //             // await onPassiveFieldChangeDep
  //             cell,
  //             updatedGridDataTest,
  //             setGridDataTest,
  //             pollObj,
  //             setPollObj
  //           );
  //         }
  //       }),
  //     }));
  //   }

  //   // if (elem.dependentFields) {
  //   //   elem.dependentFields.map(async (item, index) => {
  //   //     console.log("My Item : ", item);
  //   //     if (item.depExpressionLogic) {
  //   //       const sql = await findSQL(
  //   //         item.depExpressionLogic,
  //   //         item,
  //   //         updatedGridDataTest
  //   //       );
  //   //       console.log("Dropdown Sql : ", sql);
  //   //       const sqlres =
  //   //         item.fieldType === "Dropdown"
  //   //           ? await getQueryResult(sql)
  //   //           : await getQueryResultForGlobalCellUpdate(sql);
  //   //       // if (sqlres === null) {
  //   //       //   console.log("fieldType", item.fieldType);
  //   //       //   console.log("sql", sql);
  //   //       //   console.log("sqlres", sqlres);
  //   //       // }
  //   //       updatedGridDataTest = updatedGridDataTest.map((i) => ({
  //   //         ...i,
  //   //         cellData: i.cellData.map((cell) => {
  //   //           if (cell.cellId === item.cellId) {
  //   //             if (item.fieldType === "Dropdown") {
  //   //               return {
  //   //                 ...cell,
  //   //                 dropDownFields: sqlres,
  //   //               };
  //   //             } else {
  //   //               return {
  //   //                 ...cell,
  //   //                 value: sqlres === null ? " " : Object.values(sqlres)[0],
  //   //               };
  //   //             }
  //   //           }
  //   //           return cell;
  //   //         }),
  //   //       }));
  //   //       setGridDataTest(updatedGridDataTest);
  //   //     }
  //   //   });
  //   // }

  //   //for the dep fileds with the chanining

  //   // if (elem.dependentFields) {
  //   //   console.log("Elem inside depFiedls : ", elem);

  //   //   updatedGridDataTest = await processDependentFields(
  //   //     elem.dependentFields,
  //   //     updatedGridDataTest
  //   //   );
  //   //   setGridDataTest(updatedGridDataTest);
  //   // }

  //   if (elem.dependentFields) {
  //     setLoading(true);
  //     console.log("dependent Persent ");
  //     await Promise.all(
  //       elem.dependentFields.map((itm) =>
  //         onDependentCellUpdate(
  //           itm,
  //           updatedGridDataTest,
  //           setGridDataTest,
  //           [elem.cellId] // seed path
  //         )
  //       )
  //     );
  //     setLoading(false);
  //   }
  //   setLoading(false);

  //   // pollObj.forEach(async (item, index) => {
  //   //   if (item.cell && item.cell.pollStartExpType === "Expression") {
  //   //     let startExp = await findSQL(
  //   //       item.cell.pollStartExpressionLogic,
  //   //       item.cell,
  //   //       updatedGridDataTest
  //   //     );
  //   //     let stopExp = await findSQL(
  //   //       item.cell.pollStopExpressionLogic,
  //   //       item.cell,
  //   //       updatedGridDataTest
  //   //     );

  //   //     if (eval(startExp)) {
  //   //       setPollObj((prevPollObj) =>
  //   //         prevPollObj.map((poll) => {
  //   //           if (poll.cell.cellId === item.cell.cellId) {
  //   //             return {
  //   //               ...poll,
  //   //               autoRefresh: true,
  //   //               pollInterval: poll.cell.pollInterval,
  //   //             };
  //   //           }
  //   //           return poll;
  //   //         })
  //   //       );
  //   //       // setPollObj((prevPollObj) => ({
  //   //       //   ...prevPollObj,
  //   //       //   autoRefresh: true,
  //   //       //   refreshInterval: pollObj.cell.refreshInterval,
  //   //       //   // cell: element,
  //   //       // }));
  //   //     }
  //   //     if (eval(stopExp)) {
  //   //       setPollObj((prevPollObj) =>
  //   //         prevPollObj.map((poll) => {
  //   //           if (poll.cell.cellId === item.cell.cellId)
  //   //             return {
  //   //               ...poll,
  //   //               autoRefresh: false,
  //   //             };
  //   //           return poll;
  //   //         })
  //   //       );
  //   //       // setPollObj((prevPollObj) => ({
  //   //       //   ...prevPollObj,
  //   //       //   autoRefresh: false,
  //   //       //   // refreshInterval: pollObj.cell.refreshInterval,
  //   //       //   // cell: element,
  //   //       // }));
  //   //     }
  //   //   }
  //   // });

  //   //added by Ashok
  //   pollObj.forEach(async (item, index) => {
  //     console.log("first cell poll : ", item.cell);
  //     if (item.cell && item.cell.pollStartExpType === "Expression") {
  //       let startExp = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log(
  //         "My Start In Text Change Exp : ",
  //         startExp,
  //         " -->  ",
  //         eval(startExp)
  //       );

  //       let stopExp = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       if (eval(startExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //         // setPollObj((prevPollObj) => ({
  //         //   ...prevPollObj,
  //         //   autoRefresh: true,
  //         //   refreshInterval: pollObj.cell.refreshInterval,
  //         //   // cell: element,
  //         // }));
  //       }

  //       if (eval(stopExp)) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //     }

  //     if (item.cell && item.cell.pollStartExpType === "SQL") {
  //       let startSql = await findSQL(
  //         item.cell.pollStartExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );
  //       console.log("My Start In Text Change SQL : ", startSql);

  //       console.log("outer final sql is : ", startSql);
  //       let sqlRes = "";
  //       sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",

  //       let result =
  //         startSqlRes === 1 ||
  //         startSqlRes === "1" ||
  //         startSqlRes === "true" ||
  //         startSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId) {
  //               return {
  //                 ...poll,
  //                 autoRefresh: true,
  //                 pollInterval: poll.cell.pollInterval,
  //               };
  //             }
  //             return poll;
  //           })
  //         );
  //       }

  //       let stopSql = await findSQL(
  //         item.cell.pollStopExpressionLogic,
  //         item.cell,
  //         updatedGridDataTest
  //       );

  //       sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
  //       console.log("my new sqlRes : ", sqlRes);
  //       let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
  //       // console.log("disabled : ", startSqlRes);
  //       // item.disabled =
  //       //   disabled === 1 ||
  //       //   disabled === "1" ||
  //       //   disabled === "true" ||
  //       //   disabled === true;
  //       // console.log(
  //       //   "disabeled status : ",
  //       let result1 =
  //         stopSqlRes === 1 ||
  //         stopSqlRes === "1" ||
  //         stopSqlRes === "true" ||
  //         stopSqlRes === true;
  //       // );
  //       console.log("final item : ", item);
  //       if (result1) {
  //         setPollObj((prevPollObj) =>
  //           prevPollObj.map((poll) => {
  //             if (poll.cell.cellId === item.cell.cellId)
  //               return {
  //                 ...poll,
  //                 autoRefresh: false,
  //               };
  //             return poll;
  //           })
  //         );
  //       }
  //       // if (eval(startExp)) {
  //       //   setPollObj((prevPollObj) =>
  //       //     prevPollObj.map((poll) => {
  //       //       if (poll.cell.cellId === item.cell.cellId) {
  //       //         return {
  //       //           ...poll,
  //       //           autoRefresh: true,
  //       //           pollInterval: poll.cell.pollInterval,
  //       //         };
  //       //       }
  //       //       return poll;
  //       //     })
  //       //   );
  //       // setPollObj((prevPollObj) => ({
  //       //   ...prevPollObj,
  //       //   autoRefresh: true,
  //       //   refreshInterval: pollObj.cell.refreshInterval,
  //       //   // cell: element,
  //       // }));
  //     }
  //   });
  // };

  const onCellValueChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true);
      setLoading(true);

      console.log("🟣 onCellValueChange triggered for:", elem.cellId);
      const newValue = e.target.value !== undefined ? e.target.value : "";
      console.log("🟣 New value:", newValue);

      // 1️⃣ Update dropdown value in the grid
      let updatedGridDataTest = gridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((cell) =>
          cell.cellId === elem.cellId ? { ...cell, value: newValue } : cell
        ),
      }));

      console.log("📦 Step 1: Updated dropdown value to:", newValue);
      console.log(
        "📦 Step 1: Current dropdown fields:",
        updatedGridDataTest.flatMap((f) =>
          f.cellData
            .filter((c) => c.fieldType === "Dropdown")
            .map((c) => ({
              cellId: c.cellId,
              count: c.dropDownFields?.length || 0,
            }))
        )
      );

      // 2️⃣ GLOBAL EXPRESSION LOGIC
      if (elem.globalExpressionLogic?.trim()) {
        try {
          console.log("🌐 [Step 2] Processing global expression");

          const sql = await findSQL(
            elem.globalExpressionLogic,
            elem,
            updatedGridDataTest
          );

          console.log("🌐 [Step 2] Global expression SQL:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🌐 [Step 2] SQL Result:", sqlResult);

          const changedCells = [];

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              const newVal =
                sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

              if (newVal !== undefined) {
                const isFile = ["File", "Image"].includes(cell.fieldType);
                const hasChanged = isFile
                  ? cell.fileContent !== newVal
                  : cell.value !== newVal;

                if (hasChanged) {
                  console.log(
                    "🌐 [Step 2] Cell changed:",
                    cell.cellId,
                    "from",
                    isFile ? cell.fileContent : cell.value,
                    "to",
                    newVal
                  );
                  changedCells.push({ ...cell });

                  return isFile
                    ? { ...cell, fileContent: newVal, value: newVal }
                    : { ...cell, value: newVal };
                }
              }
              return cell;
            }),
          }));

          console.log(
            "📦 Step 2: Applied global expressions, changed cells:",
            changedCells.length
          );

          // 3️⃣ Passive Changes (sequential)
          for (const changed of changedCells) {
            console.log(
              "🔄 [Step 2] Running passive update for:",
              changed.cellId
            );

            try {
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {},
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
                console.log(
                  "✅ [Step 2] Passive update completed for:",
                  changed.cellId
                );
              }
            } catch (passiveError) {
              console.error(
                "❌ [Step 2] Passive update failed for:",
                changed.cellId,
                passiveError
              );
            }
          }

          console.log("📦 Step 3: Passive updates complete");
        } catch (error) {
          console.error("❌ [Step 2] Error in global expression logic:", error);
        }
      }

      // 4️⃣ DEPENDENT FIELDS (SEQUENTIAL, NOT PARALLEL!)
      if (elem.dependentFields?.length > 0) {
        console.log(
          "📌 [Step 4] Processing",
          elem.dependentFields.length,
          "dependent fields SEQUENTIALLY"
        );

        for (let i = 0; i < elem.dependentFields.length; i++) {
          const dep = elem.dependentFields[i];

          console.log(
            `🔄 [Step 4] [${i + 1}/${
              elem.dependentFields.length
            }] Processing dependent field:`,
            dep.cellId
          );

          // Check dropdown state BEFORE processing
          const beforeState = updatedGridDataTest.flatMap((f) =>
            f.cellData
              .filter((c) => c.fieldType === "Dropdown")
              .map((c) => ({
                cellId: c.cellId,
                count: c.dropDownFields?.length || 0,
              }))
          );
          console.log(
            `🔄 [Step 4] BEFORE processing ${dep.cellId}, dropdown fields:`,
            beforeState
          );

          try {
            const result = await onDependentCellUpdate(
              dep,
              updatedGridDataTest,
              () => {},
              [elem.cellId],
              false
            );

            console.log(`🔄 [Step 4] Result received for ${dep.cellId}:`, {
              isArray: Array.isArray(result),
              length: result?.length,
              type: typeof result,
            });

            if (Array.isArray(result) && result.length > 0) {
              // ✅ CRITICAL: Update the variable with returned data
              updatedGridDataTest = result;

              // Check dropdown state AFTER processing
              const afterState = updatedGridDataTest.flatMap((f) =>
                f.cellData
                  .filter((c) => c.fieldType === "Dropdown")
                  .map((c) => ({
                    cellId: c.cellId,
                    count: c.dropDownFields?.length || 0,
                    sample: c.dropDownFields?.[0],
                  }))
              );
              console.log(
                `✅ [Step 4] [${i + 1}/${
                  elem.dependentFields.length
                }] AFTER processing ${dep.cellId}, dropdown fields:`,
                afterState
              );
            } else {
              console.error(
                `❌ [Step 4] Invalid result from onDependentCellUpdate for ${dep.cellId}:`,
                result
              );
            }
          } catch (error) {
            console.error(
              `❌ [Step 4] Error processing dependent field ${dep.cellId}:`,
              error
            );
            console.error(`❌ [Step 4] Error stack:`, error.stack);
          }
        }

        console.log("📦 Step 4: All dependent fields processed");

        // Final check after all dependents
        const finalDependentState = updatedGridDataTest.flatMap((f) =>
          f.cellData
            .filter((c) => c.fieldType === "Dropdown")
            .map((c) => ({
              cellId: c.cellId,
              count: c.dropDownFields?.length || 0,
              hasFields: !!c.dropDownFields,
              isArray: Array.isArray(c.dropDownFields),
            }))
        );
        console.log(
          "📦 Step 4: Final dropdown state after all dependents:",
          finalDependentState
        );
      }

      // 5️⃣ DISABLE EXPRESSION LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Step 5] Processing disable expression for:",
          elem.cellId
        );

        try {
          const isExpression = elem.disabledExpType === "Expression";

          const evaluatedDisabled = isExpression
            ? await (async () => {
                const expr = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable expression:", expr);
                try {
                  const result = eval(expr);
                  console.log("🔒 [Step 5] Disable expression result:", result);
                  return result;
                } catch (evalError) {
                  console.error("🔒 [Step 5] Eval error:", evalError);
                  return false;
                }
              })()
            : await (async () => {
                const sql = await findSQL(
                  elem.disableExpressionLogic,
                  elem,
                  updatedGridDataTest
                );
                console.log("🔒 [Step 5] Disable SQL:", sql);
                const res = await getQueryResultForGlobalCellUpdate(sql);
                console.log("🔒 [Step 5] Disable SQL Result:", res);
                return res ? Object.values(res)[0] : false;
              })();

          const isDisabled =
            evaluatedDisabled === 1 ||
            evaluatedDisabled === "1" ||
            evaluatedDisabled === true;

          console.log("🔒 [Step 5] Dropdown will be disabled:", isDisabled);

          // Preserve ALL properties including dropDownFields
          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              if (cell.cellId === elem.cellId) {
                return {
                  ...cell,
                  disabled: isDisabled,
                };
              }
              return cell;
            }),
          }));

          console.log("📦 Step 5: Disable logic applied");

          // Verify dropdown fields still present
          const afterDisableState = updatedGridDataTest.flatMap((f) =>
            f.cellData
              .filter((c) => c.fieldType === "Dropdown")
              .map((c) => ({
                cellId: c.cellId,
                count: c.dropDownFields?.length || 0,
              }))
          );
          console.log(
            "📦 Step 5: Dropdown fields after disable logic:",
            afterDisableState
          );
        } catch (error) {
          console.error(
            "❌ [Step 5] Error in disable expression logic:",
            error
          );
        }
      }

      // 6️⃣ POLLING: Expressions and SQL-based
      try {
        console.log("⏱️ [Step 6] Processing polling logic");

        for (const item of pollObj ?? []) {
          const cell = item.cell;
          if (!cell?.cellId) continue;

          try {
            if (cell.pollStartExpType === "Expression") {
              const startExp = await findSQL(
                cell.pollStartExpressionLogic,
                cell,
                updatedGridDataTest
              );
              const stopExp = cell.pollStopExpressionLogic
                ? await findSQL(
                    cell.pollStopExpressionLogic,
                    cell,
                    updatedGridDataTest
                  )
                : "false";

              const shouldStart = eval(startExp);
              const shouldStop = eval(stopExp);

              if (shouldStart) {
                setPollObj((prev) =>
                  prev.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: true,
                          pollInterval: cell.pollInterval,
                        }
                      : poll
                  )
                );
              }

              if (shouldStop) {
                setPollObj((prev) =>
                  prev.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: false,
                        }
                      : poll
                  )
                );
              }
            }

            if (cell.pollStartExpType === "SQL") {
              const startSql = await findSQL(
                cell.pollStartExpressionLogic,
                cell,
                updatedGridDataTest
              );
              const stopSql = cell.pollStopExpressionLogic
                ? await findSQL(
                    cell.pollStopExpressionLogic,
                    cell,
                    updatedGridDataTest
                  )
                : null;

              const startRes = await getQueryResultForGlobalCellUpdate(
                startSql
              );
              const stopRes = stopSql
                ? await getQueryResultForGlobalCellUpdate(stopSql)
                : null;

              const shouldStart = ["1", 1, "true", true].includes(
                Object.values(startRes ?? {})[0]
              );
              const shouldStop = stopRes
                ? ["1", 1, "true", true].includes(Object.values(stopRes)[0])
                : false;

              if (shouldStart) {
                setPollObj((prev) =>
                  prev.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: true,
                          pollInterval: cell.pollInterval,
                        }
                      : poll
                  )
                );
              }

              if (shouldStop) {
                setPollObj((prev) =>
                  prev.map((poll) =>
                    poll.cell.cellId === cell.cellId
                      ? {
                          ...poll,
                          autoRefresh: false,
                        }
                      : poll
                  )
                );
              }
            }
          } catch (pollError) {
            console.error(
              "❌ [Step 6] Error processing poll for cell:",
              cell.cellId,
              pollError
            );
          }
        }

        console.log("📦 Step 6: Polling logic complete");
      } catch (error) {
        console.error("❌ [Step 6] Error in polling logic:", error);
      }

      // 7️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log("💾 [FINAL] ========================================");
      console.log("💾 [FINAL] Preparing final state update");

      // Check dropdown fields BEFORE final clone
      const beforeCloneState = updatedGridDataTest.flatMap((f) =>
        f.cellData
          .filter((c) => c.fieldType === "Dropdown")
          .map((c) => ({
            cellId: c.cellId,
            count: c.dropDownFields?.length || 0,
            isArray: Array.isArray(c.dropDownFields),
            sample: c.dropDownFields?.[0],
          }))
      );
      console.log("💾 [FINAL] Dropdown fields BEFORE clone:", beforeCloneState);

      // Deep clone ensuring ALL arrays are preserved
      const finalGridData = updatedGridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((c) => {
          const clonedCell = {
            ...c,
            dropDownFields: Array.isArray(c.dropDownFields)
              ? [...c.dropDownFields]
              : [],
            dependentFields: Array.isArray(c.dependentFields)
              ? [...c.dependentFields]
              : [],
          };

          if (c.fieldType === "Dropdown" && c.dropDownFields?.length > 0) {
            console.log(
              "💾 [FINAL] Cloning dropdown cell:",
              c.cellId,
              "with",
              c.dropDownFields.length,
              "options"
            );
          }

          return clonedCell;
        }),
      }));

      // Check dropdown fields AFTER final clone
      const afterCloneState = finalGridData.flatMap((f) =>
        f.cellData
          .filter((c) => c.fieldType === "Dropdown")
          .map((c) => ({
            cellId: c.cellId,
            count: c.dropDownFields?.length || 0,
            isArray: Array.isArray(c.dropDownFields),
            sample: c.dropDownFields?.[0],
          }))
      );
      console.log("💾 [FINAL] Dropdown fields AFTER clone:", afterCloneState);

      console.log("💾 [FINAL] About to call setGridDataTest");
      console.log("💾 [FINAL] Call stack:");
      console.trace();

      setGridDataTest(finalGridData);

      console.log("✅ [FINAL] setGridDataTest called successfully");
      console.log("✅ [FINAL] ========================================");
      console.log("✅ onCellValueChange complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in onCellValueChange:", error);
      console.error("❌ Error message:", error.message);
      console.error("❌ Error stack:", error.stack);

      alert(
        `Error processing dropdown change: ${error.message}\n\nCheck console for details.`
      );
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };
  const test = async (elem, setGridDataTest) => {
    if (elem.depExpressionLogic !== "" && elem.depExpressionLogic !== null) {
      // const res = await getQueryResult(elem.depSql.replace(/\n(?!\n)/g, " "));
      const res = await getQueryResult(elem.depExpressionLogic);

      setGridDataTest((prevArray) => {
        return prevArray.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (cell.cellId === elem.cellId) {
              return {
                ...cell,
                dropDownFields: res,
              };
            }
            return cell;
          }),
        }));
      });

      console.log(res);
      // console.log(elem.drpItems);

      // setGridDataTest((prevArray) => {
      //   return prevArray.map((item) => ({
      //     ...item,
      //     cellData: item.cellData.map((cell) => {
      //       if (cell.cellId === elem.cellId) {
      //         return {
      //           ...cell,
      //           value: e.target.value,
      //         };
      //       }
      //       return cell;
      //     }),
      //   }));
      // });

      // updatedGridDataTest.map((i) => {
      //   i.cellData.map((j) => {
      //     if (
      //       sqltest.hasOwnProperty(j.cellId) ||
      //       sqltest.hasOwnProperty(j.aliasId)
      //     ) {
      //       let value =
      //         sqltest[j.cellId] !== undefined
      //           ? sqltest[j.cellId]
      //           : sqltest[j.aliasId];
      //       console.log(value);
      //     }
      //   });
      // });
    }
  };

  /**
   * Finds and replaces all occurrences of {{cellId}} in the given SQL
   * string with the actual value of the cellId in the provided gridData.
   * Returns the modified SQL string.
   *
   * @param {String} sql The SQL string to modify.
   * @param {Object} elem The logbook form element.
   * @param {Array} gridData The logbook form data.
   * @returns {String} The modified SQL string.
   */
  // async function findSQL(sql, elem, gridData) {
  //   console.log("Sql is : ", sql);
  //   // console.log("Expression Test ", eval(sql));
  //   try {
  //     while (sql?.includes("{{")) {
  //       let firstIndex = sql.indexOf("{{") + 2;
  //       let lastIndex = sql.indexOf("}}");
  //       console.log(sql, "--", firstIndex, lastIndex);
  //       let cellId = sql.substring(firstIndex, lastIndex);
  //       console.log("cellId => ", cellId);
  //       let cellValue = await findCellValue(cellId, elem, gridData);
  //       console.log("cell after cell finding : ", elem);
  //       console.log("cellValue after cell finding : ", cellValue);
  //       if (!cellValue) {
  //         return;
  //       }
  //       sql = sql
  //         .replace(cellId, cellValue === "'" + null + "'" ? "''" : cellValue)
  //         .replace("{{", "")
  //         .replace("}}", "");
  //     }
  //     console.log("element before final sql : ", elem);
  //     console.log(" My eval STR :" + sql);
  //     // console.log("my Eval : ", eval(sql));
  //     console.log(" final sql is:" + sql);

  //     return sql;
  //   } catch (error) {
  //     console.error("Error fetching SQL:", error);
  //     return "";
  //   }
  // }
  /*************  ✨ Windsurf Command 🌟  *************/
  /**
   * This function takes an SQL string and replaces all {{...}} placeholders
   * with the actual value of the cellId in the provided gridData.
   * Returns the modified SQL string.
   *
   * @param {String} sql The SQL string to modify.
   * @param {Object} elem The logbook form element.
   * @param {Array} gridData The logbook form data.
   * @returns {String} The modified SQL string.
   */
  // async function findSQL(sql, elem, gridData) {
  //   try {
  //     // This regex matches all {{...}} placeholders
  //     const regex = /{{(.*?)}}/g;
  //     let match;
  //     // We'll use a loop to handle async replacements
  //     while ((match = regex.exec(sql)) !== null) {
  //       const cellId = match[1].trim();
  //       const cellValue = await findCellValue(cellId, elem, gridData);
  //       if (cellValue === undefined) {
  //         return null; // or handle as you wish
  //       }
  //       // Replace only the current placeholder (not all occurrences)
  //       sql = sql.replace(match[0], cellValue == null ? null : cellValue);
  //       // Reset regex lastIndex to start from the beginning after replacement
  //       regex.lastIndex = 0;
  //     }
  //     return sql;
  //   } catch (error) {
  //     console.error("Error fetching SQL:", error);
  //     return "";
  //   }
  // }
  // async function findSQL(sql, elem, gridData) {
  //   try {
  //     console.log("🔍 [findSQL] Original SQL:", sql);

  //     if (!sql || !gridData) {
  //       console.warn("⚠️ [findSQL] Missing sql or gridData");
  //       return sql || "";
  //     }

  //     // This regex matches all {{...}} placeholders (with or without spaces)
  //     // Examples: {{_6_5}}, {{ _6_5 }}, {{lv_user.userId}}
  //     const regex = /\{\{\s*([^}]+?)\s*\}\}/g;
  //     let processedSQL = sql;
  //     let match;
  //     const matches = [];

  //     // Collect all matches first
  //     while ((match = regex.exec(sql)) !== null) {
  //       matches.push({
  //         fullMatch: match[0], // e.g., "{{ _6_5 }}"
  //         cellId: match[1].trim(), // e.g., "_6_5"
  //         index: match.index,
  //       });
  //     }

  //     console.log(
  //       "🔍 [findSQL] Found",
  //       matches.length,
  //       "placeholders:",
  //       matches.map((m) => m.cellId)
  //     );

  //     // Process each match
  //     for (const matchInfo of matches) {
  //       const { fullMatch, cellId } = matchInfo;

  //       console.log("🔍 [findSQL] Processing placeholder:", cellId);

  //       const cellValue = await findCellValue(cellId, elem, gridData);

  //       console.log("🔍 [findSQL] Found value for", cellId, ":", cellValue);

  //       // Replace the placeholder with the value
  //       // Use a global replace for this specific placeholder
  //       const escapedPlaceholder = fullMatch.replace(
  //         /[.*+?^${}()|[\]\\]/g,
  //         "\\$&"
  //       );
  //       const replacementRegex = new RegExp(escapedPlaceholder, "g");

  //       processedSQL = processedSQL.replace(replacementRegex, cellValue);

  //       console.log("🔍 [findSQL] After replacing", cellId, ":", processedSQL);
  //     }

  //     console.log("✅ [findSQL] Final processed SQL:", processedSQL);
  //     return processedSQL;
  //   } catch (error) {
  //     console.error("❌ [findSQL] Error:", error);
  //     console.error("❌ [findSQL] Stack:", error.stack);
  //     return sql || ""; // Return original SQL as fallback
  //   }
  // }
  /**
   * This function takes a byte array or a Base64 string and converts it to
   * a hexadecimal string that can be used in SQL Server.
   *
   * @param {Array|String} input The byte array or Base64 string to convert.
   * @returns {String} The hexadecimal string.
   */
  function toHexForSQLServer(input) {
    // If input is an array (byte array)
    if (Array.isArray(input)) {
      return (
        "0x" +
        input
          .map((byte) => {
            let hex = byte.toString(16);
            return hex.length === 1 ? "0" + hex : hex;
          })
          .join("")
          .toUpperCase()
      );
    }

    // If input is a string, assume it's Base64
    if (typeof input === "string") {
      // Convert URL-safe Base64 to standard
      let base64 = input.replace(/-/g, "+").replace(/_/g, "/");
      // Add padding if necessary
      while (base64.length % 4 !== 0) {
        /*******  47f9701c-e914-4e16-b080-a69964ac28b0  *******/
        base64 += "=";
      }

      try {
        const raw = atob(base64); // base64 → binary string
        let result = "0x";

        for (let i = 0; i < raw.length; i++) {
          let hex = raw.charCodeAt(i).toString(16);
          if (hex.length === 1) hex = "0" + hex;
          result += hex;
        }

        return result.toUpperCase();
      } catch (e) {
        console.error("Invalid Base64 string:", e);
        return null;
      }
    }

    console.error("Unsupported input type:", typeof input, input);
    return null;
  }

  /**
   * Finds and returns the value of a cell identified by `cellId` within the provided `gridData`.
   *
   * Iterates through the `gridData` structure to locate the cell with the matching `cellId`.
   * If the cell is found and its `fieldType` is "Number", returns the numeric value as a
   * number. Otherwise, returns the value as a string, handling null values and escaping
   * single quotes by doubling them. If `cellId` starts with "lv_", retrieves the value
   * from the `state` object instead.
   *
   * @param {String} cellId - The identifier of the cell whose value is to be found.
   * @param {Object} elem - The element representing additional data for processing.
   * @param {Array} gridData - The data structure containing cell information.
   * @returns {Number|String} - The numeric value or string representation of the cell's value.
   */
  // function findCellValue(cellId, elem, gridData) {
  //   for (let rowNum = 0; rowNum < gridData?.length; rowNum++) {
  //     let rowData = gridData[rowNum];

  //     for (let colNum = 0; colNum < rowData?.cellData?.length; colNum++) {
  //       let cid = rowData.cellData[colNum].cellId;
  //       // console.log("cid in find cel velue=> ", cid);
  //       console.log("cellId => ", cellId, cid.trim() === cellId.trim());
  //       if (cid.trim() === cellId.trim()) {
  //         console.log("col num : ", rowData.cellData[colNum]);
  //         const val = rowData?.cellData[colNum].value;
  //         console.log("final va : ", val);
  //         console.log("final value for file : ", rowData?.cellData[colNum]);

  //         if (rowData?.cellData[colNum].fieldType === "File") {
  //           console.log(
  //             "File Content  => ",

  //             rowData?.cellData[colNum].fileContent === "" ||
  //               rowData?.cellData[colNum].fileContent === undefined ||
  //               rowData?.cellData[colNum].fileContent === null
  //               ? null
  //               : toHexForSQLServer(rowData.cellData[colNum].fileContent)
  //           );

  //           return rowData?.cellData[colNum].fileContent === "" ||
  //             rowData?.cellData[colNum].fileContent === undefined ||
  //             rowData?.cellData[colNum].fileContent === null
  //             ? null
  //             : toHexForSQLServer(rowData.cellData[colNum].fileContent);
  //         }
  //         if (rowData?.cellData[colNum].fieldType === "Number") {
  //           // console.log("Number => ", Number(val));
  //           return Number(val);
  //         } else {
  //           // console.log("Value Incoming --> ", val);
  //           if (!val) {
  //             // console.log("When null  ---> ", "'" + null + "'");
  //             // return "" + null + "'";
  //             return null;
  //           }
  //           // console.log(
  //           //   "String Val  --> ",
  //           //   "'" + val.toString().replaceAll("'", "''") + "'"
  //           // );

  //           return "'" + val.toString().replaceAll("'", "''") + "'";
  //         }
  //       }
  //       if (cellId.startsWith("lv_")) {
  //         console.log("cellId inside for the LV trueth => ", cellId);
  //         console.log("My state[cellId] : ", state[cellId]);
  //         return "'" + state[cellId] + "'";
  //       }
  //       // if (cellId.startsWith("lv_user")) {
  //       //   return "'" + localStorage.getItem(cellId.split(".")[1]) + "'";
  //       // }
  //     }
  //   }
  // }
  // function findCellValue(cellId, elem, gridData) {
  //   console.log("🔎 [findCellValue] Looking for:", cellId);

  //   // Handle special variables first (lv_user, lv_*, etc.)
  //   // if (cellId.startsWith("lv_user.")) {
  //   //   const key = cellId.split(".")[1];
  //   //   const value = localStorage.getItem(key);
  //   //   console.log("🔎 [findCellValue] localStorage value for", key, ":", value);
  //   //   return value ? `'${value}'` : null;
  //   // }

  //   if (cellId.startsWith("lv_")) {
  //     console.log("🔎 [findCellValue] State variable:", cellId);
  //     const value = state[cellId];
  //     console.log("🔎 [findCellValue] State value:", value);
  //     return value ? `'${value}'` : null;
  //   }

  //   // Search through grid data
  //   for (let rowNum = 0; rowNum < gridData?.length; rowNum++) {
  //     const rowData = gridData[rowNum];

  //     for (let colNum = 0; colNum < rowData?.cellData?.length; colNum++) {
  //       const cell = rowData.cellData[colNum];
  //       const cid = cell.cellId?.trim();
  //       const aid = cell.aliasId?.trim();

  //       // console.log(
  //       //   "🔎 [findCellValue] Checking cell:",
  //       //   cid,
  //       //   "against:",
  //       //   cellId
  //       // );

  //       // Check both cellId and aliasId
  //       if (cid === cellId.trim() || aid === cellId.trim()) {
  //         console.log("✅ [findCellValue] Found matching cell:", cell);

  //         const val = cell.value;
  //         const fieldType = cell.fieldType;

  //         // Handle different field types
  //         if (fieldType === "File" || fieldType === "Image") {
  //           const fileContent = cell.fileContent;

  //           if (
  //             !fileContent ||
  //             fileContent === "" ||
  //             fileContent === null ||
  //             fileContent === undefined
  //           ) {
  //             console.log(
  //               "🔎 [findCellValue] File/Image is empty, returning null"
  //             );
  //             return "null";
  //           }

  //           const hexValue = toHexForSQLServer(fileContent);
  //           console.log("🔎 [findCellValue] File/Image hex value:", hexValue);
  //           return hexValue;
  //         }

  //         if (fieldType === "Number") {
  //           if (val === null || val === undefined || val === "") {
  //             console.log("🔎 [findCellValue] Number is empty, returning null");
  //             return "null";
  //           }
  //           const numValue = Number(val);
  //           console.log("🔎 [findCellValue] Number value:", numValue);
  //           return numValue;
  //         }

  //         // Default: String type (Text, Dropdown, etc.)
  //         if (val === null || val === undefined || val === "") {
  //           console.log("🔎 [findCellValue] String is empty, returning null");
  //           return "null";
  //         }

  //         // Escape single quotes for SQL
  //         const escapedValue = val.toString().replaceAll("'", "''");
  //         const quotedValue = `'${escapedValue}'`;
  //         console.log("🔎 [findCellValue] String value:", quotedValue);
  //         return quotedValue;
  //       }
  //     }
  //   }

  //   console.warn("⚠️ [findCellValue] Cell not found:", cellId);
  //   return "null"; // Return null if not found
  // }
  async function findSQL(sql, elem, gridData) {
    try {
      console.log("🔍 [findSQL] Original SQL:", sql);

      if (!sql || !gridData) {
        console.warn("⚠️ [findSQL] Missing sql or gridData");
        return sql || "";
      }

      // ✅ This regex handles spaces: {{ _4_5 }}, {{_4_5}}, { { _4_5 } }, etc.
      const regex = /\{\s*\{\s*([^}]+?)\s*\}\s*\}/g;
      let processedSQL = sql;
      let match;
      const matches = [];

      // Collect all matches first
      while ((match = regex.exec(sql)) !== null) {
        matches.push({
          fullMatch: match[0], // e.g., "{ { _4_5 } }"
          cellId: match[1].trim(), // e.g., "_4_5"
          index: match.index,
        });
      }

      console.log(
        "🔍 [findSQL] Found",
        matches.length,
        "placeholders:",
        matches.map((m) => m.cellId)
      );

      // Process each match
      for (const matchInfo of matches) {
        const { fullMatch, cellId } = matchInfo;

        console.log("🔍 [findSQL] Processing placeholder:", cellId);

        const cellValue = await findCellValue(cellId, elem, gridData);

        console.log("🔍 [findSQL] Found value for", cellId, ":", cellValue);

        // Escape special regex characters in the placeholder
        const escapedPlaceholder = fullMatch.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );
        const replacementRegex = new RegExp(escapedPlaceholder, "g");

        processedSQL = processedSQL.replace(replacementRegex, cellValue);

        console.log("🔍 [findSQL] After replacing", cellId, ":", processedSQL);
      }

      console.log("✅ [findSQL] Final processed SQL:", processedSQL);
      return processedSQL;
    } catch (error) {
      console.error("❌ [findSQL] Error:", error);
      console.error("❌ [findSQL] Stack:", error.stack);
      return sql || "";
    }
  }

  function findCellValue(cellId, elem, gridData) {
    console.log("🔎 [findCellValue] Looking for:", cellId);

    // Handle special variables first
    // if (cellId.startsWith("lv_user.")) {
    //   const key = cellId.split(".")[1];
    //   const value = localStorage.getItem(key);
    //   console.log("🔎 [findCellValue] localStorage value for", key, ":", value);
    //   return value ? `'${value}'` : "null";
    // }

    if (cellId.startsWith("lv_")) {
      console.log("🔎 [findCellValue] State variable:", cellId);
      const value = state[cellId];
      console.log("🔎 [findCellValue] State value:", value);
      return value ? `'${value}'` : "null";
    }

    // Search through grid data
    for (let rowNum = 0; rowNum < gridData?.length; rowNum++) {
      const rowData = gridData[rowNum];

      for (let colNum = 0; colNum < rowData?.cellData?.length; colNum++) {
        const cell = rowData.cellData[colNum];
        const cid = cell.cellId?.trim();
        const aid = cell.aliasId?.trim();

        if (cid === cellId.trim() || aid === cellId.trim()) {
          console.log("✅ [findCellValue] Found matching cell:", cell.cellId);

          const val = cell.value;
          const fieldType = cell.fieldType;

          // Handle File/Image
          if (fieldType === "File" || fieldType === "Image") {
            const fileContent = cell.fileContent;
            //|| cell.value;

            if (cell.value) {
              return `'${cell.value}'` || "null";
            }
            if (
              !fileContent ||
              fileContent === "" ||
              fileContent === null ||
              fileContent === undefined
            ) {
              console.log(
                "🔎 [findCellValue] File/Image is empty, returning null"
              );
              return "null";
            }

            const hexValue = toHexForSQLServer(fileContent);
            console.log("🔎 [findCellValue] File/Image hex value");
            return hexValue;
          }

          // Handle Number
          if (fieldType === "Number") {
            if (val === null || val === undefined || val === "") {
              console.log("🔎 [findCellValue] Number is empty, returning null");
              return "null";
            }
            const numValue = Number(val);
            console.log("🔎 [findCellValue] Number value:", numValue);
            return numValue;
          }

          // Handle String/Text/Dropdown
          if (val === null || val === undefined || val === "") {
            console.log("🔎 [findCellValue] Value is empty, returning null");
            return "null";
          }

          const escapedValue = val.toString().replaceAll("'", "''");
          const quotedValue = `'${escapedValue}'`;
          console.log("🔎 [findCellValue] String value:", quotedValue);
          return quotedValue;
        }
      }
    }

    console.warn("⚠️ [findCellValue] Cell not found:", cellId);
    return "null";
  }
  /**
   * Handles the "Save" button click event for the grid data test.
   *
   * This function takes care of comparing the current cell values with the previous
   * saved values and records the changes in the `cellChanges` state variable. It
   * also updates the `newTransacData` state variable with the latest cell values.
   *
   * @param {Object} e - The event object from the input component.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setRemarkDiag - The state updater function to open the remark dialog.
   * @param {Object} transactionData - The transaction data object containing previous save data.
   * @param {Function} setCellChanges - The state updater function to set the cell changes data.
   * @param {Function} setNewTransacData - The state updater function to set the new transaction data.
   * @param {Function} setTransactionData - The state updater function to set the transaction data.
   * @param {String} jobId - The job identifier.
   * @param {String} activityId - The activity identifier.
   * @param {String} formName - The form name.
   * @param {String} versionNumber - The form version number.
   */
  const handleSave = async (
    e,
    gridDataTest,
    setRemarkDiag,
    transactionData,
    setCellChanges,
    setNewTransacData,
    setTransactionData,
    jobId,
    activityId,
    formName,
    versionNumber
    // gridDataCopy
  ) => {
    e.preventDefault();

    // const newCellObj = {};
    // gridDataTest.forEach((item) => {
    //   item.cellData.forEach((cell) => {
    //     if (cell.cellId !== null && cell.fieldType !== "File") {
    //       newCellObj[cell.cellId] = {
    //         ...(newCellObj[cell.cellId] || {}),
    //         remarks: cell.remarks || "NA",
    //         value: cell.value,
    //         disabled: cell.disabled,
    //       };
    //     }
    //   });
    // });

    const newCellObj = {};
    gridDataTest.forEach((item) => {
      item.cellData.forEach((cell) => {
        if (
          cell.cellId !== null &&
          cell.fieldType !== "File" &&
          cell.fieldType !== "Dropdown"
        ) {
          newCellObj[cell.cellId] = {
            ...(newCellObj[cell.cellId] || {}),
            remarks: cell.remarks || "NA",
            value: cell.value,
            disabled: cell.disabled,
            requiredfield: cell.requiredfield,
          };
        } else if (cell.fieldType === "File") {
          newCellObj[cell.cellId] = {
            ...(newCellObj[cell.cellId] || {}),
            remarks: cell.remarks || "NA",
            value: cell.fileContent || cell.value,
            disabled: cell.disabled,
            requiredfield: cell.requiredfield,
          };
        } else if (cell.fieldType === "Dropdown") {
          newCellObj[cell.cellId] = {
            ...(newCellObj[cell.cellId] || {}),
            remarks: cell.remarks || "NA",
            value: cell.value,
            disabled: cell.disabled,
            requiredfield: cell.requiredfield,
            dropDownFields: cell.dropDownFields,
          };
        }
      });
    });

    console.log("newCellObj =>", newCellObj);

    let data = await getAllTransactions(
      jobId,
      activityId,
      formName,
      versionNumber
    );

    console.log("data Transaction => ", data);
    const dataCheck = data?.length > 0 ? data[data.length - 1] : {};
    setTransactionData(dataCheck);

    const newCellObjKeys = Object.keys(newCellObj);
    // console.log("newCellObjKeys => ", newCellObjKeys);

    const cellValChanges = {};
    let rows = [];

    if (Object.keys(dataCheck).length !== 0) {
      newCellObjKeys.forEach((item, index) => {
        if (
          newCellObj[item].value &&
          dataCheck.logbookData[item].value !== newCellObj[item].value
        ) {
          cellValChanges[item] = {
            ...(cellValChanges[item] || {}),
            oldValue: dataCheck.logbookData[item].value,
            newValue: newCellObj[item].value,
            remarks: "NA",
            requiredfield: newCellObj[item].requiredfield
              ? newCellObj[item].requiredfield
              : false,
          };
        }
      });

      // console.log("cellValChanges =>", cellValChanges);

      Object.keys(cellValChanges).forEach((item) => {
        rows.push(
          createCellChangesData(
            item,
            cellValChanges[item].oldValue,
            cellValChanges[item].newValue,
            cellValChanges[item].remarks
          )
        );
      });
    } else {
      newCellObjKeys.forEach((item, index) => {
        if (newCellObj[item].value) {
          cellValChanges[item] = {
            ...(cellValChanges[item] || {}),
            oldValue: "",
            newValue: newCellObj[item].value,
            // newValue: "",
            remarks: "NA",
            requiredfield: newCellObj[item].requiredfield
              ? newCellObj[item].requiredfield
              : false,
          };
        }
      });

      // console.log(cellValChanges);

      Object.keys(cellValChanges).forEach((item) => {
        rows.push(
          createCellChangesData(
            item,
            cellValChanges[item].oldValue,
            cellValChanges[item].newValue,
            cellValChanges[item].remarks
          )
        );
      });
    }

    console.log("My rows : ", rows);
    console.log("My tracnsaction rows : ", newCellObj);
    setCellChanges(rows);
    setNewTransacData(newCellObj);

    // console.log(transactionData);
    setRemarkDiag(true);
    // Add code here to save newObject to the server or update the local state
  };

  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: theme.palette.common.black,
      color: theme.palette.common.white,
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 14,
    },
  }));

  const StyledTableRow = styled(TableRow)(({ theme }) => ({
    "&:nth-of-type(odd)": {
      backgroundColor: theme.palette.action.hover,
    },
    // hide last border
    "&:last-child td, &:last-child th": {
      border: 0,
    },
  }));

  /**
   * Creates an object representing a transaction data entry.
   *
   * @param {string} transactionId - The unique identifier for the transaction.
   * @param {string} timestamp - The timestamp of the transaction.
   * @param {string} userid - The user ID associated with the transaction.
   * @param {number} value - The value of the transaction.
   * @param {string} reason - The reason or description for the transaction.
   * @returns {Object} An object containing transactionId, timestamp, userid, value, and reason.
   */
  function createData(transactionId, timestamp, userid, value, reason) {
    return { transactionId, timestamp, userid, value, reason };
  }

  /**
   * Handles the opening of the edit history dialog box.
   * @param {event} e - The event that triggered the opening of the dialog box.
   * @param {function} setOpen - Sets the state of the dialog box to open.
   * @param {function} setCellObj - Sets the state of the cell object.
   * @param {object} elem - The cell object to be edited.
   * @param {function} setCellHistoryRows - Sets the state of the cell edit history rows.
   * @param {string} jobId - The ID of the job.
   * @param {string} activityId - The ID of the activity.
   */
  const handleOpen = async (
    e,
    setOpen,
    setCellObj,
    elem,
    setCellHistoryRows,
    jobId,
    activityId
  ) => {
    setOpen(true);
    setCellObj(elem);
    let cell_history = await getCellEditHistory(elem.cellId, jobId, activityId);
    console.log("cell_history => ", cell_history);
    let rows = [];
    cell_history.forEach((item, index) => {
      rows.push(
        createData(
          item.transactionId,
          item.timestamp,
          item.userid,
          item.value,
          item.reason
        )
      );
    });
    setCellHistoryRows(rows);
    // console.log(rows);
  };

  /**
   * Handles the closing of the edit history dialog box.
   * @param {event} e - The event that triggered the closing of the dialog box.
   * @param {function} setOpen - Sets the state of the dialog box to closed.
   */
  const handleClose = (e, setOpen) => {
    setOpen(false);
  };

  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    // width: 400,
    bgcolor: "background.paper",
    border: "2px solid #000",
    boxShadow: 24,
    p: 4,
  };

  /**
   * Updates the remarks for a given cell change in the cellChanges state array.
   *
   * @param {Object} e - The event object from the text input change.
   * @param {Object} row - The cell change object to be updated.
   * @param {Function} setCellChanges - The state updater function to update the cellChanges.
   */
  const onRemarksChange = (e, row, setCellChanges) => {
    setCellChanges((prevArray) => {
      return prevArray.map((item) => {
        if (item.cellId === row.cellId) {
          return { ...item, remarks: e.target.value };
        }
        return item;
      });
    });
  };

  /**
   * Handles the closing of the remark dialog box.
   * @param {event} e - The event that triggered the closing of the dialog box.
   * @param {function} setRemarkDiag - Sets the state of the dialog box to closed.
   */
  const handleRemarkClose = (e, setRemarkDiag) => {
    setRemarkDiag(false);
  };

  /**
   * Creates an object representing changes made to a cell.
   *
   * @param {string} cellId - The identifier of the cell that was changed.
   * @param {*} oldValue - The previous value of the cell before the change.
   * @param {*} newValue - The new value of the cell after the change.
   * @param {string} remarks - Additional remarks or comments about the change.
   * @returns {Object} An object containing cellId, oldValue, newValue, and remarks.
   */
  function createCellChangesData(cellId, oldValue, newValue, remarks) {
    return { cellId, oldValue, newValue, remarks };
  }

  /**
   * Handles the "Save as Draft" button click event.
   *
   * This function takes care of preparing the transaction data object with the
   * current cell values and remarks, and then calls the SaveTransaction API to
   * save the transaction as a draft.
   *
   * @param {Object} e - The event object from the input component.
   * @param {Array} cellChanges - The array of cell change objects.
   * @param {Function} setRemarkDiag - The state updater function to open or close the remark dialog.
   * @param {String} jobId - The job identifier.
   * @param {String} activityId - The activity identifier.
   * @param {String} formName - The form name.
   * @param {String} versionNumber - The form version number.
   * @param {String} userId - The user identifier.
   * @param {Object} newTransacData - The transaction data object containing cell values and remarks.
   */

  // function normalizeToByteArray(input) {
  //   if (Array.isArray(input)) {
  //     // Already a byte array, return as-is
  //     return input;
  //   }

  //   if (typeof input === "string") {
  //     // Normalize base64 (URL-safe → standard)
  //     let base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  //     while (base64.length % 4 !== 0) base64 += "=";

  //     try {
  //       const binary = atob(base64); // Decode base64 to binary string
  //       const byteArray = [];

  //       for (let i = 0; i < binary.length; i++) {
  //         byteArray.push(binary.charCodeAt(i)); // Convert each char to byte
  //       }

  //       return byteArray;
  //     } catch (e) {
  //       console.error("Invalid base64 input:", e);
  //       return null;
  //     }
  //   }

  //   console.error("Unsupported input type:", typeof input, input);
  //   return null;
  // }
  function detectFileType(byteArray) {
    if (!byteArray || byteArray.length < 4) return "bin";

    const hex = byteArray
      .slice(0, 8)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (hex.startsWith("89504e47")) return "png";
    if (hex.startsWith("ffd8ffe0") || hex.startsWith("ffd8ffe1")) return "jpeg";
    if (hex.startsWith("25504446")) return "pdf";
    if (hex.startsWith("504b0304")) {
      // Could be zip, docx, xlsx, pptx (all are ZIP containers)
      return "zip-based";
    }
    if (hex.startsWith("52617221")) return "rar";
    if (hex.startsWith("d0cf11e0")) return "doc"; // Old Office (DOC, XLS, PPT)
    if (hex.startsWith("efbbbf") || hex.startsWith("0efbbbf")) return "txt"; // UTF-8 w/ BOM

    return "bin"; // fallback
  }

  function normalizeToByteArray(input, fileName = "") {
    let fileExtension = "";

    // Remove data URI prefix if present
    if (typeof input === "string" && input.startsWith("data:")) {
      const mimeMatch = input.match(/^data:([\w\/\-\.]+);base64,/);
      if (mimeMatch) {
        const mimeType = mimeMatch[1];
        fileExtension = mimeType.split("/")[1]; // e.g., "png"
      }
      input = input.replace(/^data:[^,]+,/, ""); // remove data prefix
    }

    // Base64 normalization
    if (typeof input === "string") {
      let base64 = input.replace(/-/g, "+").replace(/_/g, "/");
      while (base64.length % 4 !== 0) base64 += "=";

      try {
        const binary = atob(base64);
        const byteArray = [];

        for (let i = 0; i < binary.length; i++) {
          byteArray.push(binary.charCodeAt(i));
        }

        // If no extension yet, try to detect from byteArray
        if (!fileExtension) {
          const detected = detectFileType(byteArray);

          if (detected === "zip-based") {
            // Try inferring Office files based on content types (optional, can inspect full zip content)
            if (
              binary.includes("[Content_Types].xml") &&
              binary.includes("word/")
            ) {
              fileExtension = "docx";
            } else if (binary.includes("xl/")) {
              fileExtension = "xlsx";
            } else if (binary.includes("ppt/")) {
              fileExtension = "pptx";
            } else {
              fileExtension = "zip";
            }
          } else {
            fileExtension = detected;
          }
        }

        return { byteArray, fileExtension };
      } catch (e) {
        console.error("Invalid base64 input:", e);
        return { byteArray: null, fileExtension: "" };
      }
    }

    if (Array.isArray(input)) {
      if (!fileExtension) {
        fileExtension = detectFileType(input);
      }
      return { byteArray: input, fileExtension };
    }

    console.error("Unsupported input type:", typeof input, input);
    return { byteArray: null, fileExtension: "" };
  }

  const handleSaveAsDraft = async (
    e,
    cellChanges,
    setRemarkDiag,
    jobId,
    activityId,
    formName,
    versionNumber,
    userId,
    newTransacData
  ) => {
    setLoading(true);
    // console.log(cellChanges);
    //generate random transaction
    const tId = `T${new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 19)}`;
    // console.log(tId);

    // console.log(cellChanges);
    // console.log(newTransacData);

    cellChanges.forEach((key) => {
      newTransacData[key.cellId].remarks = key.remarks;
    });
    // console.log(newTransacData);
    //here userRemarsks is a single line remarks
    // const userRemarks = cellChanges.reduce(
    //   (acc, { cellId, oldValue, newValue }) => {
    //     if (!oldValue && newValue !== null || )
    //       return acc + `You have entered ${newValue} in cell id ${cellId} `;
    //     else if (oldValue !== newValue)
    //       return (
    //         acc +
    //         `data updated from ${oldValue} to ${newValue} in cell id ${cellId} `
    //       );
    //     else {
    //       const errorObj = {
    //         id: cellId, // Auto-increment ID
    //         value: `${cellId} : @error in expression or logic`, // Example value
    //       };

    //       // Update the state with the new object appended
    //       // setObjArr(prevArr => [...prevArr, newObj]);
    //       setsqlErrorList((prevArr) =>
    //         Array.isArray(prevArr) ? [...prevArr, errorObj] : [errorObj]
    //       );
    //       return "@error";
    //     }
    //   },
    //   ""
    // );
    const userRemarks = "";
    // console.log(userRemarks);
    console.log("My newTransacData data in saveDraft : ", newTransacData);

    const blobFileList = [];

    // Iterate through the data object to get the Blob_File values
    for (const key in newTransacData) {
      if (newTransacData[key].value === "Blob_File") {
        // Initialize the object with the cellId and value
        const cellInfo = {
          cellId: key,
          value: "Blob_File",
          transactionId: tId,
          jobId: jobId,
          activityId: activityId,
          formName: formName,
          formversion: versionNumber,
        };

        // Find the aliasId from the sheetDetails array
        console.log("Grid Data Test : ", gridDataTest);
        for (const sheet of gridDataTest) {
          for (const cell of sheet.cellData) {
            if (cell.cellId === key) {
              console.log("My Cell for file");
              cellInfo.aliasId = cell.aliasId;

              const { byteArray, fileExtension } = normalizeToByteArray(
                cell.fileContent,
                cell.imagePath
              );

              cellInfo.fileContent = byteArray;
              cellInfo.fileExtension = fileExtension;
              cellInfo.fileName = cell.imagePath || `file.${fileExtension}`;

              break;
            }
          }
        }

        // Push the object with the aliasId into the blobFileList
        blobFileList.push(cellInfo);
      }
    }

    console.log("My Blob List for draft : ", blobFileList);

    const obj = {
      transactionId: tId,
      jobId: jobId,
      activityId: activityId,
      formName: formName,
      formversion: versionNumber,
      logbookData: newTransacData,
      // jsonInfo: newTransacData,
      userId: userId,
      role: "NA",
      // remarks: "string",
      transactionTimestamp: new Date(),
      // cellAliasId: "string",
      userRemarks: userRemarks,
    };
    console.log("My Transaction OBJ : ", obj);
    // return;
    const status = await SaveTransaction(obj); //save the transaction to DB as draft
    const status1 = 200; //await handleSaveTransactionAttachment(blobFileList);
    if (status === 200 && status1 === 200) {
      setsnackbarSeverity("success"); // Clear any previous snackbar severity (might need a value)
      setSnackbarText("Transaction Saved"); // Set success message for snackbar
      setSnackbarOpen(true);
    } else {
      setLoading(false);
      setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
      setSnackbarText("Database Error"); // Set success message for snackbar
      setSnackbarOpen(true);
    }
    console.log(status);
    console.log(status1);
    setRemarkDiag(false);
    setLoading(false);
  };

  function checkRequiredFields(gridData) {
    for (let row of gridData) {
      for (let cell of row.cellData) {
        if (
          cell.requiredfield &&
          cell.editable &&
          (cell.value === null || cell.value === "" || cell.value === undefined)
        ) {
          return true; // Return true if condition is met
        }
      }
    }
    return false; // Return false if no such condition is found
  }

  // const result = checkRequiredFields(gridDataTest);
  // console.log(result); // Will print true or false

  /**
   * Handles the save and close functionality.
   * It saves the changes made to the logbook data to the database and then navigates to the previous page.
   * @param {event} e - The event that triggered the function.
   * @param {Array} gridDataTest - The grid data array containing cell information.
   * @param {Array} cellChanges - The array of cell changes made by the user.
   * @param {Function} setRemarkDiag - The state updater function to open the remark dialog.
   * @param {String} jobId - The job identifier.
   * @param {String} activityId - The activity identifier.
   * @param {String} formName - The form name.
   * @param {String} versionNumber - The form version number.
   * @param {String} userId - The user identifier.
   * @param {Object} newTransacData - The new transaction data object.
   * @param {Function} navigate - The navigate function from react-router-dom to navigate to the previous page.
   */
  // const handleSaveClose = async (
  //   e,
  //   gridDataTest,
  //   cellChanges,
  //   setRemarkDiag,
  //   jobId,
  //   activityId,
  //   formName,
  //   versionNumber,
  //   userId,
  //   newTransacData,
  //   navigate
  // ) => {
  //   setLoading(true);
  //   let newErrors = {};

  //   // Check for required fields (including file uploads)
  //   gridDataTest.forEach((row) => {
  //     row.cellData.forEach((cell) => {
  //       if (cell.requiredfield) {
  //         // Check for non-file fields
  //         if (
  //           cell.fieldType !== "File" &&
  //           (cell.value === "" ||
  //             cell.value === null ||
  //             cell.value === undefined)
  //         ) {
  //           newErrors[cell.cellId] = "This field cannot be empty"; // Set error message
  //         }

  //         // Check for file upload fields
  //         if (
  //           cell.fieldType === "File" &&
  //           (!cell.fileContent || cell.fileContent.length === 0)
  //         ) {
  //           newErrors[cell.cellId] = "A file must be uploaded"; // Set error message for file
  //         }
  //       }
  //     });
  //   });

  //   // If errors exist, set the error state to highlight the fields
  //   if (Object.keys(newErrors).length > 0) {
  //     setLoading(false);
  //     console.log("New Error : ", newErrors);
  //     setErrors(newErrors); // Update errors state to trigger re-render
  //     setRemarkDiag(false);
  //     setsnackbarSeverity("error"); // Set snackbar severity to "error"
  //     setSnackbarText("Please fill the required fields or upload a file"); // Set snackbar message
  //     setSnackbarOpen(true);
  //     return;
  //   } else {
  //     // gridDataTest.forEach(row => {
  //     //   row.cellData.forEach(cell => {
  //     //     if (cell.requiredfield && (cell.value === null || cell.value === "" || cell.value === undefined)) {
  //     //       console.log('We Can\'t Proceed');
  //     //     }
  //     //   });
  //     // });

  //     // console.log(cellChanges);
  //     const tId = `T${new Date()
  //       .toISOString()
  //       .replace(/[-:T.Z]/g, "")
  //       .slice(0, 19)}`;
  //     // console.log(tId);

  //     // console.log(cellChanges);
  //     // console.log(newTransacData);

  //     cellChanges.forEach((key) => {
  //       newTransacData[key.cellId].remarks = key.remarks;
  //     });
  //     // console.log(newTransacData);

  //     const userRemarks = cellChanges.reduce(
  //       (acc, { cellId, oldValue, newValue }) => {
  //         if (!oldValue && newValue !== null)
  //           return acc + `You have entered ${newValue} in cell id ${cellId} `;
  //         else if (oldValue !== newValue)
  //           return (
  //             acc +
  //             `data updated from ${oldValue} to ${newValue} in cell id ${cellId} `
  //           );
  //         else {
  //           const errorObj = {
  //             id: cellId, // Auto-increment ID
  //             value: `${cellId} : @error in expression or logic`, // Example value
  //           };

  //           // Update the state with the new object appended
  //           setsqlErrorList((prevArr) =>
  //             Array.isArray(prevArr) ? [...prevArr, errorObj] : [errorObj]
  //           );
  //           return "@error";
  //         }
  //       },
  //       ""
  //     );
  //     console.log(userRemarks);

  //     const obj = {
  //       logbookId: state.formId,
  //       transactionId: tId,
  //       jobId: jobId,
  //       activityId: activityId,
  //       formName: formName,
  //       formversion: versionNumber,
  //       logbookData: newTransacData,
  //       // jsonInfo: newTransacData,
  //       userId: userId,
  //       role: "NA",
  //       // remarks: "string",
  //       transactionTimestamp: new Date(),
  //       // cellAliasId: "string",
  //       userRemarks: userRemarks,
  //     };
  //     const blobFileList = [];

  //     // Iterate through the data object to get the Blob_File values
  //     for (const key in newTransacData) {
  //       if (newTransacData[key].value === "Blob_File") {
  //         // Initialize the object with the cellId and value
  //         const cellInfo = {
  //           cellId: key,
  //           value: "Blob_File",
  //           transactionId: tId,
  //           jobId: jobId,
  //           activityId: activityId,
  //           formName: formName,
  //           formversion: versionNumber,
  //         };

  //         // Find the aliasId from the sheetDetails array
  //         for (const sheet of gridDataTest) {
  //           for (const cell of sheet.cellData) {
  //             if (cell.cellId === key) {
  //               console.log("My Cell for file");
  //               cellInfo.aliasId = cell.aliasId;

  //               const { byteArray, fileExtension } = normalizeToByteArray(
  //                 cell.fileContent,
  //                 cell.imagePath
  //               );

  //               cellInfo.fileContent = byteArray;
  //               cellInfo.fileExtension = fileExtension;
  //               cellInfo.fileName = cell.imagePath || `file.${fileExtension}`;

  //               break;
  //             }
  //           }
  //         }

  //         // Push the object with the aliasId into the blobFileList
  //         blobFileList.push(cellInfo);
  //       }
  //     }

  //     console.log("My Blob List for close : ", blobFileList);
  //     console.log("My Obj of transaction : ", obj);
  //     const status = await SaveTransaction(obj); //api calling to save the transaction history
  //     const mongoApiStatus = 200;
  //     // await SaveTransactionToMongo(obj);
  //     const status1 = await handleSaveTransactionAttachment(blobFileList);
  //     console.log(status);
  //     if (status === 200 && status1 === 200 && mongoApiStatus === 200) {
  //       const formInfo = await getFormInfoByFormName(formName);
  //       console.log("formInfo", formInfo);
  //       const activeForm = formInfo.filter(
  //         (form) => form.isActiveForm === true
  //       )[0];
  //       console.log("activeForm : ", activeForm);
  //       const executableSQL = await findSQL(
  //         activeForm.saveSQL,
  //         null,
  //         gridDataTest
  //       );
  //       console.log("executableSQL", executableSQL);
  //       const saveSQLResult = await getQueryResultForGlobalCellUpdate(
  //         executableSQL
  //       );
  //       console.log("saveSQLResult", saveSQLResult);
  //       console.log("first job : ", jobId.substring(0, 2) === "AJ");
  //       if (jobId.substring(0, 2) === "AJ") {
  //         //if block, for the Auto JOB
  //         const autoJob = {
  //           jobid: jobId,
  //           activityid: activityId,
  //         };
  //         autoJob.activityendtime = new Date().toISOString();
  //         console.log("autoJob", autoJob);
  //         const success = await updateJobTime(autoJob); //update the status for the auto job and activity as 'success' and change the update time
  //         console.log("Success ? ", success);
  //       }

  //       const approver = state["approver"];
  //       const location = state["location"];
  //       const groupType = state["groupType"];

  //       if (jobId[0] === "J" && location === "/workflow/performer") {
  //         //if block for the Regular Job
  //         const tenantid = getTenantID().tenant;
  //         const activity = {
  //           actualActivityEndTime: new Date(),
  //           actvityStatus:
  //             approver === userId && groupType !== "Group"
  //               ? "Completed"
  //               : "Sent For Approval",
  //           jobId: jobId,
  //           activityId: activityId,
  //         };
  //         const res = await updateActivityStatus(activity, tenantid); //update the status for the activity by the api calling
  //         const jobStatus = await updateJobStatus(jobId); //update the status for the job by the api calling
  //         console.log("res => ", res);
  //       }

  //       // localStorage.removeItem("approver");
  //       // localStorage.removeItem("location");
  //       // localStorage.removeItem("groupType");

  //       // localStorage.removeItem(process.env.REACT_APP_JOBID);
  //       // localStorage.removeItem(process.env.REACT_APP_ACTIVITYID);
  //       // localStorage.removeItem(process.env.REACT_APP_FORMNAME);
  //       // localStorage.removeItem(process.env.REACT_APP_VERSIONNUMBER);
  //       setRemarkDiag(false);
  //       sessionStorage.setItem("saveClose", "true");
  //       navigate(-1); //navigate to the previous page
  //     } else {
  //       setLoading(false);
  //       setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
  //       setSnackbarText("Databse Error"); // Set success message for snackbar
  //       setSnackbarOpen(true);
  //       return;
  //     }
  //     setLoading(false);
  //   }
  // };
  const handleSaveClose = async (
    e,
    gridDataTest,
    cellChanges,
    setRemarkDiag,
    jobId,
    activityId,
    formName,
    versionNumber,
    userId,
    newTransacData,
    navigate
  ) => {
    setIsProcessing(true);
    setLoading(true);
    let newErrors = {};

    // Check for required fields (including file uploads)
    gridDataTest.forEach((row) => {
      row.cellData.forEach((cell) => {
        if (cell.requiredfield) {
          // Check for non-file fields
          if (
            cell.fieldType !== "File" &&
            (cell.value === "" ||
              cell.value === null ||
              cell.value === undefined)
          ) {
            newErrors[cell.cellId] = "This field cannot be empty"; // Set error message
          }

          // Check for file upload fields
          if (
            cell.fieldType === "File" &&
            (cell.value === "" ||
              cell.value === null ||
              cell.value === undefined) &&
            (!cell.fileContent || cell.fileContent.length === 0)
          ) {
            newErrors[cell.cellId] = "A file must be uploaded"; // Set error message for file
          }
        }
      });
    });

    // If errors exist, set the error state to highlight the fields
    if (Object.keys(newErrors).length > 0) {
      setLoading(false);
      setIsProcessing(false);
      console.log("New Error : ", newErrors);
      setErrors(newErrors); // Update errors state to trigger re-render
      setRemarkDiag(false);
      setsnackbarSeverity("error"); // Set snackbar severity to "error"
      setSnackbarText("Please fill the required fields or upload a file"); // Set snackbar message
      setSnackbarOpen(true);
      return;
    } else {
      // gridDataTest.forEach(row => {
      //   row.cellData.forEach(cell => {
      //     if (cell.requiredfield && (cell.value === null || cell.value === "" || cell.value === undefined)) {
      //       console.log('We Can\'t Proceed');
      //     }
      //   });
      // });

      // console.log(cellChanges);
      const tId = `T${new Date()
        .toISOString()
        .replace(/[-:T.Z]/g, "")
        .slice(0, 19)}`;
      // console.log(tId);

      // console.log(cellChanges);
      // console.log(newTransacData);

      cellChanges.forEach((key) => {
        newTransacData[key.cellId].remarks = key.remarks;
      });
      // console.log(newTransacData);

      const userRemarks = cellChanges.reduce(
        (acc, { cellId, oldValue, newValue }) => {
          if (!oldValue && newValue !== null)
            return acc + `You have entered ${newValue} in cell id ${cellId} `;
          else if (oldValue !== newValue)
            return (
              acc +
              `data updated from ${oldValue} to ${newValue} in cell id ${cellId} `
            );
          else {
            const errorObj = {
              id: cellId, // Auto-increment ID
              value: `${cellId} : @error in expression or logic`, // Example value
            };

            // Update the state with the new object appended
            setsqlErrorList((prevArr) =>
              Array.isArray(prevArr) ? [...prevArr, errorObj] : [errorObj]
            );
            return "@error";
          }
        },
        ""
      );
      console.log(userRemarks);

      const obj = {
        logbookId: state.formId,
        transactionId: tId,
        jobId: jobId,
        activityId: activityId,
        formName: formName,
        formversion: versionNumber,
        logbookData: newTransacData,
        // jsonInfo: newTransacData,
        userId: userId,
        role: "NA",
        // remarks: "string",
        transactionTimestamp: new Date(),
        // cellAliasId: "string",
        userRemarks: userRemarks,
      };
      const blobFileList = [];

      // Iterate through the data object to get the Blob_File values
      for (const key in newTransacData) {
        if (newTransacData[key].value === "Blob_File") {
          // Initialize the object with the cellId and value
          const cellInfo = {
            cellId: key,
            value: "Blob_File",
            transactionId: tId,
            jobId: jobId,
            activityId: activityId,
            formName: formName,
            formversion: versionNumber,
          };

          // Find the aliasId from the sheetDetails array
          for (const sheet of gridDataTest) {
            for (const cell of sheet.cellData) {
              if (cell.cellId === key) {
                console.log("My Cell for file");
                cellInfo.aliasId = cell.aliasId;

                const { byteArray, fileExtension } = normalizeToByteArray(
                  cell.fileContent,
                  cell.imagePath
                );

                cellInfo.fileContent = byteArray;
                cellInfo.fileExtension = fileExtension;
                cellInfo.fileName = cell.imagePath || `file.${fileExtension}`;

                break;
              }
            }
          }

          // Push the object with the aliasId into the blobFileList
          blobFileList.push(cellInfo);
        }
      }

      console.log("My Blob List for close : ", blobFileList);
      console.log("My Obj of transaction : ", obj);
      const status = await SaveTransaction(obj); //api calling to save the transaction history
      const mongoApiStatus = 200;
      // await SaveTransactionToMongo(obj);
      const status1 = 200; //await handleSaveTransactionAttachment(blobFileList);
      console.log(status);
      if (status === 200 && status1 === 200 && mongoApiStatus === 200) {
        const formInfo = await getFormInfoByFormName(formName);
        console.log("formInfo", formInfo);
        const activeForm = formInfo.filter(
          (form) => form.isActiveForm === true
        )[0];
        console.log("activeForm : ", activeForm);
        if (activeForm?.saveSQL) {
          const executableSQL = await findSQL(
            activeForm.saveSQL,
            null,
            gridDataTest
          );

          console.log("executableSQL", executableSQL);
          if (executableSQL) {
            const saveSQLResult = await getQueryResultForGlobalCellUpdate(
              executableSQL
            );
            console.log("saveSQLResult : ", saveSQLResult);

            if (saveSQLResult === null) {
              console.log("saveSQLResult is null");
              // alert("saveSQLResult is null");
              setIsProcessing(false);
              setLoading(false);
              setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
              setSnackbarText("Error in Save SQL"); // Set success message for snackbar
              setSnackbarOpen(true);
              return;
            }
          }
        }
        // const response = await sendSql(executableSQL);

        // console.log("saveSQLResult", saveSQLResult);
        console.log("first job : ", jobId.substring(0, 2) === "AJ");
        if (jobId.substring(0, 2) === "AJ") {
          //if block, for the Auto JOB
          const autoJob = {
            jobid: jobId,
            activityid: activityId,
          };
          autoJob.activityendtime = new Date().toISOString();
          console.log("autoJob", autoJob);
          const success = await updateJobTime(autoJob); //update the status for the auto job and activity as 'success' and change the update time
          console.log("Success ? ", success);
        }

        const approver = state["approver"];
        const location = state[process.env.REACT_APP_LOCATION];
        const groupType = state["groupType"];

        if (jobId[0] === "J" && location === "/workflow/performer") {
          //if block for the Regular Job
          const tenantid = getTenantID().tenant;
          const activity = {
            actualActivityEndTime: new Date(),
            actvityStatus:
              approver.toLowerCase().trim() === userId.toLowerCase().trim() &&
              groupType !== "Group"
                ? "Completed"
                : "Sent For Approval",
            jobId: jobId,
            activityId: activityId,
          };
          const res = await updateActivityStatus(activity, tenantid); //update the status for the activity by the api calling
          try {
            if (activity.actvityStatus === "Completed") {
              const response = await sendMailForNextActivities(jobId);
              if (response?.status === 200)
                console.log("Email sent successfully");
              else console.error("Email unsuccessful");
            }
          } catch (e) {
            console.error("Error in sending mail");
          }
          const jobStatus = await updateJobStatus(jobId); //update the status for the job by the api calling
          console.log("res => ", res);
        }

        // localStorage.removeItem("approver");
        // localStorage.removeItem("location");
        // localStorage.removeItem("groupType");

        // localStorage.removeItem(process.env.REACT_APP_JOBID);
        // localStorage.removeItem(process.env.REACT_APP_ACTIVITYID);
        // localStorage.removeItem(process.env.REACT_APP_FORMNAME);
        // localStorage.removeItem(process.env.REACT_APP_VERSIONNUMBER);
        setRemarkDiag(false);
        sessionStorage.setItem("saveClose", "true");
        navigate(-1); //navigate to the previous page
      } else {
        setIsProcessing(false);
        setLoading(false);
        setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
        setSnackbarText("Databse Error"); // Set success message for snackbar
        setSnackbarOpen(true);
        return;
      }
      setIsProcessing(false);
      setLoading(false);
    }
  };
  const sendSql = async (sql) => {
    try {
      const res = await axios.post(
        `http://localhost:8094/api/sql/execute`,
        sql,
        { headers: { "Content-Type": "text/plain" } }
      );
      console.log("Process Sql data : ", res.data);
    } catch (err) {
      console.log("❌ Error: " + err.message);
    }
  };

  /**
   * Handles dependent cell updates for a specific cell in the grid data test.
   * If the cell is of type API, it evaluates the start expression and if true, fetches the API data.
   * If the cell is of type Dropdown, it fetches the query result and updates the dropdown fields.
   * If the cell is of type Number, it fetches the query result and updates the cell value.
   * If the cell is of type Expression, it evaluates the expression and updates the cell value.
   * Additionally, it evaluates disable expressions to update the disabled state of cells.
   * @param {Object} itm - The element representing the cell whose dependent cells are being updated.
   * @param {Array} updatedGridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   */
  // const onDependentCellUpdate = async (
  //   // cell,
  //   itm,
  //   updatedGridDataTest,
  //   setGridDataTest
  // ) => {
  //   console.log("onDependentCellUpdate call");
  //   for (const item of updatedGridDataTest) {
  //     for (const element of item.cellData) {
  //       if (element.cellId === itm.cellId) {
  //         if (element.fieldType === "API") {
  //           const apiStartExp = await findSQL(
  //             element.pollStartExpressionLogic,
  //             element,
  //             updatedGridDataTest
  //           );
  //           if (eval(apiStartExp)) {
  //             const api = await findSQL(
  //               element.apiUrl,
  //               element,
  //               updatedGridDataTest
  //             );
  //             console.log("api ", element.apiUrl, api);
  //             const restData = await getRestData(api);
  //             // const restData = await getRestData(
  //             //   "http://localhost:8080/api/randomdata"
  //             // );
  //             element.value = restData;
  //           }
  //         } else {
  //           if (
  //             element.depExpressionLogic !== null &&
  //             element.depExpressionLogic.trim() !== ""
  //           ) {
  //             // console.log("element.depSql", element.depSql);
  //             let sql = await findSQL(
  //               element.depExpressionLogic,
  //               element,
  //               updatedGridDataTest
  //             );
  //             console.log("New SQL : ", sql);
  //             if (sql) {
  //               if (element.fieldType === "Dropdown") {
  //                 // console.log("cellId", element.cellId);
  //                 // console.log("dependent", element.dependent);
  //                 // console.log("element.depSql", element.depSql);
  //                 let sqlRes = await getQueryResult(sql);
  //                 element.dropDownFields = sqlRes;
  //               } else if (element.fieldType === "Number") {
  //                 let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //                 element.value = Object.values(sqlRes)[0];
  //                 // element.value = "45";
  //                 // if (sqlRes.length > 0) {
  //                 //   element.setNumVal(parseFloat(element.value));
  //                 // } else {
  //                 //   element.setNumVal(0.0);
  //                 // }
  //               } else {
  //                 let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //                 console.log("New SQL RS : ", sqlRes);
  //                 console.log(
  //                   "element.depExpressionType",
  //                   element.depExpressionType
  //                 );
  //                 if (element.depExpressionType === "Expression") {
  //                   console.log("element", element);
  //                   // change the logic later.
  //                   let val = await findCellValue(
  //                     element.cellId,
  //                     element,
  //                     updatedGridDataTest
  //                   );
  //                   element.value = eval(val);
  //                 } else {
  //                   console.log("else call ");
  //                   if (sqlRes) {
  //                     console.log(
  //                       "Object.values(sqlRes)[0]; : ",
  //                       Object.values(sqlRes)[0]
  //                     );

  //                     element.value = Object.values(sqlRes)[0];

  //                     const updatedData = updatedGridDataTest?.map((form) => ({
  //                       ...form,
  //                       cellData: form.cellData.map(
  //                         (c) =>
  //                           c.cellId === element.cellId
  //                             ? {
  //                                 ...c,
  //                                 value: Object.values(sqlRes)[0],
  //                                 // aliasId: Object.values(sqlRes)[0],
  //                               } // Update the object with the new cellName
  //                             : c // Keep the original object if condition is not met
  //                       ),
  //                     }));
  //                     console.log("final updated data : ", updatedData);

  //                     setGridDataTest(updatedData);
  //                   } else {
  //                     element.value = "please debug";
  //                   }
  //                   // console.log(
  //                   //   "Object.values(sqlRes)[0]",
  //                   //   Object.values(sqlRes)[0]
  //                   // );
  //                 }
  //               }
  //             }
  //           }
  //           console.log("my cell Dep : ", element);
  //           if (
  //             element.disableExpressionLogic &&
  //             element.disableExpressionLogic.trim().length > 0
  //           ) {
  //             console.log("Statement is true");
  //             if (element.disabledExpType === "Expression") {
  //               console.log("Expression is true: ", element);
  //               let exp = await findSQL(
  //                 element.disableExpressionLogic,
  //                 element,
  //                 updatedGridDataTest
  //               );
  //               console.log("final disable exp element : ", element);
  //               console.log("final disable exp : ", exp);
  //               let expop = eval(exp);

  //               console.log("my expop : ", expop);
  //               console.log(
  //                 "my expop status : ",
  //                 expop === "1" || expop ? true : false
  //               );
  //               element.disabled = expop === "1" || expop ? true : false;
  //               const updatedData = updatedGridDataTest?.map((form) => ({
  //                 ...form,
  //                 cellData: form.cellData.map(
  //                   (c) =>
  //                     c.cellId === element.cellId
  //                       ? {
  //                           ...c,
  //                           disabled: expop === "1" || expop ? true : false,
  //                         } // Update the object with the new cellName
  //                       : c // Keep the original object if condition is not met
  //                 ),
  //               }));
  //               console.log("final updated data : ", updatedData);

  //               setGridDataTest(updatedData);
  //             } else {
  //               let disableSql = element.disableExpressionLogic.trim();
  //               console.log("disable sql : ", disableSql);
  //               if (disableSql.length) {
  //                 let sql = await findSQL(
  //                   element.disableExpressionLogic,
  //                   element,
  //                   updatedGridDataTest
  //                 );
  //                 console.log("outer final sql is : ", sql);
  //                 let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //                 console.log("my new sqlRes : ", sqlRes);
  //                 let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
  //                 console.log("disabled : ", disabled);
  //                 element.disabled =
  //                   disabled === 1 ||
  //                   disabled === "1" ||
  //                   disabled === "true" ||
  //                   disabled === true;
  //                 console.log(
  //                   "disabeled status : ",
  //                   disabled === 1 ||
  //                     disabled === "1" ||
  //                     disabled === "true" ||
  //                     disabled === true
  //                 );
  //                 console.log("final element : ", element);
  //                 const updatedData = updatedGridDataTest?.map((form) => ({
  //                   ...form,
  //                   cellData: form.cellData.map(
  //                     (c) =>
  //                       c.cellId === element.cellId
  //                         ? {
  //                             ...c,
  //                             disabled:
  //                               disabled === 1 ||
  //                               disabled === "1" ||
  //                               disabled === "true" ||
  //                               disabled === "" ||
  //                               disabled === true,
  //                           } // Update the object with the new cellName
  //                         : c // Keep the original object if condition is not met
  //                   ),
  //                 }));
  //                 console.log("final updated data : ", updatedData);

  //                 setGridDataTest(updatedData);
  //               }
  //             }
  //           }

  //           console.log("my dep cell : ", element);
  //           let restDataForApi = null;
  //           if (element.globalCellExpType !== "SQL" && element.apiUrl) {
  //             console.log("Element in condition:", element);

  //             const api = await findSQL(
  //               element.apiUrl,
  //               element,
  //               updatedGridDataTest
  //             );
  //             console.log(
  //               "API URL for global cell:",
  //               api.replace(/'([^']*)'/g, "$1")
  //             );
  //             if (api)
  //               restDataForApi = await getRestData(
  //                 api.replace(/'([^']*)'/g, "$1")
  //               );
  //             console.log("API response:", restDataForApi);

  //             // gridDataTest.forEach((item) => {
  //             //   item.cellData.forEach((element) => {
  //             //     // console.log("cell testing : ", cell);
  //             //     // cell.aliasId = "Ashok";
  //             //     if (restDataForApi) {
  //             //       if (restDataForApi[element.cellId]) {
  //             //         // return {
  //             //         //   ...cell,
  //             //         //   value: restData[cell.cellId], // Set the value to the corresponding value from restData
  //             //         // };
  //             //         console.log("element present in api : ", element);
  //             //         element.aliasId = restDataForApi[element.cellId];
  //             //         element.value = restDataForApi[element.cellId];
  //             //       }
  //             //     }
  //             //   });
  //             // });
  //           }
  //           const updatedData = updatedGridDataTest?.map((form) => ({
  //             ...form,
  //             cellData: form.cellData.map((cell) => {
  //               if (restDataForApi && restDataForApi[cell.cellId]) {
  //                 console.log("Element present in API:", cell);
  //                 return {
  //                   ...cell,
  //                   aliasId: restDataForApi[cell.cellId], // Update aliasId
  //                   value: restDataForApi[cell.cellId], // Update value
  //                 };
  //               }
  //               return cell; // Return the cell unchanged if no match is found
  //             }),
  //           }));
  //           console.log("my gridDatates for test : ", updatedData);

  //           console.log("my gridDatates api: ", restDataForApi);
  //           setGridDataTest(updatedData);
  //         }
  //       }
  //     }
  //   }
  // };

  const onDependentCellUpdate = async (
    itm,
    updatedGridDataTest1,
    setGridDataTest = () => {},
    path = [],
    isTopLevel = false // ← Changed default to false
  ) => {
    const id = itm?.cellId;
    console.log(
      "🚀 [ENTER] onDependentCellUpdate called for:",
      id,
      "| Stack path:",
      path.join(" → "),
      "| Top Level:",
      isTopLevel
    );

    // Only set loading at top level
    if (isTopLevel) {
      setLoading(true);
    }

    try {
      // ✅ Validate input
      if (!updatedGridDataTest1 || !Array.isArray(updatedGridDataTest1)) {
        console.error(
          "❌ Invalid grid data passed to onDependentCellUpdate!",
          updatedGridDataTest1
        );
        return [];
      }

      // ✅ Circular dependency check
      if (!id) {
        console.error("❌ Missing cellId in itm", itm);
        return updatedGridDataTest1;
      }

      if (path.includes(id)) {
        const fullPath = [...path, id].join(" -> ");
        // alert(`Circular Dependency Detected! Full path: ${fullPath}`);
        console.error("⚠️ Circular dependency detected:", fullPath);
        return updatedGridDataTest1;
      }

      const nextPath = [...path, id];

      // ✅ Safe deep clone
      const updatedGridDataTest = deepClone(updatedGridDataTest1);

      for (const item of updatedGridDataTest) {
        for (const element of item.cellData) {
          if (element.cellId !== id) continue;

          console.log(
            "📝 [STACK DEPTH:",
            path.length,
            "] Processing element:",
            element.cellId
          );

          // ===============================
          // === ✅ FIRST: Disabled Expression ===
          // ===============================
          if (element.disableExpressionLogic?.trim()) {
            console.log(
              "🔒 [STACK DEPTH:",
              path.length,
              "] Processing disable expression for:",
              element.cellId
            );

            const disableSQL = await findSQL(
              element.disableExpressionLogic,
              element,
              updatedGridDataTest
            );
            console.log(
              "🔒 [STACK DEPTH:",
              path.length,
              "] Disable SQL =>",
              disableSQL
            );

            let evaluatedDisabled;

            if (element.disabledExpType === "Expression") {
              try {
                evaluatedDisabled = eval(disableSQL);
                console.log(
                  "🔒 [STACK DEPTH:",
                  path.length,
                  "] Expression-based disable result:",
                  evaluatedDisabled
                );
              } catch (evalError) {
                console.error(
                  "❌ [STACK DEPTH:",
                  path.length,
                  "] Eval error:",
                  evalError
                );
                evaluatedDisabled = false;
              }
            } else {
              console.log(
                "🔒 [STACK DEPTH:",
                path.length,
                "] SQL-based disable for:",
                element.cellId
              );

              let disableRes;
              try {
                disableRes = await getQueryResultForGlobalCellUpdate(
                  disableSQL
                );
                console.log(
                  "🔒 [STACK DEPTH:",
                  path.length,
                  "] SQL disable result:",
                  disableRes
                );
                evaluatedDisabled = disableRes
                  ? Object.values(disableRes)[0]
                  : false;
              } catch (error) {
                console.error(
                  "❌ [STACK DEPTH:",
                  path.length,
                  "] SQL query failed:",
                  error
                );
                evaluatedDisabled = false;
              }
            }

            const isDisabled =
              evaluatedDisabled === 1 ||
              evaluatedDisabled === "1" ||
              evaluatedDisabled === true;

            element.disabled = isDisabled;

            console.log(
              "✅ [STACK DEPTH:",
              path.length,
              "] Disable logic applied for:",
              element.cellId,
              "| Disabled:",
              element.disabled
            );

            // ⛔ EARLY RETURN: If both element.disabled and evaluated disabled are true
            if (element.disabled === true && isDisabled === true) {
              console.warn(
                "⛔ [STACK DEPTH:",
                path.length,
                "] Cell is disabled and disable logic is true. Stopping execution for:",
                element.cellId
              );
              return updatedGridDataTest;
            }
          } else {
            console.log(
              "⏭️ [STACK DEPTH:",
              path.length,
              "] No disable expression for:",
              element.cellId
            );
          }

          // ======================
          // === Image / File ===
          // ======================
          if (["Image", "File"].includes(element.fieldType)) {
            console.log(
              "🖼️ [STACK DEPTH:",
              path.length,
              "] Processing Image/File field:",
              element.cellId
            );
            const sql = await findSQL(
              element.depExpressionLogic,
              element,
              updatedGridDataTest
            );
            const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
            element.value = sqlRes ? Object.values(sqlRes)[0] : element.value;
            element.fileContent = sqlRes
              ? Object.values(sqlRes)[0]
              : element.fileContent;
            element.imagePath = sqlRes
              ? Object.keys(sqlRes)[0]
              : element.imagePath;
            console.log(
              "✅ [STACK DEPTH:",
              path.length,
              "] Image/File processed for:",
              element.cellId
            );
          }

          // ====================
          // === API Fields ===
          // ====================
          else if (element.fieldType === "API") {
            console.log(
              "🌐 [STACK DEPTH:",
              path.length,
              "] Processing API field:",
              element.cellId
            );
            const { pollStartExpType } = element;

            if (pollStartExpType === "Expression") {
              const expression = await findSQL(
                element.pollStartExpressionLogic,
                element,
                updatedGridDataTest
              );
              const shouldRun = eval(expression);
              if (shouldRun) {
                const api = await findSQL(
                  element.apiUrl,
                  element,
                  updatedGridDataTest
                );
                const restData = await getRestData(api);
                element.value = restData;
              }
            } else if (pollStartExpType === "SQL") {
              const sql = await findSQL(
                element.pollStartExpressionLogic,
                element,
                updatedGridDataTest
              );
              const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
              const result = Object.values(sqlRes)[0];
              const shouldRun =
                result === 1 ||
                result === "1" ||
                result === "true" ||
                result === true;

              if (shouldRun) {
                const api = await findSQL(
                  element.apiUrl,
                  element,
                  updatedGridDataTest
                );
                const restData = await getRestData(api);
                element.value = restData;
              }
            }
            console.log(
              "✅ [STACK DEPTH:",
              path.length,
              "] API field processed for:",
              element.cellId
            );
          }

          // =========================
          // === DEPENDENCY LOGIC ===
          // =========================
          else {
            console.log(
              "🔧 [STACK DEPTH:",
              path.length,
              "] Processing dependency logic for:",
              element.cellId
            );

            // ==================================
            // === Dep Expressions Logic ===
            // ==================================

            if (element.depExpressionLogic?.trim()) {
              const sql = await findSQL(
                element.depExpressionLogic,
                element,
                updatedGridDataTest
              );

              // Inside the Dropdown handling section
              if (element.fieldType === "Dropdown") {
                console.log(
                  "🔽 [DROPDOWN] Processing dropdown:",
                  element.cellId
                );
                console.log("🔽 [DROPDOWN] SQL:", sql);

                let sqlRes;
                try {
                  console.log("🔽 [DROPDOWN] About to call getQueryResult...");

                  sqlRes = await getQueryResult(sql);

                  console.log(
                    "🔽 [DROPDOWN] ✅ getQueryResult completed successfully"
                  );
                  console.log("🔽 [DROPDOWN] SQL Result:", sqlRes);
                  console.log(
                    "🔽 [DROPDOWN] Result count:",
                    Array.isArray(sqlRes) ? sqlRes.length : 0
                  );
                } catch (error) {
                  console.error(
                    "❌ [DROPDOWN] getQueryResult failed for",
                    element.cellId
                  );
                  console.error("❌ [DROPDOWN] Error:", error);
                  console.error("❌ [DROPDOWN] Error message:", error.message);
                  console.error("❌ [DROPDOWN] Error stack:", error.stack);
                  console.error("❌ [DROPDOWN] SQL that failed:", sql);

                  sqlRes = []; // Default to empty array on error
                }

                // Assign the result
                element.dropDownFields = Array.isArray(sqlRes) ? sqlRes : [];

                console.log(
                  "🔽 [DROPDOWN] Updated dropDownFields count:",
                  element.dropDownFields.length
                );
                console.log("🔽 [DROPDOWN] Final element:", {
                  cellId: element.cellId,
                  fieldType: element.fieldType,
                  dropDownFieldsCount: element.dropDownFields.length,
                  value: element.value,
                });
              } else if (element.fieldType === "Number") {
                if (element.depExpressionType === "Expression") {
                  element.value = eval(sql);
                } else {
                  const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  element.value = Object.values(sqlRes)[0];
                }
              } else {
                if (element.depExpressionType === "Expression") {
                  element.value = eval(sql);
                } else {
                  const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  element.value = sqlRes ? Object.values(sqlRes)[0] : null;
                }
              }
              console.log(
                "✅ [STACK DEPTH:",
                path.length,
                "] Dependency logic completed for:",
                element.cellId
              );
            }

            // ==================================
            // === Global Expressions Logic ===
            // ==================================
            if (
              element.fieldType !== "Button" &&
              element.globalExpressionLogic
            ) {
              console.log(
                "🌍 [STACK DEPTH:",
                path.length,
                "] Processing global expression for:",
                element.cellId
              );
              const sql = await findSQL(
                element.globalExpressionLogic,
                element,
                updatedGridDataTest
              );
              const sqlResult = await getQueryResultForGlobalCellUpdate(sql);

              const changedCells = [];

              for (const form of updatedGridDataTest) {
                form.cellData = form.cellData.map((cell) => {
                  const newVal =
                    sqlResult?.[cell.cellId] ?? sqlResult?.[cell.aliasId];

                  if (newVal !== undefined) {
                    changedCells.push({ ...cell, newValue: newVal });

                    return {
                      ...cell,
                      ...(["File", "Image"].includes(cell.fieldType)
                        ? { fileContent: newVal }
                        : { value: newVal }),
                    };
                  }

                  return cell;
                });
              }

              console.log(
                "🌍 [STACK DEPTH:",
                path.length,
                "] Changed cells count:",
                changedCells.length
              );

              // Call passive updates only for changed cells
              for (const changedCell of changedCells) {
                console.log(
                  "🌍 [STACK DEPTH:",
                  path.length,
                  "] Calling onPassiveFieldChange for:",
                  changedCell.cellId
                );

                const updatedData = await onPassiveFieldChange(
                  changedCell,
                  updatedGridDataTest,
                  () => {}, // Don't update state in nested calls
                  pollObj,
                  setPollObj,
                  nextPath
                );

                if (Array.isArray(updatedData)) {
                  updatedGridDataTest.splice(
                    0,
                    updatedGridDataTest.length,
                    ...updatedData
                  );
                }

                console.log(
                  "✅ [STACK DEPTH:",
                  path.length,
                  "] onPassiveFieldChange completed for:",
                  changedCell.cellId
                );
              }
            }

            // ===============================
            // === Disabled Expression ===
            // ===============================
            // if (element.disableExpressionLogic?.trim()) {
            //   const disableSQL = await findSQL(
            //     element.disableExpressionLogic,
            //     element,
            //     updatedGridDataTest
            //   );
            //   console.log(
            //     "📍 [STACK DEPTH:",
            //     path.length,
            //     "] Dependent cell:",
            //     element.cellId
            //   );
            //   console.log(
            //     "📍 [STACK DEPTH:",
            //     path.length,
            //     "] Dependency disableSQL =>",
            //     disableSQL
            //   );

            //   if (element.disabledExpType === "Expression") {
            //     const disabled = eval(disableSQL);
            //     element.disabled = disabled === "1" || !!disabled;
            //     console.log(
            //       "✅ [STACK DEPTH:",
            //       path.length,
            //       "] Expression-based disable completed for:",
            //       element.cellId,
            //       "| Disabled:",
            //       element.disabled
            //     );
            //   } else {
            //     console.log(
            //       "🔵 [STACK DEPTH:",
            //       path.length,
            //       "] SQL-based disable for cellId:",
            //       element.cellId
            //     );

            //     let disableRes;
            //     try {
            //       disableRes = await getQueryResultForGlobalCellUpdate(
            //         disableSQL
            //       );
            //       console.log(
            //         "✅ [STACK DEPTH:",
            //         path.length,
            //         "] After the disableRes for",
            //         element.cellId,
            //         ":",
            //         disableRes
            //       );
            //     } catch (error) {
            //       console.error(
            //         "❌ [STACK DEPTH:",
            //         path.length,
            //         "] getQueryResultForGlobalCellUpdate failed for",
            //         element.cellId,
            //         error
            //       );
            //       disableRes = null;
            //     }

            //     const disabled = disableRes
            //       ? Object.values(disableRes)[0]
            //       : false;
            //     element.disabled = disabled === 1 || disabled === "1";

            //     console.log(
            //       "✅ [STACK DEPTH:",
            //       path.length,
            //       "] Disabled logic completed for:",
            //       element.cellId,
            //       "| Result:",
            //       disableRes,
            //       "| Disabled:",
            //       element.disabled
            //     );
            //   }

            //   console.log(
            //     "✅ [STACK DEPTH:",
            //     path.length,
            //     "] Disabled expression section COMPLETE for:",
            //     element.cellId
            //   );
            // } else {
            //   console.log(
            //     "⏭️ [STACK DEPTH:",
            //     path.length,
            //     "] No disable expression for:",
            //     element.cellId
            //   );
            // }

            // ================================
            // === Dependent Fields Recursion ===
            // ================================
            console.log(
              "🔄 [STACK DEPTH:",
              path.length,
              "] Checking dependent fields for:",
              element.cellId
            );

            if (Array.isArray(element.dependentFields)) {
              console.log(
                "🔄 [STACK DEPTH:",
                path.length,
                "] Processing",
                element.dependentFields.length,
                "dependent fields for:",
                element.cellId
              );

              for (const dep of element.dependentFields) {
                if (!dep?.cellId || dep?.cellId === element.cellId) continue;

                console.log(
                  "🔄 [STACK DEPTH:",
                  path.length,
                  "] Recursively calling for dependent:",
                  dep.cellId,
                  "triggered by:",
                  element.cellId
                );

                const result = await onDependentCellUpdate(
                  dep,
                  updatedGridDataTest, // ← Pass the current updated data
                  () => {},
                  nextPath,
                  false // ← Always false for recursive calls
                );

                if (Array.isArray(result)) {
                  updatedGridDataTest.splice(
                    0,
                    updatedGridDataTest.length,
                    ...result
                  );
                } else {
                  console.warn(
                    "⚠️ [STACK DEPTH:",
                    path.length,
                    "] Dependent update failed for:",
                    dep.cellId
                  );
                }

                console.log(
                  "✅ [STACK DEPTH:",
                  path.length,
                  "] Completed recursive call for:",
                  dep.cellId
                );
              }
            } else {
              console.log(
                "⏭️ [STACK DEPTH:",
                path.length,
                "] No dependent fields for:",
                element.cellId
              );
            }
          }

          break;
        }
      }

      console.log("🔍 [RETURN CHECK] About to return data for:", id);

      // Check if dropdown was updated
      const dropdownCheck = updatedGridDataTest.flatMap((f) =>
        f.cellData
          .filter((c) => c.fieldType === "Dropdown")
          .map((c) => ({
            cellId: c.cellId,
            dropDownCount: c.dropDownFields?.length || 0,
          }))
      );
      console.log(
        "🔍 [RETURN CHECK] Dropdown fields in return data:",
        dropdownCheck
      );

      return updatedGridDataTest;
    } catch (error) {
      console.error("❌ Error:", error);
      return updatedGridDataTest1 ?? [];
    } finally {
      if (isTopLevel) {
        console.log("🏁 [FINALLY] Cleaning up (top level) for:", id);
        setLoading(false);
      }
    }
  };
  function deepClone(obj) {
    if (!obj) return [];
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      console.error("❌ deepClone failed:", e, obj);
      return [];
    }
  }

  /**
   * Handles the update of dependent fields for a given cell in the grid data.
   *
   * This function iterates over the dependent fields of the specified cell and
   * updates their values based on the provided logic. It utilizes the
   * `onDependentCellUpdate` function to perform the updates. The updated grid
   * data is then set using the provided state updater function.
   *
   * @param {Object} cell - The cell object containing information about the cell
   * and its dependent fields.
   * @param {Array} updatedGridDataTest - The current grid data array containing
   * cell information.
   * @param {Function} setGridDataTest - The state updater function to update the
   * grid data.
   * @param {Array} pollObj - The polling object array for managing auto-refresh
   * intervals.
   * @param {Function} setPollObj - The state updater function to update the
   * polling object.
   */
  // const onPassiveFieldChange = async (
  //   cell,
  //   updatedGridDataTest1,
  //   _setGridDataTest = () => {},
  //   pollObj,
  //   setPollObj,
  //   path = []
  // ) => {
  //   setLoading(true);

  //   try {
  //     console.log("📣 Passive change triggered for:", cell.cellId);

  //     // ✅ Validate grid before deepClone
  //     if (!Array.isArray(updatedGridDataTest1)) {
  //       console.warn(
  //         "❌ Invalid grid data in passive field change:",
  //         updatedGridDataTest1
  //       );
  //       return updatedGridDataTest1 ?? [];
  //     }

  //     // ✅ Detect circular dependency
  //     const id = cell.cellId;
  //     if (!id) {
  //       console.error("❌ Missing cellId in cell:", cell);
  //       return updatedGridDataTest1;
  //     }

  //     if (path.includes(id)) {
  //       const fullPath = [...path, id].join(" -> ");
  //       // alert(`🌀 Circular dependency in onPassiveFieldChange: ${fullPath}`);
  //       return updatedGridDataTest1;
  //     }

  //     const nextPath = [...path, id]; // track recursion

  //     let updatedGridDataTest = deepClone(updatedGridDataTest1);

  //     // =========================
  //     // === Evaluate Expression ==
  //     // =========================
  //     if (cell.globalExpressionLogic) {
  //       const sql = await findSQL(
  //         cell.globalExpressionLogic,
  //         cell,
  //         updatedGridDataTest
  //       );
  //       const sqltest = await getQueryResultForGlobalCellUpdate(sql);

  //       console.log("🌐 Passive Expression SQL =>", sql);
  //       console.log("🧩 Passive SQL Result =>", sqltest);

  //       const changedCells = [];

  //       updatedGridDataTest.forEach((form) => {
  //         form.cellData.forEach((c) => {
  //           const newVal = sqltest?.[c.cellId] ?? sqltest?.[c.aliasId];
  //           if (newVal !== undefined) {
  //             const isFile = c.fieldType === "File" || c.fieldType === "Image";

  //             const hasChanged = isFile
  //               ? c.fileContent !== newVal
  //               : c.value !== newVal;

  //             if (hasChanged) {
  //               if (isFile) c.fileContent = newVal;
  //               else c.value = newVal;

  //               changedCells.push(c);
  //             }
  //           }
  //         });
  //       });

  //       // Optionally trigger state update (optional during batch)
  //       console.log(
  //         "Updated Grid Data in passive cell =>",
  //         updatedGridDataTest
  //       );
  //       _setGridDataTest(
  //         updatedGridDataTest.map((row) => ({
  //           ...row,
  //           cellData: row.cellData.map((c) => ({ ...c })),
  //         }))
  //       );

  //       // ===========================
  //       // === RECURSE on CHANGES ===
  //       // ===========================
  //       for (const changed of changedCells) {
  //         if (changed.cellId === id) continue; // avoid self
  //         updatedGridDataTest = await onPassiveFieldChange(
  //           changed,
  //           updatedGridDataTest,
  //           _setGridDataTest,
  //           pollObj,
  //           setPollObj,
  //           nextPath
  //         );
  //       }
  //     }

  //     // =============================
  //     // === Active Dependents Update
  //     // =============================
  //     if (cell.dependentFields?.length > 0) {
  //       for (const dependent of cell.dependentFields) {
  //         if (!dependent?.cellId || dependent.cellId === cell.cellId) continue; // prevent recursion self-loop

  //         const result = await onDependentCellUpdate(
  //           dependent,
  //           updatedGridDataTest,
  //           undefined,
  //           nextPath
  //         );

  //         if (Array.isArray(result)) {
  //           updatedGridDataTest = result;
  //         } else {
  //           console.warn(
  //             `⚠️ Failed dependent update from ${cell.cellId} → ${dependent.cellId}`
  //           );
  //         }
  //       }
  //     }

  //     return updatedGridDataTest;
  //   } catch (error) {
  //     console.error("❌ Error in onPassiveFieldChange:", error);
  //     return updatedGridDataTest1 ?? [];
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const onPassiveFieldChange = async (
    cell,
    updatedGridDataTest1,
    _setGridDataTest = () => {},
    pollObj,
    setPollObj,
    path = []
  ) => {
    setLoading(true);

    try {
      console.log("📣 Passive change triggered for:", cell.cellId);

      // ✅ Validate grid before deepClone
      if (!Array.isArray(updatedGridDataTest1)) {
        console.warn(
          "❌ Invalid grid data in passive field change:",
          updatedGridDataTest1
        );
        return updatedGridDataTest1 ?? [];
      }

      // ✅ Detect circular dependency
      const id = cell.cellId;
      if (!id) {
        console.error("❌ Missing cellId in cell:", cell);
        return updatedGridDataTest1;
      }

      if (path.includes(id)) {
        const fullPath = [...path, id].join(" -> ");
        console.warn(
          "🌀 Circular dependency in onPassiveFieldChange:",
          fullPath
        );
        return updatedGridDataTest1;
      }

      const nextPath = [...path, id]; // track recursion

      let updatedGridDataTest = deepClone(updatedGridDataTest1);

      // ===============================
      // === Disable Expression Logic ===
      // ===============================
      // let isDisabled = false;
      // if (cell.disableExpressionLogic?.trim()) {
      //   console.log(
      //     "🔒 [Passive] Processing disable expression for:",
      //     cell.cellId
      //   );

      //   try {
      //     const isExpression = cell.disabledExpType === "Expression";

      //     let evaluatedDisabled;

      //     if (isExpression) {
      //       // Expression-based disable
      //       const expr = await findSQL(
      //         cell.disableExpressionLogic,
      //         cell,
      //         updatedGridDataTest
      //       );
      //       console.log("🔒 [Passive] Disable expression:", expr);

      //       try {
      //         evaluatedDisabled = eval(expr);
      //         console.log(
      //           "🔒 [Passive] Disable expression result:",
      //           evaluatedDisabled
      //         );
      //       } catch (evalError) {
      //         console.error("🔒 [Passive] Eval error:", evalError);
      //         evaluatedDisabled = false;
      //       }
      //     } else {
      //       // SQL-based disable
      //       const sql = await findSQL(
      //         cell.disableExpressionLogic,
      //         cell,
      //         updatedGridDataTest
      //       );
      //       console.log("🔒 [Passive] Disable SQL:", sql);

      //       try {
      //         const res = await getQueryResultForGlobalCellUpdate(sql);
      //         console.log("🔒 [Passive] Disable SQL Result:", res);
      //         evaluatedDisabled = res ? Object.values(res)[0] : false;
      //       } catch (sqlError) {
      //         console.error("🔒 [Passive] SQL error:", sqlError);
      //         evaluatedDisabled = false;
      //       }
      //     }

      //     isDisabled =
      //       evaluatedDisabled === 1 ||
      //       evaluatedDisabled === "1" ||
      //       evaluatedDisabled === true;

      //     console.log("🔒 [Passive] Cell will be disabled:", isDisabled);

      //     // ✅ Update the disabled state for this cell
      //     updatedGridDataTest = updatedGridDataTest.map((form) => ({
      //       ...form,
      //       cellData: form.cellData.map((c) => {
      //         if (c.cellId === cell.cellId) {
      //           return {
      //             ...c,
      //             disabled: isDisabled,
      //           };
      //         }
      //         return c;
      //       }),
      //     }));

      //     console.log("✅ [Passive] Disable logic applied for:", cell.cellId);
      //   } catch (error) {
      //     console.error(
      //       "❌ [Passive] Error in disable expression logic:",
      //       error
      //     );
      //   }
      // }

      // if (cell.disabled === true && isDisabled === true) {
      //   console.log(
      //     "⛔ [Passive] Cell already disabled and disable logic also true. Skipping remaining logic for:",
      //     cell.cellId
      //   );
      //   setLoading(false);
      //   return updatedGridDataTest;
      // }

      if (cell.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 [Passive] Processing disable expression for:",
          cell.cellId
        );

        try {
          const isExpression = cell.disabledExpType === "Expression";

          let evaluatedDisabled;

          if (isExpression) {
            // Expression-based disable
            const expr = await findSQL(
              cell.disableExpressionLogic,
              cell,
              updatedGridDataTest
            );
            console.log("🔒 [Passive] Disable expression:", expr);

            try {
              evaluatedDisabled = eval(expr);
              console.log(
                "🔒 [Passive] Disable expression result:",
                evaluatedDisabled
              );
            } catch (evalError) {
              console.error("🔒 [Passive] Eval error:", evalError);
              evaluatedDisabled = false;
            }
          } else {
            // SQL-based disable
            const sql = await findSQL(
              cell.disableExpressionLogic,
              cell,
              updatedGridDataTest
            );
            console.log("🔒 [Passive] Disable SQL:", sql);

            try {
              const res = await getQueryResultForGlobalCellUpdate(sql);
              console.log("🔒 [Passive] Disable SQL Result:", res);
              evaluatedDisabled = res ? Object.values(res)[0] : false;
            } catch (sqlError) {
              console.error("🔒 [Passive] SQL error:", sqlError);
              evaluatedDisabled = false;
            }
          }

          const isDisabled =
            evaluatedDisabled === 1 ||
            evaluatedDisabled === "1" ||
            evaluatedDisabled === true;

          console.log("🔒 [Passive] Cell will be disabled:", isDisabled);

          // ✅ Update the disabled state for this cell
          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((c) => {
              if (c.cellId === cell.cellId) {
                return {
                  ...c,
                  disabled: isDisabled,
                };
              }
              return c;
            }),
          }));

          console.log("✅ [Passive] Disable logic applied for:", cell.cellId);

          // ⛔ EARLY RETURN: If both cell.disabled and evaluated disabled are true
          if (cell.disabled === true && isDisabled === true) {
            console.warn(
              "⛔ [Passive] Cell is disabled and disable logic is true. Stopping execution for:",
              cell.cellId
            );
            return updatedGridDataTest;
          }
        } catch (error) {
          console.error(
            "❌ [Passive] Error in disable expression logic:",
            error
          );
        }
      }

      // =========================
      // === Evaluate Expression ==
      // =========================
      if (cell.fieldType !== "Button" && cell.globalExpressionLogic) {
        console.log(
          "🌐 [Passive] Processing global expression for:",
          cell.cellId
        );

        const sql = await findSQL(
          cell.globalExpressionLogic,
          cell,
          updatedGridDataTest
        );
        const sqltest = await getQueryResultForGlobalCellUpdate(sql);

        console.log("🌐 Passive Expression SQL =>", sql);
        console.log("🧩 Passive SQL Result =>", sqltest);

        const changedCells = [];

        updatedGridDataTest.forEach((form) => {
          form.cellData.forEach((c) => {
            const newVal = sqltest?.[c.cellId] ?? sqltest?.[c.aliasId];
            if (newVal !== undefined) {
              const isFile = c.fieldType === "File" || c.fieldType === "Image";

              const hasChanged = isFile
                ? c.fileContent !== newVal
                : c.value !== newVal;

              if (hasChanged) {
                if (isFile) {
                  c.fileContent = newVal;
                  c.value = newVal;
                } else c.value = newVal;

                changedCells.push(c);
              }
            }
          });
        });

        console.log("🌐 [Passive] Changed cells count:", changedCells.length);

        // Optionally trigger state update (optional during batch)
        console.log(
          "Updated Grid Data in passive cell =>",
          updatedGridDataTest
        );
        _setGridDataTest(
          updatedGridDataTest.map((row) => ({
            ...row,
            cellData: row.cellData.map((c) => ({ ...c })),
          }))
        );

        // ===========================
        // === RECURSE on CHANGES ===
        // ===========================
        for (const changed of changedCells) {
          if (changed.cellId === id) continue; // avoid self

          console.log(
            "🔄 [Passive] Recursively calling for changed cell:",
            changed.cellId
          );

          updatedGridDataTest = await onPassiveFieldChange(
            changed,
            updatedGridDataTest,
            _setGridDataTest,
            pollObj,
            setPollObj,
            nextPath
          );
        }
      }

      // =============================
      // === Active Dependents Update
      // =============================
      if (cell.dependentFields?.length > 0) {
        console.log(
          "🔄 [Passive] Processing",
          cell.dependentFields.length,
          "dependent fields for:",
          cell.cellId
        );

        for (const dependent of cell.dependentFields) {
          if (!dependent?.cellId || dependent.cellId === cell.cellId) continue;

          console.log(
            "🔄 [Passive] Calling onDependentCellUpdate for:",
            dependent.cellId
          );

          const result = await onDependentCellUpdate(
            dependent,
            updatedGridDataTest,
            undefined,
            nextPath,
            false
          );

          if (Array.isArray(result)) {
            updatedGridDataTest = result;
            console.log(
              "✅ [Passive] Dependent update completed for:",
              dependent.cellId
            );
          } else {
            console.warn(
              `⚠️ Failed dependent update from ${cell.cellId} → ${dependent.cellId}`
            );
          }
        }
      }

      // ===============================
      // === Polling Logic ===
      // ===============================
      if (pollObj && setPollObj) {
        try {
          console.log(
            "⏱️ [Passive] Processing polling logic for:",
            cell.cellId
          );

          for (const item of pollObj ?? []) {
            const pollCell = item.cell;
            if (!pollCell?.cellId) continue;

            // Skip if not related to current cell
            if (pollCell.cellId !== cell.cellId) continue;

            try {
              if (pollCell.pollStartExpType === "Expression") {
                const startExp = await findSQL(
                  pollCell.pollStartExpressionLogic,
                  pollCell,
                  updatedGridDataTest
                );
                const stopExp = pollCell.pollStopExpressionLogic
                  ? await findSQL(
                      pollCell.pollStopExpressionLogic,
                      pollCell,
                      updatedGridDataTest
                    )
                  : "false";

                const shouldStart = eval(startExp);
                const shouldStop = eval(stopExp);

                if (shouldStart) {
                  setPollObj((prev) =>
                    prev.map((poll) =>
                      poll.cell.cellId === pollCell.cellId
                        ? {
                            ...poll,
                            autoRefresh: true,
                            pollInterval: pollCell.pollInterval,
                          }
                        : poll
                    )
                  );
                }

                if (shouldStop) {
                  setPollObj((prev) =>
                    prev.map((poll) =>
                      poll.cell.cellId === pollCell.cellId
                        ? {
                            ...poll,
                            autoRefresh: false,
                          }
                        : poll
                    )
                  );
                }
              }

              if (pollCell.pollStartExpType === "SQL") {
                const startSql = await findSQL(
                  pollCell.pollStartExpressionLogic,
                  pollCell,
                  updatedGridDataTest
                );
                const stopSql = pollCell.pollStopExpressionLogic
                  ? await findSQL(
                      pollCell.pollStopExpressionLogic,
                      pollCell,
                      updatedGridDataTest
                    )
                  : null;

                const startRes = await getQueryResultForGlobalCellUpdate(
                  startSql
                );
                const stopRes = stopSql
                  ? await getQueryResultForGlobalCellUpdate(stopSql)
                  : null;

                const shouldStart = ["1", 1, "true", true].includes(
                  Object.values(startRes ?? {})[0]
                );
                const shouldStop = stopRes
                  ? ["1", 1, "true", true].includes(Object.values(stopRes)[0])
                  : false;

                if (shouldStart) {
                  setPollObj((prev) =>
                    prev.map((poll) =>
                      poll.cell.cellId === pollCell.cellId
                        ? {
                            ...poll,
                            autoRefresh: true,
                            pollInterval: pollCell.pollInterval,
                          }
                        : poll
                    )
                  );
                }

                if (shouldStop) {
                  setPollObj((prev) =>
                    prev.map((poll) =>
                      poll.cell.cellId === pollCell.cellId
                        ? {
                            ...poll,
                            autoRefresh: false,
                          }
                        : poll
                    )
                  );
                }
              }
            } catch (pollError) {
              console.error(
                "❌ [Passive] Error processing poll for cell:",
                pollCell.cellId,
                pollError
              );
            }
          }

          console.log("✅ [Passive] Polling logic complete for:", cell.cellId);
        } catch (error) {
          console.error("❌ [Passive] Error in polling logic:", error);
        }
      }

      console.log(
        "✅ [Passive] Passive field change complete for:",
        cell.cellId
      );
      return updatedGridDataTest;
    } catch (error) {
      console.error("❌ Error in onPassiveFieldChange:", error);
      console.error("❌ Error stack:", error.stack);
      return updatedGridDataTest1 ?? [];
    } finally {
      setLoading(false);
    }
  };
  const onPassiveFieldChangeDep = async (
    cell,
    updatedGridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    console.log("Inside the passive value");
    console.log("passive value cell  : ", cell);
    if (cell.dependentFields) {
      cell.dependentFields.forEach(
        async (itm, idx) =>
          await onDependentCellUpdate(
            cell,
            //itm,
            updatedGridDataTest,
            setGridDataTest
          )
      );
    }
    // Update cell values based on SQL test result
    // let updatedGridDataTest = updatedGridDataTest.map((item) => ({
    //   ...item,
    //   cellData: item.cellData.map((cell) => {
    //     if (
    //       sqltest.hasOwnProperty(cell.cellId) ||
    //       sqltest.hasOwnProperty(cell.aliasId)
    //     ) {
    //       return {
    //         ...cell,
    //         value:
    //           sqltest[cell.cellId] !== undefined
    //             ? sqltest[cell.cellId]
    //             : sqltest[cell.aliasId],
    //       };
    //     }
    //     return cell;
    //   }),
    // }));
    // setGridDataTest(updatedGridDataTest);
  };

  /**
   * Handles button click events for cells in the grid data.
   *
   * This function is used to manage button click events for cells in the grid
   * data. It takes in the button element, the current grid data, and the state
   * updater functions for the grid data and polling object. It utilizes the
   * `findSQL` function to find the SQL query logic associated with the button
   * element and the `getQueryResultForGlobalCellUpdate` function to retrieve the
   * SQL query result. It then updates the cell values in the grid data based on
   * the query result and updates the polling object accordingly.
   *
   * @param {Object} e - The event object from the button component.
   * @param {Object} elem - The button element object containing information about
   * the button.
   * @param {Array} gridDataTest - The current grid data array containing cell
   * information.
   * @param {Function} setGridDataTest - The state updater function to update the
   * grid data.
   * @param {Array} pollObj - The polling object array for managing auto-refresh
   * intervals.
   * @param {Function} setPollObj - The state updater function to update the
   * polling object.
   */
  const handleButtonClick = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setIsProcessing(true);
      setLoading(true);

      console.log("🔘 handleButtonClick triggered for:", elem.cellId);

      let updatedGridDataTest = [...gridDataTest];

      // 1️⃣ PROCESS BUTTON LOGIC BASED ON TYPE
      if (elem.buttonLogic || elem.buttonType === "Rest API") {
        // ========== SQL BUTTON TYPE ==========
        if (elem.buttonType === "SQL" && elem.buttonLogic) {
          console.log("📊 Processing SQL Button");
          const sql = await findSQL(
            elem.buttonLogic,
            elem,
            updatedGridDataTest
          );
          console.log("🔍 SQL Query:", sql);

          const sqlResult = await getQueryResultForGlobalCellUpdate(sql);
          console.log("🧩 SQL Result:", sqlResult);

          if (sqlResult) {
            // Track which cells changed
            const changedCells = [];

            updatedGridDataTest = updatedGridDataTest.map((form) => ({
              ...form,
              cellData: form.cellData.map((cell) => {
                const key = sqlResult.hasOwnProperty(cell.cellId)
                  ? cell.cellId
                  : sqlResult.hasOwnProperty(cell.aliasId)
                  ? cell.aliasId
                  : null;

                if (key !== null) {
                  const newValue = sqlResult[key];
                  const isFile = ["Image", "File"].includes(cell.fieldType);
                  const hasChanged = isFile
                    ? cell.fileContent !== newValue
                    : cell.value !== newValue;

                  if (hasChanged) {
                    changedCells.push({ ...cell });
                  }

                  return {
                    ...cell,
                    value: newValue,
                    ...(isFile && { fileContent: newValue, value: newValue }),
                  };
                }
                return cell;
              }),
            }));

            console.log("📦 Step 1: SQL results applied:", updatedGridDataTest);

            // 2️⃣ Run PASSIVE updates for changed cells (sequentially)
            for (const changed of changedCells) {
              console.log("🔄 Running passive update for:", changed.cellId);
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {}, // Don't update state yet
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
              }
            }
            console.log(
              "📦 Step 2: Passive updates complete:",
              updatedGridDataTest
            );
          }
        }

        // ========== EXPRESSION BUTTON TYPE ==========
        else if (elem.buttonType === "Expression" && elem.buttonLogic) {
          console.log("🧮 Processing Expression Button");
          const sql = await findSQL(
            elem.buttonLogic,
            elem,
            updatedGridDataTest
          );
          console.log("🔍 Expression:", sql);

          const cellValue = eval(sql);
          console.log("🧩 Expression Result:", cellValue);

          const changedCells = [];

          updatedGridDataTest = updatedGridDataTest.map((form) => ({
            ...form,
            cellData: form.cellData.map((cell) => {
              // Check if this cell has dependent fields that match the button
              if (Array.isArray(cell.dependentFields)) {
                const isDependentOnButton = cell.dependentFields.some(
                  (dep) => dep.cellId === elem.cellId
                );

                if (isDependentOnButton && cell.value !== cellValue) {
                  changedCells.push({ ...cell });
                  return { ...cell, value: cellValue };
                }
              }
              return cell;
            }),
          }));

          console.log(
            "📦 Step 1: Expression result applied:",
            updatedGridDataTest
          );

          // Run passive updates for changed cells
          for (const changed of changedCells) {
            console.log("🔄 Running passive update for:", changed.cellId);
            const passiveResult = await onPassiveFieldChange(
              changed,
              updatedGridDataTest,
              () => {},
              pollObj,
              setPollObj,
              [elem.cellId]
            );

            if (Array.isArray(passiveResult)) {
              updatedGridDataTest = passiveResult;
            }
          }
          console.log(
            "📦 Step 2: Passive updates complete:",
            updatedGridDataTest
          );
        }

        // ========== REST API BUTTON TYPE ==========
        else if (elem.buttonType === "Rest API" && elem.apiUrl) {
          console.log("🌐 Processing REST API Button");
          const apiUrl = await findSQL(elem.apiUrl, elem, updatedGridDataTest);
          const cleanedUrl = apiUrl.replace(/'([^']*)'/g, "$1");
          console.log("🔗 API URL:", cleanedUrl);

          const apiResult = await getRestData(cleanedUrl);
          console.log("🧩 API Result:", apiResult);

          if (apiResult) {
            const changedCells = [];

            updatedGridDataTest = updatedGridDataTest.map((form) => ({
              ...form,
              cellData: form.cellData.map((cell) => {
                const key = apiResult.hasOwnProperty(cell.cellId)
                  ? cell.cellId
                  : apiResult.hasOwnProperty(cell.aliasId)
                  ? cell.aliasId
                  : null;

                if (key !== null) {
                  const newValue = apiResult[key];
                  const isFile = ["Image", "File"].includes(cell.fieldType);
                  const hasChanged = isFile
                    ? cell.fileContent !== newValue
                    : cell.value !== newValue;

                  if (hasChanged) {
                    changedCells.push({ ...cell });
                  }

                  return {
                    ...cell,
                    value: newValue,
                    ...(isFile && { fileContent: newValue, value: newValue }),
                  };
                }
                return cell;
              }),
            }));

            console.log("📦 Step 1: API results applied:", updatedGridDataTest);

            // Run passive updates for changed cells
            for (const changed of changedCells) {
              console.log("🔄 Running passive update for:", changed.cellId);
              const passiveResult = await onPassiveFieldChange(
                changed,
                updatedGridDataTest,
                () => {},
                pollObj,
                setPollObj,
                [elem.cellId]
              );

              if (Array.isArray(passiveResult)) {
                updatedGridDataTest = passiveResult;
              }
            }
            console.log(
              "📦 Step 2: Passive updates complete:",
              updatedGridDataTest
            );
          }
        }
      }

      // 3️⃣ DISABLE EXPRESSION LOGIC
      if (elem.disableExpressionLogic?.trim()) {
        console.log(
          "🔒 Processing disable expression for button:",
          elem.cellId
        );
        const isExpr = elem.disabledExpType === "Expression";

        const disableVal = isExpr
          ? eval(
              await findSQL(
                elem.disableExpressionLogic,
                elem,
                updatedGridDataTest
              )
            )
          : await (async () => {
              const sql = await findSQL(
                elem.disableExpressionLogic,
                elem,
                updatedGridDataTest
              );
              console.log("🔒 Disable SQL:", sql);
              const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
              console.log("🔒 Disable SQL Result:", sqlRes);
              return sqlRes ? Object.values(sqlRes)[0] : 0;
            })();

        const isDisabled =
          disableVal === 1 || disableVal === "1" || disableVal === true;
        console.log("🔒 Button will be disabled:", isDisabled);

        updatedGridDataTest = updatedGridDataTest.map((form) => ({
          ...form,
          cellData: form.cellData.map((cell) =>
            cell.cellId === elem.cellId
              ? { ...cell, disabled: isDisabled }
              : cell
          ),
        }));
        console.log("📦 Step 3: Disable logic applied:", updatedGridDataTest);
      }
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log(
          "🔄 Processing",
          elem.dependentFields.length,
          "dependent fields"
        );

        // ✅ SEQUENTIAL processing to avoid race conditions
        for (const dep of elem.dependentFields) {
          console.log("🔄 Processing dependent field:", dep.cellId);

          const depResult = await onDependentCellUpdate(
            dep,
            updatedGridDataTest, // ← Pass the latest data
            () => {}, // ← Don't update state yet
            [elem.cellId],
            false // ← Mark as NOT top level
          );

          // Update with the latest result
          if (Array.isArray(depResult)) {
            updatedGridDataTest = depResult;
            console.log("✅ Dependent field updated:", dep.cellId);
          }
        }

        console.log(
          "📦 Step 4: All dependent fields processed:",
          updatedGridDataTest
        );
      }

      // 4️⃣ POLL CONFIG: check polling conditions
      for (const item of pollObj) {
        const { cell } = item;
        if (!cell?.cellId) continue;

        const shouldStart = async () => {
          if (cell.pollStartExpType === "Expression") {
            const exp = await findSQL(
              cell.pollStartExpressionLogic,
              cell,
              updatedGridDataTest
            );
            return eval(exp);
          }

          // SQL-based start
          const sql = await findSQL(
            cell.pollStartExpressionLogic,
            cell,
            updatedGridDataTest
          );
          const sqlRes = await getQueryResultForGlobalCellUpdate(sql);
          const result = sqlRes ? Object.values(sqlRes)[0] : 0;
          return result === 1 || result === "1" || result === true;
        };

        const shouldStop = async () => {
          if (!cell.pollStopExpressionLogic) return false;

          const expOrSql = await findSQL(
            cell.pollStopExpressionLogic,
            cell,
            updatedGridDataTest
          );

          if (cell.pollStartExpType === "Expression") {
            return eval(expOrSql);
          } else {
            const sqlRes = await getQueryResultForGlobalCellUpdate(expOrSql);
            const result = sqlRes ? Object.values(sqlRes)[0] : 0;
            return result === 1 || result === "1" || result === true;
          }
        };

        const start = await shouldStart();
        const stop = await shouldStop();

        setPollObj((prevState) =>
          prevState.map((poll) =>
            poll.cell.cellId === cell.cellId
              ? {
                  ...poll,
                  autoRefresh: stop ? false : start,
                  pollInterval: start ? cell.pollInterval : poll.pollInterval,
                }
              : poll
          )
        );
      }

      // 5️⃣ FINAL STATE UPDATE - Only update once at the end!
      console.log(
        "💾 Final state update with all changes:",
        updatedGridDataTest
      );
      setGridDataTest(
        updatedGridDataTest.map((form) => ({
          ...form,
          cellData: form.cellData.map((c) => ({ ...c })),
        }))
      );

      console.log("✅ handleButtonClick complete for:", elem.cellId);
    } catch (error) {
      console.error("❌ Error in handleButtonClick:", error);
      console.error("Stack:", error.stack);
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };

  /**
   * Handles the download button click event for extracting and downloading a file
   * based on the SQL query results. The function retrieves a Base64-encoded file
   * content from the database using an SQL query, decodes it, and checks the file
   * signature to determine its type. Depending on the file type, it triggers a
   * download of the file with the appropriate MIME type and filename extension.
   *
   * @param {Object} e - The event object from the button click.
   * @param {Object} elem - The element representing the current cell or context.
   * @param {Array} gridDataTest - The current grid data array containing cell information.
   * @param {Function} setGridDataTest - The state updater function to update the grid data.
   * @param {Object} pollObj - The polling object for additional operations.
   * @param {Function} setPollObj - The state updater function to update the polling object.
   */
  const handleDownloadButton = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    // console.log("first", elem.depSql);

    const sqlTest =
      "Select TOP 1 file_content FROM [Support_360].[dbo].[application_ticket_details] " +
      "Where ticket_number = 'A20240529T125809321'";

    const sqlTestResult = await getQueryResultForGlobalCellUpdate(sqlTest);
    // console.log("sqlTestResult", sqlTestResult[0]);
    const blobString = Object.values(sqlTestResult[0])[0];
    // console.log("blobString", blobString);

    if (blobString === undefined) return;
    // Decode the Base64 string
    const byteCharacters = atob(blobString);

    // Convert to byte array
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    // Check for Excel (XLS, XLSX) signature bytess
    if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      console.log("ZIP");
      downloadFile(byteArray, "archive.zip", "application/zip");
    }
    // Check for PNG signature bytes
    else if (
      checkSignature(
        byteArray,
        [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
      )
    ) {
      console.log("PNG");
      downloadFile(byteArray, "image.png", "image/png");
    }
    // Check for JPEG signature bytes
    else if (checkSignature(byteArray, [0xff, 0xd8, 0xff])) {
      console.log("JPEG");
      downloadFile(byteArray, "image.jpg", "image/jpeg");
    }
    // Check for PDF signature bytes
    else if (checkSignature(byteArray, [0x25, 0x50, 0x44, 0x46])) {
      console.log("PDF");
      downloadFile(byteArray, "document.pdf", "application/pdf");
    } else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      console.log("Excel");
      downloadFile(
        byteArray,
        "spreadsheet.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    }
    // Check for Word (DOC, DOCX) signature bytes
    else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      console.log("Word");
      downloadFile(
        byteArray,
        "document.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    } else {
      console.log("Unknown");
      downloadFile(byteArray, "file", "application/octet-stream");
    }
  };

  /**
   * Checks if the given byte array matches the specified signature.
   *
   * Iterates through the byte array and compares each byte with the corresponding byte in the signature.
   *
   * @param {Uint8Array} byteArray - The byte array to check.
   * @param {number[]} signature - The signature to compare against.
   * @returns {boolean} - Returns true if the byte array matches the signature, false otherwise.
   */
  const checkSignature = (byteArray, signature) => {
    for (let i = 0; i < signature.length; i++) {
      if (byteArray[i] !== signature[i]) {
        return false;
      }
    }
    return true;
  };

  /**
   * Downloads a file by creating a Blob from the given byte array
   * and triggering a download using a temporary anchor element.
   *
   * @param {Uint8Array} byteArray - The byte array representing the file content.
   * @param {string} fileName - The name of the file to be saved.
   * @param {string} mimeType - The MIME type of the file.
   */
  const downloadFile = (byteArray, fileName, mimeType) => {
    const blob = new Blob([byteArray], { type: mimeType });

    // Create URL for the Blob
    const url = URL.createObjectURL(blob);

    // Create a link element
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName); // Set the download attribute with the desired file name

    // Append the link to the body
    document.body.appendChild(link);

    // Programmatically click the link to trigger the download
    link.click();

    // Clean up
    URL.revokeObjectURL(url);
    document.body.removeChild(link);
  };

  /**
   * Handles the change of page in the DataGrid.
   *
   * @param {React.ChangeEvent<unknown>} event - The event that triggered the change of page.
   * @param {number} newPage - The new page number.
   * @param {function} setPage - The state updater function to update the page number.
   */
  const handleChangePage = (event, newPage, setPage) => {
    setPage(newPage);
  };

  /**
   * Handles the change in the number of rows per page in a paginated table.
   *
   * Updates the rowsPerPage state with the new value selected by the user and
   * resets the current page to the first page.
   *
   * @param {React.ChangeEvent<unknown>} event - The event that triggered the change in rows per page.
   * @param {function} setRowsPerPage - The state updater function to update the number of rows per page.
   * @param {function} setPage - The state updater function to reset the page number to the first page.
   */
  const handleChangeRowsPerPage = (event, setRowsPerPage, setPage) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  /**
   * Handles the change of page in the remarks table.
   *
   * @param {React.ChangeEvent<unknown>} event - The event that triggered the change of page.
   * @param {number} newPage - The new page number.
   * @param {function} setPage - The state updater function to update the page number.
   */
  const handleChangePageRemarksTable = (event, newPage, setPage) => {
    setPage(newPage);
  };

  /**
   * Handles the change in the number of rows per page in the remarks table.
   *
   * Updates the rowsPerPage state with the new value selected by the user and
   * resets the current page to the first page.
   *
   * @param {React.ChangeEvent<unknown>} event - The event that triggered the change in rows per page.
   * @param {function} setRowsPerPage - The state updater function to update the number of rows per page.
   * @param {function} setPage - The state updater function to reset the page number to the first page.
   */
  const handleChangeRowsPerPageRemarksTable = (
    event,
    setRowsPerPage,
    setPage
  ) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  // function LogbookForm({
  //   jobId,
  //   activityId,
  //   userId,
  //   formName,
  //   versionNumber,
  //   transactionData,
  // }) {

  useEffect(() => {
    /**
     * Fetches the cell information based on the form name and version number.
     * If logData is available, it is used. Otherwise, it fetches the cell information
     * from the server and updates the state with the retrieved data.
     *
     * @returns {Promise<void>} - A promise that resolves when the data is fetched and the state is updated.
     */
    async function fetchData() {
      try {
        setIsProcessing(true);
        setLoading(true);
        extendTokenExpiration();
        // if (selectedLogbook && version) {
        //   const response = await fetchCellData(selectedLogbook, version);
        //   console.log(response);

        //   setLogData(response); // ✅ update state, NOT props
        // }
        // === Step 1: Load initial raw form structure ===
        let data = logData
          ? JSON.parse(JSON.stringify(logData))
          : await getAllCellInfoByFormNameAndVersion(formName, versionNumber);
        console.log("My Data Ashok : ", data);
        if (!Array.isArray(data)) {
          console.warn("❌ Invalid form definition");
          return;
        }

        const maxCol = Math.max(
          ...data.flatMap((row) => row.cellData.map((cell) => cell.colNum))
        );

        // === Step 2: Get previous transaction and attachments ===
        const transactions = await getAllTransactions(
          jobId,
          activityId,
          formName,
          versionNumber
        );
        const latestTransaction =
          Array.isArray(transactions) && transactions.length > 0
            ? transactions.at(-1)
            : null;
        const attachments = [];
        // latestTransaction?.transactionId
        //   ? await getAttachmentsByTransactionId(latestTransaction.transactionId)
        //   : [];

        setTransactionData(latestTransaction || {});

        // === Step 3: Run full expression & logic pipeline ===
        data = await resolveDepExpressions(data);
        data = await resolveDependentFields(data, setGridDataTest);
        // data = await resolveGlobalExpressions(data);
        data = await resolveApiFields(data);
        data = await resolveDisabledExpressions(data);
        await resolvePolling(data, setPollObj); // polling helper populates pollObj

        // === Step 4: Merge logbook data (last transaction record) ===
        data = applyTransactionData(data, latestTransaction, attachments);

        // === Step 5: Finalize and render ===
        setGridDataTest(data);
        setColTot(() => maxCol);
        fillCell(data);

        console.log("✅ Form fetch complete");
      } catch (error) {
        console.error("❌ Error in fetchData():", error);
      } finally {
        setLoading(false);
        setIsProcessing(false);
      }
    }
    console.log("Transaction Data : ", transactionData);

    fetchData();
  }, [formName, versionNumber]);
  function applyTransactionData(data, transactionData, attachments = []) {
    if (!transactionData?.logbookData) return data;

    return data.map((form) => ({
      ...form,
      cellData: form.cellData.map((cell) => {
        const logVal = transactionData.logbookData[cell.cellId];
        if (!logVal) return cell;

        // If it's a file/blob field
        // if (logVal.value === "Blob_File") {
        //   const attachment = attachments.find((a) => a.cellId === cell.cellId);
        //   return {
        //     ...cell,
        //     fileContent: attachment?.fileContent ?? "",
        //     imagePath: attachment?.fileName ?? "",
        //     disabled: logVal.disabled ?? cell.disabled,
        //   };
        // }

        return {
          ...cell,
          value: logVal.value ?? cell.value,
          disabled: logVal.disabled ?? cell.disabled,
          dropDownFields: logVal.dropDownFields ?? cell.dropDownFields,
        };
      }),
    }));
  }
  async function resolvePolling(data, setPollObj) {
    const pollConfigs = [];

    for (const row of data) {
      for (const cell of row.cellData) {
        if (!cell.autoRefresh || !cell.pollStartExpressionLogic?.trim())
          continue;

        try {
          // --- Start condition ---
          let shouldStart = false;
          if (cell.pollStartExpType === "Expression") {
            const expr = await findSQL(
              cell.pollStartExpressionLogic,
              cell,
              data
            );
            shouldStart = !!eval(expr);
          } else {
            const sql = await findSQL(
              cell.pollStartExpressionLogic,
              cell,
              data
            );
            const res = await getQueryResultForGlobalCellUpdate(sql);
            const val = Object.values(res)[0];
            shouldStart =
              val === 1 || val === "1" || val === true || val === "true";
          }

          // --- Stop condition (optional) ---
          let shouldStop = false;
          if (cell.pollStopExpressionLogic?.trim()) {
            if (cell.pollStopExpType === "Expression") {
              const expr = await findSQL(
                cell.pollStopExpressionLogic,
                cell,
                data
              );
              shouldStop = !!eval(expr);
            } else {
              const sql = await findSQL(
                cell.pollStopExpressionLogic,
                cell,
                data
              );
              const res = await getQueryResultForGlobalCellUpdate(sql);
              const val = Object.values(res)[0];
              shouldStop =
                val === 1 || val === "1" || val === true || val === "true";
            }
          }

          pollConfigs.push({
            cell,
            autoRefresh: shouldStart && !shouldStop,
            pollInterval: shouldStart ? cell.pollInterval : null,
          });
        } catch (error) {
          console.error(`❌ Polling logic error @ ${cell.cellId}:`, error);
        }
      }
    }

    if (typeof setPollObj === "function") {
      setPollObj(pollConfigs);
    }
  }
  const dependentCallsFromUseEffect = async (data) => {
    for (const item of data) {
      for (const element of item.cellData) {
        // if (element.dependentFields) {
        //   const updatedGridDataTest = await processDependentFields(
        //     element.dependentFields,
        //     data
        //   );
        //   setGridDataTest(updatedGridDataTest);
        // }

        if (element.dependentFields) {
          console.log("dependent Present");

          await Promise.all(
            element.dependentFields.map(
              async (itm) =>
                await onDependentCellUpdate(itm, data, setGridDataTest)
            )
          );
        }
      }
    }

    setGridDataTest(data); // Ensure this is not overwriting the async updates above
    // setLoading(false);
  };

  const fillCell = (logData) => {
    console.log("in cell Fill : ", logData);
    if (logData) {
      const allCells = logData.flatMap((item) =>
        Array.isArray(item.cellData) ? item.cellData : []
      );

      // Compute max col considering colSpan
      const maxColNum = Math.max(
        ...allCells.map((cell) => {
          const colNum = parseInt(cell.colNum, 10) || 0;
          const colSpan = parseInt(cell.colSpan, 10) || 1;
          return colNum + colSpan - 1;
        })
      );

      console.log("maxColNum", maxColNum);
      // const maxRowNum = Math.max(
      //   ...sheetDetails.flatMap((item) =>
      //     item.cellInfo.map((cell) => cell.rowNum)
      //   )
      // );
      const maxRowNum = Math.max(
        ...allCells.map((cell) => {
          const rowNum = parseInt(cell.rowNum, 10) || 0;
          const rowSpan = parseInt(cell.rowSpan, 10) || 1;
          return rowNum + rowSpan - 1;
        })
      );

      const occupiedGrid = Array.from({ length: maxRowNum }, () =>
        Array(maxColNum).fill(false)
      );

      logData.forEach((form) => {
        form.cellData.forEach((cell) => {
          // Mark cells as occupied based on their rowNum and colNum
          for (let i = 0; i < cell.rowSpan; i++) {
            for (let j = 0; j < cell.colSpan; j++) {
              const rowIndex = cell.rowNum - 1 + i;
              const colIndex = cell.colNum - 1 + j;

              // Check if the indices are within bounds
              if (rowIndex < maxRowNum && colIndex < maxColNum) {
                occupiedGrid[rowIndex][colIndex] = true;
              }
            }
          }
        });
      });

      setGridPropertes({
        ...gridProperties,
        occupiedGrid: occupiedGrid,
        maxColNum: maxColNum,
      });
    }
  };

  // useInterval(
  //   async () => {
  //     let sql = await findSQL(pollObj.cell.depSql, pollObj.cell, gridDataTest);
  //     let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
  //     // console.log("sql res", sqlRes);
  //     setGridDataTest((prevArray) => {
  //       return prevArray.map((item) => ({
  //         ...item,
  //         cellData: item.cellData.map((cell) => {
  //           if (cell.cellId === pollObj.cell.cellId) {
  //             return {
  //               ...cell,
  //               value: Object.values(sqlRes)[0],
  //             };
  //           }
  //           return cell;
  //         }),
  //       }));
  //     });
  //   },
  //   // Passing in the delay parameter. null stops the counter.
  //   pollObj.autoRefresh ? pollObj.refreshInterval * 1000 : null
  // );

  // console.log(gridDataTest);
  const handleDownloadButton1 = (fileContent) => {
    setSelectedFileContent(fileContent);
  };
  const containerStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${colTot}, 1fr)`,
    gap: "2px",
    position: "relative",
    height: "100px", // Set an appropriate height
    marginTop: "3rem",
  };

  const convertCssStringToMuiStyles = (cssString) => {
    if (!cssString) {
      return {};
    }
    const cssArray = cssString.split(";").map((style) => style.trim());
    const muiStyles = {};

    cssArray.forEach((style) => {
      const [property, value] = style.split(":").map((part) => part.trim());
      if (property && value) {
        const camelCaseProperty = property.replace(
          /-([a-z])/g,
          (match, letter) => letter.toUpperCase()
        );
        muiStyles[camelCaseProperty] = value;
      }
    });

    return muiStyles;
  };

  // const cssString =
  //   "text-align:center; background:#0e508a ; font-weight:bold;color:white";
  // const muiStyles = convertCssStringToMuiStyles(cssString);

  // // Now muiStyles contains the converted styles
  // console.log(muiStyles);
  const createFile = (byteArray) => {
    if (!byteArray) return; // Prevent infinite loops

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

    return newFile;
  };

  const handleDownloadTest = async (elem, gridDataTest, setGridDataTest) => {
    console.log("My elem for download : ", elem);
    if (elem.depExpressionLogic) {
      let sql = await findSQL(elem.depExpressionLogic, elem, gridDataTest);
      console.log("file SQL : ", sql);
      let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
      console.log("file sql Reslut", sqlRes);

      if (sqlRes) {
        const file = createFile(Object.values(sqlRes)[0]);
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
      }
    } else {
      const file = createFile(elem?.fileContent);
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
    }
    const handleFileUpload = (byteArray, fileName) => {
      console.log("byte Array : ", byteArray);
      console.log("My file Name : ", fileName);
      // setFormValues({
      //   ...formValues,
      //   fileContent: byteArray, // Save byte array to state
      //   // imagePath: fileName, // Save file name
      // });
    };
  };

  // const handleFileUpload = async (
  //   byteArray,
  //   file,
  //   elem,
  //   gridDataTest,
  //   setGridDataTest
  // ) => {
  //   console.log("Elem in handleFileUpload : ", elem);
  //   const updatedGridDataTest = gridDataTest.map((item) => ({
  //     ...item,
  //     cellData: item.cellData.map((cell) => {
  //       if (cell.cellId === elem.cellId) {
  //         return {
  //           ...cell,
  //           fileContent: byteArray,
  //           imagePath: file?.name ? file?.name : "",
  //         };
  //       }
  //       return cell;
  //     }),
  //   }));
  //   setGridDataTest(updatedGridDataTest);
  //   if (elem.dependentFields) {
  //     setLoading(true);
  //     console.log("dependent Persent ");
  //     await Promise.all(
  //       elem.dependentFields.map((itm) =>
  //         onDependentCellUpdate(
  //           itm,
  //           updatedGridDataTest,
  //           setGridDataTest,
  //           [elem.cellId] // seed path
  //         )
  //       )
  //     );
  //     setLoading(false);
  //   }
  // };

  async function resolveDepExpressions(data) {
    if (!Array.isArray(data)) return data;

    for (let rowIndex = 0; rowIndex < data.length; rowIndex++) {
      const row = data[rowIndex];

      for (let cellIndex = 0; cellIndex < row.cellData.length; cellIndex++) {
        const cell = row.cellData[cellIndex];

        if (!cell.depExpressionLogic?.trim()) continue;

        try {
          const sql = await findSQL(cell.depExpressionLogic, cell, data);

          // === 🧠 Evaluate based on field type ===
          if (cell.fieldType === "Dropdown") {
            // 📥 Dropdown: Load options
            const result = await getQueryResult(sql);
            cell.dropDownFields = Array.isArray(result) ? result : [];
            console.log(`✅ [${cell.cellId}] Dropdown updated:`, result);
          } else if (cell.fieldType === "Image" || cell.fieldType === "File") {
            // 🖼️ Image / File: Load base64 or blob content
            const result = await getQueryResultForGlobalCellUpdate(sql);
            const fileContent = Object.values(result)[0] ?? null;

            cell.fileContent = fileContent;
            cell.imagePath = fileContent ? Object.keys(result)[0] : ""; // Optional: replace with custom logic

            console.log(`✅ [${cell.cellId}] File/Image content set`);
          } else if (cell.fieldType === "Number") {
            // 🔢 Number Field
            if (cell.depExpressionType === "Expression") {
              cell.value = eval(sql);
            } else {
              const result = await getQueryResultForGlobalCellUpdate(sql);
              cell.value = Object.values(result)[0] ?? null;
            }

            console.log(`✅ [${cell.cellId}] Number value:`, cell.value);
          } else {
            // 📝 Default: Text, Boolean, DateTime, etc.
            if (cell.depExpressionType === "Expression") {
              cell.value = eval(sql);
            } else {
              const result = await getQueryResultForGlobalCellUpdate(sql);
              cell.value = Object.values(result)[0] ?? null;
            }

            console.log(`✅ [${cell.cellId}] Value:`, cell.value);
          }
        } catch (error) {
          console.error(`❌ [${cell.cellId}] depExpression error:`, error);
          cell.value = "@error_dep";
        }
      }
    }

    return data;
  }
  async function resolveDependentFields(data, setGridDataTest = () => {}) {
    if (!Array.isArray(data)) return data;

    for (let rowIndex = 0; rowIndex < data.length; rowIndex++) {
      const row = data[rowIndex];

      for (let cellIndex = 0; cellIndex < row.cellData.length; cellIndex++) {
        const cell = row.cellData[cellIndex];

        // ✅ Skip if no dependentFields
        if (
          !Array.isArray(cell.dependentFields) ||
          cell.dependentFields.length === 0
        )
          continue;

        for (const dep of cell.dependentFields) {
          if (!dep || !dep.cellId || dep.cellId === cell.cellId) continue;

          try {
            const updatedData = await onDependentCellUpdate(
              dep,
              data,
              setGridDataTest,
              [cell.cellId] // path to prevent circular
            );

            if (Array.isArray(updatedData)) {
              data = updatedData; // ✅ update data for next iteration
            }

            console.log(
              `🔁 Resolved dependent field: ${dep.cellId} ← ${cell.cellId}`
            );
          } catch (error) {
            console.error(
              `❌ Error resolving dependent field ${dep.cellId}:`,
              error
            );
          }
        }
      }
    }

    return data;
  }
  async function resolveDependentFields(data, setGridDataTest = () => {}) {
    if (!Array.isArray(data)) return data;

    for (let row of data) {
      for (let cell of row.cellData) {
        if (
          !Array.isArray(cell.dependentFields) ||
          cell.dependentFields.length === 0
        )
          continue;

        for (const dep of cell.dependentFields) {
          if (!dep?.cellId || dep.cellId === cell.cellId) continue;

          try {
            const updatedData = await onDependentCellUpdate(
              dep,
              data,
              setGridDataTest,
              [cell.cellId] // prevent circular
            );

            if (Array.isArray(updatedData)) {
              data = updatedData;
            }
          } catch (error) {
            console.error(
              `❌ Error resolving dependent field [${dep.cellId}]:`,
              error
            );
          }
        }
      }
    }

    return data;
  }
  async function resolveGlobalExpressions(data) {
    for (let row of data) {
      for (let cell of row.cellData) {
        if (!cell.globalExpressionLogic?.trim()) continue;
        if (cell.value) continue; // Skip if already has value

        try {
          const sql = await findSQL(cell.globalExpressionLogic, cell, data);
          const result = await getQueryResultForGlobalCellUpdate(sql);
          const value = result?.[cell.cellId] ?? result?.[cell.aliasId] ?? null;

          if (value !== undefined && value !== null) {
            if (["Image", "File"].includes(cell.fieldType)) {
              cell.fileContent = value;
              cell.imagePath = "";
            } else {
              cell.value = value;
            }
          }
        } catch (error) {
          console.error(
            `❌ [${cell.cellId}] globalExpressionLogic error:`,
            error
          );
        }
      }
    }

    return data;
  }
  async function resolveApiFields(data) {
    for (let row of data) {
      for (let cell of row.cellData) {
        if (cell.globalCellExpType === "SQL") continue; // not applicable
        if (!cell.apiUrl) continue;

        try {
          const api = await findSQL(cell.apiUrl, cell, data);
          const res = await getRestData(api);

          cell.value = res?.[cell.cellId] ?? res?.[cell.aliasId] ?? res ?? null;
        } catch (error) {
          console.error(`❌ Failed API call for [${cell.cellId}]`, error);
        }
      }
    }

    return data;
  }
  async function resolveDisabledExpressions(data) {
    for (let row of data) {
      for (let cell of row.cellData) {
        if (!cell.disableExpressionLogic?.trim()) continue;

        try {
          const logic = await findSQL(cell.disableExpressionLogic, cell, data);

          let isDisabled = false;

          if (cell.disabledExpType === "Expression") {
            isDisabled = !!eval(logic);
          } else {
            const res = await getQueryResultForGlobalCellUpdate(logic);
            const val = Object.values(res)[0];
            isDisabled =
              val === 1 || val === "1" || val === true || val === "true";
          }

          cell.disabled = isDisabled;
        } catch (error) {
          console.error(
            `❌ Failed to resolve disabled for ${cell.cellId}`,
            error
          );
        }
      }
    }

    return data;
  }
  async function resolveAllInOrder(data, setGridDataTest = () => {}) {
    if (!Array.isArray(data)) return [];

    data = await resolveDepExpressions(data);
    data = await resolveDependentFields(data, setGridDataTest);
    // data = await resolveGlobalExpressions(data);
    data = await resolveApiFields(data);
    data = await resolveDisabledExpressions(data);

    return data;
  }
  const handleFileUpload = async (
    byteArray,
    file,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    try {
      setLoading(true);

      console.log("📂 handleFileUpload triggered for:", elem);

      const fileName = file?.name ? file.name : "";

      // 1️⃣ Update fileContent + imagePath
      let updatedGridDataTest = gridDataTest.map((form) => ({
        ...form,
        cellData: form.cellData.map((cell) =>
          cell.cellId === elem.cellId
            ? {
                ...cell,
                fileContent: byteArray,
                imagePath: fileName,
              }
            : cell
        ),
      }));

      await setGridDataTest(updatedGridDataTest);

      // 2️⃣ Optional: Log confirmation
      console.log("📁 File uploaded:", {
        cellId: elem.cellId,
        fileName,
        byteArrayLength: byteArray?.length,
      });

      // 3️⃣ DEPENDENT FIELDS
      if (
        Array.isArray(elem.dependentFields) &&
        elem.dependentFields.length > 0
      ) {
        console.log("🔁 Running dependent updates for uploaded file...");
        await Promise.all(
          elem.dependentFields.map((dep) =>
            onDependentCellUpdate(dep, updatedGridDataTest, setGridDataTest, [
              elem.cellId,
            ])
          )
        );
      }

      // (Optional — for future): Passive + Global logic + Poll triggers
      // Can be added later if file upload needs expression/reactive triggers.

      console.log(
        "✅ File upload and dependent updates complete for:",
        elem.cellId
      );
    } catch (error) {
      console.error("❌ Error in handleFileUpload:", error);
    } finally {
      setLoading(false);
    }
  };

  // Callback from child when OK is clicked

  // Function to send handwriting image to OCR API
  // CORRECT VERSION for Python: cell_id: str = Form(...), file: UploadFile = File(...)
  const sendHandwritingToOCR = async (imageData, cellId) => {
    try {
      setIsProcessingHandwriting(true);

      // Step 1: Extract base64 data
      const base64Image = imageData.split(",")[1];

      // Step 2: Decode base64 to binary string
      const binaryString = atob(base64Image);

      // Step 3: Convert binary string to byte array
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Step 4: Create Blob from byte array
      const imageBlob = new Blob([bytes], { type: "image/jpeg" });

      // Step 5: Create FormData
      const formData = new FormData();
      formData.append("cell_id", cellId);
      formData.append("file", imageBlob, `${cellId}_handwriting.jpg`);

      // Debug logging
      console.log("=== Sending to OCR API ===");
      console.log("Byte array length:", bytes.length);
      console.log("Blob size:", imageBlob.size);
      console.log("Cell ID:", cellId);
      console.log("Filename:", `${cellId}_handwriting.jpg`);
      console.log("==========================");

      // Step 6: Send request
      const response = await fetch(
        "https://op360.greenware.app:5000/handwriting",
        {
          method: "POST",
          body: formData,
        }
      );

      // Step 7: Handle response
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }

      const result = await response.json();
      const recognizedText = result[cellId] || "";

      console.log("OCR Result:", result);

      return {
        success: true,
        text: recognizedText,
        cellId: cellId,
        fullResponse: result,
      };
    } catch (error) {
      console.error("OCR API Error:", error);
      return {
        success: false,
        error: error.message,
        cellId: cellId,
      };
    } finally {
      setIsProcessingHandwriting(false);
    }
  };
  // Handle toggle change
  const handleToggleChange = (isOn) => {
    setIsHandwritingMode(isOn);
    if (!isOn && isCanvasOpen) {
      setIsCanvasOpen(false);
      setCurrentEditingCell(null);
    }
  };

  // Handle text field click in handwriting mode
  const handleTextFieldClick = (elem) => {
    if (isHandwritingMode && !isCanvasOpen) {
      setCurrentEditingCell(elem);
      setIsCanvasOpen(true);
    }
  };

  // Handle canvas cancel
  const handleCanvasCancel = () => {
    setIsCanvasOpen(false);
    setCurrentEditingCell(null);
    setOcrError(null);
  };

  // Handle handwriting complete - UPDATED WITH OCR API CALL
  const handleHandwritingComplete = async (handwritingData) => {
    if (!currentEditingCell) {
      console.error("No current editing cell");
      return;
    }

    try {
      // Send image to OCR API
      const ocrResult = await sendHandwritingToOCR(
        handwritingData.imageData,
        currentEditingCell.cellId
      );

      if (ocrResult.success) {
        // Update the specific cell's value with OCR recognized text
        const updatedGridData = gridDataTest.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (cell.cellId === currentEditingCell.cellId) {
              return {
                ...cell,
                value: ocrResult.text, // Set the OCR text directly
              };
            }
            return cell;
          }),
        }));

        setGridDataTest(updatedGridData);

        // Store handwriting image data for reference
        try {
          const storageKey = `handwriting_${currentEditingCell.cellId}_${handwritingData.timestamp}`;
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              image: handwritingData.imageData,
              recognizedText: ocrResult.text,
              cellId: currentEditingCell.cellId,
              cellName: currentEditingCell.aliasId,
              timestamp: handwritingData.timestamp,
              ocrData: ocrResult.data,
            })
          );
        } catch (e) {
          console.warn("Could not save handwriting data to localStorage:", e);
        }

        // Show success message
        setOcrSuccess(true);
        console.log("OCR Success:", {
          cellId: currentEditingCell.cellId,
          recognizedText: ocrResult.text,
        });
      } else {
        // Handle OCR error
        setOcrError(`OCR Failed: ${ocrResult.error}`);
        console.error("OCR Error:", ocrResult.error);
      }
    } catch (error) {
      console.error("Error processing handwriting:", error);
      setOcrError(`Error: ${error.message}`);
    } finally {
      // Close canvas and reset
      setIsCanvasOpen(false);
      // setIsHandwritingMode(false);
      setCurrentEditingCell(null);
    }
  };

  // Close error/success snackbar
  const handleCloseSnackbar = () => {
    setOcrError(null);
    setOcrSuccess(false);
  };
  // if (isProcessing) {
  //   console.log("⏸️ Skipping render - processing in progress");
  //   return (
  //     <>
  //       {/* <LinearProgress /> */}
  //       <Box
  //         sx={{
  //           position: "fixed",
  //           top: "0",
  //           left: "0",
  //           width: "100%",
  //           height: "100%",
  //           backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  //           display: "flex",
  //           justifyContent: "center",
  //           alignItems: "center",
  //           zIndex: 9999, // Ensure it appears on top
  //         }}
  //       >
  //         <CircularProgress />
  //       </Box>
  //     </>
  //   );
  // }
  // Handler to update elem.value when delete (cross) is clicked
  const handleValueChange = (newValue, elem, gridDataTest, setGridDataTest) => {
    // Update the gridDataTest state
    const updatedGridData = gridDataTest.map((row) =>
      row.map((cell) => {
        if (cell.cellId === elem.cellId) {
          return {
            ...cell,
            value: newValue, // Set to null when deleted
            fileContent: null, // Clear file content
            imagePath: null, // Clear image path
          };
        }
        return cell;
      })
    );

    setGridDataTest(updatedGridData);
  };
  return gridDataTest?.length > 0 ? (
    <>
      {console.log("Grid Data in Return : ", gridDataTest)}
      {!Object.keys(logData ?? {}).length > 0 && (
        <ScrollToTop color="blue" smooth />
      )}
      {/* {!Object.keys(logData ?? {}).length > 0 && <NavigationGuard />} */}

      <div style={{ marginLeft: "3rem" }}>
        {/* Above the div section is used for improved visibility */}
        <Container maxWidth="xl" sx={{ padding: "0" }}>
          <div
          //style={{ display: "flex", alignItems: "center" }}

          // style={{
          //   background: "#F3F6F8",
          //   position: "fixed",
          //   top: "0",
          //   // zIndex: 4,
          //   // borderRadius: "20px",
          //   padding: "0.7rem",
          //   // border: "1px solid black",
          //   width: "90.5%",
          //   // height: "75%",
          // }}
          >
            {!Object.keys(logData ?? {}).length > 0 && (
              <i
                className="pi pi-arrow-circle-left"
                onClick={() => {
                  navigate(-1, { replace: true });
                }}
                style={{ paddingRight: ".45rem", cursor: "pointer" }}
              />
            )}
            {!(versionPart && selectedLogbookPart) && (
              <>
                <Affix>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                    }}
                  >
                    <SwitchMicButton
                      isPublicAccess={isPublicAccess}
                      setIsPublicAccess={setIsPublicAccess}
                      offLabel="Mic OFF (Beta)"
                      onLabel="Mic ON (Beta)"
                      OffIcon={MicOffIcon}
                      OnIcon={MicIcon}
                      updatedGridDataTest={gridDataTest}
                      setGridDataTest={setGridDataTest}
                      onPassiveFieldChange={onPassiveFieldChange}
                      pollObj={pollObj}
                      setPollObj={setPollObj}
                    />

                    {!isPublicAccess && (
                      <HandwritingToggle
                        isHandwritingMode={isHandwritingMode}
                        isCanvasOpen={isCanvasOpen}
                        currentEditingCell={currentEditingCell}
                        onToggleChange={handleToggleChange}
                        onCanvasOpen={() => setIsCanvasOpen(true)}
                        onCanvasClose={() => setIsCanvasOpen(false)}
                        onHandwritingComplete={handleHandwritingComplete}
                        onCanvasCancel={handleCanvasCancel}
                      />
                    )}
                  </div>
                </Affix>
              </>
            )}

            {/* <HandwritingToggle
              isHandwritingMode={isHandwritingMode}
              isCanvasOpen={isCanvasOpen}
              currentEditingCell={currentEditingCell}
              onToggleChange={handleToggleChange}
              onCanvasOpen={() => setIsCanvasOpen(true)}
              onCanvasClose={() => setIsCanvasOpen(false)}
              onHandwritingComplete={handleHandwritingComplete}
              onCanvasCancel={handleCanvasCancel}
            /> */}
          </div>
          {isProcessingHandwriting && (
            <Box
              sx={{
                position: "fixed",
                top: "0",
                left: "0",
                width: "100%",
                height: "100%",
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 10000,
              }}
            >
              <CircularProgress size={60} sx={{ color: "#fff" }} />
              <p
                style={{
                  color: "#fff",
                  marginTop: "20px",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              >
                Processing Handwriting...
              </p>
              <p
                style={{
                  color: "#ddd",
                  marginTop: "8px",
                  fontSize: "14px",
                }}
              >
                Converting your writing to text
              </p>
            </Box>
          )}

          {/* Success Snackbar */}
          <Snackbar
            open={ocrSuccess}
            autoHideDuration={4000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
          >
            <Alert
              onClose={handleCloseSnackbar}
              severity="success"
              sx={{ width: "100%" }}
            >
              Handwriting successfully converted to text!
            </Alert>
          </Snackbar>

          {/* Error Snackbar */}
          <Snackbar
            open={!!ocrError}
            autoHideDuration={6000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
          >
            <Alert
              onClose={handleCloseSnackbar}
              severity="error"
              sx={{ width: "100%" }}
            >
              {ocrError}
            </Alert>
          </Snackbar>

          {isProcessing && (
            <>
              {/* <LinearProgress /> */}
              <Box
                sx={{
                  position: "fixed",
                  top: "0",
                  left: "0",
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 9999, // Ensure it appears on top
                }}
              >
                <CircularProgress />
              </Box>
            </>
          )}
          {Object.keys(logData ?? {}).length === 0 && <CustomScrollBottom />}
          <div id="logbook">
            {logData === undefined && (
              <></>
              //removed for the pcpb
              // <SwitchMicButton
              //   isPublicAccess={isPublicAccess}
              //   setIsPublicAccess={setIsPublicAccess}
              //   offLabel="Mic OFF"
              //   onLabel="Mic ON"
              //   OffIcon={MicOffIcon}
              //   OnIcon={MicIcon}
              //   updatedGridDataTest={gridDataTest}
              //   setGridDataTest={setGridDataTest}
              //   onPassiveFieldChange={onPassiveFieldChange}
              //   pollObj={pollObj}
              //   setPollObj={setPollObj}
              // />
            )}
            <Grid style={containerStyle}>
              {gridDataTest.map((item, index) =>
                item.cellData.map((elem, ind) => (
                  <Paper
                    key={elem.cellId}
                    sx={{
                      padding: "0.8rem",
                      fontSize: "0.8rem",
                      gridColumn: `span ${elem.colSpan}`,
                      gridRow: `span ${elem.rowSpan}`,
                      alignContent: "center",

                      ...convertCssStringToMuiStyles(elem.cellCSS),
                    }}
                  >
                    {/* This icon will render only if the cell has transaction data */}
                    {Object.keys(transactionData).length !== 0 &&
                      elem.editable &&
                      elem.fieldType !== "Image" &&
                      elem.fieldType !== "Button" &&
                      elem.fieldType !== "File" && (
                        // <AccessTimeIcon
                        //   onClick={(e) =>
                        //     handleOpen(
                        //       e,
                        //       setOpen,
                        //       setCellObj,
                        //       elem,
                        //       setCellHistoryRows,
                        //       jobId,
                        //       activityId
                        //     )
                        //   }
                        // />
                        <></>
                      )}

                    {elem.editable &&
                      elem.fieldType !== "Image" &&
                      elem.fieldType !== "Button" &&
                      elem.fieldType !== "File" &&
                      elem.disabled === false &&
                      isPublicAccess && (
                        <span
                          style={{
                            color: "red",
                            fontSize: "15px",
                            fontWeight: "bold",
                          }}
                        >
                          {cellIdToExcelReference(elem.cellId)}
                        </span>
                      )}
                    {elem.fieldType === "Image" && (
                      <Image
                        elem={elem}
                        height={elem.imgHeight}
                        width={elem.imgWidth}
                      />
                    )}

                    {/* {File Only download at the time of the perform} */}
                    {elem.fieldType === "File" && elem.editable === false && (
                      // <FileDownloadComponent byteArray={elem?.fileContent} />
                      // <Button
                      //   // disabled={
                      //   //   elem.fileContent === null ||
                      //   //   elem.fileContent === undefined ||
                      //   //   elem.fileContent === ""
                      //   // }
                      //   variant="contained"
                      //   color="success"
                      //   startIcon={<DownloadForOfflineIcon />}
                      //   // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                      //   // onClick={(e) =>
                      //   //   handleDownloadButton(
                      //   //     e,
                      //   //     elem,
                      //   //     gridDataTest,
                      //   //     setGridDataTest,
                      //   //     pollObj,
                      //   //     setPollObj
                      //   //   )
                      //   // }
                      //   onClick={() =>
                      //     handleDownloadTest(elem, gridDataTest, setGridDataTest)
                      //   }
                      // >
                      //   Download
                      // </Button>
                      // <FileDownloadComponent
                      //   byteArray={elem.fileContent}
                      //   fileNamePath={
                      //     elem.imagePath === undefined ||
                      //     elem.imagePath === null ||
                      //     elem.imagePath === ""
                      //       ? "Attachment"
                      //       : elem.imagePath
                      //   }
                      // />
                      <FileCellComponent
                        elem={elem}
                        onFileUpload={(byteArray, file) =>
                          handleFileUpload(
                            byteArray,
                            file,
                            elem,
                            gridDataTest,
                            setGridDataTest
                          )
                        }
                        onValueChange={(newValue) =>
                          handleValueChange(
                            newValue,
                            elem,
                            gridDataTest,
                            setGridDataTest
                          )
                        }
                        byteArray={elem.fileContent}
                        fileNamePath={elem.imagePath}
                        error={errors[elem.cellId]}
                        editable={elem.editable}
                      />
                    )}
                    {/* {File can be replace at the time of the perform} */}
                    {elem.fieldType === "File" && elem.editable === true && (
                      // <FileDownloadComponent byteArray={elem?.fileContent} />
                      // <Button
                      //   // disabled={
                      //   //   elem.fileContent === null ||
                      //   //   elem.fileContent === undefined ||
                      //   //   elem.fileContent === ""
                      //   // }
                      //   variant="contained"
                      //   color="success"
                      //   startIcon={<DownloadForOfflineIcon />}
                      //   // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                      //   // onClick={(e) =>
                      //   //   handleDownloadButton(
                      //   //     e,
                      //   //     elem,
                      //   //     gridDataTest,
                      //   //     setGridDataTest,
                      //   //     pollObj,
                      //   //     setPollObj
                      //   //   )
                      //   // }
                      //   onClick={() =>
                      //     handleDownloadTest(elem, gridDataTest, setGridDataTest)
                      //   }
                      // >
                      //   Download
                      // </Button>

                      <div
                      // style={{ background: "red" }}
                      // onClick={() => {
                      //   console.log("div element : ", elem);
                      // }}
                      >
                        {/* <FileUploadComponent
                          // requiredField={elem.requiredfield}
                          error={errors[elem.cellId]}
                          elem={elem}
                          byteArray={
                            elem?.fileContent ? elem?.fileContent : null
                          }
                          onFileUpload={(byteArray, file) =>
                            handleFileUpload(
                              byteArray,
                              file,
                              elem, // This should refer to the clicked elem
                              gridDataTest,
                              setGridDataTest
                            )
                          }
                          fileNamePath={elem.imagePath}
                        /> */}
                        <FileCellComponent
                          elem={elem}
                          onFileUpload={(byteArray, file) =>
                            handleFileUpload(
                              byteArray,
                              file,
                              elem, // This should refer to the clicked elem
                              gridDataTest,
                              setGridDataTest
                            )
                          }
                          byteArray={elem.fileContent}
                          fileNamePath={elem.imagePath}
                          error={errors[elem.cellId]}
                          editable={elem.editable}
                        />
                      </div>
                    )}
                    {/* {selectedFileContent && (
                    <FileDownloadComponent byteArray={selectedFileContent} />
                  )} */}
                    {elem.fieldType === "Button" && (
                      <Button
                        disabled={elem.disabled}
                        variant="contained"
                        color="primary"
                        // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                        onClick={(e) =>
                          handleButtonClick(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj,
                            setPollObj
                          )
                        }
                      >
                        {elem.buttonKeyValue || elem.aliasId}
                      </Button>
                    )}
                    {!elem.editable &&
                      elem.fieldType !== "Image" &&
                      elem.fieldType !== "Button" &&
                      elem.fieldType !== "API" && (
                        // <Typography title={elem.aliasId} variant="h6">
                        //   {/* {elem.dependent || elem.pollable ? elem.value : elem.aliasId} */}
                        //   {elem.value ? elem.value : elem.aliasId}
                        // </Typography>
                        <Label
                          elem={elem}
                          pollObj={pollObj}
                          setPollObj={setPollObj}
                          gridDataTest={gridDataTest}
                          setGridDataTest={setGridDataTest}
                          findSQL={findSQL}
                          getQueryResultForGlobalCellUpdate={
                            getQueryResultForGlobalCellUpdate
                          }
                          onDependentCellUpdate={onDependentCellUpdate}
                          onPassiveFieldChange={onPassiveFieldChange}
                        />
                      )}
                    {elem.fieldType === "API" && (
                      <LabelApi
                        // title={elem.aliasId}
                        // value={elem.value}
                        elem={elem}
                        pollObj={pollObj}
                        setPollObj={setPollObj}
                        gridDataTest={gridDataTest}
                        setGridDataTest={setGridDataTest}
                        findSQL={findSQL}
                        getQueryResultForGlobalCellUpdate={
                          getQueryResultForGlobalCellUpdate
                        }
                      />
                      // <Typography title={elem.aliasId} variant="h6">
                      //   {/* {elem.dependent || elem.pollable ? elem.value : elem.aliasId}  */}
                      //   {elem.value}
                      // </Typography>
                    )}
                    {elem.editable &&
                      (elem.fieldType === "Text" ||
                        elem.fieldType === "CommentBox") && (
                        <>
                          <div style={{ transform: "scale(0.7)" }}>
                            {isHandwritingMode ? (
                              <EditIcon fontSize="small" />
                            ) : (
                              // <KeyboardIcon fontSize="small" />
                              <></>
                            )}
                          </div>
                          {/* <Badge
                            badgeContent={
                              <div style={{ transform: "scale(0.7)" }}>
                                {isHandwritingMode ? (
                                  <EditIcon fontSize="small" />
                                ) : (
                                  <KeyboardIcon fontSize="small" />
                                )}
                              </div>
                            }
                            overlap="rectangular"
                            anchorOrigin={{
                              vertical: "top",
                              horizontal: "right",
                            }}
                            sx={{
                              "& .MuiBadge-badge": {
                                top: -5, // move above the text component
                                right: 9, // move slightly to the right
                              },
                            }}
                          > */}
                          <InputTextBox
                            isHandwritingMode={isHandwritingMode}
                            handleTextFieldClick={() =>
                              handleTextFieldClick(elem)
                            }
                            elem={elem}
                            onTextChange={(e) =>
                              onTextChange(
                                e,
                                elem,
                                gridDataTest,
                                setGridDataTest,
                                pollObj,
                                setPollObj
                              )
                            }
                            onValueTextChange={(e) =>
                              onValueTextChange(
                                e,
                                elem,
                                gridDataTest,
                                setGridDataTest
                              )
                            }
                            gridDataTest={gridDataTest}
                            setGridDataTest={setGridDataTest}
                            error={errors[elem.cellId] !== undefined}
                            helperText={errors[elem.cellId]}
                          />
                          {/* </Badge> */}
                        </>
                      )}
                    {/* {elem.editable && elem.fieldType === "CommentBox" && (
                      // <TextField
                      //   fullWidth
                      //   label={elem.aliasId}
                      //   multiline
                      //   rows={4} // Adjust the number of rows as needed
                      //   defaultValue={elem.value ? elem.value : ""}
                      //   // value={elem.value ? elem.value : ""}
                      //   onChange={(e) =>
                      //     onCommentChange(e, elem, gridDataTest, setGridDataTest)
                      //   }
                      //   // onBlur={() => onCellValueChange(col)}
                      //   required={elem.requiredfield}
                      // />
                      // <CommentBox
                      //   label={elem.aliasId}
                      //   value={elem.value}
                      //   onCommentChange={(e) =>
                      //     onCommentChange(
                      //       e,
                      //       elem,
                      //       gridDataTest,
                      //       setGridDataTest
                      //     )
                      //   }
                      //   required={elem.requiredfield}
                      //   error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                      //   helperText={errors[elem.cellId]}
                      //    elem={elem}
                      // />
                      <InputTextBox
                        elem={elem}
                        onTextChange={(e) =>
                          onTextChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj,
                            setPollObj
                          )
                        }
                        onValueTextChange={(e) =>
                          onValueTextChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest
                          )
                        }
                        gridDataTest={gridDataTest}
                        setGridDataTest={setGridDataTest}
                        error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                        helperText={errors[elem.cellId]}
                      />
                    )} */}
                    {elem.fieldType === "URL" && (
                      <>
                        {console.log(
                          "Elem url :",
                          elem.url,
                          "Elem Type :",
                          elem.fieldType,
                          "Elem CellId :",
                          elem.cellId
                        )}
                        <PrimeButton
                          iconPos="right"
                          icon={"pi pi-external-link"}
                          label={elem.url}
                          link
                          onClick={() =>
                            window.open(`http://${elem.url}`, "_blank")
                          }
                        />
                      </>
                    )}
                    {elem.editable && elem.fieldType === "Number" && (
                      <>
                        <div
                        // style={{ minWidth: "167px" }}
                        >
                          <div style={{ transform: "scale(0.7)" }}>
                            {isHandwritingMode ? (
                              <EditIcon fontSize="small" />
                            ) : (
                              // <KeyboardIcon fontSize="small" />
                              <></>
                            )}
                          </div>
                          {/* <Badge
                            badgeContent={
                              <div style={{ transform: "scale(0.7)" }}>
                                {isHandwritingMode ? (
                                  <EditIcon fontSize="small" />
                                ) : (
                                  <KeyboardIcon fontSize="small" />
                                )}
                              </div>
                            }
                            overlap="rectangular"
                            anchorOrigin={{
                              vertical: "top",
                              horizontal: "right",
                            }}
                            sx={{
                              "& .MuiBadge-badge": {
                                top: -5, // move above the text component
                                right: 9, // move slightly to the right
                              },
                            }}
                          > */}
                          <NumberBox
                            isHandwritingMode={isHandwritingMode}
                            handleTextFieldClick={() =>
                              handleTextFieldClick(elem)
                            }
                            label={elem.aliasId}
                            value={elem.value}
                            disabled={isProcessing || elem.disabled} // ← Add isProcessing check
                            onNumberChange={(e) =>
                              onNumberChange(
                                e,
                                elem,
                                gridDataTest,
                                setGridDataTest,
                                pollObj, // ← ADD THIS
                                setPollObj // ← ADD THIS
                              )
                            }
                            required={elem.requiredfield}
                            max={elem.maxVal}
                            min={elem.minVal}
                            onValueNumberChange={(e) =>
                              onValueNumberChange(
                                e,
                                elem,
                                gridDataTest,
                                setGridDataTest
                              )
                            }
                            error={errors[elem.cellId] !== undefined}
                            helperText={errors[elem.cellId]}
                          />
                          {/* </Badge> */}
                        </div>
                      </>
                    )}
                    {elem.editable && elem.fieldType === "Dropdown" && (
                      <Dropdown
                        updatedGridDataTest={gridDataTest}
                        setGridDataTest={setGridDataTest}
                        findSQL={findSQL}
                        elem={elem}
                        error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                        helperText={errors[elem.cellId]} // Show error message
                        onCellValueChange={(e) =>
                          onCellValueChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj,
                            setPollObj
                          )
                        }
                      />
                    )}
                    {elem.editable && elem.fieldType === "Date" && (
                      <DateField
                        elem={elem}
                        onDateChange={(e) =>
                          onDateChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj, // ← ADD THIS
                            setPollObj // ← ADD THIS
                          )
                        }
                        setGridDataTest={setGridDataTest}
                        gridDataTest={gridDataTest}
                        error={errors[elem.cellId] !== undefined}
                        helperText={errors[elem.cellId]}
                        disabled={isProcessing || elem.disabled} // ← ADD THIS
                      />
                    )}
                    {elem.editable && elem.fieldType === "DateTime" && (
                      <DateTimeField
                        elem={elem}
                        onDateTimeChange={(e) =>
                          onDateTimeChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj, // ← ADD THIS
                            setPollObj // ← ADD THIS
                          )
                        }
                        error={errors[elem.cellId] !== undefined}
                        helperText={errors[elem.cellId]}
                        disabled={isProcessing || elem.disabled} // ← ADD THIS
                      />
                    )}
                    {elem.fieldType === "Time" && (
                      // <LocalizationProvider dateAdapter={AdapterDayjs}>
                      //   <TimePicker
                      //     defaultValue={dayjs(elem.date) || null}
                      //     // value={dayjs(elem.date) || null}
                      //     // onChange={handleChange}
                      //     // renderInput={(params) => <TextField {...params} />}
                      //     required={elem.requiredfield}
                      //     disabled={!elem.editable || elem.disabled}
                      //     openTo="hours"
                      //     format="HH:mm"
                      //   />
                      // </LocalizationProvider>
                      <TimeField elem={elem} />
                    )}

                    {elem.editable && elem.fieldType === "Boolean" && (
                      <Checkbox
                        title={elem.aliasId}
                        checked={elem.value || false}
                        onChange={(e) =>
                          onBooleanChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest,
                            pollObj, // ← ADD THIS
                            setPollObj // ← ADD THIS
                          )
                        }
                        required={elem.requiredfield}
                        disabled={
                          isProcessing || !elem.editable || elem.disabled
                        } // ← ADD isProcessing
                      />
                    )}
                  </Paper>
                ))
              )}
              {gridProperties?.occupiedGrid.map((row, rowIndex) =>
                row.map((isOccupied, colIndex) => {
                  if (!isOccupied) {
                    return (
                      <Paper
                        key={`empty-${rowIndex}-${colIndex}`}
                        elevation={0} // No shadow for empty cells
                        sx={{
                          gridColumn: `span ${colIndex + 1}`,
                          gridRow: `span ${rowIndex + 1}`,
                          gridColumnStart: colIndex + 1,
                          gridRowStart: rowIndex + 1,
                          padding: "35px",
                          textAlign: "center",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          position: "relative",
                          border: "2px",
                          // backgroundColor: "red", // Light background for empty cells
                          boxShadow: 2,
                        }}
                      />
                    );
                  }
                  return null; // Return null for occupied spaces
                })
              )}
              {logData === undefined &&
                !(versionPart && selectedLogbookPart) && (
                  <div style={{ margin: "1rem 0" }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<CheckCircleIcon />}
                      // disabled={cellChanges.length === 0}
                      // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                      onClick={async (e) =>
                        handleSave(
                          e,
                          gridDataTest,
                          setRemarkDiag,
                          transactionData,
                          setCellChanges,
                          setNewTransacData,
                          setTransactionData,
                          jobId,
                          activityId,
                          formName,
                          versionNumber
                          // gridDataCopy
                        )
                      }
                    >
                      Save
                    </Button>
                  </div>
                )}
            </Grid>
          </div>
          <br />
          {/* modal to show cell transaction history of a particular cell in table format */}
          <Modal
            open={open}
            onClose={(e) => handleClose(e, setOpen)}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            disableScrollLock={true}
          >
            <Box sx={style}>
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Change History for {cellObj.aliasId} {cellObj.cellId}
              </Typography>
              {/* <Typography id="modal-modal-description" sx={{ mt: 2 }}>
              Duis mollis, est non commodo luctus, nisi erat porttitor ligula.
            </Typography> */}
              {/* table of particular cell transaction history */}
              <TableContainer component={Paper} sx={{ mt: 2, maxHeight: 440 }}>
                <Table
                  stickyHeader
                  sx={{ minWidth: 700 }}
                  aria-label="customized table"
                >
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>TransactionId</StyledTableCell>
                      <StyledTableCell align="right">Timestamp</StyledTableCell>
                      <StyledTableCell align="right">User</StyledTableCell>
                      <StyledTableCell align="right">Value</StyledTableCell>
                      <StyledTableCell align="right">
                        Change Reason
                      </StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cellHistoryRows
                      .slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage
                      )
                      .map((row) => (
                        <StyledTableRow key={row.transactionId}>
                          <StyledTableCell component="th" scope="row">
                            {row.transactionId}
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            {row.timestamp}
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            {row.userid}
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            {row.value}
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            {row.reason}
                          </StyledTableCell>
                        </StyledTableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={cellHistoryRows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(event, newPage) =>
                  handleChangePage(event, newPage, setPage)
                }
                onRowsPerPageChange={(event) =>
                  handleChangeRowsPerPage(event, setRowsPerPage, setPage)
                }
              />
            </Box>
          </Modal>
          {/* modal to show cell transaction history for confirmations before the DB save transaction of all cell in table format  */}
          {/* <Dialog
  header="Confirm Changes"
  visible={remarkDiag}
  style={{ width: "80vw" }}
  modal
  onHide={() => setRemarkDiag(false)}
>
  <DataTable
    value={cellChanges.slice(
      pageRemarksTable * rowsPerPageTable,
      pageRemarksTable * rowsPerPageTable + rowsPerPageTable
    )}
    scrollable
    scrollHeight="400px"
    tableStyle={{ minWidth: "700px" }}
  >
    <Column field="cellId" header="Cell Id" />
    <Column field="oldValue" header="Old Value" />
    <Column field="newValue" header="New Value" />
    <Column
      header="Remarks"
      body={(rowData) => (
        <InputTextarea
          autoResize
          rows={1}
          value={rowData.remarks || ""}
          onChange={(e) => onRemarksChange(e, rowData, setCellChanges)}
          onKeyUp={(e) => e.target.focus()} // keep focus after each key press
        />
      )}
      style={{ minWidth: "250px", textAlign: "center" }}
    />
  </DataTable>

  <Paginator
    first={pageRemarksTable * rowsPerPageTable}
    rows={rowsPerPageTable}
    totalRecords={cellChanges.length}
    rowsPerPageOptions={[10, 25, 100]}
    onPageChange={(e) => {
      setPageRemarksTable(e.page);
      setRowsPerPageTable(e.rows);
    }}
  />

  <div
    style={{
      marginTop: "1rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <PrimeReactButton
      label="Save as Draft"
      icon="pi pi-save"
      className="p-button-primary"
      onClick={(e) =>
        handleSaveAsDraft(
          e,
          cellChanges,
          setRemarkDiag,
          jobId,
          activityId,
          formName,
          versionNumber,
          userId,
          newTransacData
        )
      }
    />
    <PrimeReactButton
      label="Save & Close"
      icon="pi pi-check"
      className="p-button-success"
      onClick={(e) =>
        handleSaveClose(
          e,
          gridDataTest,
          cellChanges,
          setRemarkDiag,
          jobId,
          activityId,
          formName,
          versionNumber,
          userId,
          newTransacData,
          navigate
        )
      }
    />
  </div>
</Dialog> */}

          <Dialog
            header="Confirm Changes"
            visible={remarkDiag}
            style={{ width: "80vw" }}
            modal
            onHide={() => setRemarkDiag(false)}
          >
            <div sx={style}>
              {/* <Typography id="modal-modal-title" variant="h6" component="h2">
                Confirm Changes
              </Typography> */}
              {/* <Typography id="modal-modal-description" sx={{ mt: 2 }}>
              Duis mollis, est non commodo luctus, nisi erat porttitor ligula.
            </Typography> */}
              {/* table of All cell transaction history before save*/}
              {/* <TableContainer component={Paper} sx={{ mt: 2, maxHeight: 400 }}>
                <Table
                  stickyHeader
                  sx={{ minWidth: 700 }}
                  aria-label="customized table"
                >
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Cell Id</StyledTableCell>
                      <StyledTableCell align="left">Old Value</StyledTableCell>
                      <StyledTableCell align="left">New Value</StyledTableCell>
                      <StyledTableCell align="center">Remarks</StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cellChanges
                      .slice(
                        pageRemarksTable * rowsPerPageTable,
                        pageRemarksTable * rowsPerPageTable + rowsPerPageTable
                      )
                      .map((row) => (
                        <StyledTableRow key={row.cellId}>
                          <StyledTableCell component="th" scope="row">
                            {row.cellId}
                          </StyledTableCell>
                          <StyledTableCell align="left">
                            {row.oldValue}
                          </StyledTableCell>
                          <StyledTableCell align="left">
                            {row.newValue}
                          </StyledTableCell>
                          <StyledTableCell align="center">
                            <TextField
                              label="Enter Remarks" //{elem.aliasId}
                              // value={elem.value ? elem.value : ""}
                              defaultValue={row.remarks ? row.remarks : ""}
                              multiline
                              rows={1}
                              variant="outlined"
                              onChange={(e) =>
                                onRemarksChange(e, row, setCellChanges)
                              }
                              // onBlur={() => onCellValueChange(col)}
                              type="text"
                              //   disabled={elem.disabled}
                              //   required={elem.requiredfield}
                            />
                          </StyledTableCell>
                        </StyledTableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={cellChanges.length}
                rowsPerPage={rowsPerPageTable}
                page={pageRemarksTable}
                onPageChange={(event, newPage) =>
                  handleChangePageRemarksTable(
                    event,
                    newPage,
                    setPageRemarksTable
                  )
                }
                onRowsPerPageChange={(event) =>
                  handleChangeRowsPerPageRemarksTable(
                    event,
                    setRowsPerPageTable,
                    setPageRemarksTable
                  )
                }
              /> */}

              {/* <DataTable
                value={cellChanges.slice(
                  pageRemarksTable * rowsPerPageTable,
                  pageRemarksTable * rowsPerPageTable + rowsPerPageTable
                )}
                stripedRows
                scrollable
                scrollHeight="400px"
                tableStyle={{ minWidth: "700px" }}
              >
                <Column field="cellId" header="Cell Id" />
                <Column field="oldValue" header="Old Value" />
                <Column field="newValue" header="New Value" />
                <Column
                  header="Remarks"
                  body={(rowData) => (
                    <InputTextarea
                      autoResize
                      rows={1}
                      value={rowData.remarks || ""}
                      onChange={(e) =>
                        onRemarksChange(e, rowData, setCellChanges)
                      }
                      onKeyUp={(e) => e.target.focus()} // keep focus after each key press
                    />
                  )}
                  // style={{ minWidth: "250px", textAlign: "center" }}
                />
              </DataTable> */}

              {/* <Paginator
                first={pageRemarksTable * rowsPerPageTable}
                rows={rowsPerPageTable}
                totalRecords={cellChanges.length}
                rowsPerPageOptions={[10, 25, 100]}
                onPageChange={(e) => {
                  setPageRemarksTable(e.page);
                  setRowsPerPageTable(e.rows);
                }}
              /> */}

              <div
                sx={{
                  mt: 2,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {/* button to save the data to the database as draft */}
                <Button
                  style={{ marginRight: "10px" }}
                  variant="contained"
                  color="primary"
                  // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                  onClick={(e) =>
                    handleSaveAsDraft(
                      e,
                      // gridDataTest,
                      // setRemarkDiag,
                      // transactionData,
                      // setCellChanges
                      cellChanges,
                      setRemarkDiag,
                      jobId,
                      activityId,
                      formName,
                      versionNumber,
                      userId,
                      newTransacData
                      // gridDataCopy
                    )
                  }
                >
                  Save as Draft
                </Button>

                {/* button for the save the all transactions and close the logbook */}
                <Button
                  style={{ marginRight: "10px" }}
                  variant="contained"
                  color="primary"
                  // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                  onClick={(e) =>
                    handleSaveClose(
                      e,
                      gridDataTest,
                      // setRemarkDiag,
                      // transactionData,
                      // setCellChanges
                      cellChanges,
                      setRemarkDiag,
                      jobId,
                      activityId,
                      formName,
                      versionNumber,
                      userId,
                      newTransacData,
                      navigate
                      // gridDataCopy
                    )
                  }
                >
                  Save & Close
                </Button>
              </div>
            </div>
          </Dialog>
          <div>
            <SnackbarComponent
              openPopup={snackbarOpen} // State to control snackbar open/close
              setOpenPopup={setSnackbarOpen} // Function to update snackbar state
              dialogMessage={snackbarText} // Message to display in the snackbar
              snackbarSeverity={snackbarSeverity} // Severity level of the snackbar (e.g., success, error)
            />
          </div>
          {console.log("My sqlErrorList : ", sqlErrorList)}
          {sqlErrorList.length > 0 && (
            <SnackbarComponent
              openPopup={openError}
              setOpenPopup={setOpenError}
              dialogMessage={sqlErrorList[currentIndex].value}
              snackbarSeverity="error"
              onCloseOverride={handleCloseError}
            />
          )}
        </Container>
      </div>
      <br />
    </>
  ) : (
    <div>
      <LogbookSkeleton />
      {/* If Logbook takes time to load, show a skeleton component */}
    </div>
  );
}

export default LogbookForm;
