import React, { useEffect, useState } from "react";
import Paper from "@mui/material/Paper";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import IconButton from "@mui/material/IconButton";
import { Tooltip as MuiTooltip } from "@mui/material";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import LViewWithProps from "../Logbook/View/LViewWithProps";
import {
  Avatar,
  Badge,
  Button,
  Chip,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import { Button as PrimeReactButton } from "primereact/button";
import Collapse from "@mui/material/Collapse";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import AddIcon from "@mui/icons-material/Add";
//import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import axios from "axios";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SearchIcon from "@mui/icons-material/Search";
import CancelIcon from "@mui/icons-material/Cancel";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import PersonIcon from "@mui/icons-material/Person";
import GroupIcon from "@mui/icons-material/Group";
import { Link, json, useNavigate } from "react-router-dom";
import ConfirmationDialog from "./ConfirmationDialog";
import Timeline from "./Timeline";
import CustomTimeline from "./Timeline";
import {
  getJobDetailsBasedOnJobId,
  updateJobAndActivity,
} from "../JobPerformer/JobPerformerAPI";
import { addJobDetailsInLocalStorage } from "../JobPerformer/JobHelper";

import {
  getAllActiveFormInfo,
  getAllTransactions,
} from "../Logbook/LogbookApi";
import { decryptTokenId } from "../helper/AuthService";
import { deepOrange, deepPurple, indigo } from "@mui/material/colors";
import ActivityProgress from "./ProgressBar";
import { Dialog } from "primereact/dialog";
import RemarksDialog from "../ActivityReviewer/RemarksDialog";

const styles = {
  typography: {
    fontSize: "0.9rem",
    color: "white",
    fontWeight: 400,
    textAlign: "center",
  },
  jobHead: {
    backgroundColor: "#263238",
    padding: "12px",
  },
  activityHead: {
    backgroundColor: "#565b5e",
    padding: "7px",
    width: "900px",
  },
  tableCellHeader: {
    padding: "5px",
  },
  tableCell: {
    padding: "10px",
  },
};

export default function ApproveTable({
  rows,
  filter,
  setFilter,
  isDisabled,
  setDisabled,
  renderTrigger,
  setRenderTrigger,
}) {
  const [openRows, setOpenRows] = useState(Array(rows.length).fill(false));
  const [remarks, setRemarks] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [jobHandleConfirm, setJobHandleConfirm] = useState(null);
  const [valueHandleConfirm, setValueHandleConfirm] = useState(null);
  const [timelineEvent, setTimelineEvent] = useState([]);
  const [showLogbook, setShowLogbook] = useState(false);
  const [logbookdata, setLogbookdata] = useState({});
  const [confirmLabel, setConfirmLabel] = useState(null);

  const navigate = useNavigate();
  const filteredRows = rows.filter((row) => {
    if (rows && rows.length > 0) {
      return Object.values(row).some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(filter.toLowerCase())
      );
    }
  });

  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    console.log("Tenant Varaible from env : ", env_tenant);
    const encryptedTenant = sessionStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
  };
  const deriveInitials = (str) => {
    if (str === undefined || str === null || str === "") return;
    let list = str.split(".");
    let initials = (
      list.length > 1 ? list[0][0] + list[1][0] : list[0][0]
    ).toUpperCase();
    return initials;
  };

  // const convertToDate = (date) => {
  //   const dateParts = date.split(/[T\-:]/);
  //   let formattedDate =
  //     dateParts[0] +
  //     "-" +
  //     dateParts[1] +
  //     "-" +
  //     dateParts[2] +
  //     "," +
  //     dateParts[3] +
  //     ":" +
  //     dateParts[4];
  //   return formattedDate;
  // };

  function convertToDate(startTime) {
    if (!startTime) {
      return "---";
    }
    // Create a Date object from the ISO string
    const startDate = new Date(startTime);

    // Define formatting options for day, month, and time
    const optionsDate = {
      day: "numeric", // Day of the month
      month: "short", // Short month name
    };

    const optionsTime = {
      hour: "2-digit", // Hour in 12-hour format
      minute: "2-digit", // Minutes
    };

    // Helper function to get short year
    const getShortYear = (date) => date.getFullYear().toString().slice(-2);

    // Format the date and time
    const formattedDate = `${startDate.getDate()} ${new Intl.DateTimeFormat(
      "en-US",
      { month: "short" }
    ).format(startDate)} ${getShortYear(startDate)}`;
    const formattedTime = new Intl.DateTimeFormat("en-US", optionsTime).format(
      startDate
    );

    return `${formattedDate}, ${formattedTime}`;
  }

  async function handleLinkClick(row, activity) {
    console.log("Handle link click");
    setShowLogbook(true);
    setLogbookdata({ jobID: row.jobID, activityID: activity.activityId });
  }
  const handleFilterChange = (event) => {
    ////console.log("Filter::"+event.target.value)
    setFilter(event.target.value);
  };
  // const handleLinkClick = (row,activity) => {
  //   console.log("handleClick",{
  //     jobId: row.jobID,
  //     activityId: activity.activityId,
  //     userId: "info@greenwave.co.in",//Later on it will be changed dynamically
  //     formName: activity.logbook,
  //     versionNumber: null,
  //     transactionData:null,//for the first time the transaction data is null
  //   })
  //   navigate("/LogbookForm",  {
  //     state:{
  //       jobId: 1,
  //       activityId: activity.activityId,
  //       userId: "info@greenwave.co.in",//Later on it will be changed dynamically
  //       formName: activity.logbook,
  //       versionNumber: 1,
  //       transactionData:1,//for the first time the transaction data is null
  //     }

  //   });

  //   // navigate({pathname:"/LogbookForm",
  //   //   state: "Hello"
  //   // });
  // }
  const handleConfirm = () => {
    setOpenDialog(false);

    handleApproveReject(jobHandleConfirm, valueHandleConfirm);
  };
  const handleDialogOpen = (job, approveOrRejectValue) => {
    setDisabled([...isDisabled, job]);
    setOpenDialog(true);
    setJobHandleConfirm(job);
    setValueHandleConfirm(approveOrRejectValue);
    setConfirmLabel(
      approveOrRejectValue === "Completed" ? "Approve" : "Reject"
    );
  };
  const handleCancel = () => {
    setOpenDialog(false);
    setJobHandleConfirm(null);
    setValueHandleConfirm(null);
    setRemarks(null);
    setConfirmLabel(null);
  };

  const handleRowClick = (index) => {
    const newRows = Array(rows.length).fill(false);
    let newOpenRows = null;
    newOpenRows = openRows.length === 0 ? newRows : openRows;
    newOpenRows = newOpenRows.map((row, i) => (i === index ? !row : false));
    let timeline = [];
    rows[index].task.activityList.forEach((item) => {
      const sequence = item.sequence; // Extracting sequence from activityId
      const activityStatus = item.activityStatus;
      // Check if a sequence object already exists
      const sequenceObject = timeline.find((obj) => obj.sequence === sequence);
      if (sequenceObject) {
        // If sequence object exists, push activity to its activity array
        sequenceObject.activity.push({
          activityName: item.activityName,
          activityStatus: item.actvityStatus,
        });
      } else {
        // If sequence object does not exist, create a new sequence object
        timeline.push({
          sequence,
          activity: [
            {
              activityName: item.activityName,
              activityStatus: item.actvityStatus,
            },
          ],
        });
      }
    });
    setTimelineEvent(timeline);
    setOpenRows(newOpenRows);
  };

  const handleApproveReject = (job, approveOrRejectValue) => {
    const updatedJob = {
      ...job,
      remarks: remarks,
      jobStatus: approveOrRejectValue,
      actualJobEndTime: new Date(),
    };

    updateJobAndActivity(updatedJob);
    setRenderTrigger(renderTrigger + 1);
    setRemarks(null);
    setConfirmLabel(null);
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.8rem",
        }}
      >
        <Typography sx={{ fontSize: "0.9rem", fontWeight: "600" }}>
          Job Details
        </Typography>
        <TextField
          id="search1"
          size="small"
          label="Search"
          value={filter}
          onChange={handleFilterChange}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <TableContainer
        component={Paper}
        sx={{ border: "1px solid #e0e0e0", boxShadow: "none", maxHeight: 1000 }}
      >
        <Table aria-label="collapsible table" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={styles.jobHead}></TableCell>

              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Job Name
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Progress
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Tag Name
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Priority
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Schedule Start Time
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Schedule Stop Time
                </Typography>
              </TableCell>

              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Status
                </Typography>
              </TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Start Review
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row, index) => {
              const isEvenRow = index % 2 === 0;
              return (
                <React.Fragment key={index}>
                  <TableRow
                    sx={{ "& > *": { borderBottom: "unset" } }}
                    style={{
                      backgroundColor: isEvenRow ? "#f5f5f5" : "white",
                      padding: "10px",
                    }}
                  >
                    <TableCell sx={styles.tableCell}>
                      <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => handleRowClick(index)}
                      >
                        {openRows[index] ? (
                          <KeyboardArrowDownIcon />
                        ) : (
                          <KeyboardArrowRightIcon />
                        )}
                      </IconButton>
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      <Tooltip title={row.jobID} placement="top">
                        <div style={{display:'flex', flexDirection:'row'}}>
                        <Typography>{row.jobName}</Typography>
                        {row.task.activityList.find((act)=>act.enforce===true) && <Badge variant="dot" color="error"></Badge>}
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      <ActivityProgress activityList={row.task.activityList} />
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {row.groupId === null ? (
                        ""
                      ) : (
                        <Chip variant="filled" label={row.groupId} />
                      )}
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      <Chip
                        size="small"
                        label={row.priority}
                        color={
                          row.priority === "Critical"
                            ? "error"
                            : row.priority === "Normal"
                            ? "info"
                            : "warning"
                        }
                      />
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {convertToDate(row.scheduledJobStartTime)}
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {convertToDate(row.scheduledJobEndTime)}
                    </TableCell>

                    <TableCell sx={styles.tableCell} align="center">
                      {/* <Chip
                        
                        size="small"
                        
                        label={row.jobStatus}
                        color={
                          row.jobStatus.toLowerCase() === "started"
                            ? "success"
                            : row.jobStatus.toLowerCase() === "review start"
                            ? "primary"
                            : row.jobStatus.toLowerCase() ===
                              "sent for approval"
                            ? "success"
                            : row.jobStatus.toLowerCase() === "rejected"
                            ? "error"
                            : "default"
                        }
                      /> */}
                      <>
                        {row.jobStatus === "Completed" ? (
                          <MuiTooltip title="Completed" placement="right">
                            <PrimeReactButton
                              icon="pi pi-check"
                              rounded
                              text
                              raised
                              //size="small"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#e3f2fd",
                              }}
                              aria-label="Filter"
                            />
                          </MuiTooltip>
                        ) : row.jobStatus === "Rejected" ? (
                          <MuiTooltip title="Rejected" placement="right">
                            <PrimeReactButton
                              icon="pi pi-times"
                              rounded
                              text
                              raised
                              //size="small"
                              severity="danger"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#fce4ec",
                              }}
                            />
                          </MuiTooltip>
                        ) : row.jobStatus === "Sent For Approval" ? (
                          <MuiTooltip
                            title="Sent For Approval"
                            placement="right"
                          >
                            <PrimeReactButton
                              icon="pi pi-send"
                              rounded
                              text
                              raised
                              // size="small"
                              severity="success"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#e8f5e9",
                              }}
                            />
                          </MuiTooltip>
                        ) : row.jobStatus === "Started" ? (
                          <MuiTooltip title="Started" placement="right">
                            <PrimeReactButton
                              icon="pi pi-play"
                              rounded
                              text
                              raised
                              size="small"
                              severity="help"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#ede7f6",
                              }}
                            />
                          </MuiTooltip>
                        ) : row.jobStatus === "Review Started" ? (
                          <MuiTooltip title="Review Started" placement="right">
                            <PrimeReactButton
                              icon="pi pi-file-check"
                              rounded
                              text
                              raised
                              //size="small"
                              severity="secondary"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#e0e0e0",
                              }}
                            />
                          </MuiTooltip>
                        ) : row.jobStatus === "Not Started" ? (
                          <MuiTooltip title="Not Started" placement="right">
                            <PrimeReactButton
                              //icon="pi pi-stopwatch"
                              icon=<i
                                className="pi pi-stopwatch"
                                style={{ color: "#616161" }}
                              ></i>
                              rounded
                              text
                              raised
                              //size="small"
                              //severity="secondary"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "default",
                                boxShadow: "none",
                                background: "#eeeeee",
                              }}
                            />
                          </MuiTooltip>
                        ) : (
                          ""
                        )}
                      </>
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {row.reviewStarted &&
                        row.jobStatus !== "Review Started" &&
                        row.jobStatus !== "Completed" &&
                        row.jobStatus !== "Rejected" && (
                          <Box sx={{ display: "flex", flexDirection: "row" }}>
                            <Tooltip title="Completed" placement="top">
                              <IconButton
                                color="success"
                                onClick={() =>
                                  handleDialogOpen(row, "Completed")
                                }
                                disabled={isDisabled.includes(row)}
                              >
                                <DoneIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Rejected" placement="top">
                              <IconButton
                                color="error"
                                onClick={() =>
                                  handleDialogOpen(row, "Rejected")
                                }
                                disabled={isDisabled.includes(row)}
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ padding: 0 }} colSpan={12}>
                      <Collapse
                        in={openRows[index]}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box sx={{ margin: 1 }}>
                          <Table size="small" aria-label="purchases">
                            <TableHead>
                              <TableRow
                                style={{
                                  backgroundColor: isEvenRow
                                    ? "#f5f5f5"
                                    : "white",
                                  padding: "10px",
                                }}
                              >
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "7%",
                                    //background:"blue"
                                  }}
                                >
                                  Order
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                    //background:"blue"
                                  }}
                                >
                                  Activity Name
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "10%",
                                    // background:"blue"
                                  }}
                                >
                                  Performer
                                </TableCell>

                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "10%",
                                    // background:"blue"
                                  }}
                                >
                                  Approver
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    //width: "10%",
                                  }}
                                >
                                  Log book
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "26%",
                                    // background:"red"
                                  }}
                                >
                                  Schedule Start Time vs Stop Time
                                </TableCell>
                                {/* <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Schedule Stop Time
                                </TableCell> */}
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,

                                    width: "26%",
                                  }}
                                >
                                  Actual Start Time vs Stop Time
                                </TableCell>
                                {/* <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Actual Stop Time
                                </TableCell> */}
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "10%",
                                  }}
                                >
                                  Status
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {row.task.activityList.map(
                                (activity, activityIndex) => (
                                  <TableRow key={activityIndex}>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {activity.sequence}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      
                                        
                                        <Chip label={activity.activityName} color={ activity.enforce === true ? "error": "default"}/>
                                     
                                    </TableCell>
                                    <TableCell align="center">
                                      <Tooltip
                                        placement="top"
                                        title={
                                          activity.performer?.length > 0
                                            ? activity.performer
                                            : activity.groupOrDeptName
                                        }
                                      >
                                        <Badge
                                          sx={{
                                            "& .MuiBadge-badge": {
                                              backgroundColor:
                                                activity.performerType ===
                                                "Performer"
                                                  ? "#29b6f6"
                                                  : "#ff9800",
                                            },
                                          }}
                                          overlap="circular"
                                          badgeContent={
                                            activity.performerType ===
                                            "Performer" ? (
                                              <PersonIcon
                                                sx={{
                                                  fontSize: "0.65rem",
                                                  background: "#29b6f6",
                                                  color: "white",
                                                }}
                                              />
                                            ) : (
                                              <GroupIcon
                                                sx={{
                                                  fontSize: "0.65rem",
                                                  color: "white",
                                                }}
                                              />
                                            )
                                          }
                                        >
                                          <Avatar
                                            //sizes={10}
                                            sx={{
                                              bgcolor:
                                                activity.performerType ===
                                                "Performer"
                                                  ? "#29b6f6"
                                                  : "#ff9800",
                                              fontSize: "0.90rem",
                                              width: "35px",
                                              height: "35px",
                                            }}
                                          >
                                            {activity.performer?.length > 0
                                              ? deriveInitials(
                                                  activity.performer
                                                )
                                              : deriveInitials(
                                                  activity.groupOrDeptName
                                                )}
                                          </Avatar>
                                        </Badge>
                                      </Tooltip>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Tooltip
                                        placement="top"
                                        title={activity.approver}
                                      >
                                        <Badge
                                          sx={{
                                            "& .MuiBadge-badge": {
                                              backgroundColor: "#9c27b0",
                                            },
                                          }}
                                          overlap="circular"
                                          badgeContent={
                                            <PersonIcon
                                              sx={{
                                                fontSize: "0.65rem",
                                                background: "#9c27b0",
                                                color: "white",
                                              }}
                                            />
                                          }
                                        >
                                          <Avatar
                                            //sizes={10}
                                            sx={{
                                              bgcolor: "#9c27b0",
                                              fontSize: "0.90rem",
                                              width: "35px",
                                              height: "35px",
                                            }}
                                          >
                                            {deriveInitials(activity.approver)}
                                          </Avatar>
                                        </Badge>
                                      </Tooltip>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {activity.actvityStatus !==
                                        "Not Started" &&
                                      activity.actvityStatus !== "Rejected" ? (
                                        <Tooltip
                                          title="Click Here to View Logbook"
                                          placement="top"
                                        >
                                          <Chip
                                            size="small"
                                            color="info"
                                            label={activity.logbook}
                                            onClick={() => {
                                              handleLinkClick(row, activity);
                                            }}
                                          />
                                        </Tooltip>
                                      ) : (
                                        <Chip
                                          size="small"
                                          color="default"
                                          label={activity.logbook}
                                        />
                                      )}
                                    </TableCell>

                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {/* {convertToDate(
                                        activity.scheduledActivityStartTime
                                      )} */}
                                      <>
                                        <p
                                          style={{
                                            margin: "0 0 4px 0",
                                            padding: 0,
                                          }}
                                        >
                                          {convertToDate(
                                            activity.scheduledActivityStartTime
                                          )}
                                        </p>
                                        <p style={{ margin: 0, padding: 0 }}>
                                          {convertToDate(
                                            activity.scheduledActivityEndTime
                                          )}
                                        </p>
                                      </>
                                    </TableCell>
                                    {/* <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {convertToDate(
                                        activity.scheduledActivityEndTime
                                      )}
                                    </TableCell> */}
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,

                                        width: "14%",
                                      }}
                                      align="center"
                                    >
                                      {/* {activity.actualActivityStartTime === null
                                        ? "-"
                                        : convertToDate(
                                            activity.actualActivityStartTime
                                          )} */}
                                      <>
                                        <p
                                          style={{
                                            margin: "0 0 4px 0",
                                            padding: 0,
                                          }}
                                        >
                                          {activity.actualActivityStartTime ===
                                          null
                                            ? "-"
                                            : convertToDate(
                                                activity.actualActivityStartTime
                                              )}
                                        </p>
                                        <p style={{ margin: 0, padding: 0 }}>
                                          {activity.actualActivityEndTime ===
                                          null
                                            ? "-"
                                            : convertToDate(
                                                activity.actualActivityEndTime
                                              )}
                                        </p>
                                      </>
                                    </TableCell>
                                    {/* <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {activity.actualActivityEndTime === null
                                        ? "-"
                                        : convertToDate(
                                            activity.actualActivityEndTime
                                          )}
                                    </TableCell> */}
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {/* <Chip
                                        size="small"
                                        label={activity.actvityStatus}
                                        color={
                                          activity.actvityStatus === "Completed"
                                            ? "success"
                                            : activity.actvityStatus ===
                                              "Sent For Approval"
                                            ? "primary"
                                            : "default"
                                        }
                                        
                                      /> */}
                                      <>
                                        {activity.actvityStatus ===
                                        "Completed" ? (
                                          <MuiTooltip
                                            title="Completed"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              icon="pi pi-check"
                                              rounded
                                              text
                                              raised
                                              //size="small"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#e3f2fd",
                                              }}
                                              aria-label="Filter"
                                            />
                                          </MuiTooltip>
                                        ) : activity.actvityStatus ===
                                          "Rejected" ? (
                                          <MuiTooltip
                                            title="Rejected"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              icon="pi pi-times"
                                              rounded
                                              text
                                              raised
                                              //size="small"
                                              severity="danger"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#fce4ec",
                                              }}
                                            />
                                          </MuiTooltip>
                                        ) : activity.actvityStatus ===
                                          "Sent For Approval" ? (
                                          <MuiTooltip
                                            title="Sent For Approval"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              icon="pi pi-send"
                                              rounded
                                              text
                                              raised
                                              // size="small"
                                              severity="success"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#e8f5e9",
                                              }}
                                            />
                                          </MuiTooltip>
                                        ) : activity.actvityStatus ===
                                          "Started" ? (
                                          <MuiTooltip
                                            title="Started"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              icon="pi pi-play"
                                              rounded
                                              text
                                              raised
                                              size="small"
                                              severity="help"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#ede7f6",
                                              }}
                                            />
                                          </MuiTooltip>
                                        ) : activity.actvityStatus ===
                                          "Review Started" ? (
                                          <MuiTooltip
                                            title="Review Started"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              icon="pi pi-file-check"
                                              rounded
                                              text
                                              raised
                                              //size="small"
                                              severity="secondary"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#e0e0e0",
                                              }}
                                            />
                                          </MuiTooltip>
                                        ) : activity.actvityStatus ===
                                          "Not Started" ? (
                                          <MuiTooltip
                                            title="Not Started"
                                            placement="right"
                                          >
                                            <PrimeReactButton
                                              //icon="pi pi-stopwatch"
                                              icon=<i
                                                className="pi pi-stopwatch"
                                                style={{ color: "#616161" }}
                                              ></i>
                                              rounded
                                              text
                                              raised
                                              //size="small"
                                              //severity="secondary"
                                              style={{
                                                height: "2.2rem",
                                                width: "2.2rem",
                                                cursor: "default",
                                                boxShadow: "none",
                                                background: "#eeeeee",
                                              }}
                                            />
                                          </MuiTooltip>
                                        ) : (
                                          ""
                                        )}
                                      </>
                                    </TableCell>
                                  </TableRow>
                                )
                              )}
                            </TableBody>
                          </Table>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
        <RemarksDialog
          setOpen={setOpenDialog}
          open={openDialog}
          proceedButtonClick={handleConfirm}
          handleClose={handleCancel}
          confirmLabel={confirmLabel}
          remarks={remarks}
          setRemarks={setRemarks}
        />
      </TableContainer>
      <Dialog
        visible={showLogbook}
        onHide={() => {
          setShowLogbook(false);
          setLogbookdata({});
        }}
        maximizable
        // style={{ width: "50vw" }}
        blockScroll
        // style={{
        //   width: "50vw",
        //   // height: "50vh",
        //   // display: "flex",
        //   // justifyContent: "center",
        //   // alignItems: "center",
        // }}
        // footer={dialogFooter}
      >
        <div>
          <LViewWithProps
            jobId={logbookdata.jobID}
            activityId={logbookdata.activityID}
          ></LViewWithProps>
        </div>
      </Dialog>
    </Box>
  );
}
