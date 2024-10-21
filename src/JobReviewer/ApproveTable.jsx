import DoneIcon from "@mui/icons-material/Done";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import {
  Avatar,
  Badge, Chip,
  InputAdornment, Tooltip as MuiTooltip, TextField,
  Tooltip
} from "@mui/material";
import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Button as PrimeReactButton } from "primereact/button";
import React, { useState } from "react";
import LViewWithProps from "../Logbook/View/LViewWithProps";
//import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import CancelIcon from "@mui/icons-material/Cancel";
import GroupIcon from "@mui/icons-material/Group";
import PersonIcon from "@mui/icons-material/Person";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { deriveInitials } from "../JobPerformer/JobHelper";
import {
  updateJobAndActivity
} from "../JobPerformer/JobPerformerAPI";

import { Dialog } from "primereact/dialog";
import RemarksDialog from "../ActivityReviewer/RemarksDialog";
import { formatDatetime } from "../JobAssign/helper";
import { decryptTokenId } from "../helper/AuthService";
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
  const [openRows, setOpenRows] = useState(Array(rows.length).fill(false));//State to  track which rows are open
  const [remarks, setRemarks] = useState(null);//State to hold remarks
  const [openDialog, setOpenDialog] = useState(false);//state  to track dialog visibility
  const [jobHandleConfirm, setJobHandleConfirm] = useState(null);//state to hold the job to update after confirm is clicked through popup
  const [valueHandleConfirm, setValueHandleConfirm] = useState(null);//state to hold whether the job is accepted or rejected
  const [timelineEvent, setTimelineEvent] = useState([]);//state to display timeline, currently not used
  const [showLogbook, setShowLogbook] = useState(false);//state to show logbook
  const [logbookdata, setLogbookdata] = useState({});//state to hold logbook data
  const [confirmLabel, setConfirmLabel] = useState(null);//state to hold the label to display in  the confirm dialog


  const navigate = useNavigate();//state to navigate to a given page, currently not used
  const filteredRows = rows.filter((row) => {
    if (rows && rows.length > 0) {
      return Object.values(row).some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(filter.toLowerCase())
      );
    }
  });//filter rows based on input
  
  //Function to fetch decrypted tenant id from session storage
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
  //Function to show logbook, called when a logbook is clicked
  async function handleLinkClick(row, activity) {
    console.log("Handle link click");
    setShowLogbook(true);
    setLogbookdata({ jobID: row.jobID, activityID: activity.activityId });
  }
  //Function to filter jobs based on input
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

  /**
   * Function to update the job and remove the modal
   */
  const handleConfirm = () => {
    setOpenDialog(false);

    handleApproveReject(jobHandleConfirm, valueHandleConfirm);
  };
  /**
   * Function to open a popup to confirm update in datebase
   */
  const handleDialogOpen = (job, approveOrRejectValue) => {
    setDisabled([...isDisabled, job]);
    setOpenDialog(true);
    setJobHandleConfirm(job);
    setValueHandleConfirm(approveOrRejectValue);
    setConfirmLabel(
      approveOrRejectValue === "Completed" ? "Approve" : "Reject"
    );
  };
  //Function to reset the states when a popup is closed
  const handleCancel = () => {
    setOpenDialog(false);
    setJobHandleConfirm(null);
    setValueHandleConfirm(null);
    setRemarks(null);
    setConfirmLabel(null);
  };
  //Function to expand a job and display it's activities
  const handleRowClick = (index) => {
    const newRows = Array(rows.length).fill(false);// Create a new array to track the open/closed state of each row, initialized to false
    let newOpenRows = null;
    newOpenRows = openRows.length === 0 ? newRows : openRows;// Initialize newOpenRows; if there are no currently open rows, use the newRows array
    newOpenRows = newOpenRows.map((row, i) => (i === index ? !row : false));
    let timeline = [];// Initialize an empty array to hold the timeline of activities
    
    rows[index].task.activityList.forEach((item) => {// Iterate over the activityList of the clicked job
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
  //Function to approve or reject a job
  const handleApproveReject = (job, approveOrRejectValue) => {
    const updatedJob = {
      ...job,
      remarks: remarks,
      jobStatus: approveOrRejectValue,
      actualJobEndTime: new Date(),
    };//update the value of the job

    updateJobAndActivity(updatedJob);//call the  function to update the job and activity

    setRenderTrigger(renderTrigger + 1);//update the state which calls the useeffect
    setRemarks(null);
    setConfirmLabel(null);
  };

  return (
    <Box>{/* Main container for the job details section */}
      <Box
        sx={{
          display: "flex",// Use flexbox for layout
          flexDirection: "row",// Arrange items in a row
          alignItems: "center",// Center items vertically
          justifyContent: "space-between",// Space items evenly
          marginBottom: "0.8rem",// Margin below this box
        }}
      >
        {/* Typography component for the section title */}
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
      {/* Table container to display the job details table */}
      <TableContainer
        component={Paper}
        sx={{ border: "1px solid #e0e0e0", boxShadow: "none", maxHeight: 1000 }}
        // style the table
      >
        {/* collapsible table */}
        <Table aria-label="collapsible table" stickyHeader>
          {/* Table header */}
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
          {/* Body of the table */}
          <TableBody>
            {filteredRows.map((row, index) => {
              const isEvenRow = index % 2 === 0;//constant to check whether the current row is even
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
                        <div style={{ display: "flex", flexDirection: "row" }}>
                          <Chip label={row.jobName}></Chip>
                          {row.task.activityList.find(
                            (act) => act.enforce === true
                          ) && <Badge variant="dot" color="warning"></Badge>}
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
                      {formatDatetime(row.scheduledJobStartTime)}
                      {/* Function to format datetime */}
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {formatDatetime(row.scheduledJobEndTime)}
                      {/* Function to format datetime */}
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
                      {/* Display job status using prime react icons. Different icons for different status */}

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
                                      <Chip
                                        label={activity.activityName}
                                        color={
                                          activity.enforce === true
                                            ? "warning"
                                            : "default"
                                        }
                                      />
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
                                      {activity.logbook?.length > 0 && (
                                        <>
                                          {activity.actvityStatus !==
                                            "Not Started" &&
                                          activity.actvityStatus !==
                                            "Rejected" ? (
                                            <Tooltip
                                              title="Click Here to View Logbook"
                                              placement="top"
                                            >
                                              <Chip
                                                size="small"
                                                color="info"
                                                label={activity.logbook}
                                                onClick={() => {
                                                  handleLinkClick(
                                                    row,
                                                    activity
                                                  );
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
                                        </>
                                      )}

                                      {!activity.logbook?.length && <div>---</div>}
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
                                          {formatDatetime(
                                            activity.scheduledActivityStartTime
                                          )}
                                        </p>
                                        <p style={{ margin: 0, padding: 0 }}>
                                          {formatDatetime(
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
                                            : formatDatetime(
                                                activity.actualActivityStartTime
                                              )}
                                        </p>
                                        <p style={{ margin: 0, padding: 0 }}>
                                          {activity.actualActivityEndTime ===
                                          null
                                            ? "-"
                                            : formatDatetime(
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
