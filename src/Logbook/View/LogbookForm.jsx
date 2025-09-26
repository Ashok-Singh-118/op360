import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  Grid,
  LinearProgress,
  Modal,
  Paper,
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
import { updateActivityStatus } from "../../JobPerformer/JobPerformerAPI";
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
import NavigationGuard from "../../NavigationGuard";
import CustomScrollBottom from "../../Logbook Configure/CustomScrollBottom";
import { Affix } from "antd";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputTextarea } from "primereact/inputtextarea";
import { Paginator } from "primereact/paginator";
import FileCellComponent from "../../Logbook Configure/FileCellComponent";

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
  console.log("LogbookForm History State : ", window.history.state);
  console.log("Hii i am Logbook Form");
  console.log("logdata : ", logData);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  // const { state } = useLocation();

  let { state } = useLocation();

  if (logData) state = {};

  console.log("state", state);
  console.log("My logData : ", logData);

  const jobId = state[process.env.REACT_APP_JOBID];
  const activityId = state[process.env.REACT_APP_ACTIVITYID];

  const formName = state[process.env.REACT_APP_FORMNAME];
  const versionNumber = state[process.env.REACT_APP_VERSIONNUMBER];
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

  const [snackbarText, setSnackbarText] = useState("Data saved !"); // Text for the snackbar notification
  const [snackbarSeverity, setsnackbarSeverity] = useState("success"); // Severity level for the snackbar (success, error, etc.)
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Boolean to control snackbar visibility

  const [sqlErrorList, setsqlErrorList] = useState([]);

  // const [pollObj, setPollObj] = useState([
  // {
  //   autoRefresh: false,
  //   refreshInterval: null,
  //   cell: null,
  // },
  // ]);
  const [pollObj, setPollObj] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [openError, setOpenError] = useState(false);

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
  const onBooleanChange = async (e, elem, gridDataTest, setGridDataTest) => {
    console.log("elem in onBooleanChane  : ", elem);
    // setGridDataTest((prevArray) => {
    //   return prevArray.map((item) => ({
    //     ...item,
    //     cellData: item.cellData.map((cell) => {
    //       if (cell.cellId === elem.cellId) {
    //         console.log("boolean Cell ",{
    //           ...cell,
    //           // tickVal: e.target.checked,
    //           value : e.target.checked,
    //         })
    //         return {
    //           ...cell,
    //           // tickVal: e.target.checked,
    //           value : e.target.checked,
    //         };

    //       }
    //       return cell;
    //     }),
    //   }));
    // });

    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          // console.log("text value : ", e.target.value);
          console.log("boolean Cell ", {
            ...cell,
            // tickVal: e.target.checked,
            value: e.target.checked,
          });
          return {
            ...cell,
            value: e.target.checked,
          };
        }
        return cell;
      }),
    }));
    console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
    await setGridDataTest(updatedGridDataTest);

    // if (elem.dependentFields) {
    //   updatedGridDataTest = await processDependentFields(
    //     elem.dependentFields,
    //     updatedGridDataTest
    //   );
    //   setGridDataTest(updatedGridDataTest);
    // }
    if (elem.dependentFields) {
      setLoading(true);
      console.log("dependent Persent ");
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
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
  const onDateChange = async (e, elem, gridDataTest, setGridDataTest) => {
    console.log("date picker event - ", e);
    // console.log("date picker event - ", e["$D"], e["$M"], e["$y"]);

    // Extract year, month, day, hours, minutes, and seconds components
    // const year = String(e["$y"]);
    // const month = String(e["$M"] + 1); // Months are zero-based
    // const day = String(e["$D"]);
    // const hours = String(value.getHours()).padStart(2, "0");
    // const minutes = String(value.getMinutes()).padStart(2, "0");
    // const seconds = String(value.getSeconds()).padStart(2, "0");

    // Format the date components
    let formattedDate = "";
    if (elem.fieldType === "Date") {
      // Format the components into 'yyyy-MM-dd' format
      // formattedDate = `${year}-${month}-${day}`;
      formattedDate = dayjs(new Date(e.value)).format("YYYY-MM-DD");
      console.log("formattedDate : ", formattedDate);
    }

    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          console.log("text value : ", e.target.value);
          return {
            ...cell,
            value: formattedDate,
          };
        }
        return cell;
      }),
    }));
    console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
    await setGridDataTest(updatedGridDataTest);

    // setGridDataTest((prevArray) => {
    //   return prevArray.map((item) => ({
    //     ...item,
    //     cellData: item.cellData.map((cell) => {
    //       if (cell.cellId === elem.cellId) {
    //         return {
    //           ...cell,
    //           value: formattedDate,
    //         };
    //       }
    //       return cell;
    //     }),
    //   }));
    // });

    console.log("date element : ", elem);
    if (elem.dependentFields) {
      // elem.dependentFields.forEach(
      //   async (itm, idx) =>
      //     await onDepenedentCellUpdate(
      //       //cell,
      //       itm,
      //       updatedGridDataTest,
      //       setGridDataTest
      //     )
      // );
      setLoading(true);
      console.log("dependent Persent ");
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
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
  const onDateTimeChange = async (e, elem, gridDataTest, setGridDataTest) => {
    if (!e?.value || !gridDataTest) return;

    const dayjsObj = dayjs(e.value); // PrimeReact returns JS Date, so this is safe

    if (!dayjsObj.isValid()) {
      console.warn("Invalid date selected");
      return;
    }

    // Format options
    const displayFormat = "DD-MM-YYYY hh:mm:ss A";
    const storageFormat = "YYYY-MM-DD HH:mm:ss"; // ✔ good for backend & native JS Date()

    const formattedDisplay = dayjsObj.format(displayFormat); // optional for UI only
    const formattedStorage = dayjsObj.format(storageFormat); // ✅ store this
    // OR use toISOString if full UTC timestamp is needed: dayjsObj.toISOString()

    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          // console.log("text value : ", e.target.value);
          return {
            ...cell,
            value: formattedStorage, // 👈 change here if you want to store ISO or display
            displayValue: formattedDisplay, // (optional)
          };
        }
        return cell;
      }),
    }));
    console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
    await setGridDataTest(updatedGridDataTest);

    console.log("my elim : ", elem);

    if (elem.globalExpressionLogic) {
      // Get SQL query result
      const sql = await findSQL(
        elem.globalExpressionLogic,
        elem,
        updatedGridDataTest
      );
      const sqltest = await getQueryResultForGlobalCellUpdate(sql);
      console.log("sql query => ", sql, "sql result => ", sqltest);

      // Update cell values based on SQL test result
      updatedGridDataTest = updatedGridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            // console.log("cell.aliasId", cell.aliasId);
            return {
              ...cell,
              value: sqltest[cell.cellId] || null,
              // sqltest[cell.cellId] !== undefined
              //   ? sqltest[cell.cellId]
              //   : sqltest[cell.aliasId],
            };
          }
          return cell;
        }),
      }));

      await setGridDataTest(updatedGridDataTest);
      console.log("before calling the passive value change");
      await updatedGridDataTest.forEach((item) => ({
        ...item,
        cellData: item.cellData.forEach(async (cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            await onPassiveFieldChange(
              // await onPassiveFieldChangeDep
              cell,
              updatedGridDataTest,
              setGridDataTest,
              pollObj,
              setPollObj
            );
          }
        }),
      }));
    }
    if (elem.dependentFields) {
      setLoading(true);
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
    }

    if (
      elem.disableExpressionLogic &&
      elem.disableExpressionLogic.trim().length > 0
    ) {
      console.log("disable Exp logic type : ", elem.disabledExpType);
      if (elem.disabledExpType === "Expression") {
        let exp = await findSQL(
          elem.disableExpressionLogic,
          elem,
          updatedGridDataTest
        );
        console.log("disable Exp : ", exp);
        let expop = eval(exp);
        await setGridDataTest((prevArray) => {
          return prevArray.map((item) => ({
            ...item,
            cellData: item.cellData.map((cell) => {
              if (cell.cellId === elem.cellId) {
                return {
                  ...cell,
                  disabled: expop ? true : false,
                };
              }
              return cell;
            }),
          }));
        });
        // elem.disabled = expop ? true : false;
      } else {
        let disableSql = elem.disableExpressionLogic.trim();

        if (disableSql.length) {
          let sql = await findSQL(
            elem.depExpressionLogic,
            elem,
            updatedGridDataTest
          );
          let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
          let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
          await setGridDataTest((prevArray) => {
            return prevArray.map((item) => ({
              ...item,
              cellData: item.cellData.map((cell) => {
                if (cell.cellId === elem.cellId) {
                  return {
                    ...cell,
                    disabled: disabled === 1 ? true : false,
                  };
                }
                return cell;
              }),
            }));
          });
          // elem.disabled = disabled === 1 ? true : false;
        }
      }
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
  const onNumberChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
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

    // Update the cell value in the gridDataTest
    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          return {
            ...cell,
            value: e.target.value ? e.target.value : 0,
          };
        }
        return cell;
      }),
    }));
    await setGridDataTest(updatedGridDataTest);

    if (elem.globalExpressionLogic) {
      // Get proper sql query in string format after replacing cell ID (eg : {{_2_3}} --> value of cell _2_3)
      const sql = await findSQL(
        elem.globalExpressionLogic,
        elem,
        updatedGridDataTest
      );
      const sqltest = await getQueryResultForGlobalCellUpdate(sql); //use to execute the sql and get the result from the
      console.log("sql query => ", sql, "sql result => ", sqltest);

      // Update cell values based on SQL test result
      updatedGridDataTest = updatedGridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            // console.log("cell.aliasId", cell.aliasId);
            return {
              ...cell,
              value: sqltest[cell.cellId] || null,
              // ? sqltest[cell.cellId]
              // : sqltest[cell.aliasId],
            };
          }
          return cell;
        }),
      }));
      await setGridDataTest(updatedGridDataTest);

      await updatedGridDataTest.forEach((item) => ({
        ...item,
        cellData: item.cellData.forEach(async (cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            await onPassiveFieldChange(
              // await onPassiveFieldChangeDep(
              cell,
              updatedGridDataTest,
              setGridDataTest,
              pollObj,
              setPollObj
            );
          }
        }),
      }));
    }

    // if (elem.dependentFields) {
    //   elem.dependentFields.map(async (item, index) => {
    //     if (item.depExpressionLogic) {
    //       if (item.depExpressionType === "Expression") {
    //         const sql = await findSQL(
    //           item.depExpressionLogic,
    //           item,
    //           updatedGridDataTest
    //         );
    //         let val = eval(sql);
    //         await setGridDataTest((prevArray) => {
    //           return prevArray.map((itm) => ({
    //             ...itm,
    //             cellData: itm.cellData.map((cell) => {
    //               if (cell.cellId === item.cellId) {
    //                 return {
    //                   ...cell,
    //                   value: val,
    //                 };
    //               }
    //               return cell;
    //             }),
    //           }));
    //         });
    //       } else {
    //         const sql = await findSQL(
    //           item.depExpressionLogic,
    //           item,
    //           updatedGridDataTest
    //         );
    //         const sqlres =
    //           item.fieldType === "Dropdown"
    //             ? await getQueryResult(sql)
    //             : await getQueryResultForGlobalCellUpdate(sql);
    //         // if (sqlres === null) {
    //         //   console.log("fieldType", item.fieldType);
    //         //   console.log("sql", sql);
    //         //   console.log("sqlres", sqlres);
    //         // }
    //         updatedGridDataTest = updatedGridDataTest.map((i) => ({
    //           ...i,
    //           cellData: i.cellData.map((cell) => {
    //             if (cell.cellId === item.cellId) {
    //               if (item.fieldType === "Dropdown") {
    //                 return {
    //                   ...cell,
    //                   dropDownFields: sqlres,
    //                 };
    //               } else {
    //                 return {
    //                   ...cell,
    //                   value: sqlres === null ? " " : Object.values(sqlres)[0],
    //                 };
    //               }
    //             }
    //             return cell;
    //           }),
    //         }));
    //         setGridDataTest(updatedGridDataTest);
    //       }
    //     }
    //   });
    // }
    if (elem.dependentFields) {
      setLoading(true);
      console.log("dependent Persent ");
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
    }
    console.log("my elem : ", elem);

    if (
      elem.disableExpressionLogic &&
      elem.disableExpressionLogic.trim().length > 0
    ) {
      console.log("disabledExpType : ", elem.disabledExpType);
      if (elem.disabledExpType === "Expression") {
        let exp = await findSQL(
          elem.disableExpressionLogic,
          elem,
          updatedGridDataTest
        );
        console.log("My disable exp : ", exp);
        let expop = eval(exp);
        await setGridDataTest((prevArray) => {
          return prevArray.map((item) => ({
            ...item,
            cellData: item.cellData.map((cell) => {
              if (cell.cellId === elem.cellId) {
                return {
                  ...cell,
                  disabled: expop ? true : false,
                };
              }
              return cell;
            }),
          }));
        });
        // elem.disabled = expop ? true : false;
      } else {
        let disableSql = elem.disableExpressionLogic.trim();
        console.log(
          "elem.disableExpressionLogic.trim() : ",
          elem.disableExpressionLogic.trim()
        );
        if (disableSql.length) {
          let sql = await findSQL(
            elem.depExpressionLogic,
            elem,
            updatedGridDataTest
          );
          let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
          let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
          await setGridDataTest((prevArray) => {
            return prevArray.map((item) => ({
              ...item,
              cellData: item.cellData.map((cell) => {
                if (cell.cellId === elem.cellId) {
                  return {
                    ...cell,
                    disabled: disabled === 1 ? true : false,
                  };
                }
                return cell;
              }),
            }));
          });
          // elem.disabled = disabled === 1 ? true : false;
        }
      }
    }

    //added by Ashok
    pollObj?.forEach(async (item, index) => {
      console.log("first cell poll : ", item.cell);
      if (item.cell && item.cell.pollStartExpType === "Expression") {
        let startExp = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log(
          "My Start In Text Change Exp : ",
          startExp,
          " -->  ",
          eval(startExp)
        );

        let stopExp = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        if (eval(startExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
          // setPollObj((prevPollObj) => ({
          //   ...prevPollObj,
          //   autoRefresh: true,
          //   refreshInterval: pollObj.cell.refreshInterval,
          //   // cell: element,
          // }));
        }

        if (eval(stopExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
      }

      if (item.cell && item.cell.pollStartExpType === "SQL") {
        let startSql = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log("My Start In Text Change SQL : ", startSql);

        console.log("outer final sql is : ", startSql);
        let sqlRes = "";
        sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
        console.log("my new sqlRes : ", sqlRes);
        let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",

        let result =
          startSqlRes === 1 ||
          startSqlRes === "1" ||
          startSqlRes === "true" ||
          startSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
        }

        let stopSql = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
        console.log("my new sqlRes : ", sqlRes);
        let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",
        let result1 =
          stopSqlRes === 1 ||
          stopSqlRes === "1" ||
          stopSqlRes === "true" ||
          stopSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result1) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
        // if (eval(startExp)) {
        //   setPollObj((prevPollObj) =>
        //     prevPollObj.map((poll) => {
        //       if (poll.cell.cellId === item.cell.cellId) {
        //         return {
        //           ...poll,
        //           autoRefresh: true,
        //           pollInterval: poll.cell.pollInterval,
        //         };
        //       }
        //       return poll;
        //     })
        //   );
        // setPollObj((prevPollObj) => ({
        //   ...prevPollObj,
        //   autoRefresh: true,
        //   refreshInterval: pollObj.cell.refreshInterval,
        //   // cell: element,
        // }));
      }
    });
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
  const onTextChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    console.log("inside the text change ");
    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          // console.log("text value : ", e.target.value);
          return {
            ...cell,
            value: e.target.value,
          };
        }
        return cell;
      }),
    }));
    console.log("Updated grid data for text _3_2 : ", updatedGridDataTest);
    await setGridDataTest(updatedGridDataTest);

    console.log("my elim : ", elem);

    if (elem.globalExpressionLogic) {
      // Get SQL query result
      const sql = await findSQL(
        elem.globalExpressionLogic,
        elem,
        updatedGridDataTest
      );
      const sqltest = await getQueryResultForGlobalCellUpdate(sql);
      console.log("sql query => ", sql, "sql result => ", sqltest);

      // Update cell values based on SQL test result
      updatedGridDataTest = updatedGridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            // console.log("cell.aliasId", cell.aliasId);
            return {
              ...cell,
              value: sqltest[cell.cellId] || null,
              // sqltest[cell.cellId] !== undefined
              //   ? sqltest[cell.cellId]
              //   : sqltest[cell.aliasId],
            };
          }
          return cell;
        }),
      }));

      await setGridDataTest(updatedGridDataTest);
      console.log("before calling the passive value change");
      await updatedGridDataTest.forEach((item) => ({
        ...item,
        cellData: item.cellData.forEach(async (cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            await onPassiveFieldChange(
              // await onPassiveFieldChangeDep
              cell,
              updatedGridDataTest,
              setGridDataTest,
              pollObj,
              setPollObj
            );
          }
        }),
      }));
    }
    if (elem.dependentFields) {
      setLoading(true);
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
    }

    if (
      elem.disableExpressionLogic &&
      elem.disableExpressionLogic.trim().length > 0
    ) {
      console.log("disable Exp logic type : ", elem.disabledExpType);
      if (elem.disabledExpType === "Expression") {
        let exp = await findSQL(
          elem.disableExpressionLogic,
          elem,
          updatedGridDataTest
        );
        console.log("disable Exp : ", exp);
        let expop = eval(exp);
        await setGridDataTest((prevArray) => {
          return prevArray.map((item) => ({
            ...item,
            cellData: item.cellData.map((cell) => {
              if (cell.cellId === elem.cellId) {
                return {
                  ...cell,
                  disabled: expop ? true : false,
                };
              }
              return cell;
            }),
          }));
        });
        // elem.disabled = expop ? true : false;
      } else {
        let disableSql = elem.disableExpressionLogic.trim();

        if (disableSql.length) {
          let sql = await findSQL(
            elem.depExpressionLogic,
            elem,
            updatedGridDataTest
          );
          let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
          let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
          await setGridDataTest((prevArray) => {
            return prevArray.map((item) => ({
              ...item,
              cellData: item.cellData.map((cell) => {
                if (cell.cellId === elem.cellId) {
                  return {
                    ...cell,
                    disabled: disabled === 1 ? true : false,
                  };
                }
                return cell;
              }),
            }));
          });
          // elem.disabled = disabled === 1 ? true : false;
        }
      }
    }

    //modified by Ashok
    pollObj.forEach(async (item, index) => {
      console.log("first cell poll : ", item.cell);
      if (item.cell && item.cell.pollStartExpType === "Expression") {
        let startExp = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log(
          "My Start In Text Change Exp : ",
          startExp,
          " -->  ",
          eval(startExp)
        );

        let stopExp = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        if (eval(startExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
          // setPollObj((prevPollObj) => ({
          //   ...prevPollObj,
          //   autoRefresh: true,
          //   refreshInterval: pollObj.cell.refreshInterval,
          //   // cell: element,
          // }));
        }

        if (eval(stopExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
      }

      if (item.cell && item.cell.pollStartExpType === "SQL") {
        let startSql = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log("My Start In Text Change SQL : ", startSql);

        console.log("outer final sql is : ", startSql);
        let sqlRes = "";
        sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
        console.log("my new sqlRes : ", sqlRes);
        let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",

        let result =
          startSqlRes === 1 ||
          startSqlRes === "1" ||
          startSqlRes === "true" ||
          startSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
        }

        let stopSql = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
        console.log("my new sqlRes : ", sqlRes);
        let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",
        let result1 =
          stopSqlRes === 1 ||
          stopSqlRes === "1" ||
          stopSqlRes === "true" ||
          stopSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result1) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
        // if (eval(startExp)) {
        //   setPollObj((prevPollObj) =>
        //     prevPollObj.map((poll) => {
        //       if (poll.cell.cellId === item.cell.cellId) {
        //         return {
        //           ...poll,
        //           autoRefresh: true,
        //           pollInterval: poll.cell.pollInterval,
        //         };
        //       }
        //       return poll;
        //     })
        //   );
        // setPollObj((prevPollObj) => ({
        //   ...prevPollObj,
        //   autoRefresh: true,
        //   refreshInterval: pollObj.cell.refreshInterval,
        //   // cell: element,
        // }));
      }
    });
  };

  const onValueTextChange = async (e, elem, gridDataTest, setGridDataTest) => {
    const updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) =>
        cell.cellId === elem.cellId ? { ...cell, value: e.target.value } : cell
      ),
    }));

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
  const onCellValueChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    setLoading(true);
    console.log("DropDown Change", elem);
    // Update the cell value in the gridDataTest
    let updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          return {
            ...cell,
            value: e.target.value === undefined ? "" : e.target.value,
          };
        }
        return cell;
      }),
    }));
    setGridDataTest(updatedGridDataTest);

    // if (elem.globalExpressionLogic) {
    //   // Get SQL query result
    //   const sql = await findSQL(
    //     elem.globalExpressionLogic,
    //     elem,
    //     updatedGridDataTest
    //   );
    //   const sqltest = await getQueryResultForGlobalCellUpdate(sql);
    //   console.log("sql query => ", sql, "sql result => ", sqltest);

    //   // Update cell values based on SQL test result
    //   updatedGridDataTest = updatedGridDataTest.map((item) => ({
    //     ...item,
    //     cellData: item.cellData.map((cell) => {
    //       if (
    //         sqltest.hasOwnProperty(cell.cellId) ||
    //         sqltest.hasOwnProperty(cell.aliasId)
    //       ) {
    //         return {
    //           ...cell,
    //           value:
    //             sqltest[cell.cellId] !== undefined
    //               ? sqltest[cell.cellId]
    //               : sqltest[cell.aliasId],
    //         };
    //       }
    //       return cell;
    //     }),
    //   }));
    //   setGridDataTest(updatedGridDataTest);
    // }
    if (elem.globalExpressionLogic) {
      // Get SQL query result
      const sql = await findSQL(
        elem.globalExpressionLogic,
        elem,
        updatedGridDataTest
      );
      const sqltest = await getQueryResultForGlobalCellUpdate(sql);
      console.log("sql query => ", sql, "sql result => ", sqltest);

      // Update cell values based on SQL test result
      updatedGridDataTest = updatedGridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            // console.log("cell.aliasId", cell.aliasId);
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

      await setGridDataTest(updatedGridDataTest);
      console.log("before calling the passive value change");
      await updatedGridDataTest.forEach((item) => ({
        ...item,
        cellData: item.cellData.forEach(async (cell) => {
          if (
            sqltest.hasOwnProperty(cell.cellId) ||
            sqltest.hasOwnProperty(cell.aliasId)
          ) {
            await onPassiveFieldChange(
              // await onPassiveFieldChangeDep
              cell,
              updatedGridDataTest,
              setGridDataTest,
              pollObj,
              setPollObj
            );
          }
        }),
      }));
    }

    // if (elem.dependentFields) {
    //   elem.dependentFields.map(async (item, index) => {
    //     console.log("My Item : ", item);
    //     if (item.depExpressionLogic) {
    //       const sql = await findSQL(
    //         item.depExpressionLogic,
    //         item,
    //         updatedGridDataTest
    //       );
    //       console.log("Dropdown Sql : ", sql);
    //       const sqlres =
    //         item.fieldType === "Dropdown"
    //           ? await getQueryResult(sql)
    //           : await getQueryResultForGlobalCellUpdate(sql);
    //       // if (sqlres === null) {
    //       //   console.log("fieldType", item.fieldType);
    //       //   console.log("sql", sql);
    //       //   console.log("sqlres", sqlres);
    //       // }
    //       updatedGridDataTest = updatedGridDataTest.map((i) => ({
    //         ...i,
    //         cellData: i.cellData.map((cell) => {
    //           if (cell.cellId === item.cellId) {
    //             if (item.fieldType === "Dropdown") {
    //               return {
    //                 ...cell,
    //                 dropDownFields: sqlres,
    //               };
    //             } else {
    //               return {
    //                 ...cell,
    //                 value: sqlres === null ? " " : Object.values(sqlres)[0],
    //               };
    //             }
    //           }
    //           return cell;
    //         }),
    //       }));
    //       setGridDataTest(updatedGridDataTest);
    //     }
    //   });
    // }

    //for the dep fileds with the chanining

    // if (elem.dependentFields) {
    //   console.log("Elem inside depFiedls : ", elem);

    //   updatedGridDataTest = await processDependentFields(
    //     elem.dependentFields,
    //     updatedGridDataTest
    //   );
    //   setGridDataTest(updatedGridDataTest);
    // }

    if (elem.dependentFields) {
      setLoading(true);
      console.log("dependent Persent ");
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
    }
    setLoading(false);

    // pollObj.forEach(async (item, index) => {
    //   if (item.cell && item.cell.pollStartExpType === "Expression") {
    //     let startExp = await findSQL(
    //       item.cell.pollStartExpressionLogic,
    //       item.cell,
    //       updatedGridDataTest
    //     );
    //     let stopExp = await findSQL(
    //       item.cell.pollStopExpressionLogic,
    //       item.cell,
    //       updatedGridDataTest
    //     );

    //     if (eval(startExp)) {
    //       setPollObj((prevPollObj) =>
    //         prevPollObj.map((poll) => {
    //           if (poll.cell.cellId === item.cell.cellId) {
    //             return {
    //               ...poll,
    //               autoRefresh: true,
    //               pollInterval: poll.cell.pollInterval,
    //             };
    //           }
    //           return poll;
    //         })
    //       );
    //       // setPollObj((prevPollObj) => ({
    //       //   ...prevPollObj,
    //       //   autoRefresh: true,
    //       //   refreshInterval: pollObj.cell.refreshInterval,
    //       //   // cell: element,
    //       // }));
    //     }
    //     if (eval(stopExp)) {
    //       setPollObj((prevPollObj) =>
    //         prevPollObj.map((poll) => {
    //           if (poll.cell.cellId === item.cell.cellId)
    //             return {
    //               ...poll,
    //               autoRefresh: false,
    //             };
    //           return poll;
    //         })
    //       );
    //       // setPollObj((prevPollObj) => ({
    //       //   ...prevPollObj,
    //       //   autoRefresh: false,
    //       //   // refreshInterval: pollObj.cell.refreshInterval,
    //       //   // cell: element,
    //       // }));
    //     }
    //   }
    // });

    //added by Ashok
    pollObj.forEach(async (item, index) => {
      console.log("first cell poll : ", item.cell);
      if (item.cell && item.cell.pollStartExpType === "Expression") {
        let startExp = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log(
          "My Start In Text Change Exp : ",
          startExp,
          " -->  ",
          eval(startExp)
        );

        let stopExp = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        if (eval(startExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
          // setPollObj((prevPollObj) => ({
          //   ...prevPollObj,
          //   autoRefresh: true,
          //   refreshInterval: pollObj.cell.refreshInterval,
          //   // cell: element,
          // }));
        }

        if (eval(stopExp)) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
      }

      if (item.cell && item.cell.pollStartExpType === "SQL") {
        let startSql = await findSQL(
          item.cell.pollStartExpressionLogic,
          item.cell,
          updatedGridDataTest
        );
        console.log("My Start In Text Change SQL : ", startSql);

        console.log("outer final sql is : ", startSql);
        let sqlRes = "";
        sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
        console.log("my new sqlRes : ", sqlRes);
        let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",

        let result =
          startSqlRes === 1 ||
          startSqlRes === "1" ||
          startSqlRes === "true" ||
          startSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId) {
                return {
                  ...poll,
                  autoRefresh: true,
                  pollInterval: poll.cell.pollInterval,
                };
              }
              return poll;
            })
          );
        }

        let stopSql = await findSQL(
          item.cell.pollStopExpressionLogic,
          item.cell,
          updatedGridDataTest
        );

        sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
        console.log("my new sqlRes : ", sqlRes);
        let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
        // console.log("disabled : ", startSqlRes);
        // item.disabled =
        //   disabled === 1 ||
        //   disabled === "1" ||
        //   disabled === "true" ||
        //   disabled === true;
        // console.log(
        //   "disabeled status : ",
        let result1 =
          stopSqlRes === 1 ||
          stopSqlRes === "1" ||
          stopSqlRes === "true" ||
          stopSqlRes === true;
        // );
        console.log("final item : ", item);
        if (result1) {
          setPollObj((prevPollObj) =>
            prevPollObj.map((poll) => {
              if (poll.cell.cellId === item.cell.cellId)
                return {
                  ...poll,
                  autoRefresh: false,
                };
              return poll;
            })
          );
        }
        // if (eval(startExp)) {
        //   setPollObj((prevPollObj) =>
        //     prevPollObj.map((poll) => {
        //       if (poll.cell.cellId === item.cell.cellId) {
        //         return {
        //           ...poll,
        //           autoRefresh: true,
        //           pollInterval: poll.cell.pollInterval,
        //         };
        //       }
        //       return poll;
        //     })
        //   );
        // setPollObj((prevPollObj) => ({
        //   ...prevPollObj,
        //   autoRefresh: true,
        //   refreshInterval: pollObj.cell.refreshInterval,
        //   // cell: element,
        // }));
      }
    });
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
  async function findSQL(sql, elem, gridData) {
    try {
      // This regex matches all {{...}} placeholders
      const regex = /{{(.*?)}}/g;
      let match;
      // We'll use a loop to handle async replacements
      while ((match = regex.exec(sql)) !== null) {
        const cellId = match[1].trim();
        const cellValue = await findCellValue(cellId, elem, gridData);
        if (cellValue === undefined) {
          return null; // or handle as you wish
        }
        // Replace only the current placeholder (not all occurrences)
        sql = sql.replace(match[0], cellValue == null ? null : cellValue);
        // Reset regex lastIndex to start from the beginning after replacement
        regex.lastIndex = 0;
      }
      return sql;
    } catch (error) {
      console.error("Error fetching SQL:", error);
      return "";
    }
  }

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
  function findCellValue(cellId, elem, gridData) {
    for (let rowNum = 0; rowNum < gridData?.length; rowNum++) {
      let rowData = gridData[rowNum];

      for (let colNum = 0; colNum < rowData?.cellData?.length; colNum++) {
        let cid = rowData.cellData[colNum].cellId;
        // console.log("cid in find cel velue=> ", cid);
        console.log("cellId => ", cellId, cid.trim() === cellId.trim());
        if (cid.trim() === cellId.trim()) {
          console.log("col num : ", rowData.cellData[colNum]);
          const val = rowData?.cellData[colNum].value;
          console.log("final va : ", val);
          console.log("final value for file : ", rowData?.cellData[colNum]);

          if (rowData?.cellData[colNum].fieldType === "File") {
            console.log(
              "File Content  => ",

              rowData?.cellData[colNum].fileContent === "" ||
                rowData?.cellData[colNum].fileContent === undefined ||
                rowData?.cellData[colNum].fileContent === null
                ? null
                : toHexForSQLServer(rowData.cellData[colNum].fileContent)
            );

            return rowData?.cellData[colNum].fileContent === "" ||
              rowData?.cellData[colNum].fileContent === undefined ||
              rowData?.cellData[colNum].fileContent === null
              ? null
              : toHexForSQLServer(rowData.cellData[colNum].fileContent);
          }
          if (rowData?.cellData[colNum].fieldType === "Number") {
            // console.log("Number => ", Number(val));
            return Number(val);
          } else {
            // console.log("Value Incoming --> ", val);
            if (!val) {
              // console.log("When null  ---> ", "'" + null + "'");
              // return "" + null + "'";
              return null;
            }
            // console.log(
            //   "String Val  --> ",
            //   "'" + val.toString().replaceAll("'", "''") + "'"
            // );

            return "'" + val.toString().replaceAll("'", "''") + "'";
          }
        }
        if (cellId.startsWith("lv_")) {
          console.log("cellId inside for the LV trueth => ", cellId);
          console.log("My state[cellId] : ", state[cellId]);
          return "'" + state[cellId] + "'";
        }
        // if (cellId.startsWith("lv_user")) {
        //   return "'" + localStorage.getItem(cellId.split(".")[1]) + "'";
        // }
      }
    }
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
        if (cell.cellId !== null && cell.fieldType !== "File") {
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
            value: "Blob_File",
            disabled: cell.disabled,
            requiredfield: cell.requiredfield,
          };
        }
      });
    });

    // console.log("newCellObj =>", newCellObj);

    let data = await getAllTransactions(
      jobId,
      activityId,
      formName,
      versionNumber
    );

    console.log("data Transaction => ", data);
    const dataCheck = data.length > 0 ? data[data.length - 1] : {};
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
          // setObjArr(prevArr => [...prevArr, newObj]);
          setsqlErrorList((prevArr) =>
            Array.isArray(prevArr) ? [...prevArr, errorObj] : [errorObj]
          );
          return "@error";
        }
      },
      ""
    );
    console.log(userRemarks);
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
    const status = await SaveTransaction(obj); //save the transaction to DB as draft
    const status1 = await handleSaveTransactionAttachment(blobFileList);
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
      const status1 = await handleSaveTransactionAttachment(blobFileList);
      console.log(status);
      if (status === 200 && status1 === 200 && mongoApiStatus === 200) {
        const formInfo = await getFormInfoByFormName(formName);
        console.log("formInfo", formInfo);
        const activeForm = formInfo.filter(
          (form) => form.isActiveForm === true
        )[0];
        console.log("activeForm : ", activeForm);
        const executableSQL = await findSQL(
          activeForm.saveSQL,
          null,
          gridDataTest
        );
        console.log("executableSQL", executableSQL);
        const saveSQLResult = await getQueryResultForGlobalCellUpdate(
          executableSQL
        );
        console.log("saveSQLResult", saveSQLResult);
        console.log("first job : ", jobId.substring(0, 2) === "AJ");
        if (jobId.substring(0, 2) === "AJ") {
          //if block, for the Auto JOB
          const autoJob = {
            jobid: jobId,
            activityid: activityId,
          };
 autoJob.activityendtime=new Date().toISOString();
          console.log("autoJob", autoJob);
          const success = await updateJobTime(autoJob); //update the status for the auto job and activity as 'success' and change the update time
          console.log("Success ? ", success);
        }
 
        const approver = state["approver"];
        const location = state["location"];
        const groupType = state["groupType"];
 
        if (jobId[0] === "J" && location === "/workflow/performer") {
          //if block for the Regular Job
          const tenantid = getTenantID().tenant;
          const activity = {
            actualActivityEndTime: new Date(),
            actvityStatus:
              approver === userId && groupType !== "Group"
                ? "Completed"
                : "Sent For Approval",
            jobId: jobId,
            activityId: activityId,
          };
          const res = await updateActivityStatus(activity,tenantid); //update the status for the activity by the api calling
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
        setLoading(false);
        setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
        setSnackbarText("Databse Error"); // Set success message for snackbar
        setSnackbarOpen(true);
        return;
      }
      setLoading(false);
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
  // const onDepenedentCellUpdate = async (
  //   // cell,
  //   itm,
  //   updatedGridDataTest,
  //   setGridDataTest
  // ) => {
  //   console.log("onDepenedentCellUpdate call");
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

  const onDepenedentCellUpdate = async (
    itm,
    updatedGridDataTest,
    setGridDataTest,
    path = []
  ) => {
    setLoading(true);
    console.log("onDependentCellUpdate call");

    // Add current cellId to the path
    const id = itm.cellId;

    if (path.includes(id)) {
      const fullPath = [...path, id].join(" -> ");
      alert(`Circular Dependency Detected! Full path: ${fullPath}`);
      console.log(`Circular Dependency Detected! Full path: ${fullPath}`);
      return;
    }
    const nextPath = [...path, id];
    // Loop through the grid data to find the dependent cell
    for (const item of updatedGridDataTest) {
      for (const element of item.cellData) {
        if (element.cellId === itm.cellId) {
          if (element.fieldType === "Image" || element.fieldType === "File") {
            let sql = await findSQL(
              element.depExpressionLogic,
              element,
              updatedGridDataTest
            );
            let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
            element.fileContent =
              sqlRes === null ? null : Object.values(sqlRes)[0];
          }
          if (element.fieldType === "API") {
            if (element.pollStartExpType === "Expression") {
              const apiStartExp = await findSQL(
                element.pollStartExpressionLogic,
                element,
                updatedGridDataTest
              );

              if (eval(apiStartExp)) {
                const api = await findSQL(
                  element.apiUrl,
                  element,
                  updatedGridDataTest
                );
                console.log("api ", element.apiUrl, api);
                const restData = await getRestData(api);
                element.value = restData;
              }
            }
            console.log("My API ELEment in : ", element);
            if (element.pollStartExpType === "SQL") {
              let startSql = await findSQL(
                element.pollStartExpressionLogic,
                element,
                updatedGridDataTest
              );
              console.log("My Start In Text Change SQL in dep : ", startSql);

              console.log("outer final sql is : ", startSql);
              let sqlRes = "";
              sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
              console.log("my new sqlRes : ", sqlRes);
              let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
              // console.log("disabled : ", startSqlRes);
              // item.disabled =
              //   disabled === 1 ||
              //   disabled === "1" ||
              //   disabled === "true" ||
              //   disabled === true;
              // console.log(
              //   "disabeled status : ",

              let result =
                startSqlRes === 1 ||
                startSqlRes === "1" ||
                startSqlRes === "true" ||
                startSqlRes === true;
              // );
              console.log("final item : ", item);
              console.log("Final STart Result : ", result);
              // if (result) {
              //   setPollObj((prevPollObj) =>
              //     prevPollObj.map((poll) => {
              //       if (poll.cell.cellId === element.cellId) {
              //         return {
              //           ...poll,
              //           autoRefresh: true,
              //           pollInterval: poll.cell.pollInterval,
              //         };
              //       }
              //       return poll;
              //     })
              //   );
              // }
              if (result) {
                const api = await findSQL(
                  element.apiUrl,
                  element,
                  updatedGridDataTest
                );
                console.log("api ", element.apiUrl, api);
                const restData = await getRestData(api);
                element.value = restData;
              }

              // let stopSql = await findSQL(
              //   element.pollStopExpressionLogic,
              //   element,
              //   updatedGridDataTest
              // );

              // sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
              // console.log("my new sqlRes : ", sqlRes);
              // let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
              // // console.log("disabled : ", startSqlRes);
              // // item.disabled =
              // //   disabled === 1 ||
              // //   disabled === "1" ||
              // //   disabled === "true" ||
              // //   disabled === true;
              // // console.log(
              // //   "disabeled status : ",
              // let result1 =
              //   stopSqlRes === 1 ||
              //   stopSqlRes === "1" ||
              //   stopSqlRes === "true" ||
              //   stopSqlRes === true;
              // // );
              // console.log("final item : ", item);
              // if (result1) {
              //   setPollObj((prevPollObj) =>
              //     prevPollObj.map((poll) => {
              //       if (poll.cell.cellId === element.cellId)
              //         return {
              //           ...poll,
              //           autoRefresh: false,
              //         };
              //       return poll;
              //     })
              //   );
              // }
              // if (eval(startExp)) {
              //   setPollObj((prevPollObj) =>
              //     prevPollObj.map((poll) => {
              //       if (poll.cell.cellId === item.cell.cellId) {
              //         return {
              //           ...poll,
              //           autoRefresh: true,
              //           pollInterval: poll.cell.pollInterval,
              //         };
              //       }
              //       return poll;
              //     })
              //   );
              // setPollObj((prevPollObj) => ({
              //   ...prevPollObj,
              //   autoRefresh: true,
              //   refreshInterval: pollObj.cell.refreshInterval,
              //   // cell: element,
              // }));
            }
          } else {
            if (
              element.depExpressionLogic !== null &&
              element.depExpressionLogic.trim() !== ""
            ) {
              let sql = await findSQL(
                element.depExpressionLogic,
                element,
                updatedGridDataTest
              );
              console.log("New SQL : ", sql);
              if (sql) {
                if (element.fieldType === "File") {
                  let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  element.fileContent = Object.values(sqlRes)[0];
                }
                if (element.fieldType === "Dropdown") {
                  let sqlRes = await getQueryResult(sql);
                  element.dropDownFields = sqlRes;
                } else if (element.fieldType === "Number") {
                  if (element.depExpressionType === "Expression") {
                    console.log(
                      "Expression and result for Number Type : ",
                      sql,
                      " ==> Result ==> ",
                      eval(sql)
                    );
                    element.value = eval(sql);
                  } else {
                    console.log("My Sql --> is  : ", sql);
                    let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                    console.log("My Sql result --> is  : ", sql);
                    element.value = Object.values(sqlRes)[0];
                  }
                } else {
                  if (element.depExpressionType === "Expression") {
                    // let val = await findCellValue(
                    //   element.cellId,
                    //   element,
                    //   updatedGridDataTest
                    // );
                    console.log(" ==> Result ==> ", eval(sql));
                    element.value = eval(sql);
                  } else {
                    let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                    console.log("New SQL RS : ", sqlRes);
                    if (sqlRes) {
                      console.log("please debug SQL True : ", sqlRes);
                      element.value = Object.values(sqlRes)[0];
                      const updatedData = updatedGridDataTest?.map((form) => ({
                        ...form,
                        cellData: form.cellData.map((c) =>
                          c.cellId === element.cellId
                            ? { ...c, value: Object.values(sqlRes)[0] }
                            : c
                        ),
                      }));
                      setGridDataTest(updatedData);
                    } else {
                      console.log("please debug SQL : ", sqlRes);
                      element.value = "please debug SQL";
                    }
                  }
                }
              }
            }

            if (element.globalExpressionLogic) {
              // Get SQL query result
              const sql = await findSQL(
                element.globalExpressionLogic,
                element,
                updatedGridDataTest
              );
              const sqltest = await getQueryResultForGlobalCellUpdate(sql);
              console.log("sql query => ", sql, "sql result => ", sqltest);

              // Update cell values based on SQL test result
              //               const updatedData = await updatedGridDataTest.map((item) => ({
              //                 ...item,
              //                 cellData: item.cellData.map((cell) => {
              //                   if (
              //                     sqltest &&
              //                     (sqltest.hasOwnProperty(cell.cellId) ||
              //                       sqltest.hasOwnProperty(cell.aliasId))
              //                   ) {
              //                     return {
              //                       ...cell,
              //                       value: sqltest[cell.cellId] || null,
              //                     };
              //                   }
              //                   return cell;
              //                 }),
              //               }));
              // console.log("Global Data : ",updatedData)
              //               setGridDataTest(updatedData);
              updatedGridDataTest?.forEach((form) => {
                form.cellData.forEach((cell) => {
                  if (
                    sqltest &&
                    (sqltest.hasOwnProperty(cell.cellId) ||
                      sqltest.hasOwnProperty(cell.aliasId))
                  ) {
                    // If fieldType is 'File', use FileContent
                    if (
                      cell.fieldType === "File" ||
                      cell.fieldType === "Image"
                    ) {
                      cell.fileContent = sqltest[cell.cellId] || null;
                      // cell.value = sqltest[cell.cellId] || null;
                    } else {
                      cell.value = sqltest[cell.cellId] || null;
                    }
                  }
                });
              });

              console.log("Global Data :", updatedGridDataTest);
              setGridDataTest(updatedGridDataTest);

              // console.log("before calling the passive value change");
              updatedGridDataTest.forEach((item) => ({
                ...item,
                cellData: item.cellData.forEach(async (cell) => {
                  if (
                    sqltest &&
                    (sqltest.hasOwnProperty(cell.cellId) ||
                      sqltest.hasOwnProperty(cell.aliasId))
                  ) {
                    await onPassiveFieldChange(
                      // await onPassiveFieldChangeDep
                      cell,
                      updatedGridDataTest,
                      setGridDataTest,
                      pollObj,
                      setPollObj
                    );
                  }
                }),
              }));
            }

            // Handle disableExpressionLogic
            if (
              element.disableExpressionLogic &&
              element.disableExpressionLogic.trim().length > 0
            ) {
              if (element.disabledExpType === "Expression") {
                let exp = await findSQL(
                  element.disableExpressionLogic,
                  element,
                  updatedGridDataTest
                );
                let expop = eval(exp);
                element.disabled = expop === "1" || expop ? true : false;
                const updatedData = updatedGridDataTest?.map((form) => ({
                  ...form,
                  cellData: form.cellData.map((c) =>
                    c.cellId === element.cellId
                      ? { ...c, disabled: expop === "1" || expop }
                      : c
                  ),
                }));
                setGridDataTest(updatedData);
              } else {
                let disableSql = element.disableExpressionLogic.trim();
                if (disableSql.length) {
                  let sql = await findSQL(
                    element.disableExpressionLogic,
                    element,
                    updatedGridDataTest
                  );
                  console.log("Disable SQL in onDependentCellUpdate : ", sql);
                  let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                  element.disabled = disabled === 1 || disabled === "1";
                  const updatedData = updatedGridDataTest?.map((form) => ({
                    ...form,
                    cellData: form.cellData.map((c) =>
                      c.cellId === element.cellId
                        ? { ...c, disabled: disabled === 1 || disabled === "1" }
                        : c
                    ),
                  }));
                  setGridDataTest(updatedData);
                }
              }
            }

            if (element.fieldType === "Dropdown") {
              return;
            }
            // Handle dependent fields recursively
            if (element.dependentFields?.length) {
              for (const dependentItm of element.dependentFields) {
                if (
                  !dependentItm?.cellId ||
                  dependentItm.cellId === element.cellId
                )
                  continue; // skip self
                await onDepenedentCellUpdate(
                  dependentItm,
                  updatedGridDataTest,
                  setGridDataTest,
                  nextPath
                );
              }
            }
          }
        }
      }
    }
    setLoading(false);
  };

  /**
   * Handles the update of dependent fields for a given cell in the grid data.
   *
   * This function iterates over the dependent fields of the specified cell and
   * updates their values based on the provided logic. It utilizes the
   * `onDepenedentCellUpdate` function to perform the updates. The updated grid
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
  const onPassiveFieldChange = async (
    cell,
    updatedGridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj,
    path = []
  ) => {
    setLoading(true);
    console.log("Inside the passive value");
    console.log("passive value cell  : ", cell);

    // Add the current cell to the path
    // path.push(cell.cellId);

    // // Check for circular dependency by verifying if the cellId already exists in the path
    // if (path.filter((id) => id === cell.cellId).length > 1) {
    //   console.error(
    //     "Circular dependency detected! Full path:",
    //     path.join(" -> ")
    //   );
    //   alert(`Circular dependency detected! Full path: ${path.join(" -> ")}`);
    //   return; // Stop further recursion
    // }
    if (path.includes(cell.cellId)) {
      const fullPath = [...path, cell.cellId].join(" -> ");
      console.error("Circular dependency detected! Full path:", fullPath);
      setLoading(false);
      alert(`Circular dependency detected! Full path: ${fullPath}`);
      return;
    }
    const nextPath = [...path, cell.cellId];
    // if (cell.globalExpressionLogic) {
    //   // Get SQL query result
    //   const sql = await findSQL(
    //     cell.globalExpressionLogic,
    //     cell,
    //     updatedGridDataTest
    //   );
    //   const sqltest = await getQueryResultForGlobalCellUpdate(sql);
    //   console.log("sql query => ", sql, "sql result => ", sqltest);

    //   // Update cell values based on SQL test result
    //   //               const updatedData = await updatedGridDataTest.map((item) => ({
    //   //                 ...item,
    //   //                 cellData: item.cellData.map((cell) => {
    //   //                   if (
    //   //                     sqltest &&
    //   //                     (sqltest.hasOwnProperty(cell.cellId) ||
    //   //                       sqltest.hasOwnProperty(cell.aliasId))
    //   //                   ) {
    //   //                     return {
    //   //                       ...cell,
    //   //                       value: sqltest[cell.cellId] || null,
    //   //                     };
    //   //                   }
    //   //                   return cell;
    //   //                 }),
    //   //               }));
    //   // console.log("Global Data : ",updatedData)
    //   //               setGridDataTest(updatedData);
    //   updatedGridDataTest?.forEach((form) => {
    //     form.cellData.forEach((cell) => {
    //       if (
    //         sqltest &&
    //         (sqltest.hasOwnProperty(cell.cellId) ||
    //           sqltest.hasOwnProperty(cell.aliasId))
    //       ) {
    //         // If fieldType is 'File', use FileContent
    //         if (cell.fieldType === "File" || cell.fieldType === "Image") {
    //           cell.fileContent = sqltest[cell.cellId] || null;
    //           // cell.value = sqltest[cell.cellId] || null;
    //         } else {
    //           cell.value = sqltest[cell.cellId] || null;
    //         }
    //       }
    //     });
    //   });
    //   console.log("Global Data :", updatedGridDataTest);
    //   setGridDataTest(updatedGridDataTest);

    //   // console.log("before calling the passive value change");
    //   updatedGridDataTest.forEach((item) => ({
    //     ...item,
    //     cellData: item.cellData.forEach(async (cell) => {
    //       if (
    //         sqltest &&
    //         (sqltest.hasOwnProperty(cell.cellId) ||
    //           sqltest.hasOwnProperty(cell.aliasId))
    //       ) {
    //         await onPassiveFieldChange(
    //           // await onPassiveFieldChangeDep
    //           cell,
    //           updatedGridDataTest,
    //           setGridDataTest,
    //           pollObj,
    //           setPollObj
    //         );
    //       }
    //     }),
    //   }));
    // }
    // console.log("I am Here ");
    if (cell.globalExpressionLogic) {
      const sql = await findSQL(
        cell.globalExpressionLogic,
        cell,
        updatedGridDataTest
      );
      const sqltest = await getQueryResultForGlobalCellUpdate(sql);
      console.log("sql query => ", sql, "sql result => ", sqltest);

      // Update affected cells immutably and collect only changed cells to propagate
      const changedCells = [];
      updatedGridDataTest.forEach((form) => {
        form.cellData.forEach((c) => {
          if (
            sqltest &&
            (Object.prototype.hasOwnProperty.call(sqltest, c.cellId) ||
              Object.prototype.hasOwnProperty.call(sqltest, c.aliasId))
          ) {
            const nextVal = sqltest[c.cellId] ?? sqltest[c.aliasId] ?? null;

            if (c.fieldType === "File" || c.fieldType === "Image") {
              if (c.fileContent !== nextVal) {
                c.fileContent = nextVal;
                changedCells.push(c);
              }
            } else {
              if (c.value !== nextVal) {
                c.value = nextVal;
                changedCells.push(c);
              }
            }
          }
        });
      });

      // Trigger a state update (consider cloning to ensure React re-renders)
      setGridDataTest(
        updatedGridDataTest.map((f) => ({
          ...f,
          cellData: f.cellData.map((c) => ({ ...c })),
        }))
      );

      // Recurse only for cells that actually changed and are not the same as the current cell
      for (const c of changedCells) {
        if (c.cellId === cell.cellId) continue; // prevent immediate self-loop
        await onPassiveFieldChange(
          c,
          updatedGridDataTest,
          setGridDataTest,
          pollObj,
          setPollObj,
          nextPath
        );
      }
    }

    // Recurse only for cells that actually changed and are not the same as the current cell
    // if (cell.dependentFields) {
    //   console.log("I am Here 1 ");
    //   for (const itm of cell.dependentFields) {
    //     await onDepenedentCellUpdate(
    //       itm,
    //       updatedGridDataTest,
    //       setGridDataTest,
    //       [...path] // Pass the updated path with current cellId
    //     );
    //   }
    // }
    if (cell.dependentFields?.length) {
      for (const itm of cell.dependentFields) {
        if (!itm?.cellId || itm.cellId === cell.cellId) continue; // skip self
        await onDepenedentCellUpdate(
          itm,
          updatedGridDataTest,
          setGridDataTest,
          nextPath
        );
      }
    }
    setLoading(false);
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
          await onDepenedentCellUpdate(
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
    console.log("elemrnt for button click : ", elem);

    // let newErrors = {};

    // // Check for required fields (including file uploads)
    // gridDataTest.forEach((row) => {
    //   row.cellData.forEach((cell) => {
    //     if (cell.requiredfield) {
    //       // Check for non-file fields
    //       if (
    //         cell.fieldType !== "File" &&
    //         (cell.value === "" ||
    //           cell.value === null ||
    //           cell.value === undefined)
    //       ) {
    //         newErrors[cell.cellId] = "This field cannot be empty"; // Set error message
    //       }

    //       // Check for file upload fields
    //       if (
    //         cell.fieldType === "File" &&
    //         (!cell.fileContent || cell.fileContent.length === 0)
    //       ) {
    //         newErrors[cell.cellId] = "A file must be uploaded"; // Set error message for file
    //       }
    //     }
    //   });
    // });

    // // If errors exist, set the error state to highlight the fields
    // if (Object.keys(newErrors).length > 0) {
    //   console.log("New Error : ", newErrors);
    //   setErrors(newErrors); // Update errors state to trigger re-render
    //   setRemarkDiag(false);
    //   setsnackbarSeverity("error"); // Set snackbar severity to "error"
    //   setSnackbarText("Please fill the required fields or upload a file"); // Set snackbar message
    //   setSnackbarOpen(true);
    //   return;
    // }

    if (elem.buttonLogic) {
      setLoading(true);
      const sql = await findSQL(elem.buttonLogic, elem, gridDataTest);
      console.log("sql query for button click : ", sql);
      if (elem.buttonType === "SQL") {
        console.log("Sql for button : ", sql);
        const sqltest = await getQueryResultForGlobalCellUpdate(sql);
        console.log("my sqlTest : ", sqltest);
        let updatedGridDataTest;
        if (sqltest) {
          updatedGridDataTest = gridDataTest.map((item) => ({
            ...item,
            cellData: item.cellData.map((cell) => {
              // Find the key in sqltest (cellId or aliasId)
              let key = null;
              if (sqltest.hasOwnProperty(cell.cellId)) {
                key = cell.cellId;
              } else if (sqltest.hasOwnProperty(cell.aliasId)) {
                key = cell.aliasId;
              }

              if (key !== null) {
                // Prepare the updated cell
                let updatedCell = {
                  ...cell,
                  value: sqltest[key], // This will set null if value is null
                };

                // If fieldType is 'File', also set fileContent
                if (cell.fieldType === "File" || cell.fieldType === "Image") {
                  updatedCell.fileContent = sqltest[key];
                }

                return updatedCell;
              }

              // If no matching key, return cell as is
              return cell;
            }),
          }));

          console.log(
            "Button latest updatedGridDataTest : ",
            updatedGridDataTest
          );
          await setGridDataTest(updatedGridDataTest);

          await gridDataTest.forEach((item) => ({
            ...item,
            cellData: item.cellData.forEach(async (cell) => {
              if (
                sqltest.hasOwnProperty(cell.cellId) ||
                sqltest.hasOwnProperty(cell.aliasId)
              ) {
                await onPassiveFieldChange(
                  cell,
                  updatedGridDataTest,
                  setGridDataTest,
                  pollObj,
                  setPollObj
                );
              }
            }),
          }));

          // comment by Ashok
          // pollObj.forEach(async (item, index) => {
          //   if (item.cell && item.cell.pollStartExpType === "Expression") {
          //     let startExp = await findSQL(
          //       item.cell.pollStartExpressionLogic,
          //       item.cell,
          //       updatedGridDataTest
          //     );
          //     let stopExp = await findSQL(
          //       item.cell.pollStopExpressionLogic,
          //       item.cell,
          //       updatedGridDataTest
          //     );

          //     if (eval(startExp)) {
          //       console.log("exppollstart", eval(startExp), startExp);
          //       setPollObj((prevPollObj) =>
          //         prevPollObj.map((poll) => {
          //           if (poll.cell.cellId === item.cell.cellId) {
          //             return {
          //               ...poll,
          //               autoRefresh: true,
          //               pollInterval: poll.cell.pollInterval,
          //             };
          //           }
          //           return poll;
          //         })
          //       );
          //       // setPollObj((prevPollObj) => ({
          //       //   ...prevPollObj,
          //       //   autoRefresh: true,
          //       //   refreshInterval: pollObj.cell.refreshInterval,
          //       //   // cell: element,
          //       // }));
          //     }

          //     if (eval(stopExp)) {
          //       console.log("exppollstop", eval(stopExp), stopExp);
          //       setPollObj((prevPollObj) =>
          //         prevPollObj.map((poll) => {
          //           if (poll.cell.cellId === item.cell.cellId) {
          //             return {
          //               ...poll,
          //               autoRefresh: false,
          //             };
          //           }
          //           return poll;
          //         })
          //       );
          //       // setPollObj((prevPollObj) => ({
          //       //   ...prevPollObj,
          //       //   autoRefresh: false,
          //       //   // refreshInterval: pollObj.cell.refreshInterval,
          //       //   // cell: element,
          //       // }));
          //     }
          //   }
          // });

          //Added By Ashok
          pollObj.forEach(async (item, index) => {
            console.log("first cell poll : ", item.cell);
            if (item.cell && item.cell.pollStartExpType === "Expression") {
              let startExp = await findSQL(
                item.cell.pollStartExpressionLogic,
                item.cell,
                updatedGridDataTest
              );
              console.log(
                "My Start In Text Change Exp : ",
                startExp,
                " -->  ",
                eval(startExp)
              );

              let stopExp = await findSQL(
                item.cell.pollStopExpressionLogic,
                item.cell,
                updatedGridDataTest
              );

              if (eval(startExp)) {
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId) {
                      return {
                        ...poll,
                        autoRefresh: true,
                        pollInterval: poll.cell.pollInterval,
                      };
                    }
                    return poll;
                  })
                );
                // setPollObj((prevPollObj) => ({
                //   ...prevPollObj,
                //   autoRefresh: true,
                //   refreshInterval: pollObj.cell.refreshInterval,
                //   // cell: element,
                // }));
              }

              if (eval(stopExp)) {
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId)
                      return {
                        ...poll,
                        autoRefresh: false,
                      };
                    return poll;
                  })
                );
              }
            }

            if (item.cell && item.cell.pollStartExpType === "SQL") {
              let startSql = await findSQL(
                item.cell.pollStartExpressionLogic,
                item.cell,
                updatedGridDataTest
              );
              console.log("My Start In Text Change SQL : ", startSql);

              console.log("outer final sql is : ", startSql);
              let sqlRes = "";
              sqlRes = await getQueryResultForGlobalCellUpdate(startSql);
              console.log("my new sqlRes : ", sqlRes);
              let startSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
              // console.log("disabled : ", startSqlRes);
              // item.disabled =
              //   disabled === 1 ||
              //   disabled === "1" ||
              //   disabled === "true" ||
              //   disabled === true;
              // console.log(
              //   "disabeled status : ",

              let result =
                startSqlRes === 1 ||
                startSqlRes === "1" ||
                startSqlRes === "true" ||
                startSqlRes === true;
              // );
              console.log("final item : ", item);
              if (result) {
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId) {
                      return {
                        ...poll,
                        autoRefresh: true,
                        pollInterval: poll.cell.pollInterval,
                      };
                    }
                    return poll;
                  })
                );
              }

              let stopSql = await findSQL(
                item.cell.pollStopExpressionLogic,
                item.cell,
                updatedGridDataTest
              );

              sqlRes = await getQueryResultForGlobalCellUpdate(stopSql);
              console.log("my new sqlRes : ", sqlRes);
              let stopSqlRes = sqlRes ? Object.values(sqlRes)[0] : 0;
              // console.log("disabled : ", startSqlRes);
              // item.disabled =
              //   disabled === 1 ||
              //   disabled === "1" ||
              //   disabled === "true" ||
              //   disabled === true;
              // console.log(
              //   "disabeled status : ",
              let result1 =
                stopSqlRes === 1 ||
                stopSqlRes === "1" ||
                stopSqlRes === "true" ||
                stopSqlRes === true;
              // );
              console.log("final item : ", item);
              if (result1) {
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId)
                      return {
                        ...poll,
                        autoRefresh: false,
                      };
                    return poll;
                  })
                );
              }
              // if (eval(startExp)) {
              //   setPollObj((prevPollObj) =>
              //     prevPollObj.map((poll) => {
              //       if (poll.cell.cellId === item.cell.cellId) {
              //         return {
              //           ...poll,
              //           autoRefresh: true,
              //           pollInterval: poll.cell.pollInterval,
              //         };
              //       }
              //       return poll;
              //     })
              //   );
              // setPollObj((prevPollObj) => ({
              //   ...prevPollObj,
              //   autoRefresh: true,
              //   refreshInterval: pollObj.cell.refreshInterval,
              //   // cell: element,
              // }));
            }
          });
        }
        setLoading(false);
      } else if (elem.buttonType === "Expression") {
        setLoading(true);
        let cellValue = eval(sql);
        let updatedGridDataTest = gridDataTest.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (cell.dependentFields) {
              cell.dependentFields.forEach((dependentField) => {
                if (dependentField.cellId === elem.cellId) {
                  cell = { ...cell, value: cellValue };
                }
              });
            }
            return cell;
          }),
        }));

        setGridDataTest(updatedGridDataTest);

        // let updatedGridDataTest = gridDataTest.map((item) => ({
        //   ...item,
        //   cellData: item.cellData.map((cell) => {
        //     if (cell.dependentFields) {
        //       cell.dependentFields.map((arr) => {
        //         if (arr.cellId === elem.cellId) {
        //           cell.value = cellValue;
        //         }
        //         return arr;
        //       });
        //     }
        //     return cell;
        //   }),
        // }));
        setLoading(false);
      }
    }

    if (elem.buttonType === "Rest API") {
      setLoading(true);
      if (elem.apiUrl) {
        console.log("Element in condition:", elem);
        let sqltest = null;
        let updatedGridDataTest;
        const api = await findSQL(elem.apiUrl, elem, gridDataTest);
        console.log(
          "API URL for global cell:",
          api.replace(/'([^']*)'/g, "$1")
        );
        if (api) sqltest = await getRestData(api.replace(/'([^']*)'/g, "$1"));
        console.log("API response:", sqltest);

        if (sqltest) {
          updatedGridDataTest = gridDataTest.map((item) => ({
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
          // console.log(first)
          await setGridDataTest(updatedGridDataTest);

          await gridDataTest.forEach((item) => ({
            ...item,
            cellData: item.cellData.forEach(async (cell) => {
              if (
                sqltest.hasOwnProperty(cell.cellId) ||
                sqltest.hasOwnProperty(cell.aliasId)
              ) {
                await onPassiveFieldChange(
                  cell,
                  updatedGridDataTest,
                  setGridDataTest,
                  pollObj,
                  setPollObj
                );
              }
            }),
          }));

          pollObj.forEach(async (item, index) => {
            if (item.cell && item.cell.pollStartExpType === "Expression") {
              let startExp = await findSQL(
                item.cell.pollStartExpressionLogic,
                item.cell,
                updatedGridDataTest
              );
              let stopExp = await findSQL(
                item.cell.pollStopExpressionLogic,
                item.cell,
                updatedGridDataTest
              );

              if (eval(startExp)) {
                console.log("exppollstart", eval(startExp), startExp);
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId) {
                      return {
                        ...poll,
                        autoRefresh: true,
                        pollInterval: poll.cell.pollInterval,
                      };
                    }
                    return poll;
                  })
                );
                // setPollObj((prevPollObj) => ({
                //   ...prevPollObj,
                //   autoRefresh: true,
                //   refreshInterval: pollObj.cell.refreshInterval,
                //   // cell: element,
                // }));
              }

              if (eval(stopExp)) {
                console.log("exppollstop", eval(stopExp), stopExp);
                setPollObj((prevPollObj) =>
                  prevPollObj.map((poll) => {
                    if (poll.cell.cellId === item.cell.cellId) {
                      return {
                        ...poll,
                        autoRefresh: false,
                      };
                    }
                    return poll;
                  })
                );
                // setPollObj((prevPollObj) => ({
                //   ...prevPollObj,
                //   autoRefresh: false,
                //   // refreshInterval: pollObj.cell.refreshInterval,
                //   // cell: element,
                // }));
              }
            }
          });
        }

        // gridDataTest.forEach((item) => {
        //   item.cellData.forEach((element) => {
        //     // console.log("cell testing : ", cell);
        //     // cell.aliasId = "Ashok";
        //     if (restDataForApi) {
        //       if (restDataForApi[element.cellId]) {
        //         // return {
        //         //   ...cell,
        //         //   value: restData[cell.cellId], // Set the value to the corresponding value from restData
        //         // };
        //         console.log("element present in api : ", element);
        //         element.aliasId = restDataForApi[element.cellId];
        //         element.value = restDataForApi[element.cellId];
        //       }
        //     }
        //   });
        // });
      }
      // const updatedData = updatedGridDataTest?.map((form) => ({
      //   ...form,
      //   cellData: form.cellData.map((cell) => {
      //     if (restDataForApi && restDataForApi[cell.cellId]) {
      //       console.log("Element present in API:", cell);
      //       return {
      //         ...cell,
      //         aliasId: restDataForApi[cell.cellId], // Update aliasId
      //         value: restDataForApi[cell.cellId], // Update value
      //       };
      //     }
      //     return cell; // Return the cell unchanged if no match is found
      //   }),
      // }));
      // console.log("my gridDatates for test : ", updatedData);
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
        setLoading(true);
        extendTokenExpiration();
        let data = [];
        if (logData) {
          data = JSON.parse(JSON.stringify(logData));
        } else {
          data = await getAllCellInfoByFormNameAndVersion(
            formName,
            versionNumber
          );
        }
        if (data) {
          //
          console.log("Logbook Final Data : ", data);
          const maxCol = Math.max(
            ...data?.flatMap((item) => item.cellData.map((cell) => cell.colNum))
          );

          // console.log("maxCol", maxCol);

          const rows = data?.length;
          const cols = maxCol;
          // let arr = Array.from({ length: rows }, () => new Array(cols).fill(0));
          // console.table(arr);

          /**
           * Fills the given 2D array with a value of 1 at the positions
           * corresponding to the cell's row and column span.
           *
           * @param {number} corX - The starting row index in the 2D array.
           * @param {number} corY - The starting column index in the 2D array.
           * @param {Object} cell - The cell object containing the row and column span.
           */
          // function arrayFilling(corX, corY, cell) {
          //   for (let k = 0; k < cell.rowSpan; k++) {
          //     if (corX + k >= arr.length) return;
          //     for (let l = 0; l < cell.colSpan; l++) {
          //       //  if(arr.length<corX + k)
          //       arr[corX + k][corY + l] = 1;
          //     }

          //     // console.log("+++++++");
          //   }
          // }

          // data?.forEach((i) => {
          //   i.cellData?.forEach((j) => {
          //     const numbers = j.cellId.match(/\d+/g).map(Number);
          //     let corX = numbers[0] - 1;
          //     let corY = numbers[1] - 1;
          //     // console.log(corX, corY);
          //     arrayFilling(corX, corY, j);
          //   });
          //   // console.log("+++++++");
          //   // console.log(indexI);
          // });

          // console.table(arr);

          // for (let i = 0; i < arr.length; i++) {
          //   for (let j = 0; j < arr[i].length; j++) {
          //     if (arr[i][j] === 0) {
          //       const obj = {
          //         cellId: `_${i + 1}_${j + 1}`,
          //         aliasId: " ",
          //         colSpan: arr[i].length - j,
          //         rowSpan: 1,
          //         value: null,
          //         fieldType: "Text",
          //         // drpItems: [],
          //         dropDownFields: [],
          //         // selDropItem: null,
          //         date: "",
          //         datepattern: "",
          //         // numVal: 0,
          //         minVal: -999,
          //         maxVal: 999,
          //         decimalPoints: 2,
          //         // index: 0,
          //         editable: false,
          //         // dbColName: null,
          //         dependent: false,
          //         dependentFields: [],
          //         // depSql: "",
          //         depExpressionLogic: "",
          //         // currentCursorPosition: 0,
          //         // currentCursorComponent: null,
          //         // imagePath: null,
          //         imgHeight: 30,
          //         imgWidth: 30,
          //         cellCSS: "text-align:center;",
          //         // saveSql: "",
          //         // tickVal: false,
          //         requiredfield: false,
          //         // isexpression: false,
          //         disableExpression: "",
          //         disableExpressionLogic: "",
          //         disabled: false,
          //         disabledExpType: false,
          //         // cellUpdateQuery: null,
          //         // pollable: false,
          //         pollInterval: 0,
          //         // stopPolling: false,
          //         pollStartExpType: false,
          //         pollStartExpressionLogic: "",
          //         pollStartExpression: null,
          //         pollStopExpType: false,
          //         pollStopExpressionLogic: "",
          //         pollStopExpression: null,
          //         // refreshStarted: false,
          //         apiMethod: null,
          //         apiUrl: null,
          //         apiBody: null,
          //         // validJSON: false,
          //         // checked: false,
          //         // toggleBtn: false,
          //         // globalTextArea: "",
          //         // logicField: null,
          //         expressionType: false,
          //         depExpressionType: "",
          //         // updateStr: null,
          //         // done: false,
          //         // componentCss: null,
          //         // ajaxUpdateStr: "",
          //         autoRefresh: false,
          //         // refreshInterval: 0,
          //         // versionNumber: 0,
          //         // expressionField: false,
          //         rowNum: i + 1,
          //         colNum: -1,
          //         buttonIcon: null,
          //         buttonKeyValue: null,
          //         // buttonArguments: "",
          //         buttonLogic: null,
          //         buttonClassName: null,
          //         buttonType: null,
          //         // globalSql: null,
          //         // dropDownFields: [],
          //         // numDecimalPoint: 2,
          //         // cellCss:
          //         //   "text-align:center;background: #530f67; color:white; font-weight:bold;",
          //         // colsSpan: arr[i].length - j,
          //         // disabledExpType: false,
          //         // requiredField: false,
          //         // datePattern: "dd/MM/yyyy",
          //         // updateQuery: null,
          //         // tickValue: false,
          //         // cellDropItem: null,
          //         globalExpressionLogic: "",
          //         fileContent: "",
          //       };
          //       data[i]?.cellData.push(obj);
          //       break;
          //     }
          //   }
          // }

          const transactData = await getAllTransactions(
            jobId,
            activityId,
            formName,
            versionNumber
          );

          const transactionDataCheck =
            transactData?.length > 0
              ? transactData[transactData.length - 1]
              : {};
          console.log("dataCheck => ", transactionDataCheck);
          const attachmentTransactionData = await getAttachmentsByTransactionId(
            transactionDataCheck?.transactionId
          );

          setTransactionData(transactionDataCheck);

          console.log("Current Form Details : ", data, formName, versionNumber);
          // Create an array of promises
          let restData = null;
          console.log("My data in useEffect : ", data);
          // setGridDataTest(data);
          if (data) {
            const promises = data?.map(async (item) => {
              await Promise.all(
                item.cellData.map(async (element) => {
                  console.log("Element in useEffect : ", element);
                  if (
                    element.dependent ||
                    element.dependentFields ||
                    (element.depExpressionLogic !== null &&
                      element.depExpressionLogic?.trim() !== "") ||
                    element.disableExpressionLogic !== ""
                  ) {
                    console.log("I am In", element);
                    if (element.fieldType !== "API") {
                      // console.log("element.depSql", element.depSql);
                      let sql = await findSQL(
                        element.depExpressionLogic,
                        element,
                        data
                      );
                      if (sql) {
                        if (
                          element.fieldType === "Image" ||
                          element.fieldType === "File"
                        ) {
                          let sqlRes = await getQueryResultForGlobalCellUpdate(
                            sql
                          );
                          element.fileContent = Object.values(sqlRes)[0];
                        }
                        if (element.fieldType === "File") {
                          let sqlRes = await getQueryResultForGlobalCellUpdate(
                            sql
                          );
                          element.fileContent = Object.values(sqlRes)[0];
                        }
                        if (element.fieldType === "Dropdown") {
                          // console.log("cellId", element.cellId);
                          // console.log("dependent", element.dependent);
                          // console.log("element.depSql", element.depSql);
                          let sqlRes = await getQueryResult(sql);
                          element.dropDownFields = sqlRes;
                          console.log("sqlRes test", sqlRes);
                        } else if (element.fieldType === "Number") {
                          if (element.depExpressionType === "Expression") {
                            console.log(
                              "Expression and result for Number Type : ",
                              sql,
                              " ==> Result ==> ",
                              eval(sql)
                            );
                            element.value = eval(sql);
                          } else {
                            let sqlRes =
                              await getQueryResultForGlobalCellUpdate(sql);
                            element.value = Object.values(sqlRes)[0];
                          }
                          // element.value = "45";
                          // if (sqlRes.length > 0) {
                          //   element.setNumVal(parseFloat(element.value));
                          // } else {
                          //   element.setNumVal(0.0);
                          // }
                        } else {
                          if (element.depExpressionType === "Expression") {
                            // console.log("element", element);
                            // change the logic later.
                            // if (
                            //   element.depExpressionLogic.startsWith("{{lv_")
                            // ) {
                            //   element.value = sql.replaceAll("'", "");
                            // } else {
                            // let val = await findCellValue(
                            //   element.cellId,
                            //   element,
                            //   data // gridDataTest, data
                            // );
                            console.log(sql, " Result Val : ", eval(sql));
                            element.value = eval(sql);
                            // }
                          } else {
                            let sqlRes =
                              await getQueryResultForGlobalCellUpdate(sql);
                            console.log("sqlT", sql);
                            console.log("sqlResT", sqlRes);
                            if (sqlRes) {
                              element.value = Object.values(sqlRes)[0];
                            } else {
                              const errorObj = {
                                id: element.cellId, // Auto-increment ID
                                value: `${element.cellId} : @error in expression or logic`, // Example value
                              };

                              // Update the state with the new object appended
                              setsqlErrorList((prevArr) =>
                                Array.isArray(prevArr)
                                  ? [...prevArr, errorObj]
                                  : [errorObj]
                              );

                              element.value = "@error";
                            }
                            // console.log(
                            //   "Object.values(sqlRes)[0]",
                            //   Object.values(sqlRes)[0]
                            // );
                          }
                        }
                      }
                    } else {
                      if (
                        element.fieldType === "API" &&
                        element.autoRefresh === false
                      ) {
                        const api = await findSQL(
                          element.apiUrl,
                          element,
                          data
                        );
                        console.log("api ", element.apiUrl, api);
                        const restData = await getRestData(api);
                        // const restData = await getRestData(
                        //   "http://localhost:8080/api/randomdata"
                        // );
                        element.value = restData;
                      }

                      //comment by Ashok
                      // if (element.pollStartExpType === "Expression") {
                      //   const apiStartExp = await findSQL(
                      //     element.pollStartExpressionLogic,
                      //     element,
                      //     data
                      //   );
                      //   console.log("My apiStartExp : ", apiStartExp);
                      //   // console.log("My Statement : ", eval(apiStartExp));
                      //   if (eval(apiStartExp)) {
                      //     const api = await findSQL(
                      //       element.apiUrl,
                      //       element,
                      //       data
                      //     );
                      //     console.log("api ", element.apiUrl, api);
                      //     const restData = await getRestData(api);
                      //     // const restData = await getRestData(
                      //     //   "http://localhost:8080/api/randomdata"
                      //     // );
                      //     element.value = restData;
                      //   }
                      //   //else part added by the ASHOK
                      //   // console.log("My API ELEMENT : ", element);
                      //   // if (element.autoRefresh === false && element.apiUrl) {
                      //   //   const api = await findSQL(element.apiUrl, element, data);
                      //   //   console.log("api ", element.apiUrl, api);
                      //   //   const restData = await getRestData(api);
                      //   //   // const restData = await getRestData(
                      //   //   //   "http://localhost:8080/api/randomdata"
                      //   //   // );
                      //   //   element.value = restData;
                      //   // }
                      // }
                    }
                    console.log("element in transaction : ", element);
                    if (
                      element.disableExpressionLogic &&
                      element.disableExpressionLogic.trim().length > 0
                    ) {
                      if (element.disabledExpType === "Expression") {
                        console.log("disabledExpType Test", element.cellId);
                        let exp = await findSQL(
                          element.disableExpressionLogic,
                          element,
                          data
                        );
                        let expop = eval(exp);
                        // console.log("element.disabled", element.disabled);
                        element.disabled = expop ? true : false;
                      } else {
                        let disableSql = element.disableExpressionLogic.trim();
                        console.log("disableSQL Test", element);
                        console.log(
                          "disableSQL ",
                          element.disableExpressionLogic
                        );
                        if (disableSql.length) {
                          let sql = await findSQL(
                            element.disableExpressionLogic,
                            element,
                            data
                          );
                          console.log("disbale sql : ", sql);
                          let sqlRes = await getQueryResultForGlobalCellUpdate(
                            sql
                          );
                          console.log("disable sqlRes : ", sqlRes);
                          let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                          element.disabled =
                            disabled === 1 ||
                            disabled === "1" ||
                            disabled === "true" ||
                            // disabled === "" ||
                            disabled === true;
                          console.log("final disable status : ", disabled);
                        }
                      }
                    }
                    //code for poll Start
                    if (element.autoRefresh) {
                      // comment by Ashok
                      if (element.pollStartExpType === "Expression") {
                        const apiStartExp = await findSQL(
                          element.pollStartExpressionLogic,
                          element,
                          data
                        );
                        console.log("My apiStartExp : ", apiStartExp);
                        // console.log("My Statement : ", eval(apiStartExp));
                        // if (eval(apiStartExp)) {
                        //   const api = await findSQL(
                        //     element.apiUrl,
                        //     element,
                        //     data
                        //   );
                        //   console.log("api ", element.apiUrl, api);
                        //   const restData = await getRestData(api);
                        //   // const restData = await getRestData(
                        //   //   "http://localhost:8080/api/randomdata"
                        //   // );
                        //   element.value = restData;
                        // }
                        //else part added by the ASHOK
                        // console.log("My API ELEMENT : ", element);
                        // if (element.autoRefresh === false && element.apiUrl) {
                        //   const api = await findSQL(element.apiUrl, element, data);
                        //   console.log("api ", element.apiUrl, api);
                        //   const restData = await getRestData(api);
                        //   // const restData = await getRestData(
                        //   //   "http://localhost:8080/api/randomdata"
                        //   // );
                        //   element.value = restData;
                        // }
                        const expRes = eval(apiStartExp);

                        let newPollObj =
                          // element.pollStartExpType === "Expression" ||
                          // element.pollStartExpType === "SQL"
                          expRes
                            ? {
                                autoRefresh: true,
                                pollInterval: element.pollInterval,
                                cell: element,
                              }
                            : {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              };
                        setPollObj((prevPollObj) => [
                          ...prevPollObj,
                          newPollObj,
                        ]);
                        // setPollObj((prevPollObj) => ({
                        //   ...prevPollObj,
                        //   // autoRefresh: true,
                        //   // refreshInterval: element.refreshInterval,
                        //   cell: element,
                        // }));
                      } else {
                        const apiStartSql = await findSQL(
                          element.pollStartExpressionLogic,
                          element,
                          data
                        );
                        let sqlRes = await getQueryResultForGlobalCellUpdate(
                          apiStartSql
                        );

                        let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                        const sqlStartRes =
                          disabled === 1 ||
                          disabled === "1" ||
                          disabled === "true" ||
                          // disabled === "" ||
                          disabled === true;

                        let newPollObj =
                          // element.pollStartExpType === "Expression" ||
                          // element.pollStartExpType === "SQL"
                          sqlStartRes
                            ? {
                                autoRefresh: true,
                                pollInterval: element.pollInterval,
                                cell: element,
                              }
                            : {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              };
                        setPollObj((prevPollObj) => [
                          ...prevPollObj,
                          newPollObj,
                        ]);
                      }

                      //code for api poll Stop

                      if (element.pollStartExpType === "Expression") {
                        const apiStopExp = await findSQL(
                          element.pollStartExpressionLogic,
                          element,
                          data
                        );
                        console.log("My apiStopExp : ", apiStopExp);

                        const expRes = eval(apiStopExp);

                        let newPollObj =
                          // element.pollStartExpType === "Expression" ||
                          // element.pollStartExpType === "SQL"
                          expRes
                            ? //     autoRefresh: true,
                              //     pollInterval: element.pollInterval,
                              //     cell: element,
                              //   }
                              {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              }
                            : {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              };
                        setPollObj((prevPollObj) => [
                          ...prevPollObj,
                          newPollObj,
                        ]);
                      } else {
                        const apiStopSql = await findSQL(
                          element.pollStartExpressionLogic,
                          element,
                          data
                        );
                        let sqlRes = await getQueryResultForGlobalCellUpdate(
                          apiStopSql
                        );

                        let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                        const sqlStopRes =
                          disabled === 1 ||
                          disabled === "1" ||
                          disabled === "true" ||
                          // disabled === "" ||
                          disabled === true;

                        let newPollObj =
                          // element.pollStartExpType === "Expression" ||
                          // element.pollStartExpType === "SQL"
                          sqlStopRes
                            ? // {
                              //     autoRefresh: true,
                              //     pollInterval: element.pollInterval,
                              //     cell: element,
                              //   }
                              {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              }
                            : {
                                autoRefresh: false,
                                pollInterval: null,
                                cell: element,
                              };
                        setPollObj((prevPollObj) => [
                          ...prevPollObj,
                          newPollObj,
                        ]);
                      }
                    }
                  }

                  if (element.globalCellExpType !== "SQL" && element.apiUrl) {
                    console.log("Element in condition:", element);

                    const api = await findSQL(
                      element.apiUrl,
                      element,
                      gridDataTest
                    );
                    console.log("API URL for global cell:", api);
                    if (api) restData = await getRestData(api);
                    console.log("API response:", restData);
                    // if(restData){

                    // }
                    // console.log("each cell Id : ", element.cellId);
                    // console.log("cehcking : ", restData[element.cellId]);

                    // if (restData[element.cellId]) {
                    //   console.log("Element present in API:", element);
                    //   element.aliasId = restData[element.cellId];
                    // }
                  }
                  // console.log("hdhf hgfhdgf jhfhgdf",element.dependentFields);
                  if (element.dependentFields !== null) {
                    console.log("true");
                    if (element.dependentFields?.length !== 0) {
                      console.log("dependent Present in useEffect");

                      const responses = await Promise.all(
                        element.dependentFields.map(
                          async (itm) =>
                            await onDepenedentCellUpdate(
                              itm,
                              data,
                              setGridDataTest
                            )
                        )
                      );

                      console.log("Final Call ended !");
                      //
                    }
                  }
                })
              );
            });

            // // Wait for all promises to complete before updating state
            await Promise.all(promises);

            console.log("Suraj");

            // for (const item of data) {
            //   for (const element of item.cellData) {
            //     if (element.depSql !== "" && element.depSql !== null) {
            //       let res = await getQueryResult(element.depSql);
            //       element.drpItems = res;
            //     }
            //   }
            // }

            // if (Object.keys(transactionDataCheck).length !== 0) {
            //   console.log("transactionDataCheck => ", transactionDataCheck);
            //   console.log("transactionDataCheck file : ",attachmentTransactionData)
            //   data = data.map((item) => ({
            //     ...item,
            //     cellData: item.cellData.map((cell) => {
            //       if (
            //         transactionDataCheck.logbookData.hasOwnProperty(cell.cellId)
            //       ) {
            //         if (
            //           transactionDataCheck.logbookData[cell.cellId].value !==
            //             null ||
            //           transactionDataCheck.logbookData[cell.cellId].disabled
            //         ) {
            //           // console.log("transaction data cell Id => ", cell.cellId);
            //           return {
            //             ...cell,
            //             value:
            //               transactionDataCheck.logbookData[cell.cellId].value,
            //             disabled:
            //               transactionDataCheck.logbookData[cell.cellId]
            //                 .disabled,
            //           };
            //         }
            //       }
            //       return cell;
            //     }),
            //   }));
            // }
            console.log("Data for the gridDataTest1 => ", data);
            if (Object.keys(transactionDataCheck).length !== 0) {
              console.log("transactionDataCheck => ", transactionDataCheck);

              data = data.map((item) => ({
                ...item,
                cellData: item.cellData.map((cell) => {
                  if (
                    transactionDataCheck.logbookData.hasOwnProperty(cell.cellId)
                  ) {
                    const logbookCell =
                      transactionDataCheck.logbookData[cell.cellId];

                    if (logbookCell.value === "Blob_File") {
                      // Find the matching attachment for the cellId
                      const attachment = attachmentTransactionData.find(
                        (attachment) => attachment.cellId === cell.cellId
                      );

                      if (attachment) {
                        // Replace value with the fileContent (pdf, photo, etc.)
                        return {
                          ...cell,
                          fileContent: attachment.fileContent,
                          imagePath: attachment.fileName,
                          disabled: logbookCell.disabled,
                        };
                      }
                    }

                    if (logbookCell.value !== null || logbookCell.disabled) {
                      // If the value is not 'Blob_File', update normally
                      return {
                        ...cell,
                        value: logbookCell.value,
                        disabled: logbookCell.disabled,
                      };
                    }
                  }
                  return cell;
                }),
              }));
            }

            // data.forEach((item) => {
            //   item.cellData.forEach((cell) => {
            //     if (transactionData.jsonInfo.hasOwnProperty(cell.cellId)) {
            //       if (transactionData.jsonInfo[cell.cellId].value) {
            //         console.log(transactionData.jsonInfo[cell.cellId].value);
            //       }
            //     }
            //   });
            // });

            // data.forEach((item) => {
            //   item.cellData.forEach((element) => {
            //     // console.log("cell testing : ", cell);
            //     // cell.aliasId = "Ashok";
            //     if (restData) {
            //       if (restData[element.cellId]) {
            //         // return {
            //         //   ...cell,
            //         //   value: restData[cell.cellId], // Set the value to the corresponding value from restData
            //         // };
            //         console.log("element present in api : ", element);
            //         // element.aliasId = restData[element.cellId];
            //         element.value = restData[element.cellId];
            //       }
            //     }
            //   });
            // });

            console.log("Data for the gridDataTest => ", data);
            // dependentCallsFromUseEffect(data);

            setGridDataTest(data);

            // setGridDataCopy(data);
            // const maxCol = Math.max(
            //   ...data.map((item) =>
            //     item.cellData.reduce((sum, cell) => sum + cell.colSpan, 0)
            //   )
            // );
            setColTot(() => maxCol);
            // setColTot(() =>
            //   data[0].cellData.reduce((sum, elem) => sum + elem.colSpan, 0)
            // );
            fillCell(data);
            // console.log("Finished Calling");
          }
        } else {
          console.log("Logbook not found ! ");
        }
      } catch {
      } finally {
        // debugger;
        console.log("Final  block reached");
        setLoading(false);
      }
    }
    console.log("Transaction Data : ", transactionData);

    fetchData();
  }, []);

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
                await onDepenedentCellUpdate(itm, data, setGridDataTest)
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

  console.log(gridDataTest);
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

  const handleFileUpload = async (
    byteArray,
    file,
    elem,
    gridDataTest,
    setGridDataTest
  ) => {
    console.log("Elem in handleFileUpload : ", elem);
    const updatedGridDataTest = gridDataTest.map((item) => ({
      ...item,
      cellData: item.cellData.map((cell) => {
        if (cell.cellId === elem.cellId) {
          return {
            ...cell,
            fileContent: byteArray,
            imagePath: file?.name ? file?.name : "",
          };
        }
        return cell;
      }),
    }));
    setGridDataTest(updatedGridDataTest);
    if (elem.dependentFields) {
      setLoading(true);
      console.log("dependent Persent ");
      await Promise.all(
        elem.dependentFields.map((itm) =>
          onDepenedentCellUpdate(
            itm,
            updatedGridDataTest,
            setGridDataTest,
            [elem.cellId] // seed path
          )
        )
      );
      setLoading(false);
    }
  };

  return gridDataTest?.length > 0 ? (
    <>
      {!Object.keys(logData ?? {}).length > 0 && (
        <ScrollToTop color="blue" smooth />
      )}
      {!Object.keys(logData ?? {}).length > 0 && <NavigationGuard />}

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
            {/* <Affix> */}
            {/* <SwitchMicButton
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
            /> */}
            {/* </Affix> */}
          </div>

          {loading && (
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
              <SwitchMicButton
                isPublicAccess={isPublicAccess}
                setIsPublicAccess={setIsPublicAccess}
                offLabel="Mic OFF"
                onLabel="Mic ON"
                OffIcon={MicOffIcon}
                OnIcon={MicIcon}
                updatedGridDataTest={gridDataTest}
                setGridDataTest={setGridDataTest}
                onPassiveFieldChange={onPassiveFieldChange}
                pollObj={pollObj}
                setPollObj={setPollObj}
              />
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
                      elem.fieldType !== "File" &&
                      elem.value && (
                        <AccessTimeIcon
                          onClick={(e) =>
                            handleOpen(
                              e,
                              setOpen,
                              setCellObj,
                              elem,
                              setCellHistoryRows,
                              jobId,
                              activityId
                            )
                          }
                        />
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
                        // onClick={(e) =>
                        //   handleSave(
                        //     e,
                        //     gridDataTest,
                        //     setRemarkDiag,
                        //     transactionData,
                        //     setCellChanges,
                        //     setNewTransacData
                        //     // gridDataCopy
                        //   )
                        // }
                      >
                        {elem.buttonKeyValue}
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
                    {elem.editable && elem.fieldType === "Text" && (
                      // <InputTextBox
                      //   // label={elem.aliasId}
                      //   // value={elem.value}
                      //   // disabled={elem.disabled}
                      //   // required={elem.requiredfield}
                      //   elem={elem}
                      //   onTextChange={(e) =>
                      //     onTextChange(
                      //       e,
                      //       elem,
                      //       gridDataTest,
                      //       setGridDataTest,
                      //       pollObj,
                      //       setPollObj
                      //     )
                      //   }
                      //   // onValueTextChange={(e) =>
                      //   //   onValueTextChange(
                      //   //     e,
                      //   //     elem,
                      //   //     gridDataTest,
                      //   //     setGridDataTest,
                      //   //     pollObj,
                      //   //     setPollObj
                      //   //   )
                      //   // }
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
                    )}
                    {elem.editable && elem.fieldType === "CommentBox" && (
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
                    )}
                    {elem.editable && elem.fieldType === "Number" && (
                      // <TextField
                      //   fullWidth
                      //   label={elem.aliasId}
                      //   type="number" // Use type "text" to allow input of numbers and decimals
                      //   defaultValue={elem.value ? elem.value : ""}
                      //   // value={elem.numVal ? elem.numVal : ""}
                      //   // onChange={handleInputChange}
                      //   // onBlur={() => onCellValueChange(col)}
                      //   disabled={elem.disabled}
                      //   required={elem.requiredfield}
                      //   InputProps={{
                      //     inputProps: {
                      //       max: elem.maxVal,
                      //       min: elem.minVal,
                      //     },
                      //   }}
                      // />
                      <NumberBox
                        label={elem.aliasId}
                        value={elem.value}
                        disabled={elem.disabled}
                        onNumberChange={(e) =>
                          onNumberChange(e, elem, gridDataTest, setGridDataTest)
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
                        error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                        helperText={errors[elem.cellId]}
                      />
                    )}
                    {elem.editable && elem.fieldType === "Dropdown" && (
                      // <FormControl fullWidth>
                      //   <InputLabel>Select One</InputLabel>
                      //   <Select
                      //     value={elem.value || ""} // Make sure to handle null values appropriately
                      //     label="Select One"
                      //     onChange={(e) =>
                      //       onCellValueChange(
                      //         e,
                      //         elem,
                      //         gridDataTest,
                      //         setGridDataTest,
                      //         pollObj,
                      //         setPollObj
                      //       )
                      //     }
                      //     title={elem.aliasId}
                      //     disabled={elem.disabled}
                      //     required={elem.requiredfield}
                      //     autoWidth
                      //     // onClick={() => test(elem, setGridDataTest)}
                      //   >
                      //     {/* <MenuItem value="" disabled>
                      //       Select One
                      //     </MenuItem> */}
                      //     {elem.drpItems.map((itm) => (
                      //       <MenuItem key={itm.itemValue} value={itm.itemValue}>
                      //         {itm.itemLabel}
                      //       </MenuItem>
                      //     ))}
                      //   </Select>
                      // </FormControl>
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
                      // <LocalizationProvider dateAdapter={AdapterDayjs}>
                      //   <DatePicker
                      //     label="Date picker"
                      //     defaultValue={dayjs(elem.date)}
                      //     // value={dayjs(elem.date) || null}
                      //     onChange={(e) =>
                      //       onDateChange(e, elem, gridDataTest, setGridDataTest)
                      //     }
                      //     // renderInput={(params) => (
                      //     //   <TextField {...params} required={elem.requiredfield} />
                      //     // )}
                      //     disabled={!elem.editable || elem.disabled}
                      //     format={
                      //       elem.datepattern.trim() === ""
                      //         ? "DD-MM-YYYY"
                      //         : elem.datepattern.replaceAll("/", "-").toUpperCase()
                      //     }
                      //     openTo="day"
                      //   />
                      // </LocalizationProvider>
                      // // <Calendar
                      // //   value={elem.date}
                      // //   onChange={(e) =>
                      // //     onDateChange(e, elem, gridDataTest, setGridDataTest)
                      // //   }
                      // //   showIcon
                      // // />
                      <DateField
                        elem={elem}
                        onDateChange={(e) =>
                          onDateChange(e, elem, gridDataTest, setGridDataTest)
                        }
                        setGridDataTest={setGridDataTest}
                        gridDataTest={gridDataTest}
                        error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                        helperText={errors[elem.cellId]}
                      />
                    )}
                    {elem.editable && elem.fieldType === "DateTime" && (
                      // <LocalizationProvider dateAdapter={AdapterDayjs}>
                      //   <DateTimePicker
                      //     defaultValue={dayjs(elem.date) || null}
                      //     label="Date picker"
                      //     // value={dayjs(elem.date) || null}
                      //     // onChange={handleChange}
                      //     // renderInput={(params) => <TextField {...params} />}
                      //     required={elem.requiredfield}
                      //     disabled={!elem.editable || elem.disabled}
                      //     openTo="year"
                      //     format={
                      //       elem.datepattern.trim() === ""
                      //         ? "DD-MM-YYYY HH:mm:ss"
                      //         : elem.datepattern
                      //             .split(" ")[0]
                      //             .toUpperCase()
                      //             .replaceAll("/", "-")
                      //             .concat(" HH:mm:ss")
                      //     }
                      //   />
                      // </LocalizationProvider>
                      <DateTimeField
                        elem={elem}
                        onDateTimeChange={(e) =>
                          onDateTimeChange(
                            e,
                            elem,
                            gridDataTest,
                            setGridDataTest
                          )
                        }
                        error={errors[elem.cellId] !== undefined} // Check if error exists for this field
                        helperText={errors[elem.cellId]}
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
                      <>
                        <Checkbox
                          title={elem.aliasId}
                          // checked={elem.tickVal || false}

                          checked={elem.value || false}
                          onChange={(e) =>
                            onBooleanChange(
                              e,
                              elem,
                              gridDataTest,
                              setGridDataTest
                            )
                          }
                          required={elem.requiredfield}
                          disabled={!elem.editable || elem.disabled}
                        />
                      </>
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
              {logData === undefined && (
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

              <DataTable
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
