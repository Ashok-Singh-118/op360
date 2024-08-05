import React, { useState } from "react";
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
import {
  Button,
  TextField,
  InputAdornment,
  Chip,
  Tooltip,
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
  const navigate = useNavigate();

  const convertToDate = (date) => {
    const dateParts = date.split(/[T\-:]/);
    let formattedDate =
      dateParts[0] +
      "-" +
      dateParts[1] +
      "-" +
      dateParts[2] +
      "," +
      dateParts[3] +
      ":" +
      dateParts[4];

    return formattedDate;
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
  };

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
    console.log("Logbook transaction::", logbooktransaction);
    console.log(
      "Transaction::",
      row.jobID,
      activity.activityId,
      activity.logbook,
      1
    );
    console.log("Form version", version);
    console.log("ACtive forms:", activeForms);
    navigate("/workflow/LogbookForm", {
      state: {
        jobId: row.jobID,
        activityId: activity.activityId,
        userId: decryptTokenId(sessionStorage.getItem("username")), //Later on it will be changed dynamically
        formName: activity.logbook,
        versionNumber: version,
        transactionData:
          logbooktransaction.length > 0
            ? logbooktransaction[logbooktransaction.length - 1]
            : {}, //for the first time the transaction data is null
      },
    });

    // navigate({pathname:"/LogbookForm",
    //   state: "Hello"
    // });
  }
  const handleDialogOpen = (job, activity, value) => {
    setOpenDialog(true);
    setJobHandleConfirm(job);
    setActivityHandleConfirm(activity);
    setValueHandleConfirm(value);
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

  const handleApproveReject = (job, activity, approveOrRejectValue) => {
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
    updateJobAndActivity(updatedJob);
    setRenderTrigger(renderTrigger + 1);
  };
  const handleDownloadBlob = (file) => {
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
      downloadFile(byteArray, "image.png", "image/png");
    }
    // Check for JPEG signature bytes
    else if (checkSignature(byteArray, [0xff, 0xd8, 0xff])) {
      downloadFile(byteArray, "image.jpg", "image/jpeg");
    }
    // Check for PDF signature bytes
    else if (checkSignature(byteArray, [0x25, 0x50, 0x44, 0x46])) {
      downloadFile(byteArray, "document.pdf", "application/pdf");
    } else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      downloadFile(
        byteArray,
        "spreadsheet.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    }
    // Check for Word (DOC, DOCX) signature bytes
    else if (checkSignature(byteArray, [0x50, 0x4b, 0x03, 0x04])) {
      downloadFile(
        byteArray,
        "document.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    }
    // Check for Excel (XLS, XLSX) signature bytes
    else {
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

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.5rem 1rem",
        }}
      >
        <Typography fontWeight="bold">Activities To Review</Typography>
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

      <TableContainer component={Paper}>
        <Table
          aria-label="collapsible table"
          stickyHeader
          sx={{ padding: "0 !important" }}
        >
          <TableHead>
            <TableRow>
              <TableCell align="left" sx={styles.jobHead}></TableCell>
              <TableCell align="center" sx={styles.jobHead}>
                <Typography variant="body1" sx={styles.typography}>
                  Job Name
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
                      padding: "0.5rem",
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
                        <Typography fontWeight="600">{row.jobName}</Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {
                        <Chip
                          size="small"
                          color={
                            row.priority == "Critical"
                              ? "error"
                              : row.priority == "Normal"
                              ? "info"
                              : "warning"
                          }
                          label={row.priority}
                        />
                      }
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {convertToDate(row.scheduledJobStartTime)}
                    </TableCell>
                    <TableCell sx={styles.tableCell} align="center">
                      {convertToDate(row.scheduledJobEndTime)}
                    </TableCell>

                    <TableCell sx={styles.tableCell} align="center">
                      {
                        /* <Chip
                        label={row?.jobStatus}
                        color={row?.jobStatus === "Started" ? "warning" : "danger"}
                        color="warning"
                        variant="outlined"
                      /> */

                        <Chip
                          size="small"
                          icon={
                            row.jobStatus === "Started" ? (
                              <PlayCircleIcon />
                            ) : row.jobStatus === "Not Started" ? (
                              <StopCircleIcon />
                            ) : (
                              <CancelIcon />
                            )
                          }
                          label={row.jobStatus}
                          color={
                            row.jobStatus === "Started"
                              ? "success"
                              : row.jobStatus === "Not Started"
                              ? "primary"
                              : "error"
                          }
                        />
                      }
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{ paddingBottom: 0, paddingTop: 0 }}
                      colSpan={12}
                    >
                      <Collapse
                        in={openRows[index]}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box>
                          <Table
                            size="small"
                            aria-label="purchases"
                            sx={{ background: "" }}
                          >
                            <TableHead>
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
                            </TableHead>
                            <TableBody>
                              {row.task.activityList.map(
                                (activity, activityIndex) => (
                                  <TableRow key={activityIndex}>
                                    <TableCell>{activity.sequence}</TableCell>
                                    <TableCell>
                                      <Chip label={activity.activityName} />
                                    </TableCell>
                                    <TableCell>
                                      {activity.actvityStatus !==
                                      "Not Started" ? (
                                        <Button
                                          onClick={() => {
                                            handleLinkClick(row, activity);
                                          }}
                                        >
                                          {activity.logbook}
                                        </Button>
                                      ) : (
                                        <Typography>
                                          {activity.logbook}
                                        </Typography>
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {convertToDate(
                                        activity.scheduledActivityStartTime
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {convertToDate(
                                        activity.scheduledActivityEndTime
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {activity.actualActivityStartTime === null
                                        ? "-"
                                        : convertToDate(
                                            activity.actualActivityStartTime
                                          )}
                                    </TableCell>
                                    <TableCell>
                                      {activity.actualActivityEndTime === null
                                        ? "-"
                                        : convertToDate(
                                            activity.actualActivityEndTime
                                          )}
                                    </TableCell>
                                    <TableCell>
                                      {/* {activity.actvityStatus} */}
                                      <Chip
                                        size="small"
                                        icon={
                                          activity.actvityStatus ===
                                          "Started" ? (
                                            <PlayCircleIcon />
                                          ) : activity.actvityStatus ===
                                            "Not Started" ? (
                                            <StopCircleIcon />
                                          ) : activity.actvityStatus ===
                                            "Sent For Approval" ? (
                                            <SendIcon />
                                          ) : (
                                            ""
                                          )
                                        }
                                        label={activity.actvityStatus}
                                        color={
                                          activity.actvityStatus === "Started"
                                            ? "success"
                                            : activity.actvityStatus ===
                                              "Not Started"
                                            ? "primary"
                                            : activity.actvityStatus ===
                                              "Sent For Approval"
                                            ? "success"
                                            : activity.actvityStatus ===
                                              "Rejected"
                                            ? "error"
                                            : "warning"
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      {activity.actvityStatus ===
                                        "Review Started" &&
                                        activity.activityFileData !== null &&
                                        activity.activityFileData !==
                                          undefined && (
                                          <Button
                                            variant="contained"
                                            onClick={() =>
                                              handleDownloadBlob(
                                                activity.activityFileData
                                              )
                                            }
                                            //disabled={!(activity.actvityStatus==='Sent For Approval')}
                                          >
                                            Download File
                                          </Button>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                      {activity.actvityStatus ===
                                      "Review Started" ? (
                                        <TextField
                                          id="remarks"
                                          label="Remarks"
                                          variant="outlined"
                                          onChange={handleRemarksChange}
                                        ></TextField>
                                      ) : (
                                        <Typography>
                                          {activity.remarks}
                                        </Typography>
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {activity.actvityStatus ===
                                        "Sent For Approval" && (
                                        <Button
                                          variant="contained"
                                          onClick={() =>
                                            handleReview(row, activity)
                                          }
                                          disabled={isDisabled.includes(
                                            activity
                                          )}
                                        >
                                          Start Review
                                        </Button>
                                      )}
                                      {activity.actvityStatus ===
                                        "Review Started" && (
                                        <Box
                                          sx={{
                                            display: "flex",
                                            flexDirection: "row",
                                          }}
                                        >
                                          <Button
                                            variant="contained"
                                            color="success"
                                            onClick={() =>
                                              handleDialogOpen(
                                                row,
                                                activity,
                                                "Completed"
                                              )
                                            }
                                            disabled={isDisabled.includes(
                                              activity
                                            )}
                                          >
                                            Approve
                                          </Button>

                                          <Button
                                            variant="contained"
                                            color="error"
                                            onClick={() =>
                                              handleDialogOpen(
                                                row,
                                                activity,
                                                "Rejected"
                                              )
                                            }
                                            disabled={isDisabled.includes(
                                              activity
                                            )}
                                          >
                                            Reject
                                          </Button>
                                        </Box>
                                      )}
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
