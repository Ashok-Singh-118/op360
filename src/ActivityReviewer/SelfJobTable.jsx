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
import { updateJobAndActivity } from "../JobPerformer/JobPerformerAPI";
import { render } from "@testing-library/react";
import {
  getAllActiveFormInfo,
  getAllTransactions,
} from "../Logbook/LogbookApi";
import { decryptTokenId } from "../helper/AuthService";
import { deepOrange, deepPurple } from "@mui/material/colors";
import { reviewForSelfAssignedJob } from "../SelfJobCreation/SelfJobCreationAPI";
import { setLocalVariablesForSelfJob } from "../SelfJobCreation/SelfJobHelper";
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

export default function SelfJobTable({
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
  const convertDate = (date) => {
    // const dateParts = date?.split(/[T\-:]/);
    // let formattedDate =
    //   dateParts[0] +
    //   "-" +
    //   dateParts[1] +
    //   "-" +
    //   dateParts[2] +
    //   "," +
    //   dateParts[3] +
    //   ":" +
    //   dateParts[4];

    return date;
  };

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
  async function handleLinkClick(row) {
    // localStorage.setItem("jobId", row.jobid);
    // localStorage.setItem("activityId", row.activityid);
    setLocalVariablesForSelfJob(
      row.jobid,
      row.activityid,
      row.jobname,
      row.reviewer,
      row.performer,
      row.status,
      row.remarks,
      row.formname,
      row.logbookversion,
      row.activitystarttime,
      row.activityendtime,
      row.reviewstarttime
    );
    navigate("/workflow/LogbookForm");

    // navigate({pathname:"/LogbookForm",
    //   state: "Hello"
    // });
  }
  const handleDialogOpen = (job,  value) => {
    setOpenDialog(true);
    setJobHandleConfirm(job);
    setValueHandleConfirm(value);
    setConfirmLabel(value==='Approved'?'Approve':"Reject")
  };
  
  const handleRowClick = (index) => {
    const newOpenRows = [...openRows];
    newOpenRows[index] = !newOpenRows[index];
    setOpenRows(newOpenRows);
  };
  const handleRemarksChange = (event) => {
    event.preventDefault();
    setRemarks(event.target.value);
  };
  const handleReview = (obj) => {
    let updatedRow = {
      ...obj,
      remarks: remarks,
      reviewstarttime: new Date(),
      status: "Review Started",
      //reviewerActivityStopTime:currentDate
    };
    console.log("Handle Review:", updatedRow);
    reviewForSelfAssignedJob(updatedRow);
    setRemarks(null);
  };

  const handleApproveReject = async () => {
    let updatedRow = {
      ...jobHandleConfirm,
      remarks: remarks,
      reviewendtime: new Date(),
      status: valueHandleConfirm,
      //reviewerActivityStopTime:currentDate
    };
    reviewForSelfAssignedJob(updatedRow);
    //console.log("Response:",response)
  };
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
            {/* <Typography fontWeight="bold">Self Jobs To Review</Typography> */}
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
            maxHeight: 1000,
            border: "1px solid #e0e0e0",
            boxShadow: "none",
          }}
        >
          <Table aria-label="table" stickyHeader>
            <TableHead>
              <TableRow sx={{ width: "max-content" }}>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Job Name
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Logbook
                  </Typography>
                </TableCell>

                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Performer
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    Start Time
                  </Typography>
                </TableCell>

                <TableCell align="center" sx={styles.jobHead}>
                  <Typography variant="body1" sx={styles.typography}>
                    End Time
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
                    <TableRow key={index}>
                      <TableCell align="center">
                        <Tooltip title={row.jobid}>
                          <Chip label={row.jobname} />
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        {row.status.trim().toLowerCase() ===
                          "review started" && (
                          <Button
                            sx={{ fontSize: "0.9rem", fontWeight: 400 }}
                            onClick={() => {
                              handleLinkClick(row);
                            }}
                          >
                            {row.formname}
                          </Button>
                        )}
                        {row.status.trim().toLowerCase() !==
                          "review started" && (
                          <Typography
                            sx={{ fontSize: "0.9rem", fontWeight: 400 }}
                          >
                            {row.formname}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                      <div style={{display:"grid",justifyItems:"center"}}>
                        <Tooltip title={row.performer}>
                          <Avatar
                            sx={{
                              bgcolor: deepPurple[500],
                            }}
                            style={{
                              width: "30px",
                              height: "30px",
                              fontSize: "0.85rem",
                            }}
                          >
                            {deriveInitials(row.performer)}
                          </Avatar>
                        </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell align="center">
                        {convertToDate(row.activitystarttime)}
                      </TableCell>
                      <TableCell align="center">
                        {convertToDate(row.activityendtime)}
                      </TableCell>
                      <TableCell align="center">
                        
                          <Typography>{row.remarks}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        {console.log("Self job status", row.status)}
                        {row.status.trim().toLowerCase() ===
                          "sent for approval" && (
                          <Button
                            variant="contained"
                            color="info"
                            size="small"
                            onClick={() => handleReview(row)}
                            // disabled={isDisabled.includes(activity)}
                          >
                            <Typography fontSize="10px">
                              Start Review
                            </Typography>
                          </Button>
                        )}
                        {row.status.trim().toLowerCase() ===
                          "review started" && (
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
                                  handleDialogOpen(row, "Approved")
                                }
                                // disabled={isDisabled.includes(activity)}
                              >
                                <DoneIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                              <IconButton
                                color="error"
                                onClick={() =>
                                  handleDialogOpen(row, "Rejected")
                                }
                                // disabled={isDisabled.includes(activity)}
                              >
                                <CloseIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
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
          {/* <ConfirmationDialog
            setOpen={setOpenDialog}
            open={openDialog}
            handleConfirm={handleConfirm}
          /> */}
        </TableContainer>
      </Panel>
    </Box>
  );
}
