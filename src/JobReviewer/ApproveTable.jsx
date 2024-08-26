import React, { useEffect, useState } from "react";
import Paper from "@mui/material/Paper";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import IconButton from "@mui/material/IconButton";

import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import {
  Avatar,
  Badge,
  Button,
  Chip,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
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
    const activeForms = await getAllActiveFormInfo();
    let version = 0;
    activeForms.map((obj) => {
      if (obj.formName === activity.logbook) version = obj.versionNumber;
    });
    console.log("Form version", version);
    const logbooktransaction = await getAllTransactions(
      row.jobID,
      activity.activityId,
      activity.logbook,
      version
    );
    localStorage.setItem(process.env.REACT_APP_ACTIVITYID, activity.activityId);
    localStorage.setItem(process.env.REACT_APP_FORMNAME, activity.logbook);
    localStorage.setItem(process.env.REACT_APP_VERSIONNUMBER, version);
    const jobdetails = await getJobDetailsBasedOnJobId(row.jobID);
    addJobDetailsInLocalStorage(jobdetails);
    navigate("/workflow/LogbookForm");

    // navigate({pathname:"/LogbookForm",
    //   state: "Hello"
    // });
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

      jobStatus: approveOrRejectValue,
      actualJobEndTime: new Date(),
    };

    updateJobAndActivity(updatedJob);
    setRenderTrigger(renderTrigger + 1);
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
        sx={{ border: "1px solid #e0e0e0", boxShadow: "none",maxHeight:1000 }}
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
                      backgroundColor: isEvenRow ? "#f3f4f6" : "white",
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
                        <Typography>{row.jobName}</Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      <ActivityProgress activityList={row.task.activityList} />
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {row.groupId === null ? "" : <Chip label={row.groupId} />}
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
                      <Chip
                        //variant="outlined"
                        size="small"
                        // icon={
                        //   row.jobStatus === "Started" ? (
                        //     <PlayCircleIcon />
                        //   ) : row.jobStatus === "Not Started" ? (
                        //     <StopCircleIcon />
                        //   ) : row.jobStatus === "Rejected" ? (
                        //     <CancelIcon />
                        //   ) : (
                        //     ""
                        //   )
                        // }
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
                      />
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
                              <TableRow>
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
                                  Performer
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Log book
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Schedule Start Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Schedule Stop Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,

                                    width: "14%",
                                  }}
                                >
                                  Actual Start Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Actual Stop Time
                                </TableCell>
                                <TableCell
                                  sx={{
                                    ...styles.activityHead,
                                    ...styles.typography,
                                    width: "14%",
                                  }}
                                >
                                  Status
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              <TableRow>
                                <TableCell colSpan={9}>
                                  <Timeline
                                    activityList={row.task.activityList}
                                  />
                                </TableCell>
                              </TableRow>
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
                                      <Chip label={activity.activityName} />
                                    </TableCell>
                                    <TableCell align="center">
                                      <Tooltip
                                        placement="right"
                                        title={
                                          activity.performer?.length > 0
                                            ? activity.performer
                                            : activity.groupOrDeptName
                                        }
                                      >
                                        <Badge
                                          color={
                                            activity.performerType ===
                                            "Performer"
                                              ? "info"
                                              : "secondary"
                                          }
                                          overlap="circular"
                                          badgeContent={
                                            activity.performerType ===
                                            "Performer" ? (
                                              <PersonIcon
                                                sx={{ fontSize: "0.65rem" }}
                                              />
                                            ) : (
                                              <GroupIcon
                                                sx={{ fontSize: "0.65rem" }}
                                              />
                                            )
                                          }
                                        >
                                          <Avatar
                                            sizes={20}
                                            sx={{
                                              bgcolor:
                                                activity.performerType ===
                                                "Performer"
                                                  ? "#0288d1"
                                                  : "#9c27b0",
                                              //fontSize: "0.95rem",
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
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {activity.actvityStatus !==
                                        "Not Started" &&
                                      activity.actvityStatus !== "Rejected" ? (
                                        <Button
                                          // to={`/logbook`}
                                          // to={`/LogbookForm`,
                                          // state: {
                                          //   jobId: row.jobID,
                                          //   activityId: activity.activityId,
                                          //   userId: "info@greenwave.co.in",//Later on it will be changed dynamically
                                          //   formName: activity.logbook,
                                          //   versionNumber: null,
                                          //   transactionData:null,//for the first time the transaction data is null
                                          // },
                                          //  }
                                          onClick={() => {
                                            handleLinkClick(row, activity);
                                          }}
                                        >
                                          {activity.logbook}
                                        </Button>
                                      ) : (
                                        <span>{activity.logbook}</span>
                                      )}
                                    </TableCell>

                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {convertToDate(
                                        activity.scheduledActivityStartTime
                                      )}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      {convertToDate(
                                        activity.scheduledActivityEndTime
                                      )}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,

                                        width: "14%",
                                      }}
                                      align="center"
                                    >
                                      {activity.actualActivityStartTime === null
                                        ? "-"
                                        : convertToDate(
                                            activity.actualActivityStartTime
                                          )}
                                    </TableCell>
                                    <TableCell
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
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        ...styles.tableCell,
                                      }}
                                      align="center"
                                    >
                                      <Chip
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
                                        // icon={
                                        //   activity.actvityStatus ===
                                        //   "Completed" ? (
                                        //     <CheckCircleIcon />
                                        //   ) : activity.actvityStatus ===
                                        //     "Not Started" ? (
                                        //     <StopCircleIcon />
                                        //   ) : (
                                        //     <CancelIcon />
                                        //   )
                                        // }
                                      />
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
        <ConfirmationDialog
          setOpen={setOpenDialog}
          open={openDialog}
          handleConfirm={handleConfirm}
        />
      </TableContainer>
    </Box>
  );
}
