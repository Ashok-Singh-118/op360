import {
  Box,
  Button,
  Checkbox,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Modal,
  Paper,
  Select,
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
// import {
//   DatePicker,
//   DateTimePicker,
//   LocalizationProvider,
//   TimePicker,
// } from "@mui/x-date-pickers";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import React, { useEffect } from "react";
import { useState } from "react";
import { Calendar } from "primereact/calendar";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useRef } from "react";
import {
  SaveTransaction,
  getAllCellInfoByFormNameAndVersion,
  getAllTransactions,
  getCellEditHistory,
  getFormInfoByFormName,
  getQueryResult,
  getQueryResultForGlobalCellUpdate,
  getRestData,
} from "../LogbookApi";
import Image from "../../components/shared/Image/Image.component";
import InputTextBox from "../../components/shared/TextBox/InputTextBox.component";
import TextBox from "../../components/shared/Label/Label.component";
import Dropdown from "../../components/shared/Dropdown/Dropdown.component";
import DateField from "../../components/shared/DateField/DateField.component";
import DateTimeField from "../../components/shared/DateField/DateTimeField.component";
import TimeField from "../../components/shared/DateField/TimeField.component";
import Label from "../../components/shared/Label/Label.component";
import CommentBox from "../../components/shared/CommentBox/CommentBox.component";
import NumberBox from "../../components/shared/NumberBox/NumberBox.component";
import LabelApi from "../../components/shared/LabelApi/LabelApi.component";
import { useLocation, useNavigate } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DownloadForOfflineIcon from "@mui/icons-material/DownloadForOffline";
import {
  decryptTokenId,
  extendTokenExpiration,
} from "../../helper/AuthService";
import { updateJobTime } from "../../SelfJobCreation/SelfJobCreationAPI";
import { updateActivityStatus } from "../../JobPerformer/JobPerformerAPI";
import { updateJobStatus } from "../../ActivityReviewer/ActivityReviewerAPI";
import LogbookSkeleton from "./LogbookSkeleton";

// // creating the custom useInterval hook
// function useInterval(callback, delay) {
//   // Creating a ref
//   const savedCallback = useRef();

//   // To remember the latest callback .
//   useEffect(() => {
//     savedCallback.current = callback;
//   }, [callback]);

