import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Rating } from "primereact/rating";
import { Tag } from "primereact/tag";
import { sendEmail } from  "../JobAssign/JobAssignAPI";
import ReactDOMServer from "react-dom/server";
import EmailActivityReview from "../Email Template/EmailActivityReview";

import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Chip,
  IconButton,
  InputAdornment,
  Modal,
  TextField,
  Tooltip,
} from "@mui/material";
import { PrimeReactProvider } from "primereact/api";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download"; // import "primeflex/primeflex.css";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Paper } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import GroupIcon from "@mui/icons-material/Group";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import axios from "axios";
import {
  updateJobAndActivity,
  getJobDetailsBasedOnJobId,
} from "./JobPerformerAPI";
import { addJobDetailsInLocalStorage } from "./JobHelper";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import { purple } from "@mui/material/colors";
import {
  getAllActiveFormInfo,
  getAllTransactions,
} from "../Logbook/LogbookApi";
import { decryptTokenId } from "../helper/AuthService";
import ConfirmationDialog from "./ConfirmationDialog";
import { updateJobStatus } from "../ActivityReviewer/ActivityReviewerAPI";
import CountDownTimer from "../components/CountdownTimer/CountDownTimer";
import CustomDialog from "../components/shared/dialog/dialog.component";
// import { isDisabled } from "@testing-library/user-event/dist/cjs/utils/index.js";
// import { Toast } from "primereact/toast";
export default function ActivityDetailTable({
  activityDetails,
  filter,
  setFilter,
  setActivityDetails,
  jobDetails,
  isDisabled,
  setDisabled,
  uploadFileDisabled,
  setUploadFileDisabled,
  renderTrigger,
  setRenderTrigger,
}) {
  const [fileContent, setFileContent] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [badgeValue, setBadgeValue] = useState({
    individualbadgeValue: 0,
    groupbadgeValue: 0,
    departmentbadgeValue: 0,
  });
  const location = useLocation();
  const [tableType, setTableType] = useState(null);

  // States to display confirmation dialog for stop button in groups
  const [openConfirmPopup, setOpenConfirmPopup] = useState(false);
  const [confirmationRow, setConfirmationRow] = useState(null);
  
  const navigate = useNavigate();//React hook to navigate to a page
  const filteredRows = activityDetails.filter((row) => {
    if (activityDetails && activityDetails.length > 0) {
      return Object.values(row).some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(filter.toLowerCase())
      );
    }
  });//filter table based on the value entered in the filter textfield

  function parseDateTime(dateTimeString) {
    // let [datePart, timePart] = dateTimeString.split(", ");
    // if (timePart === undefined)
    //   [datePart, timePart] = dateTimeString.split(" ");
    // const [day, month, year] = datePart.split("-").map(Number);
    // const [hours, minutes, seconds] = timePart.split(":").map(Number);

    // return new Date(year, month - 1, day, hours, minutes, seconds);

    return dateTimeString;
  }
  /**
   * Function to fetch tenant from session storage
   */
  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    console.log("Tenant Varaible from env : ", env_tenant);
    const encryptedTenant = sessionStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
  };
  //Function called when a started activity is clicked
  async function handleLinkClick(row) {
    const activeForms = await getAllActiveFormInfo();//Fetches all active forms
    let version = 0;
    activeForms.map((obj) => {
      if (obj.formName === row.logbook) version = obj.versionNumber;
    });//Find the version of the logbook associated with the current activity
    const logbooktransaction = await getAllTransactions(
      row.jobid,
      row.activityId,
      row.logbook,
      version
    );
    const tenantId = getTenantID();

    //LOCALSTORAGE NEEDED ONLY WHILE LOGBOOK IS ACCESSED FROM PERFORMER PAGE
    localStorage.setItem(process.env.REACT_APP_ACTIVITYID, row.activityId);
    localStorage.setItem(process.env.REACT_APP_FORMNAME, row.logbook);
    localStorage.setItem(process.env.REACT_APP_VERSIONNUMBER, version);
    
    localStorage.setItem("location", location.pathname);
    localStorage.setItem("groupType", row.performerType);
    localStorage.setItem("approver", row.approver);
    console.log("tenantId before logbook : ", tenantId);
    const jobdetails = await getJobDetailsBasedOnJobId(row.jobid, tenantId);//Function to fetch  job details based on job id

    addJobDetailsInLocalStorage(jobdetails);//Function to add all neccessary details into the local storage
    navigate("/workflow/LogbookForm");//navigate to the logbook page

  }
  const handleFilterChange = (event) => {
    setFilter(event.target.value);
  };//Function to update the filter

  /**
   * Function called when a file is uploaded for an activity
   */
  const handleFileUpload = async (event, rowData) => {
    let activityFileContent;
    setUploadFileDisabled([...uploadFileDisabled, rowData]);//Disable the upload button for the given row to prevent user to consecutivel upload same file

    const file = event.target.files[event.target.files.length - 1];//Fetch the last uploaded file
    if (file) {//If file is not null or undefined execute the below block
      let filename = file.name;//Fetch the file name
      const reader = new FileReader();//asynchronously read the contents of files (or raw data buffers)
      reader.onloadend = async () => {// fired when a file read has completed
        const dataUrl = reader.result;//returns the file's contents
        const base64String = dataUrl.split(",")[1];
        /** The first element ([0]) is the metadata (e.g., data:image/png;base64).
         * The second element ([1]) is the base64 encoded data.
         * the above line fetches the encoded data
         */
        const byteCharacters = atob(base64String);// Convert the base64 string to ASCII characters using the atob function
        const byteNumbers = new Array(byteCharacters.length);// Create a new array to store the byte numbers, with the same length as the byte character
        for (let i = 0; i < byteCharacters.length; i++) {// Iterate over each character in the byte characters string
          byteNumbers[i] = byteCharacters.charCodeAt(i);// Convert each character to its corresponding byte number using the charCodeAt method
        }
        activityFileContent = new Uint8Array(byteNumbers);// Create a new Uint8Array from the byte numbers, which represents an array of 8-bit unsigned integers
        setFileContent(activityFileContent);//set the  file content in the state

        

        //add the file into the activity object and add it to db 
        const data = rowData;
        let foundJob = null;
        //find the job and the activity where the file should be updated
        jobDetails.forEach((job) => {
          if (job.jobID === data.jobid) {
            const matchingActivity = job.task.activityList
              .map((activity) => {
                if (activity.activityId === data.activityId) {
                  return {
                    ...activity,
                    activityFileData: activityFileContent
                      ? Array.from(activityFileContent)
                      : activity.activityFileData,
                    actFile: filename,
                  };
                } else return activity;
              })
              .filter((activity) => activity !== null);

            if (matchingActivity.length > 0) {//check whether atleast one activity is to be updated
              job.task.activityList = matchingActivity;
              job.jobStatus =
                job.jobStatus === "Not Started" ? "Started" : job.jobStatus;
              job.actualJobStartTime =
                job.jobStatus === "Not Started"
                  ? new Date()
                  : job.actualJobStartTime;

              foundJob = job;//update the job
            }
          }
        });
       
        if (foundJob) {
          await updateJobAndActivity(foundJob).then(() => {
            //  delay(6).then(()=>{
            setRenderTrigger(renderTrigger + 1);
            // })
          });
        }
      };

      reader.readAsDataURL(file);// reads the contents of a specified file or blob and return a data URL, which is a base64 encoded string representation of the file's content.
    }
  };
  const iconColor = () => {
    return tableType === "Individual" ? "primary" : "default";
  };//returns the color based on table type

  //function called when start/stop button is clicked
  const handleStartButtonClick = async (data) => {
    setDisabled([...isDisabled, data]);
    let startTime =
      data.activityActualstart !== "-" && data.activityActualstart !== null
        ? parseDateTime(data.activityActualstart)
        : null;
    let stopTime =
      data.activityActualend !== "-" && data.activityActualend !== null
        ? parseDateTime(data.activityActualend)
        : null;

    //if(startedActivity.some((activity)=>(compareObjects(data,activity)))){
    if (data.activityStatus === "Started") stopTime = new Date();//Update starttime or stop time based on activity status
    else startTime = new Date();
    let foundJob = null;
    jobDetails.forEach((job) => {
      if (job.jobID === data.jobid) {
        // Filter the activity list to keep only the activity with the matching ID
        const matchingActivity = job.task.activityList
          .map((activity) => {
            if (activity.activityId === data.activityId) {
              console.log(data.performer.toLowerCase() ,"Performer", data.approver.toLowerCase(),"Approver")
              return {
                ...activity,
                actualActivityStartTime: startTime,
                actualActivityEndTime: stopTime,
                actvityStatus:
                  data.activityStatus === "Not Started" ||
                  data.activityStatus === "Rejected"
                    ? "Started"
                    : data.performer.toLowerCase() === data.approver.toLowerCase()
                    ? "Completed"
                    : "Sent For Approval",
                activityFileData:
                  fileContent != null
                    ? Array.from(fileContent)
                    : activity.activityFileData,
              };
            } else return null;
          })
          .filter((activity) => activity !== null);
        // If a matching activity is found, update the job object with the filtered activity list
        if (matchingActivity.length > 0) {//Checks whether the job consists the activity to update,if yes then store  the job in foundJob

          job.task.activityList = matchingActivity;
          job.actualJobStartTime =
            job.jobStatus === "Not Started"
              ? new Date()
              : job.actualJobStartTime;
          job.jobStatus =
            job.jobStatus === "Not Started" ? "Started" : job.jobStatus;
          foundJob = job;
          
          
        }
      }
    });

    setFileContent(null);
   
    await updateJobAndActivity(foundJob);//function to update job and activity  details in database

    await updateJobStatus(foundJob.jobID)//function to update job status
        //Next block of code to mail activity reviewer
      if(foundJob && foundJob.task.activityList[0].
        actvityStatus.toLowerCase()==='Sent For Approval'.toLowerCase()) {   
      const approver = 'sreepriya.roy@greenwave.co.in'//foundJob.task.activityList[0].approver
      const emailSuccess = await sendEmailNotificationsToReviewActivities(
        [foundJob],
        [approver]
      );
      console.error("Mail Service is invoked")
      if (emailSuccess) {
        console.log("Single Mail have been processed successfully ! ");
      } else {
        console.error("Error in sending mails");
      }
    }
    setRenderTrigger((renderTrigger) => renderTrigger + 1);
    // })
    // })
  };

  //Mail service Functions
  const sendEmailNotificationsToReviewActivities = async (
    finalRepeatableJobsArray,
    toMailList
  ) => {
    console.log("sendEmailNotificationsToReviewActivities() called ");
    console.log(
      "toMailList in sendEmailNotificationsToReviewActivities",
      toMailList
    );
    const homePage=process.env.REACT_APP_HOME;
    
// toMailList.push("Suraj.Shaw@greenwave.co.in")

    try {
      const emailNotifications = await Promise.all(
        finalRepeatableJobsArray.map(async (data) => {
          try {
            let finalMailHtml = createHtmlString(data,homePage);
            finalMailHtml = finalMailHtml
              .replace(/^<div>/, "")
              .replace(/<\/div>$/, "");
            console.log("HTML : ", finalMailHtml);
            const mailObject = {
              toMailIds: toMailList,
              messageSubject: "Job",
              htmlPage: finalMailHtml,
            };
            const success = await sendEmail(mailObject);
            if (success?.status === 200) {
              console.log("Email Send Successfully");
              return data;
            } else {
              throw new Error(`Email Error: ${JSON.stringify(data)}`);
            }
          } catch (error) {
            console.error("Error sending mail:", error);
            throw error; // Rethrow the error to be caught in the outer catch block
          }
        })
      );
      if (emailNotifications.length > 0) return true;
    } catch (e) {
      console.error("Error in sending  mails :", e);
      // throw new Error("One or more jobs failed to push to the database.");
      // console.error("One or more jobs failed to push to the database.");
      return false;
    }
  };
  const createHtmlString = (data,forwardLink) => {
    console.log('forwardLink in createHtml', forwardLink)
    const updatedData={...data,forwardLink:forwardLink} 
    const htmlData = ReactDOMServer.renderToString(
      <EmailActivityReview data={updatedData} />
    );
    return htmlData;
  };


  const PaddedPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    ...theme.typography.body2,
    textAlign: "center",
  }));
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    // fontWeight: 'bold',
    backgroundColor: "black",
    color: "white",
  }));

  const StyledDateTime = styled(Typography)(({ theme }) => ({
    fontSize: "12px",
  }));
  /*
  Mime type signature:
  */
  const handleDownloadFileClick = (file, filename) => {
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
  /**
   * Function to download file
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
   * Function called when modal is closed
   */
  const handleCloseModal = () => {
    setOpenModal(false);
    setFileUrl(null);
    setFileType(null);
  };
  //React hook rendered on change of activityDetails array
  useEffect(() => {
    let individualbadgeValue = 0;//variable to store the count of individual type activities, currently not used
    let groupbadgeValue = 0;//variable to store the count of group type activities, currently not used
    let departmentbadgeValue = 0;//variable to store the count of department type activities, currently not used
    activityDetails.map((activity) => {
      if (activity.performerType === "Performer")
        individualbadgeValue = individualbadgeValue + 1;
      else if (activity.performerType === "Group")
        groupbadgeValue = groupbadgeValue + 1;
      else if (activity.performerType === "Department")
        departmentbadgeValue = departmentbadgeValue + 1;
    });
    setBadgeValue({
      individualbadgeValue: individualbadgeValue,
      groupbadgeValue: groupbadgeValue,
      departmentbadgeValue: departmentbadgeValue,
    });
  }, [activityDetails]);

  // Function to display confirmation dialog for stop button in groups
  const handleProceed = () => {
    handleStartButtonClick(confirmationRow);
    setOpenConfirmPopup(false);
    setConfirmationRow(null);
  };

  return (
    <Box sx={{ padding: "0rem" }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          paddingBottom: "1rem",
          paddingTop: "1rem",
        }}
      >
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
        <ButtonGroup variant="outlined" aria-label="Basic button group">
          <Tooltip title="Individual" placement="top">
            <IconButton
              onClick={() => {
                tableType === "Individual"
                  ? setTableType(null)
                  : setTableType("Individual");
              }}
              color={iconColor()}
            >
              <PersonIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Group" placement="top">
            <IconButton
              onClick={() => {
                tableType === "Group"
                  ? setTableType(null)
                  : setTableType("Group");
              }}
              color={tableType === "Group" ? "primary" : "default"}
            >
              <GroupIcon />
            </IconButton>
          </Tooltip>
        </ButtonGroup>
      </Box>

      {tableType === null && (
        <Box>
          {/* <PaddedPaper elevation={12} sx={{backgroundColor:'black'}}>
      <Typography sx={{color:'white'}}>Individual</Typography></PaddedPaper> */}

          <TableContainer
            className="dataTableStyle"
            sx={{ maxHeight: 425 }}
            component={Paper}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <BoldTableCell sx={{padding:1}} align="center">Job Name</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">Activity Name</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">
                    Scheduled Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">
                    Scheduled End Time
                  </BoldTableCell> */}
                  <BoldTableCell sx={{padding:1}} align="center">Activity Status</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">
                    Actual Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">Actual End</BoldTableCell> */}
                  <BoldTableCell sx={{padding:1}} align="center">Attachment</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">Remarks</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">Action</BoldTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell align="center">
                      <Tooltip title={row.jobid} placement="right">
                        <Typography
                          sx={{ fontSize: "0.85rem", fontWeight: "600", whiteSpace: 'pre-line',
                            maxWidth: '9rem', }}
                        >
                          {row.jobname}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell align="center">
                    <div style={{display:'flex',flexDirection:'row'}}>
                      {row.activityStatus === "Started" &&
                      row.logbook !== undefined &&
                      row.logbook !== null &&
                      row.logbook !== "" ? (
                        
                          <Tooltip title={row.logbook} placement="right">
                            <Chip
                              size="small"
                              color="info"
                              label={row.activityName}
                              onClick={() => {
                                handleLinkClick(row);
                              }}
                            />
                          </Tooltip>
                      ) : (
                        <Tooltip title={row.logbook} placement="right">
                          <Chip size="small" label={row.activityName} />
                        </Tooltip>
                        
                      )}
                      { row.enforce === true
                           && <Badge variant="dot" color="warning"></Badge>}
                      </div>
                      
                    </TableCell>
                    <TableCell align="center">
                      {
                        <>
                          <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                            {row.scheduledStart}
                          </p>
                          <p style={{ margin: 0, padding: 0 }}>
                            {row.scheduledEnd}
                          </p>
                        </>
                      }
                    </TableCell>
                    {/* <TableCell align="center">
                      {<StyledDateTime>{row.scheduledEndTime}</StyledDateTime>}
                    </TableCell> */}
                    <TableCell align="center">
                      {
                        <Chip
                          label={row.activityStatus}
                          size="small"
                          color={
                            row.activityStatus.toLowerCase() === "started"
                              ? "success"
                              : row.activityStatus.toLowerCase() ===
                                "review start"
                              ? "primary"
                              : row.activityStatus.toLowerCase() ===
                                "sent for approvral"
                              ? "success"
                              : row.activityStatus.toLowerCase() === "rejected"
                              ? "error"
                              : "default"
                          }
                        ></Chip>
                      }
                    </TableCell>
                    <TableCell align="center">
                      {
                        <>
                          <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                            {row.activitystart}
                          </p>
                          <p style={{ margin: 0, padding: 0 }}>
                            {row.activityend}
                          </p>
                        </>
                      }
                    </TableCell>
                    {/* <TableCell align="center">
                      {<StyledDateTime>{row.activityActualend}</StyledDateTime>}
                    </TableCell> */}
                    <TableCell align="center">
                      {row.activityStatus === "Started" && (
                        <Tooltip title="Upload File" placement="top">
                          <IconButton
                            component="label"
                            variant="contained"
                            color="info"
                            disabled={uploadFileDisabled.some((row) => {
                              if (
                                row.activityId ===
                                  uploadFileDisabled.activityId &&
                                row.jobid === uploadFileDisabled.jobid
                              )
                                return true;
                              else return false;
                            })}
                            //startIcon={}
                          >
                            <CloudUploadIcon color="secondary" />
                            <input
                              type="file"
                              style={{ display: "none" }}
                              onChange={(e) => {
                                handleFileUpload(e, row);
                              }}
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      {row.attachmentData &&
                        row.activityStatus === "Started" && (
                          <Tooltip title="Download File" placement="top">
                            <IconButton
                              component="label"
                              variant="contained"
                              color="primary"
                              onClick={() =>
                                handleDownloadFileClick(
                                  row.attachmentData,
                                  row.actFile
                                )
                              }
                            >
                              <CloudDownloadIcon color="success" />
                            </IconButton>
                          </Tooltip>
                        )}
                    </TableCell>
                    <TableCell align="center">
                      <Typography>{row.remarks}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <div >
                        {/* style={{display:'flex', flexDirection:'row'}}> */}
                          
                      <Button
                        variant="contained"
                        size="small"
                        color={
                          row.activityStatus === "Started"
                            ? "inherit"
                            : "success"
                        }
                        onClick={() => {
                          if (
                            row.activityStatus === "Started" &&
                            row.performerType === "Group"
                          ) {
                            setOpenConfirmPopup(true);
                            setConfirmationRow(row);
                          } else handleStartButtonClick(row);
                        }}
                        disabled={
                          isDisabled.some(
                            (isDisabledRow) =>
                              row.activityId === isDisabledRow.activityId &&
                              row.jobid === isDisabledRow.jobid
                          ) ||
                          row.activityStatus === "Sent For Approval" ||
                          row.activityStatus === "Review Started" ||
                          row.activityStatus === "Completed" 
                          || (row.expectedStartTimeForBuffer&&row.expectedStartTimeForBuffer?.getTime()>new Date().getTime())
                        }
                      >
                        <>
                          {row.activityStatus === "Started" ? (
                            <Typography sx={{ fontSize: "0.85rem" }}>
                              Stop
                            </Typography>
                          ) : (
                            <Typography sx={{ fontSize: "0.85rem" }}>
                              Start
                            </Typography>
                          )}
                        </>
                      </Button>
                       <CountDownTimer duration={row.durationToStart}/>
                      
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tableType === "Individual" && (
        <Box>
          <TableContainer
            className="dataTableStyle"
            sx={{ maxHeight: 425 }}
            component={Paper}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <BoldTableCell  sx={{padding:1}} align="center">Job Name</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">Activity Name</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">
                    Scheduled Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">
                    Scheduled End Time
                  </BoldTableCell> */}
                  <BoldTableCell sx={{padding:1}} align="center">Activity Status</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">
                    Actual Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">Actual End</BoldTableCell> */}
                  <BoldTableCell sx={{padding:1}} align="center">Attachment</BoldTableCell>
                  <BoldTableCell sx={{padding:1}} align="center">Remarks</BoldTableCell>

                  <BoldTableCell sx={{padding:1}} align="center">Action</BoldTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map(
                  (row, index) =>
                    row.performerType === "Performer" && (
                      <TableRow key={index}>
                        <TableCell align="center">
                          <Tooltip title={row.jobid} placement="right">
                            <Typography
                              sx={{ fontSize: "0.85rem", fontWeight: "600", whiteSpace: 'pre-line',
                                maxWidth: '9rem', }}
                            >
                              {row.jobname}
                            </Typography>
                          </Tooltip>
                        </TableCell>

                        <TableCell align="center">
                          
                    <div style={{display:'flex',flexDirection:'row'}}>
                          {row.activityStatus === "Started" &&
                          row.logbook !== undefined &&
                          row.logbook !== null &&
                          row.logbook !== "" ? (
                            
                              <Tooltip title={row.logbook} placement="right">
                                <Chip
                                  size="small"
                                  color="info"
                                  label={row.activityName}
                                  onClick={() => {
                                    handleLinkClick(row);
                                  }}
                                />
                              </Tooltip>
                          ) : (
                            <Tooltip title={row.logbook} placement="right">
                              <Chip size="small" label={row.activityName} />
                            </Tooltip>
                          )}
                          { row.enforce === true
                           && <Badge variant="dot" color="warning"></Badge>}
                      
                          </div>
                        </TableCell>
                        <TableCell align="center">
                          {
                            <>
                              <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                                {row.scheduledStartTime}
                              </p>
                              <p style={{ margin: 0, padding: 0 }}>
                                {row.scheduledEndTime}
                              </p>
                            </>
                          }
                        </TableCell>

                        <TableCell align="center">
                          {
                            <Chip
                              label={row.activityStatus}
                              size="small"
                              color={
                                row.activityStatus.toLowerCase() === "started"
                                  ? "success"
                                  : row.activityStatus.toLowerCase() ===
                                    "review start"
                                  ? "primary"
                                  : row.activityStatus.toLowerCase() ===
                                    "sent for approvral"
                                  ? "success"
                                  : row.activityStatus.toLowerCase() ===
                                    "rejected"
                                  ? "error"
                                  : "default"
                              }
                            ></Chip>
                          }
                        </TableCell>
                        <TableCell align="center">
                          {
                            <>
                              <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                                {row.activitystart}
                              </p>
                              <p style={{ margin: 0, padding: 0 }}>
                                {row.activityend}
                              </p>
                            </>
                          }
                        </TableCell>

                        <TableCell align="center">
                          {row.activityStatus === "Started" && (
                            <Tooltip title="Upload File">
                              <IconButton
                                component="label"
                                variant="contained"
                                color="primary"
                                disabled={uploadFileDisabled.some((row) => {
                                  if (
                                    row.activityId ===
                                      uploadFileDisabled.activityId &&
                                    row.jobid === uploadFileDisabled.jobid
                                  )
                                    return true;
                                  else return false;
                                })}
                              >
                                <CloudUploadIcon color="secondary" />
                                <input
                                  type="file"
                                  style={{ display: "none" }}
                                  onChange={(e) => {
                                    handleFileUpload(e, row);
                                  }}
                                />
                              </IconButton>
                            </Tooltip>
                          )}

                          {row.attachmentData &&
                            row.activityStatus === "Started" && (
                              <Tooltip title="Download File">
                                <IconButton
                                  component="label"
                                  variant="contained"
                                  color="primary"
                                  onClick={() =>
                                    handleDownloadFileClick(
                                      row.attachmentData,
                                      row.actFile
                                    )
                                  }
                                >
                                  <CloudDownloadIcon color="success" />
                                </IconButton>
                              </Tooltip>
                            )}
                        </TableCell>
                        <TableCell align="center">
                          <Typography>{row.remarks}</Typography>
                        </TableCell>
                        <TableCell align="center">
                        <div 
                        // style={{display:'flex', flexDirection:'row'}}
                        >
                         
                          <Button
                            variant="contained"
                            size="small"
                            color={
                              row.activityStatus === "Started"
                                ? "inherit"
                                : "success"
                            }
                            onClick={() => {
                              if (
                                row.activityStatus === "Started" &&
                                row.performerType === "Group"
                              ) {
                                setOpenConfirmPopup(true);
                                setConfirmationRow(row);
                              } else handleStartButtonClick(row);
                            }}
                            disabled={
                              isDisabled.some(
                                (isDisabledRow) =>
                                  row.activityId === isDisabledRow.activityId &&
                                  row.jobid === isDisabledRow.jobid
                              ) ||
                              row.activityStatus === "Sent For Approval" ||
                              row.activityStatus === "Review Started" ||
                              row.activityStatus === "Completed"
                              ||row.expectedStartTimeForBuffer?.getTime()>new Date().getTime()
                        }
                          >
                            <>
                              {row.activityStatus === "Started" ? (
                                <Typography sx={{ fontSize: "0.85rem" }}>
                                  Stop
                                </Typography>
                              ) : (
                                <Typography sx={{ fontSize: "0.85rem" }}>
                                  Start
                                </Typography>
                              )}
                            </>
                          </Button>
                          <CountDownTimer duration={row.durationToStart}/>
                         
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tableType === "Group" && (
        <Box>
          {/* <PaddedPaper elevation={12} sx={{backgroundColor:'black'}}>
      <Typography sx={{color:'white'}}>Individual</Typography></PaddedPaper> */}

          <TableContainer
            className="dataTableStyle"
            sx={{ maxHeight: 425 }}
            component={Paper}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <BoldTableCell  sx={{padding:1}} align="center">Job Name</BoldTableCell>
                  <BoldTableCell  sx={{padding:1}} align="center">Activity Name</BoldTableCell>
                  <BoldTableCell  sx={{padding:1}} align="center">
                    Scheduled Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">
                    Scheduled End Time
                  </BoldTableCell> */}
                  <BoldTableCell  sx={{padding:1}} align="center">Activity Status</BoldTableCell>
                  <BoldTableCell  sx={{padding:1}} align="center">
                    Actual Start vs Stop Time
                  </BoldTableCell>
                  {/* <BoldTableCell align="center">Actual End</BoldTableCell> */}
                  <BoldTableCell  sx={{padding:1}} align="center">Attachment</BoldTableCell>
                  <BoldTableCell  sx={{padding:1}} align="center">Remarks</BoldTableCell>

                  <BoldTableCell  sx={{padding:1}} align="center">Action</BoldTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map(
                  (row, index) =>
                    row.performerType === "Group" && (
                      <TableRow key={index}>
                        <TableCell align="center">
                          <Tooltip title={row.jobid} placement="right">
                            <Typography
                              sx={{ fontSize: "0.85rem", fontWeight: "600", whiteSpace: 'pre-line',
                                maxWidth: '9rem', }}
                            >
                              {row.jobname}
                            </Typography>
                          </Tooltip>
                        </TableCell>

                        <TableCell align="center">
                          
                    <div style={{display:'flex',flexDirection:'row'}}>
                          {row.activityStatus === "Started" &&
                          row.logbook !== undefined &&
                          row.logbook !== null &&
                          row.logbook !== "" ? (
                            
                              <Tooltip title={row.logbook} placement="right">
                                <Chip
                                  size="small"
                                  color="info"
                                  label={row.activityName}
                                  onClick={() => {
                                    handleLinkClick(row);
                                  }}
                                />
                              </Tooltip>
                          ) : (
                            <Tooltip title={row.logbook} placement="right">
                              <Chip size="small" label={row.activityName} />
                            </Tooltip>
                          )}
                          { row.enforce === true
                           && <Badge variant="dot" color="warning"></Badge>}s
                          </div>
                        </TableCell>
                        <TableCell align="center">
                          {
                            <>
                              <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                                {row.scheduledStartTime}
                              </p>
                              <p style={{ margin: 0, padding: 0 }}>
                                {row.scheduledEndTime}
                              </p>
                            </>
                          }
                        </TableCell>

                        <TableCell align="center">
                          {
                            <Chip
                              label={row.activityStatus}
                              size="small"
                              color={
                                row.activityStatus.toLowerCase() === "started"
                                  ? "success"
                                  : row.activityStatus.toLowerCase() ===
                                    "review start"
                                  ? "primary"
                                  : row.activityStatus.toLowerCase() ===
                                    "sent for approvral"
                                  ? "success"
                                  : row.activityStatus.toLowerCase() ===
                                    "rejected"
                                  ? "error"
                                  : "default"
                              }
                            ></Chip>
                          }
                        </TableCell>
                        <TableCell align="center">
                          {
                            <>
                              <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                                {row.activitystart}
                              </p>
                              <p style={{ margin: 0, padding: 0 }}>
                                {row.activityend}
                              </p>
                            </>
                          }
                        </TableCell>

                        <TableCell align="center">
                          {row.activityStatus === "Started" && (
                            <Tooltip title="Upload File">
                              <IconButton
                                component="label"
                                variant="contained"
                                color="primary"
                                disabled={uploadFileDisabled.some((row) => {
                                  if (
                                    row.activityId ===
                                      uploadFileDisabled.activityId &&
                                    row.jobid === uploadFileDisabled.jobid
                                  )
                                    return true;
                                  else return false;
                                })}
                              >
                                <CloudUploadIcon color="secondary" />
                                <input
                                  type="file"
                                  style={{ display: "none" }}
                                  onChange={(e) => {
                                    handleFileUpload(e, row);
                                  }}
                                />
                              </IconButton>
                            </Tooltip>
                          )}

                          {row.attachmentData &&
                            row.activityStatus === "Started" && (
                              <Tooltip title="Download File">
                                <IconButton
                                  component="label"
                                  variant="contained"
                                  color="primary"
                                  onClick={() =>
                                    handleDownloadFileClick(
                                      row.attachmentData,
                                      row.actFile
                                    )
                                  }
                                >
                                  <CloudDownloadIcon color="success" />
                                </IconButton>
                              </Tooltip>
                            )}
                        </TableCell>
                        <TableCell align="center">
                          <Typography>{row.remarks}</Typography>
                        </TableCell>
                        <TableCell align="center">
                        <div
                        // style={{display:'flex', flexDirection:'row'}}
                        >
                          <Button
                            variant="contained"
                            size="small"
                            color={
                              row.activityStatus === "Started"
                                ? "inherit"
                                : "success"
                            }
                            onClick={() => {
                              if (
                                row.activityStatus === "Started" &&
                                row.performerType === "Group"
                              ) {
                                setOpenConfirmPopup(true);
                                setConfirmationRow(row);
                              } else handleStartButtonClick(row);
                            }}
                            disabled={
                              isDisabled.some(
                                (isDisabledRow) =>
                                  row.activityId === isDisabledRow.activityId &&
                                  row.jobid === isDisabledRow.jobid
                              ) ||
                              row.activityStatus === "Sent For Approval" ||
                              row.activityStatus === "Review Started" ||
                              row.activityStatus === "Completed"
                              ||row.expectedStartTimeForBuffer?.getTime()>new Date().getTime()
                            }
                          >
                            <>
                              {row.activityStatus === "Started" ? (
                                <Typography sx={{ fontSize: "0.85rem" }}>
                                  Stop
                                </Typography>
                              ) : (
                                <Typography sx={{ fontSize: "0.85rem" }}>
                                  Start
                                </Typography>
                              )}
                            </>
                          </Button>
                          <CountDownTimer duration={row.durationToStart}/>
                          
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "50%",
            height: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
          }}
        >
          {fileUrl && (
            <iframe
              src={fileUrl}
              title="File Preview"
              width="100%"
              height="100%"
            />
          )}
        </Box>
      </Modal>
      <CustomDialog
      open={openConfirmPopup}
      setOpen={setOpenConfirmPopup}
      proceedButtonText={"Proceed"}
      proceedButtonClick={handleProceed}
      cancelButtonText={"Cancel"}
      content={"This particular activity was started by someone in the group. Are you sure you wish to stop this activity?"}
      
      />
    </Box>
  );
}
