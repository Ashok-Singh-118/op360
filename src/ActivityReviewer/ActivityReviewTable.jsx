import React, { useRef, useState } from "react";
import Paper from "@mui/material/Paper";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import { Tooltip as MuiTooltip } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import GroupIcon from "@mui/icons-material/Group";
import { Button as PrimeReactButton } from "primereact/button";
import {
  Button,
  TextField,
  InputAdornment,
  Chip,
  Tooltip,
  Badge,
  Avatar,
} from "@mui/material";
import Collapse from "@mui/material/Collapse";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import axios from "axios";
import ConfirmationDialog from "./ConfirmationDialog";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { Tag } from "primereact/tag";
import CancelIcon from "@mui/icons-material/Cancel";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import SendIcon from "@mui/icons-material/Send";
import {
  getJobDetailsBasedOnJobId,
  updateJobAndActivity,
} from "../JobPerformer/JobPerformerAPI";
import { addJobDetailsInLocalStorage } from "../JobPerformer/JobHelper";

import { render } from "@testing-library/react";
import {
  getAllActiveFormInfo,
  getAllTransactions,
} from "../Logbook/LogbookApi";
import { decryptTokenId } from "../helper/AuthService";
import { deepOrange, deepPurple } from "@mui/material/colors";
import { updateJobStatus } from "./ActivityReviewerAPI";
import { Panel } from "primereact/panel";
import RemarksDialog from "./RemarksDialog";

const styles = {
  typography: {
    fontSize: "0.9rem",
    color: "white",
    fontWeight: 400,
  },
  jobHead: {
    backgroundColor: "#263238",
    padding: "12px",
  },
  activityHead: {
    backgroundColor: "#546e7a",
  },
  tableCell: {
    padding: "10px",
  },
};