//   // combining the setInterval and
//   //clearInterval methods based on delay.
//   useEffect(() => {
//     function func() {
//       savedCallback.current();
//     }
//     if (delay !== null) {
//       let id = setInterval(func, delay);
//       return () => clearInterval(id);
//     }
//   }, [delay]);
// }
function LogbookForm({ logData }) {
  console.log("logdata : ", logData);
  const navigate = useNavigate();
  // const { state } = useLocation();

  let { state } = useLocation();

  if (logData) state = {};

  console.log("state", state);

  const jobId = state[process.env.REACT_APP_JOBID];
  const activityId = state[process.env.REACT_APP_ACTIVITYID];

  const formName = state[process.env.REACT_APP_FORMNAME];
  const versionNumber = state[process.env.REACT_APP_VERSIONNUMBER];
  // const transactionData = state.transactionData;

  // console.log("User Id in Logbook : ", state.userId);
  // console.log("transactionData ", transactionData);

  const [gridDataTest, setGridDataTest] = useState([]);
  const [colTot, setColTot] = useState();
  const [open, setOpen] = useState(false);
  const [cellObj, setCellObj] = useState({});
  const [remarkDiag, setRemarkDiag] = useState(false);
  const [cellHistoryRows, setCellHistoryRows] = useState([]);
  const [cellChanges, setCellChanges] = useState([]);
  const [newTransacData, setNewTransacData] = useState({});
  // const [transactionData, setTransactionData] = useState(state.transactionData);
  const [transactionData, setTransactionData] = useState({});
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [pageRemarksTable, setPageRemarksTable] = React.useState(0);
  const [rowsPerPageTable, setRowsPerPageTable] = React.useState(10);

  // const [pollObj, setPollObj] = useState([
  // {
  //   autoRefresh: false,
  //   refreshInterval: null,
  //   cell: null,
  // },
  // ]);
  const [pollObj, setPollObj] = useState([]);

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

  const onBooleanChange = (e, elem, gridDataTest, setGridDataTest) => {
    setGridDataTest((prevArray) => {
      return prevArray.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              tickVal: e.target.checked,
            };
          }
          return cell;
        }),
      }));
    });
  };

  const onDateChange = (e, elem, gridDataTest, setGridDataTest) => {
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
    }

    setGridDataTest((prevArray) => {
      return prevArray.map((item) => ({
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
    });
  };

  const onDateTimeChange = (e, elem, gridDataTest, setGridDataTest) => {
    console.log("date time picker event - ", e);
    // console.log("picker - ", e["$d"]);

    // Format the date components
    let formattedDate = "";
    if (elem.fieldType === "DateTime") {
      // Format the components into 'YYYY-MM-DD HH:mm:ss' format
      // formattedDate = dayjs(new Date(e["$d"])).format("YYYY-MM-DD HH:mm:ss"); // For MUI
      formattedDate = dayjs(new Date(e.value)).format("YYYY-MM-DD HH:mm:ss"); // For PrimeReact
    }

    console.log(formattedDate);

    setGridDataTest((prevArray) => {
      return prevArray.map((item) => ({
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
    });
  };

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
            value: e.target.value,
          };
        }
        return cell;
      }),
    }));
    await setGridDataTest(updatedGridDataTest);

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

      await updatedGridDataTest.forEach((item) => ({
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
    }

    if (elem.dependentFields) {
      elem.dependentFields.map(async (item, index) => {
        if (item.depExpressionLogic) {
          if (item.depExpressionType === "Expression") {
            const sql = await findSQL(
              item.depExpressionLogic,
              item,
              updatedGridDataTest
            );
            let val = eval(sql);
            await setGridDataTest((prevArray) => {
              return prevArray.map((itm) => ({
                ...itm,
                cellData: itm.cellData.map((cell) => {
                  if (cell.cellId === item.cellId) {
                    return {
                      ...cell,
                      value: val,
                    };
                  }
                  return cell;
                }),
              }));
            });
          } else {
            const sql = await findSQL(
              item.depExpressionLogic,
              item,
              updatedGridDataTest
            );
            const sqlres =
              item.fieldType === "Dropdown"
                ? await getQueryResult(sql)
                : await getQueryResultForGlobalCellUpdate(sql);
            // if (sqlres === null) {
            //   console.log("fieldType", item.fieldType);
            //   console.log("sql", sql);
            //   console.log("sqlres", sqlres);
            // }
            updatedGridDataTest = updatedGridDataTest.map((i) => ({
              ...i,
              cellData: i.cellData.map((cell) => {
                if (cell.cellId === item.cellId) {
                  if (item.fieldType === "Dropdown") {
                    return {
                      ...cell,
                      dropDownFields: sqlres,
                    };
                  } else {
                    return {
                      ...cell,
                      value: sqlres === null ? " " : Object.values(sqlres)[0],
                    };
                  }
                }
                return cell;
              }),
            }));
            setGridDataTest(updatedGridDataTest);
          }
        }
      });
    }

    if (
      elem.disableExpressionLogic &&
      elem.disableExpressionLogic.trim().length > 0
    ) {
      if (elem.disabledExpType === "Expression") {
        let exp = await findSQL(
          elem.disableExpressionLogic,
          elem,
          updatedGridDataTest
        );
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

  const onTextChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    // await setGridDataTest((prevArray) => {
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
            value: e.target.value,
          };
        }
        return cell;
      }),
    }));
    await setGridDataTest(updatedGridDataTest);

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

      await updatedGridDataTest.forEach((item) => ({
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
    }

    if (elem.dependentFields) {
      elem.dependentFields.map(async (item, index) => {
        if (item.depExpressionLogic) {
          const sql = await findSQL(
            item.depExpressionLogic,
            item,
            updatedGridDataTest
          );
          const sqlres =
            item.fieldType === "Dropdown"
              ? await getQueryResult(sql)
              : await getQueryResultForGlobalCellUpdate(sql);
          // if (sqlres === null) {
          //   console.log("fieldType", item.fieldType);
          //   console.log("sql", sql);
          //   console.log("sqlres", sqlres);
          // }
          updatedGridDataTest = updatedGridDataTest.map((i) => ({
            ...i,
            cellData: i.cellData.map((cell) => {
              if (cell.cellId === item.cellId) {
                if (item.fieldType === "Dropdown") {
                  return {
                    ...cell,
                    dropDownFields: sqlres,
                  };
                } else {
                  return {
                    ...cell,
                    value: sqlres === null ? " " : Object.values(sqlres)[0],
                  };
                }
              }
              return cell;
            }),
          }));
          setGridDataTest(updatedGridDataTest);
        }
      });
    }

    if (
      elem.disableExpressionLogic &&
      elem.disableExpressionLogic.trim().length > 0
    ) {
      if (elem.disabledExpType === "Expression") {
        let exp = await findSQL(
          elem.disableExpressionLogic,
          elem,
          updatedGridDataTest
        );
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
          // setPollObj((prevPollObj) => ({
          //   ...prevPollObj,
          //   autoRefresh: false,
          //   // refreshInterval: pollObj.cell.refreshInterval,
          //   // cell: element,
          // }));
        }
      }
    });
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

  const onCellValueChange = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    // Update the cell value in the gridDataTest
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
      console.log("sql query => ", sql, "sql result => ", sqltest);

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
          const sqlres =
            item.fieldType === "Dropdown"
              ? await getQueryResult(sql)
              : await getQueryResultForGlobalCellUpdate(sql);
          // if (sqlres === null) {
          //   console.log("fieldType", item.fieldType);
          //   console.log("sql", sql);
          //   console.log("sqlres", sqlres);
          // }
          updatedGridDataTest = updatedGridDataTest.map((i) => ({
            ...i,
            cellData: i.cellData.map((cell) => {
              if (cell.cellId === item.cellId) {
                if (item.fieldType === "Dropdown") {
                  return {
                    ...cell,
                    dropDownFields: sqlres,
                  };
                } else {
                  return {
                    ...cell,
                    value: sqlres === null ? " " : Object.values(sqlres)[0],
                  };
                }
              }
              return cell;
            }),
          }));
          setGridDataTest(updatedGridDataTest);
        }
      });
    }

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
          // setPollObj((prevPollObj) => ({
          //   ...prevPollObj,
          //   autoRefresh: false,
          //   // refreshInterval: pollObj.cell.refreshInterval,
          //   // cell: element,
          // }));
        }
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

  async function findSQL(sql, elem, gridData) {
    try {
      while (sql?.includes("{{")) {
        let firstIndex = sql.indexOf("{{") + 2;
        let lastIndex = sql.indexOf("}}");
        //console.log(sql,'--',firstIndex,lastIndex);
        let cellId = sql.substring(firstIndex, lastIndex);
        // console.log('cellId => ', cellId)
        let cellValue = await findCellValue(cellId, elem, gridData);
        // console.log("cellValue", cellValue);
        sql = sql
          .replace(cellId, cellValue === "'" + null + "'" ? "''" : cellValue)
          .replace("{{", "")
          .replace("}}", "");
      }
      // console.log(elem.cellId + " final sql is:" + sql);
      return sql;
    } catch (error) {
      console.error("Error fetching SQL:", error);
      return "";
    }
  }

  function findCellValue(cellId, elem, gridData) {
    for (let rowNum = 0; rowNum < gridData.length; rowNum++) {
      let rowData = gridData[rowNum];

      for (let colNum = 0; colNum < rowData.cellData.length; colNum++) {
        let cid = rowData.cellData[colNum].cellId;
        // console.log("cid => ", cid);
        // console.log("cellId => ", cellId);
        if (cid === cellId) {
          const val = rowData.cellData[colNum].value;
          if (rowData.cellData[colNum].fieldType === "Number") {
            // console.log("Number => ", Number(val));
            return Number(val);
          } else {
            // console.log("Value Incoming --> ", val);
            if (val === null) {
              // console.log("When null  ---> ", "'" + null + "'");
              return "'" + null + "'";
            }
            // console.log(
            //   "String Val  --> ",
            //   "'" + val.toString().replaceAll("'", "''") + "'"
            // );
            return "'" + val.toString().replaceAll("'", "''") + "'";
          }
        }
        if (cellId.startsWith("lv_")) {
          // console.log("cellId => ", cellId);
          return "'" + state[cellId] + "'";
        }
        // if (cellId.startsWith("lv_user")) {
        //   return "'" + localStorage.getItem(cellId.split(".")[1]) + "'";
        // }
      }
    }
  }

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

    const newCellObj = {};
    gridDataTest.forEach((item) => {
      item.cellData.forEach((cell) => {
        if (cell.cellId !== null) {
          newCellObj[cell.cellId] = {
            ...(newCellObj[cell.cellId] || {}),
            remarks: cell.remarks || "NA",
            value: cell.value,
            disabled: cell.disabled,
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
            remarks: "NA",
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

    // console.log(rows);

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

  function createData(transactionId, timestamp, userid, value, reason) {
    return { transactionId, timestamp, userid, value, reason };
  }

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

  const handleRemarkClose = (e, setRemarkDiag) => {
    setRemarkDiag(false);
  };

  function createCellChangesData(cellId, oldValue, newValue, remarks) {
    return { cellId, oldValue, newValue, remarks };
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
        else return "please check";
      },
      ""
    );
    console.log(userRemarks);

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

    setRemarkDiag(false);
    const status = await SaveTransaction(obj);
    console.log(status);
  };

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
        else return "please check";
      },
      ""
    );
    console.log(userRemarks);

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

    setRemarkDiag(false);
    const status = await SaveTransaction(obj);
    console.log(status);
    if (status === 200) {
      const formInfo = await getFormInfoByFormName(formName);
      // console.log("formInfo", formInfo);
      const activeForm = formInfo.filter(
        (form) => form.isActiveForm === true
      )[0];
      // console.log("activeForm", activeForm.saveSQL);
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

      if (jobId.substring(0, 2) === "AJ") {
        const autoJob = {
          jobid: jobId,
          activityid: activityId,
        };

        console.log("autoJob", autoJob);
        const success = await updateJobTime(autoJob);
        console.log("Success ? ", success);
      }

      const approver = state["approver"];
      const location = state["location"];
      const groupType = state["groupType"];

      if (jobId[0] === "J" && location === "/workflow/performer") {
        const tenantid = getTenantID().tenant;
        const activity = {
          actualstop: new Date(),
          status:
            approver === userId && groupType !== "Group"
              ? "Completed"
              : "Sent For Approval",
          jobid: jobId,
          tenantid: tenantid,
          activityid: activityId,
        };
        const res = await updateActivityStatus(activity);
        const jobStatus = await updateJobStatus(jobId);
        console.log("res => ", res);
      }

      // localStorage.removeItem("approver");
      // localStorage.removeItem("location");
      // localStorage.removeItem("groupType");

      // localStorage.removeItem(process.env.REACT_APP_JOBID);
      // localStorage.removeItem(process.env.REACT_APP_ACTIVITYID);
      // localStorage.removeItem(process.env.REACT_APP_FORMNAME);
      // localStorage.removeItem(process.env.REACT_APP_VERSIONNUMBER);
      navigate(-1);
    }
  };

  const onDepenedentCellUpdate = async (
    // cell,
    itm,
    updatedGridDataTest,
    setGridDataTest
  ) => {
    for (const item of updatedGridDataTest) {
      for (const element of item.cellData) {
        if (element.cellId === itm.cellId) {
          if (element.fieldType === "API") {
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
              // const restData = await getRestData(
              //   "http://localhost:8080/api/randomdata"
              // );
              element.value = restData;
            }
          } else {
            if (
              element.depExpressionLogic !== null &&
              element.depExpressionLogic.trim() !== ""
            ) {
              // console.log("element.depSql", element.depSql);
              let sql = await findSQL(
                element.depExpressionLogic,
                element,
                updatedGridDataTest
              );
              if (sql) {
                if (element.fieldType === "Dropdown") {
                  // console.log("cellId", element.cellId);
                  // console.log("dependent", element.dependent);
                  // console.log("element.depSql", element.depSql);
                  let sqlRes = await getQueryResult(sql);
                  element.dropDownFields = sqlRes;
                } else if (element.fieldType === "Number") {
                  let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  element.value = Object.values(sqlRes)[0];
                  // element.value = "45";
                  // if (sqlRes.length > 0) {
                  //   element.setNumVal(parseFloat(element.value));
                  // } else {
                  //   element.setNumVal(0.0);
                  // }
                } else {
                  let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  if (element.depExpressionType === "Expression") {
                    console.log("element", element);
                    // change the logic later.
                    let val = await findCellValue(
                      element.cellId,
                      element,
                      updatedGridDataTest
                    );
                    element.value = eval(val);
                  } else {
                    if (sqlRes) {
                      element.value = Object.values(sqlRes)[0];
                    } else {
                      element.value = "please debug";
                    }
                    // console.log(
                    //   "Object.values(sqlRes)[0]",
                    //   Object.values(sqlRes)[0]
                    // );
                  }
                }
              }
            }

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
                element.disabled = expop ? true : false;
              } else {
                let disableSql = element.disableExpressionLogic.trim();
                if (disableSql.length) {
                  let sql = await findSQL(
                    element.depExpressionLogic,
                    element,
                    updatedGridDataTest
                  );
                  let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
                  let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                  element.disabled = disabled === 1 ? true : false;
                }
              }
            }
          }
        }
      }
    }
  };

  const onPassiveFieldChange = async (
    cell,
    updatedGridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    if (cell.dependentFields) {
      cell.dependentFields.forEach(
        async (itm, idx) =>
          await onDepenedentCellUpdate(
            // cell,
            itm,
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

  const handleButtonClick = async (
    e,
    elem,
    gridDataTest,
    setGridDataTest,
    pollObj,
    setPollObj
  ) => {
    if (elem.buttonLogic) {
      const sql = await findSQL(elem.buttonLogic, elem, gridDataTest);

      if (elem.buttonType === "SQL") {
        const sqltest = await getQueryResultForGlobalCellUpdate(sql);
        let updatedGridDataTest;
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
      } else if (elem.buttonType === "Expression") {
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
      }
    }
  };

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

  const checkSignature = (byteArray, signature) => {
    for (let i = 0; i < signature.length; i++) {
      if (byteArray[i] !== signature[i]) {
        return false;
      }
    }
    return true;
  };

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

  const handleChangePage = (event, newPage, setPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event, setRowsPerPage, setPage) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleChangePageRemarksTable = (event, newPage, setPage) => {
    setPage(newPage);
  };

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
    async function fetchData() {
      extendTokenExpiration();
      let data = [];
      if (logData) {
        data = logData;
      } else {
        data = await getAllCellInfoByFormNameAndVersion(
          formName,
          versionNumber
        );
      }
      if (data) {
        const maxCol = Math.max(
          ...data?.map((item) =>
            item.cellData?.reduce((sum, cell) => sum + cell.colSpan, 0)
          )
        );

        // console.log("maxCol", maxCol);

        const rows = data?.length;
        const cols = maxCol;
        let arr = Array.from({ length: rows }, () => new Array(cols).fill(0));
        // console.table(arr);

        function arrayFilling(corX, corY, cell) {
          for (let k = 0; k < cell.rowSpan; k++) {
            for (let l = 0; l < cell.colSpan; l++) {
              arr[corX + k][corY + l] = 1;
            }
            // console.log("+++++++");
          }
        }

        data?.forEach((i) => {
          i.cellData?.forEach((j) => {
            const numbers = j.cellId.match(/\d+/g).map(Number);
            let corX = numbers[0] - 1;
            let corY = numbers[1] - 1;
            // console.log(corX, corY);
            arrayFilling(corX, corY, j);
          });
          // console.log("+++++++");
          // console.log(indexI);
        });

        console.table(arr);

        for (let i = 0; i < arr.length; i++) {
          for (let j = 0; j < arr[i].length; j++) {
            if (arr[i][j] === 0) {
              const obj = {
                cellId: `_${i + 1}_${j + 1}`,
                aliasId: " ",
                colSpan: arr[i].length - j,
                rowSpan: 1,
                value: null,
                fieldType: "Text",
                // drpItems: [],
                dropDownFields: [],
                // selDropItem: null,
                date: "",
                datepattern: "",
                // numVal: 0,
                minVal: -999,
                maxVal: 999,
                decimalPoints: 2,
                // index: 0,
                editable: false,
                // dbColName: null,
                dependent: false,
                dependentFields: [],
                // depSql: "",
                depExpressionLogic: "",
                // currentCursorPosition: 0,
                // currentCursorComponent: null,
                // imagePath: null,
                imgHeight: 30,
                imgWidth: 30,
                cellCSS: "text-align:center;",
                // saveSql: "",
                // tickVal: false,
                requiredfield: false,
                // isexpression: false,
                disableExpression: "",
                disableExpressionLogic: "",
                disabled: false,
                disabledExpType: false,
                // cellUpdateQuery: null,
                // pollable: false,
                pollInterval: 0,
                // stopPolling: false,
                pollStartExpType: false,
                pollStartExpressionLogic: "",
                pollStartExpression: null,
                pollStopExpType: false,
                pollStopExpressionLogic: "",
                pollStopExpression: null,
                // refreshStarted: false,
                apiMethod: null,
                apiUrl: null,
                apiBody: null,
                // validJSON: false,
                // checked: false,
                // toggleBtn: false,
                // globalTextArea: "",
                // logicField: null,
                expressionType: false,
                depExpressionType: "",
                // updateStr: null,
                // done: false,
                // componentCss: null,
                // ajaxUpdateStr: "",
                autoRefresh: false,
                // refreshInterval: 0,
                // versionNumber: 0,
                // expressionField: false,
                rowNum: i + 1,
                colNum: -1,
                buttonIcon: null,
                buttonKeyValue: null,
                // buttonArguments: "",
                buttonLogic: null,
                buttonClassName: null,
                buttonType: null,
                // globalSql: null,
                // dropDownFields: [],
                // numDecimalPoint: 2,
                // cellCss:
                //   "text-align:center;background: #530f67; color:white; font-weight:bold;",
                // colsSpan: arr[i].length - j,
                // disabledExpType: false,
                // requiredField: false,
                // datePattern: "dd/MM/yyyy",
                // updateQuery: null,
                // tickValue: false,
                // cellDropItem: null,
                globalExpressionLogic: "",
                fileContent: "",
              };
              data[i]?.cellData.push(obj);
              break;
            }
          }
        }

        const transactData = await getAllTransactions(
          jobId,
          activityId,
          formName,
          versionNumber
        );

        const transactionDataCheck =
          transactData?.length > 0 ? transactData[transactData.length - 1] : {};
        console.log("dataCheck => ", transactionDataCheck);
        setTransactionData(transactionDataCheck);

        console.log("Current Form Details : ", data, formName, versionNumber);
        // Create an array of promises
        if (data) {
          const promises = data?.map(async (item) => {
            await Promise.all(
              item.cellData.map(async (element) => {
                if (
                  element.dependent ||
                  (element.depExpressionLogic !== null &&
                    element.depExpressionLogic?.trim() !== "")
                ) {
                  if (element.fieldType !== "API") {
                    // console.log("element.depSql", element.depSql);
                    let sql = await findSQL(
                      element.depExpressionLogic,
                      element,
                      data
                    );
                    if (sql) {
                      if (element.fieldType === "Dropdown") {
                        // console.log("cellId", element.cellId);
                        // console.log("dependent", element.dependent);
                        // console.log("element.depSql", element.depSql);
                        let sqlRes = await getQueryResult(sql);
                        element.dropDownFields = sqlRes;
                        console.log("sqlRes test", sqlRes);
                      } else if (element.fieldType === "Number") {
                        let sqlRes = await getQueryResultForGlobalCellUpdate(
                          sql
                        );
                        element.value = Object.values(sqlRes)[0];
                        // element.value = "45";
                        // if (sqlRes.length > 0) {
                        //   element.setNumVal(parseFloat(element.value));
                        // } else {
                        //   element.setNumVal(0.0);
                        // }
                      } else {
                        let sqlRes = await getQueryResultForGlobalCellUpdate(
                          sql
                        );
                        console.log("sqlT", sql);
                        console.log("sqlResT", sqlRes);
                        if (element.depExpressionType === "Expression") {
                          // console.log("element", element);
                          // change the logic later.
                          if (element.depExpressionLogic.startsWith("{{lv_")) {
                            element.value = sql.replaceAll("'", "");
                          } else {
                            let val = await findCellValue(
                              element.cellId,
                              element,
                              data // gridDataTest, data
                            );
                            element.value = eval(val);
                          }
                        } else {
                          if (sqlRes) {
                            element.value = Object.values(sqlRes)[0];
                          } else {
                            element.value = "Please Check";
                          }
                          // console.log(
                          //   "Object.values(sqlRes)[0]",
                          //   Object.values(sqlRes)[0]
                          // );
                        }
                      }
                    }
                  } else {
                    const apiStartExp = await findSQL(
                      element.pollStartExpressionLogic,
                      element,
                      data
                    );
                    if (eval(apiStartExp)) {
                      const api = await findSQL(element.apiUrl, element, data);
                      console.log("api ", element.apiUrl, api);
                      const restData = await getRestData(api);
                      // const restData = await getRestData(
                      //   "http://localhost:8080/api/randomdata"
                      // );
                      element.value = restData;
                    }
                  }

                  if (
                    element.disableExpressionLogic &&
                    element.disableExpressionLogic.trim().length > 0
                  ) {
                    if (element.disabledExpType === "Expression") {
                      // console.log("disabledExpType Test", element.cellId);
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
                      // console.log("disableSQL Test", element.cellId);
                      if (disableSql.length) {
                        let sql = await findSQL(
                          element.depExpressionLogic,
                          element,
                          data
                        );
                        let sqlRes = await getQueryResultForGlobalCellUpdate(
                          sql
                        );
                        let disabled = sqlRes ? Object.values(sqlRes)[0] : 0;
                        element.disabled = disabled === 1 ? true : false;
                      }
                    }
                  }

                  if (element.autoRefresh) {
                    let newPollObj =
                      element.pollStartExpType === "Expression"
                        ? {
                            autoRefresh: false,
                            pollInterval: null,
                            cell: element,
                          }
                        : {
                            autoRefresh: true,
                            pollInterval: element.pollInterval,
                            cell: element,
                          };
                    setPollObj((prevPollObj) => [...prevPollObj, newPollObj]);
                    // setPollObj((prevPollObj) => ({
                    //   ...prevPollObj,
                    //   // autoRefresh: true,
                    //   // refreshInterval: element.refreshInterval,
                    //   cell: element,
                    // }));
                  }
                }
              })
            );
          });

          // // Wait for all promises to complete before updating state
          await Promise.all(promises);

          // for (const item of data) {
          //   for (const element of item.cellData) {
          //     if (element.depSql !== "" && element.depSql !== null) {
          //       let res = await getQueryResult(element.depSql);
          //       element.drpItems = res;
          //     }
          //   }
          // }

          if (Object.keys(transactionDataCheck).length !== 0) {
            console.log("transactionDataCheck => ", transactionDataCheck);
            data = data.map((item) => ({
              ...item,
              cellData: item.cellData.map((cell) => {
                if (
                  transactionDataCheck.logbookData.hasOwnProperty(cell.cellId)
                ) {
                  if (
                    transactionDataCheck.logbookData[cell.cellId].value !==
                      null ||
                    transactionDataCheck.logbookData[cell.cellId].disabled
                  ) {
                    // console.log("transaction data cell Id => ", cell.cellId);
                    return {
                      ...cell,
                      value:
                        transactionDataCheck.logbookData[cell.cellId].value,
                      disabled:
                        transactionDataCheck.logbookData[cell.cellId].disabled,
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
        }
      } else {
        console.log("Logbook not found ! ");
      }
    }
    console.log("Transaction Data : ", transactionData);

    fetchData();
  }, []);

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

  const containerStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${colTot}, 1fr)`,
    gap: "2px",
    position: "relative",
    height: "100px", // Set an appropriate height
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

  return gridDataTest?.length > 0 ? (
    <>
      <div style={{ marginLeft: "3rem" }}>
        {/* Above the div section is used for improved visibility */}
        {/* <Container maxWidth="lg" sx={{ padding: "0" }}> */}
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
                {Object.keys(transactionData).length !== 0 &&
                  elem.editable &&
                  elem.fieldType !== "Image" && (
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
                {elem.fieldType === "Image" && (
                  <Image
                    elem={elem}
                    height={elem.imgHeight}
                    width={elem.imgWidth}
                  />
                )}
                {elem.fieldType === "File" && (
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<DownloadForOfflineIcon />}
                    // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                    onClick={(e) =>
                      handleDownloadButton(
                        e,
                        elem,
                        gridDataTest,
                        setGridDataTest,
                        pollObj,
                        setPollObj
                      )
                    }
                  >
                    Download
                  </Button>
                )}
                {elem.fieldType === "Button" && (
                  <Button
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
                  <InputTextBox
                    // label={elem.aliasId}
                    // value={elem.value}
                    // disabled={elem.disabled}
                    // required={elem.requiredfield}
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
                    // onValueTextChange={(e) =>
                    //   onValueTextChange(
                    //     e,
                    //     elem,
                    //     gridDataTest,
                    //     setGridDataTest,
                    //     pollObj,
                    //     setPollObj
                    //   )
                    // }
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
                  <CommentBox
                    label={elem.aliasId}
                    value={elem.value}
                    onCommentChange={(e) =>
                      onCommentChange(e, elem, gridDataTest, setGridDataTest)
                    }
                    required={elem.requiredfield}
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
                    elem={elem}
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
                      onDateTimeChange(e, elem, gridDataTest, setGridDataTest)
                    }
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
                    checked={elem.tickVal || false}
                    onChange={(e) =>
                      onBooleanChange(e, elem, gridDataTest, setGridDataTest)
                    }
                    required={elem.requiredfield}
                    // disabled={!elem.editable || elem.disabled}
                  />
                )}
              </Paper>
            ))
          )}
          {logData === undefined && (
            <div style={{ margin: "1rem 0" }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CheckCircleIcon />}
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
        <br />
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
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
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
        <Modal
          open={remarkDiag}
          onClose={(e) => handleRemarkClose(e, setRemarkDiag)}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
          disableScrollLock={true}
        >
          <Box sx={style}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
              Confirm Changes
            </Typography>
            {/* <Typography id="modal-modal-description" sx={{ mt: 2 }}>
              Duis mollis, est non commodo luctus, nisi erat porttitor ligula.
            </Typography> */}
            <TableContainer component={Paper} sx={{ mt: 2, maxHeight: 400 }}>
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
            />
            <Box
              sx={{
                mt: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Button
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

              <Button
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
            </Box>
          </Box>
        </Modal>
        {/* </Container> */}
      </div>
      <br />
    </>
  ) : (
    <div>
      <LogbookSkeleton />
    </div>
  );
}

export default LogbookForm;