export default function ActivityReviewTable({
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
  const [activityHandleConfirm, setActivityHandleConfirm] = useState(null);
  const [valueHandleConfirm, setValueHandleConfirm] = useState(null);
  const [confirmLabel,setConfirmLabel]=useState(null)
  const navigate = useNavigate();
  const deriveInitials = (str) => {
    if (str === undefined || str === null || str === "") return;
    let list = str.split(".");
    let initials = (
      list.length > 1 ? list[0][0] + list[1][0] : list[0][0]
    ).toUpperCase();
    return initials;
  };
  
  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    console.log("Tenant Varaible from env : ", env_tenant);
    const encryptedTenant = sessionStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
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
  const handleFilterChange = (event) => {
    setFilter(event.target.value.trim());
  };
  const filteredRows = rows.filter((row) => {
    if (rows && rows.length > 0) {
      return Object.values(row).some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(filter.toLowerCase())
      );
    }
  });
  const handleConfirm = () => {
    handleApproveReject(
      jobHandleConfirm,
      activityHandleConfirm,
      valueHandleConfirm
    );
    setOpenDialog(false);
    setJobHandleConfirm(null);
    setActivityHandleConfirm(null);
    setValueHandleConfirm(null);
    setConfirmLabel(null)
    setRemarks(null)
    
  };
  const handleCancel=()=>{
    setOpenDialog(false);
    setJobHandleConfirm(null);
    setActivityHandleConfirm(null);
    setValueHandleConfirm(null);
    setRemarks(null)
    setConfirmLabel(null)
  }
  async function handleLinkClick(row, activity) {
    const activeForms = await getAllActiveFormInfo();
    let version = 0;
    activeForms.map((obj) => {
      if (obj.formName === activity.logbook) version = obj.versionNumber;
    });
    const logbooktransaction = await getAllTransactions(
      row.jobID,
      activity.activityId,
      activity.logbook,
      version
    );
    localStorage.setItem(process.env.REACT_APP_ACTIVITYID, activity.activityId);
    localStorage.setItem(process.env.REACT_APP_FORMNAME, activity.logbook);
    localStorage.setItem(process.env.REACT_APP_VERSIONNUMBER, version);

    const jobdetails = await getJobDetailsBasedOnJobId(row.jobID,getTenantID());
    addJobDetailsInLocalStorage(jobdetails);
    console.log("Form version", version);
    console.log("ACtive forms:", activeForms);

    navigate(
      "/workflow/LogbookForm"
      // {
      // state: {
      //   jobId: row.jobID,
      //   activityId: activity.activityId,
      //   userId: decryptTokenId(sessionStorage.getItem("username")), //Later on it will be changed dynamically
      //   formName: activity.logbook,
      //   versionNumber: version,
      //   transactionData:
      //     logbooktransaction.length > 0
      //       ? logbooktransaction[logbooktransaction.length - 1]
      //       : {}, //for the first time the transaction data is null
      // },
      // }
    );

    // navigate({pathname:"/LogbookForm",
    //   state: "Hello"
    // });
  }
  const handleDialogOpen = (job, activity, value) => {
    setOpenDialog(true);
    setJobHandleConfirm(job);
    setActivityHandleConfirm(activity);
    setValueHandleConfirm(value);
    setConfirmLabel(value==='Completed'?'Approve':"Reject")
  };
  const handleRowClick = (index) => {
    const newOpenRows = [...openRows];
    newOpenRows[index] = !newOpenRows[index];
    setOpenRows(newOpenRows);
  };
  
  const handleReview = (job, activity) => {
    setDisabled([...isDisabled, activity]);
    var options = {
      timeZone: "Asia/Kolkata",
      hour12: false, // Use 24-hour format
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    var options = {
      timeZone: "Asia/Kolkata",
      hour12: false, // Use 24-hour format
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    const currentDate = new Date()
      .toLocaleString("en-IN", options)
      .replace(/\//g, "-");
    let updatedActivity = {
      ...activity,
      reviewerActivityStartTime: new Date(),
      actvityStatus: "Review Started",
      //reviewerActivityStopTime:currentDate
    };
    const updatedJob = {
      ...job,
      task: {
        ...job.task,
        activityList: [{ ...updatedActivity }],
      },
    };
    updateJobAndActivity(updatedJob);
    setRemarks(null);
  };

  const handleApproveReject = async(job, activity, approveOrRejectValue) => {
    setDisabled([...isDisabled, activity]);
    var options = {
      timeZone: "Asia/Kolkata",
      hour12: false, // Use 24-hour format
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    var options = {
      timeZone: "Asia/Kolkata",
      hour12: false, // Use 24-hour format
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    const currentDate = new Date()
      .toLocaleString("en-IN", options)
      .replace(/\//g, "-");
    let updatedActivity = {
      ...activity,
      //reviewerActivityStartTime:currentDate,
      reviewerActivityStopTime: new Date(),
      actvityStatus: approveOrRejectValue,
      remarks: remarks != null ? remarks : activity.remarks,
      actualActivityStartTime:
        approveOrRejectValue === "Rejected"
          ? null
          : activity.actualActivityStartTime,
      actualActivityEndTime:
        approveOrRejectValue === "Rejected"
          ? null
          : activity.actualActivityEndTime,
    };
    const updatedJob = {
      ...job,
      task: {
        ...job.task,
        activityList: [{ ...updatedActivity }],
      },
    };
    await updateJobAndActivity(updatedJob);
    approveOrRejectValue === "Completed" && updateJobStatus(job.jobID);
    setRenderTrigger(renderTrigger + 1);
  };
  const handleDownloadBlob = (file, filename) => {
    if (file === undefined) return;
    // Decode the Base64 string
    const byteCharacters = atob(file);

    // Convert to byte array
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    // Check for PNG signature bytes
    if (
      checkSignature(
        byteArray,
        [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
      )
    ) {
      downloadFile(byteArray, filename, "image/png");
    }
    // Check for JPEG signature bytes
    else if (checkSignature(byteArray, [0xff, 0xd8, 0xff])) {
      downloadFile(byteArray, filename, "image/jpeg");
    }
    // Check for PDF signature bytes
    else if (checkSignature(byteArray, [0x25, 0x50, 0x44, 0x46])) {
      downloadFile(byteArray, filename, "application/pdf");
    } else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      downloadFile(
        byteArray,
        filename,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    }
    // Check for Word (DOC, DOCX) signature bytes
    else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      downloadFile(
        byteArray,
        filename,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    }
    // Check for Excel (XLS, XLSX) signature bytes
    else {
      downloadFile(byteArray, filename, "application/octet-stream");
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
    // Create Blob from byte array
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

  // Example usage:
  // handleDownloadBlob(base64Data, 'filename.pdf');
  const ref = useRef(null);

  return (
    <Box>
      <Panel
        className="tabViewStyle forBorderRadius noPadding"
        ref={ref}
        header={
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              padding: "0.5rem 0rem",
            }}
          >
            {/* <Typography fontWeight="bold" sx={{ fontSize: "0.85rem" }}>
              Activities To Review
            </Typography> */}
            <TextField
              size="small"
              id="search1"
              label="Search"
              value={filter}
              placeholder="Enter Job Id"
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
        }
        toggleable
      >
        {/* <TextField
          size="small"
          id="search1"
          label="Search"
          value={filter}
          placeholder="Enter Job Id"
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
        /> */}
        <TableContainer
          component={Paper}
          sx={{
            maxHeight: 600,
            border: "1px solid #e0e0e0",
            boxShadow: "none",
          }}
        >
          <Table aria-label="table" stickyHeader>
            {/* <TableHead>
                              <TableRow sx={{ width: "max-content" }}>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Order
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Activity Name
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Log book
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Schedule Start Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Schedule Stop Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Actual Start Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Actual Stop Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Status
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Attachment
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Remarks
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                  }}
                                >
                                  Action
                                </TableCell>
                              </TableRow>
                            </TableHead> */}
            <TableHead>
              <TableRow>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Job Name
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Activity Name
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Performer
                  </Typography>
                </TableCell>

                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Schedule Start Time vs Stop Time
                  </Typography>
                </TableCell>
                {/* <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Schedule Stop Time
                </Typography>
              </TableCell> */}

                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Actual Start Time vs Stop Time
                  </Typography>
                </TableCell>
                {/* <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Actual Stop Time
                </Typography>
              </TableCell> */}
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Status
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Attachment
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Remarks
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Action
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.map((row, index) => {
                return (
                  <React.Fragment key={index}>
                    {row.task.activityList.map((activity, activityIndex) => (
                      <TableRow key={activityIndex}>
                        <TableCell align="center">
                          <Tooltip title={row.jobID} placement="right">
                            <Typography
                              sx={{ fontSize: "0.9rem", fontWeight: 600 }}
                            >
                              {" "}
                              {row.jobName}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title={activity.logbook}>
                            {activity.actvityStatus === "Review Started" ? (
                              <Chip
                                label={activity.activityName}
                                color="info"
                                onClick={() => {
                                  handleLinkClick(row, activity);
                                }}
                              ></Chip>
                            ) : (
                              <Chip label={activity.activityName}></Chip>
                            )}
                          </Tooltip>
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip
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
                                    activity.performerType === "Performer"
                                      ? "#29b6f6"
                                      : "#ff9800",
                                },
                              }}
                              overlap="circular"
                              badgeContent={
                                activity.performerType === "Performer" ? (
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
                                sx={{
                                  bgcolor:
                                    activity.performerType === "Performer"
                                      ? "#29b6f6"
                                      : "#ff9800",
                                }}
                                style={{
                                  width: "30px",
                                  height: "30px",
                                  fontSize: "0.85rem",
                                }}
                              >
                                {activity.performer?.length > 0
                                  ? deriveInitials(activity.performer)
                                  : deriveInitials(activity.groupOrDeptName)}
                              </Avatar>
                            </Badge>
                          </Tooltip>
                        </TableCell>
                        <TableCell align="center">
                          {/* {convertToDate(activity.scheduledActivityStartTime)} */}
                          {/* {convertToDate(activity.scheduledActivityEndTime)} */}
                          <>
                            <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                              {convertToDate(
                                activity.scheduledActivityStartTime
                              )}
                            </p>
                            <p style={{ margin: 0, padding: 0 }}>
                              {convertToDate(activity.scheduledActivityEndTime)}
                            </p>
                          </>
                        </TableCell>
                        {/* <TableCell align="center">
                        {convertToDate(activity.scheduledActivityEndTime)}
                      </TableCell> */}
                        <TableCell align="center">
                          <>
                            <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                              {activity.actualActivityStartTime === null
                                ? "-"
                                : convertToDate(
                                    activity.actualActivityStartTime
                                  )}
                            </p>
                            <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                              {activity.actualActivityEndTime === null
                                ? "-"
                                : convertToDate(activity.actualActivityEndTime)}
                            </p>
                          </>
                        </TableCell>

                        <TableCell align="center">
                          {/* {activity.actvityStatus} */}
                          {/* <Chip
                          size="small"
                         
                          label={activity.actvityStatus}
                          color={
                            activity.actvityStatus === "Started"
                              ? "success"
                              : activity.actvityStatus === "Not Started"
                              ? "primary"
                              : activity.actvityStatus === "Sent For Approval"
                              ? "success"
                              : activity.actvityStatus === "Rejected"
                              ? "error"
                              : "warning"
                          }
                        /> */}
                          <>
                            {activity.actvityStatus === "Completed" ? (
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
                            ) : activity.actvityStatus === "Rejected" ? (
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
                            ) : activity.actvityStatus === "Started" ? (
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
                            ) : activity.actvityStatus === "Review Started" ? (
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
                            ) : activity.actvityStatus === "Not Started" ? (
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
                        <TableCell align="center">
                          {activity.actvityStatus === "Review Started" &&
                            activity.activityFileData !== null &&
                            activity.activityFileData !== undefined && (
                              <IconButton
                                variant="contained"
                                onClick={() =>
                                  handleDownloadBlob(
                                    activity.activityFileData,
                                    activity.actFile
                                  )
                                }
                                //disabled={!(activity.actvityStatus==='Sent For Approval')}
                              >
                                <CloudDownloadIcon color="success" />
                              </IconButton>
                            )}
                        </TableCell>
                        <TableCell align="center">
                          
                            <Typography>{activity.remarks}</Typography>
                          
                        </TableCell>
                        <TableCell align="center">
                          {activity.actvityStatus === "Sent For Approval" && (
                            <Button
                              variant="contained"
                              color="info"
                              size="small"
                              onClick={() => handleReview(row, activity)}
                              disabled={isDisabled.includes(activity)}
                            >
                              <Typography fontSize="10px">
                                Start Review
                              </Typography>
                            </Button>
                          )}
                          {activity.actvityStatus === "Review Started" && (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "row",
                              }}
                            >
                              <Tooltip title="Approve">
                                <IconButton
                                  variant="contained"
                                  color="success"
                                  onClick={() =>
                                    handleDialogOpen(row, activity, "Completed")
                                  }
                                  disabled={isDisabled.includes(activity)}
                                >
                                  <DoneIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Reject">
                                <IconButton
                                  color="error"
                                  onClick={() =>
                                    handleDialogOpen(row, activity, "Rejected")
                                  }
                                  disabled={isDisabled.includes(activity)}
                                >
                                  <CloseIcon />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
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
      </Panel>
    </Box>
  );
}
