// Importing necessary React hooks and libraries
import React, { useEffect, useRef, useState } from "react"; // useEffect for lifecycle methods, useState for state management
import ReactDOMServer from "react-dom/server"; // For server-side rendering of React components

// Importing custom components and API functions
import EmailActivityReview from "../Email Template/EmailActivityReview"; // Component for reviewing email activity
import { sendEmail } from "../JobAssign/JobAssignAPI"; // Function to send emails related to job assignments

// Importing icons from Material-UI for UI elements
import CloudDownloadIcon from "@mui/icons-material/CloudDownload"; // Icon for download functionality
import CloudUploadIcon from "@mui/icons-material/CloudUpload"; // Icon for upload functionality
import GroupIcon from "@mui/icons-material/Group"; // Icon representing a group of users
import PersonIcon from "@mui/icons-material/Person"; // Icon representing an individual user
import SearchIcon from "@mui/icons-material/Search"; // Icon for search functionality
import VisibilityIcon from "@mui/icons-material/Visibility";
import SaveAsIcon from "@mui/icons-material/SaveAs";
import { Button as PrimeReactButton } from "primereact/button"; // Button component from PrimeReact, renamed to PrimeReactButton
import LinearProgress from "@mui/material/LinearProgress";
import {
  deriveInitials,
  emailPerformerForNextActivities,
  fetchCurrentUser,
  getCurrentUser,
} from "../JobPerformer/JobHelper"; // Function to derive initials from a name
// Importing Material-UI components for building the user interface
import {
  Avatar,
  Badge, // Component for displaying notifications
  Box, // A wrapper component that provides spacing
  Button, // Standard button component
  ButtonGroup, // Group of buttons
  Chip,
  Fab, // Component for displaying small blocks of information
  IconButton, // Button with an icon
  InputAdornment, // Component for adding adornments to input fields
  Modal, // Component for modal dialogs
  Paper, // Material design paper component
  Table, // Table component for displaying data in tabular form
  TableBody, // Body section of the table
  TableCell, // Individual cell in a table
  TableContainer, // Container for the table
  TableHead, // Head section of the table
  TableRow, // Row in the table
  TextField, // Input field component
  Tooltip, // Component for displaying tooltips
  Typography,
  useMediaQuery, // Component for text styling
  useTheme,
} from "@mui/material"; // Importing Material-UI components
import AddCircleIcon from "@mui/icons-material/AddCircle"; //Mui's circle icon
import { formatDatetime } from "../JobAssign/helper"; // Helper function to format datetime

// Importing styled-components for custom styling
import { styled } from "@mui/material/styles"; // Function for creating styled components

// Importing PrimeReact styles for additional UI components
import "primereact/resources/primereact.css"; // CSS for PrimeReact components
import "primereact/resources/themes/lara-light-indigo/theme.css"; // Theme for PrimeReact components

// Importing hooks from React Router for navigation and location handling
import { useLocation, useNavigate } from "react-router-dom"; // Hooks for routing

// Importing API functions related to job and activity management
import { updateJobStatus } from "../ActivityReviewer/ActivityReviewerAPI"; // Function to update the status of a job
import {
  getAllActiveFormInfo,
  getAllCellInfoByFormNameAndVersion, // Function to retrieve all active form information
  getAllTransactions,
  getAttachmentsByTransactionId, // Function to retrieve all transactions
  getQueryResultForGlobalCellUpdate,
} from "../Logbook/LogbookApi"; // API for logbook-related functions
// Importing custom components and helper functions
// import CountDownTimer from "../components/CountdownTimer/CountDownTimer"; // Component for displaying a countdown timer
import ConfirmationDialog from "../components/shared/dialog/dialog.component"; // Component for rendering custom dialog modals
import CustomDialog from "../components/CustomDialog/CustomDialog"; // Component for rendering custom dialog modals

// Importing authentication helper functions
import { decryptTokenId } from "../helper/AuthService"; // Function to decrypt a token ID for authentication purposes

// Importing job-related helper functions
import {
  addJobDetailsInLocalStorage,
  addLocalVariablesForJob,
} from "./JobHelper"; // Function to add job details to local storage for persistence

// Importing API functions related to job management
import {
  getJobDetailsBasedOnJobId, sendMailForNextActivities, // Function to retrieve job details based on a specific job ID
  updateJobAndActivity, // Function to update job and activity information in the backend
} from "./JobPerformerAPI"; // API for job performer-related functions
import { OverlayPanel } from "primereact/overlaypanel";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import ActivityFlowForUpcomingActivities from "./ActivityFlowForUpcomingActivities";
import DateSelection from "./DateSelection";
export default function ActivityDetailTable({
  activityDetails, //prop to hold activity details
  filter, //prop to filter activity details
  setFilter, //prop to change filter
  setActivityDetails, //prop to change activity details
  jobDetails, //prop to hold job details
  isDisabled, //prop to hold the row of disabled jobs
  setDisabled, //prop to change the row of disabled jobs
  uploadFileDisabled, //prop to hold the rows which has disabled upload file button
  setUploadFileDisabled, //prop to change the rows which has disabled upload file button
  renderTrigger, //prop to hold a property which will trigger re-render of useEffect
  setRenderTrigger, //prop to change render trigger
  allJobDetailsForTenant, //prop to Fetch all job details for tenanat,
  groupDetails,
  performer,
  selectedDate,
  tabValue
}) {
  console.log("Selected date:",selectedDate)
  const [fileContent, setFileContent] = useState(null); //State to store file content
  const [fileUrl, setFileUrl] = useState(null); //state to store file url
  const [fileType, setFileType] = useState(null); //state to store file type
  const [openModal, setOpenModal] = useState(false); //state to open modal
  const [badgeValue, setBadgeValue] = useState({
    individualbadgeValue: 0,
    groupbadgeValue: 0,
    departmentbadgeValue: 0,
  }); //state to hold badge value of individual, group and dept type
  const location = useLocation(); //React hook to find current location
  const [tableType, setTableType] = useState(null); //state to set table type
  const [upcomingActivities, setUpcomingActivities] = useState(null);
  // States to display confirmation dialog for stop button in groups
  const [openConfirmPopup, setOpenConfirmPopup] = useState(false); //state to show confirmation dialog
  const [confirmationRow, setConfirmationRow] = useState(null); //state to hold confirmation row
  const [modalInfo, setModalInfo] = useState(null); //state to hold modal info
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackContent, setSnackContent] = useState(null);
  const [showUpcomingActivities, setshowUpcomingActivities] = useState(false);
  const [jobToShowUpcomingActivities, setJobToShowUpcomingActivities] =
    useState(null);
  const [currentSequence, setCurrentSequence] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const currentuser = fetchCurrentUser();
  const op = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTab = useMediaQuery(theme.breakpoints.down("md"));

  // const [expectedUpcomingActivities,setExpectedUpcomingActivities]=useState(null)
  const navigate = useNavigate(); //React hook to navigate to a page
  const filteredRows = activityDetails
    .filter(
      (row) =>
        row.jobname?.toLowerCase().includes(filter?.toLowerCase()) ||
        row.activityName?.toLowerCase().includes(filter?.toLowerCase())
    )
    .filter((activity) => {
      const activityTime = new Date(activity.scheduledStartTime);

      const from = fromDate
        ? new Date(new Date(fromDate).setHours(0, 0, 0, 0))
        : null;
      const to = toDate
        ? new Date(new Date(toDate).setHours(23, 59, 59, 999))
        : null;

      return (!from || activityTime >= from) && (!to || activityTime <= to);
    })
    .sort(
      (row1, row2) =>
        row2.enableActivityPerformance - row1.enableActivityPerformance
    );

  /**
   * Function to fetch tenant from session storage
   */
  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    const encryptedTenant = localStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    return tenant;
  };
  async function fetchFormIDAndVersion(formname) {
    const activeForms = await getAllActiveFormInfo(); //Fetches all active forms
    let version = 0;
    let formId = null;
    activeForms.map((obj) => {
      if (obj.formName.trim().toLowerCase() === formname)
        version = obj.versionNumber;
      formId = obj.formID;
    }); //Find the version of the logbook associated with the current activity
    return { version, formId };
  }
  //Function called when a started activity is clicked
  async function handleLinkClick(row) {
    const formDetails = await fetchFormIDAndVersion(
      row.logbook.trim().toLowerCase()
    );
    const formId = formDetails.formId;
    const version = formDetails.version;
    const logbooktransaction = await getAllTransactions(
      row.jobid,
      row.activityId,
      row.logbook,
      version
    );
    
    

    const lv_info = await fetch_lv_info(row);
    // console.log("Lv info:",lv_info)
    selectedDate?.length>0&&sessionStorage.setItem([process.env.REACT_APP_SELECTEDDATEINPERFORMER],selectedDate)
    tabValue>0&&sessionStorage.setItem([process.env.REACT_APP_TABVALUE],tabValue)
    navigate("/workflow/LogbookForm", { state: lv_info }); //navigate to the logbook page
  }
  const fetch_lv_info = async (job) => {
    const tenantId = getTenantID();
    // console.log("Job:", job);
    const jobdetails = await getJobDetailsBasedOnJobId(job.jobid, tenantId); //Function to fetch  job details based on job id
    const formDetails = await fetchFormIDAndVersion(
      job.logbook.trim().toLowerCase()
    );
    const formId = formDetails.formId;
    const version = formDetails.version;
    
        
    let lvInfo = addLocalVariablesForJob(jobdetails, job, version,currentuser,location.pathname,selectedDate); //Function to add all neccessary details into the local storage
    
    lvInfo = {
      ...lvInfo,
      
      groupType: job.performerType,
      approver: job.approver,
      formId: formId,
    };
    return lvInfo;
  };
  const handleFilterChange = (event) => {
    setFilter(event.target.value);
  }; //Function to update the filter

  /**
   * Function called when a file is uploaded for an activity
   */
  const handleFileUpload = async (event, rowData) => {
    let activityFileContent;
    setUploadFileDisabled([...uploadFileDisabled, rowData]); //Disable the upload button for the given row to prevent user to consecutivel upload same file

    const file = event.target.files[event.target.files.length - 1]; //Fetch the last uploaded file
    if (file) {
      //If file is not null or undefined execute the below block
      let filename = file.name; //Fetch the file name
      const reader = new FileReader(); //asynchronously read the contents of files (or raw data buffers)
      reader.onloadend = async () => {
        // fired when a file read has completed
        const dataUrl = reader.result; //returns the file's contents
        const base64String = dataUrl.split(",")[1];
        /** The first element ([0]) is the metadata (e.g., data:image/png;base64).
         * The second element ([1]) is the base64 encoded data.
         * the above line fetches the encoded data
         */
        const byteCharacters = atob(base64String); // Convert the base64 string to ASCII characters using the atob function
        const byteNumbers = new Array(byteCharacters.length); // Create a new array to store the byte numbers, with the same length as the byte character
        for (let i = 0; i < byteCharacters.length; i++) {
          // Iterate over each character in the byte characters string
          byteNumbers[i] = byteCharacters.charCodeAt(i); // Convert each character to its corresponding byte number using the charCodeAt method
        }
        activityFileContent = new Uint8Array(byteNumbers); // Create a new Uint8Array from the byte numbers, which represents an array of 8-bit unsigned integers
        setFileContent(activityFileContent); //set the  file content in the state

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

            if (matchingActivity.length > 0) {
              //check whether atleast one activity is to be updated
              job.task.activityList = matchingActivity;
              job.jobStatus =
                job.jobStatus === "Not Started" ? "Started" : job.jobStatus; //update the job status based on current job status
              job.actualJobStartTime =
                job.jobStatus === "Not Started"
                  ? new Date()
                  : job.actualJobStartTime; //update the actual job start  time based on job status

              foundJob = job; //update the job
            }
          }
        });

        if (foundJob) {
          const response = await updateJobAndActivity(foundJob);
          setRenderTrigger(renderTrigger + 1);

          if (response?.status === 200) {
            setOpenSnackbar(true);
            setSnackContent({
              dialog: "File Upload Successful",
              severity: "success",
            });
          } else {
            setOpenSnackbar(true);
            setSnackContent({ dialog: "Error", severity: "error" });
          }
        }
      };

      reader.readAsDataURL(file); // reads the contents of a specified file or blob and return a data URL, which is a base64 encoded string representation of the file's content.
    }
  };
  const iconColor = () => {
    return tableType === "Individual" ? "primary" : "default";
  }; //returns the color based on table type

  //function called when start/stop button is clicked
  const handleStartButtonClick = async (data) => {
    setDisabled([...isDisabled, data]);
    let startTime =
      data.activityActualstart !== "-" && data.activityActualstart !== null
        ? data.activityActualstart
        : null; //parse the activity start time
    let stopTime =
      data.activityActualend !== "-" && data.activityActualend !== null
        ? data.activityActualend
        : null; //parse the activity stop time

    //if(startedActivity.some((activity)=>(compareObjects(data,activity)))){
    if (data.activityStatus === "Started") stopTime = new Date();
    //Update starttime or stop time based on activity status
    else startTime = new Date();
    let foundJob = null;
    jobDetails.forEach((job) => {
      if (job.jobID === data.jobid) {
        // Filter the activity list to keep only the activity with the matching ID
        const matchingActivity = job.task.activityList
          .map((activity) => {
            if (activity.activityId === data.activityId) {
              return {
                ...activity,
                actualActivityStartTime: startTime,
                actualActivityEndTime: stopTime,
                actvityStatus:
                  data.activityStatus === "Not Started" ||
                  data.activityStatus === "Rejected"
                    ? "Started"
                    : data.performer.toLowerCase().trim() ===
                      data.approver.toLowerCase().trim()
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
        if (matchingActivity.length > 0) {
          //Checks whether the job consists the activity to update,if yes then store  the job in foundJob

          job.task.activityList = matchingActivity; //add the activity found in the job
          job.actualJobStartTime =
            job.jobStatus === "Not Started"
              ? new Date()
              : job.actualJobStartTime; //update the actual job start time based on job status
          job.jobStatus =
            job.jobStatus === "Not Started" ? "Started" : job.jobStatus; //update the job status based on the actual job status
          foundJob = job;
        }
      }
    });
    /*
     * Block to check whether required is present or not, and to execute the save query on stop button click
     */
    if (
      (foundJob?.task?.activityList[0]?.actvityStatus === "Completed" ||
        foundJob?.task?.activityList[0]?.actvityStatus ===
          "Sent For Approval") &&
      data?.logbook?.trim().length > 0
    ) {
      const activeForms = await getAllActiveFormInfo(); //Fetches all active forms
      let version = 0;
      let currentLogbookDetails = null;
      activeForms.map((obj) => {
        if (
          obj.formName.trim().toLowerCase() ===
          data.logbook.trim().toLowerCase()
        ) {
          version = obj.versionNumber;
          currentLogbookDetails = obj;
          // console.log("Current logbook:", currentLogbookDetails);
        }
      });
      const celldetails = await getAllCellInfoByFormNameAndVersion(
        data.logbook,
        version
      );
      const logbooktransaction = await getAllTransactions(
        data.jobid,
        data.activityId,
        data.logbook,
        version
      );
      const transactionAttachment = await getAttachmentsByTransactionId(
        logbooktransaction[0]?.transactionId
      );
      //checks whether the logbook contains required fields
      const requiredUnfilled =
        celldetails.some((cell) =>
          cell.cellData.some(
            (cellDataObj) => cellDataObj.requiredfield === true
          )
        ) &&
        //if the logbook contains required field then it checks whether the required fields are filled or not
        // and whether the value is not Blob_File
        (logbooktransaction[0]?.logbookData === undefined ||
          logbooktransaction[0]?.logbookData === null ||
          Object.values(logbooktransaction[0]?.logbookData)?.some(
            (obj) =>
              {
                const isEmpty=obj?.value===null||obj?.value===undefined||obj?.value?.length===0
                // console.log("Object details",obj)
                // console.log("Is empty:",isEmpty)
                // console.log("Is value empty:",!(obj?.value?.length > 0 ))
                return obj?.requiredfield === true &&
              isEmpty&&
              obj?.value != "Blob_File"}
          ) ||
          //If the transaction value is Blob_File then check whether the attachment is present or not
          Object?.keys(logbooktransaction[0]?.logbookData).some((key) => {
            const obj = logbooktransaction[0]?.logbookData[key];
            return (
              obj?.requiredfield === true &&
              (!obj?.value || obj?.value === "Blob_File") &&
              transactionAttachment?.some(
                (transactionObj) =>
                  transactionObj.cellId === key &&
                  !transactionObj.fileContent?.length > 0
              )
            );
          }));
      // console.log("logbook transaction==>", logbooktransaction[0]);
      if (requiredUnfilled) {
        setOpenSnackbar(true);
        setSnackContent({
          dialog: "Fill the required fields",
          severity: "error",
        });
        setDisabled([]);
        return;
      }
      //Call function to execute save query
      executeSaveQuery(
        currentLogbookDetails,
        transactionAttachment,
        logbooktransaction,
        data
      );
    }
    setFileContent(null); //reset the filecontent

    const response = await updateJobAndActivity(foundJob); //function to update job and activity  details in database
    await updateJobStatus(foundJob.jobID); //function to update job status
    //Next block of code to mail activity reviewer
    if (
      foundJob &&
      foundJob.task.activityList[0].actvityStatus.toLowerCase() ===
        "Sent For Approval".toLowerCase()
    ) {
      //check whether the activity is sent for approval
      const approver = foundJob.task.activityList[0].approver; //add the approver
      const emailSuccess = await sendEmailNotificationsToReviewActivities(
        [foundJob],
        [approver]
      );
    }
   await emailPerformerForNextActivities(foundJob)
    if (response?.status === 200) {
      setOpenSnackbar(true);
      setSnackContent({ dialog: "Update Successful", severity: "success" });
    } else {
      setOpenSnackbar(true);
      setSnackContent({ dialog: "Error", severity: "error" });
    }
    setRenderTrigger((renderTrigger) => renderTrigger + 1);
  };

  const handleShowUpcomingActivitiesDialog = (jobid, sequence) => {
    // console.log("All jobs==>", allJobDetailsForTenant);
    // console.log("Sequence:", sequence);
    const job = allJobDetailsForTenant?.find((job) => job.jobID === jobid);
    // console.log("Job sent for activity flow:",job)
    setJobToShowUpcomingActivities(job);
    setCurrentSequence(sequence);
    setshowUpcomingActivities(true);
  };
  const executeSaveQuery = async (
    currentLogbookDetails,
    transactionAttachment,
    logbooktransaction,
    job
  ) => {
    /**
     * Block to execute the save query
     */
    let saveSql = currentLogbookDetails?.saveSQL;
    const transactionData = logbooktransaction[0]?.logbookData;
    if (saveSql?.length > 0) {
      const lv_details = await fetch_lv_info(job);
      const generatedquery = saveSql.replace(
        /\{\{([^}]+)\}\}/g,
        (match, key) => {
          // console.log("Key:", key);
          key = key?.trim(); // remove spaces if any
          const keyTransaction = key.match(/^_(\d+)_(\d+)$/); //check whether there is any number in the key, example,{{_2_3}}
          let transactionAttachmentFile =
            keyTransaction &&
            transactionData[key]?.value === "Blob_File" &&
            transactionAttachment?.find(
              (transactionObj) =>
                transactionObj.cellId === key &&
                transactionObj.fileContent?.length > 0
            )?.fileContent; //fetch the transaction attachment
          transactionAttachmentFile =
            transactionAttachmentFile?.length > 0
              ? toHexForSQLServer(transactionAttachmentFile)
              : null;
          return transactionData!==null&& transactionData!==undefined&&transactionData.hasOwnProperty(key) && //check whether the property is present or not
            (transactionData[key].value === null ||
              transactionData[key].value === undefined ||
              transactionData[key].value === "")
            ? null //check whether there is null value present or not
            : keyTransaction && //check whether the key is in in {{_1_2}} format
              transactionData[key].value !== "Blob_File" //check whether blob file is present or not
            ? typeof transactionData[key].value === "string"
              ? `'${transactionData[key].value.replace(/'/g, "''")}'` // escape single quotes
              : transactionData[key].value
            : keyTransaction && transactionData[key].value === "Blob_File"
            ? transactionAttachmentFile // already in 0x format, no quotes needed
            : key.startsWith("lv_")
            ? typeof lv_details[key] === "string"
              ? `'${lv_details[key].replace(/'/g, "''")}'`
              : lv_details[key]
            : match;
        }
      );
      const sqlRes = await getQueryResultForGlobalCellUpdate(generatedquery);
    }
  };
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
   * Function to send email notifications to activity reviewers
   * @param {array} jobsToMail - Array of objects containing job details
   * @param {array} toMailList - Array of email addresses to send the notifications to
   * @returns {boolean} - True if all emails were sent successfully, false otherwise
   */
  const sendEmailNotificationsToReviewActivities = async (
    jobsToMail,
    toMailList
  ) => {
    try {
      const homePage = process.env.REACT_APP_HOME;

      const emailNotifications = await Promise.all(
        jobsToMail.map(async (data) => {
          try {
            let finalMailHtml = createHtmlString(data, homePage);
            // Remove the outer <div> tags from the HTML string
            finalMailHtml = finalMailHtml
              .replace(/^<div>/, "")
              .replace(/<\/div>$/, "");
            // Create the mail object with the html string and mail list
            const mailObject = {
              toMailIds: toMailList,
              messageSubject: "Job",
              htmlPage: finalMailHtml,
            };
            // Call the sendEmail function to send the mail
            const success = await sendEmail(mailObject);
            if (success?.status === 200) {
              return data;
            } else {
              console.error("Email object",mailObject)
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
      return false;
    }
  };
  /**
   * Function to create the HTML string for the email notifications
   * @param {object} data - Job data
   * @param {string} forwardLink - The link to be forwarded to the reviewer
   * @returns {string} - The HTML string for the email notification
   */
  const createHtmlString = (data, forwardLink) => {
    // Create a copy of the job data and add the forward link to it
    const updatedData = { ...data, forwardLink: forwardLink };
    // Render the EmailActivityReview component to a string using ReactDomServer
    const htmlData = ReactDOMServer.renderToString(
      <EmailActivityReview data={updatedData} />
    );

    // Return the rendered HTML string
    return htmlData;
  };

  // Define a styled component for a padded paper element
  const PaddedPaper = styled(Paper)(({ theme }) => ({
    // Add padding to the paper element based on the theme's spacing
    padding: theme.spacing(2),
    // Inherit typography styles from the theme's body2 typography
    ...theme.typography.body2,
    // Center the text horizontally
    textAlign: "center",
  }));

  // Define a styled component for a bold table cell
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    // Set the background color to black
    backgroundColor: "black",
    // Set the text color to white
    color: "white",
  }));

  // Define a styled component for a custom date and time typography
  const StyledDateTime = styled(Typography)(({ theme }) => ({
    // Set the font size to 12 pixels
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

  //Function to check  the signature of a file
  const checkSignature = (byteArray, signature) => {
    for (let i = 0; i < signature.length; i++) {
      //Itereate through the bytearray
      if (byteArray[i] !== signature[i]) {
        //check whether the  byte matches the signature

        return false;
      }
    }
    return true;
    //return true or false based on  whether the signature matches or not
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
    let individualbadgeValue = 0; //variable to store the count of individual type activities, currently not used
    let groupbadgeValue = 0; //variable to store the count of group type activities, currently not used
    let departmentbadgeValue = 0; //variable to store the count of department type activities, currently not used
    activityDetails.map((activity) => {
      if (activity.performerType === "Performer")
        individualbadgeValue = individualbadgeValue + 1;
      //add individual badge value based on performer type
      else if (activity.performerType === "Group")
        groupbadgeValue = groupbadgeValue + 1;
      //add group badge value based on performer type
      else if (activity.performerType === "Department")
        departmentbadgeValue = departmentbadgeValue + 1; //add dept badge value based on performer type
    });
    setBadgeValue({
      individualbadgeValue: individualbadgeValue,
      groupbadgeValue: groupbadgeValue,
      departmentbadgeValue: departmentbadgeValue,
    }); //set the badge values
  }, [activityDetails]);

  // Function to display confirmation dialog for stop button in groups
  const handleProceed = () => {
    handleStartButtonClick(confirmationRow); //Function called to start or stop the activity
    setOpenConfirmPopup(false); //close the confirmation popup
    setConfirmationRow(null); //set the confirmation row to null
  };

  return (
    <Box sx={{ padding: "0rem" }}>
      {/*This Box component is used to display the activity details table. It doesn't have any padding.*/}
      <Box
        sx={{
          display: "flex", //flexbox layout
          flexDirection: "row", //direction row
          justifyContent: "space-between", //the items are positioned evenly
          paddingBottom: "0.7rem",
          paddingTop: "2rem",
        }}
      >
        <DateSelection
          fromDate={fromDate}
          setFromDate={setFromDate}
          toDate={toDate}
          setToDate={setToDate}
        />

        <TextField
          id="search1"
          size="small"
          label="Search"
          placeholder="Search"
          value={filter}
          onChange={handleFilterChange}
          //Function called when filter is changed
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                {/** */}
                <IconButton>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }} //Textfield to filter the activities
        />
      </Box>

      {/*         
         Box rendered when neither individual nor groups are selected
         this table contains the columns as below
         - job name
         - activity name
         - scheduled start vs stop time
         - activity status
         - actual start vs stop time
         - attachment
         - remarks
         - action button
         the table is filtered based on the input value provided in the search bar
         */}
      <Box>
        <TableContainer
          className="dataTableStyle"
          sx={{ maxHeight: 600, scrollbarWidth: "none" }}
          component={Paper}
        >
          <Table stickyHeader>
            {!(filteredRows?.length > 0) && (
              <caption>No data available</caption>
            )}
            <TableHead>
              <TableRow>
                <TableCell
                  align="center"
                  className="MuiDatatableTableHeader"
                ></TableCell>
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography
                    className={
                      isMobile || isTab
                        ? "MuiDatatableTableHeader-Font ellipsisText"
                        : "MuiDatatableTableHeader-Font"
                    }
                  >
                    Job Name
                  </Typography>
                </BoldTableCell>
                {/* Custom component to display table header in bold */}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography
                    className={
                      isMobile || isTab
                        ? "MuiDatatableTableHeader-Font ellipsisText"
                        : "MuiDatatableTableHeader-Font"
                    }
                  >
                    Activity Name
                  </Typography>
                </BoldTableCell>{" "}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography
                    className={
                      isMobile || isTab
                        ? "MuiDatatableTableHeader-Font ellipsisText"
                        : "MuiDatatableTableHeader-Font"
                    }
                  >
                    Approver
                  </Typography>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
                <BoldTableCell
                  sx={{ padding: 1, maxWidth: "250px" }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Tooltip
                    title={isMobile || isTab ? "Schedule Start vs Stop" : ""}
                    placement="top"
                  >
                    <Typography
                      className={
                        isMobile || isTab
                          ? "MuiDatatableTableHeader-Font ellipsisText"
                          : "MuiDatatableTableHeader-Font"
                      }
                    >
                      {/* Custom component to display table header in bold */}
                      Scheduled Start vs Stop
                    </Typography>
                  </Tooltip>
                </BoldTableCell>
                {/* <BoldTableCell align="center" >
                    Scheduled End Time
                  </BoldTableCell> */}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography
                    className={
                      isMobile || isTab
                        ? "MuiDatatableTableHeader-Font ellipsisText"
                        : "MuiDatatableTableHeader-Font"
                    }
                  >
                    Activity Status
                  </Typography>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
                <BoldTableCell
                  sx={{ padding: 1, maxWidth: "250px" }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Tooltip
                    title={isMobile || isTab ? " Actual Start vs Stop" : ""}
                    placement="top"
                  >
                    <Typography
                      className={
                        isMobile || isTab
                          ? "MuiDatatableTableHeader-Font ellipsisText"
                          : "MuiDatatableTableHeader-Font"
                      }
                    >
                      Actual Start vs Stop
                    </Typography>
                  </Tooltip>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
                {/* <BoldTableCell align="center" className="MuiDatatableTableHeader">Actual End</BoldTableCell> */}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography className="MuiDatatableTableHeader-Font">
                    Attachment
                  </Typography>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography className="MuiDatatableTableHeader-Font">
                    Remarks
                  </Typography>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
                <BoldTableCell
                  sx={{ padding: 1 }}
                  align="center"
                  className="MuiDatatableTableHeader"
                >
                  <Typography className="MuiDatatableTableHeader-Font">
                    Action
                  </Typography>
                </BoldTableCell>{" "}
                {/* Custom component to display table header in bold */}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.map(
                (
                  row,
                  index //iterate through the filtered rows to display the table rows
                ) =>
                  ((row.performerType === "Group" && tableType === "Group") ||
                    (row.performerType === "Performer" &&
                      tableType === "Individual") ||
                    tableType === null) && (
                    <TableRow key={index}>
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                        width="10px"
                      >
                        <Tooltip title="View activity flow for this particular job">
                          <IconButton
                            aria-label="expand row"
                            size="small"
                            onClick={() =>
                              handleShowUpcomingActivitiesDialog(
                                row.jobid,
                                row.sequence
                              )
                            } //Function called to expand the row
                          >
                            <PrimeReactButton
                              icon="pi pi-eye"
                              rounded
                              text
                              raised
                              //size="small"
                              style={{
                                height: "2.2rem",
                                width: "2.2rem",
                                cursor: "pointer",
                                boxShadow: "none",
                                background: "#e3f2fd",
                              }}
                              aria-label="Filter"
                            />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "row",
                            justifyContent: "center",
                          }}
                        >
                          <Tooltip
                            title={
                              <>
                                Job Name: {row.jobname} <br />
                                Job ID: {row.jobid}
                              </>
                            }
                            placement="right"
                          >
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                fontWeight: "600",
                                whiteSpace: "pre-line",
                                maxWidth: "9rem",
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                              }}
                            >
                              {row.jobname}
                            </Typography>
                          </Tooltip>
                        </div>
                      </TableCell>

                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "row",
                            alignContent: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Tooltip title={row.logbook} placement="right">
                            {row.activityStatus === "Started" &&
                            row.logbook !== undefined &&
                            row.logbook !== null &&
                            row.logbook !== "" ? ( //activate logbook only when activity is started and logbook is not empty
                              <Chip
                                size="small"
                                color="info"
                                label={
                                  <span className="chip-multiline">
                                    {row.activityName}
                                  </span>
                                }
                                className="chip-wrapper"
                                onClick={() => {
                                  handleLinkClick(row); //function to show logbook
                                }}
                              />
                            ) : (
                              <Chip
                                size="small"
                                label={
                                  <span className="chip-multiline">
                                    {row.activityName}
                                  </span>
                                }
                                className="chip-wrapper"
                              />
                            )}
                          </Tooltip>
                          {row.enforce === true && (
                            <Tooltip title="Enforced" placement="right">
                              <Badge variant="dot" color="warning"></Badge>
                            </Tooltip>
                          )}
                          {/**Badge to show if activity is enforced */}
                        </div>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip placement="top" title={row.approver}>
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
                              {
                                deriveInitials(row.approver) //function to derive initials of the approver
                              }
                            </Avatar>
                          </Badge>
                        </Tooltip>
                      </TableCell>
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        {/** show scheduled start and end time */}
                        {
                          <>
                            <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                              {formatDatetime(row.scheduledStartTime)}
                            </p>
                            <p style={{ margin: 0, padding: 0 }}>
                              {formatDatetime(row.scheduledEndTime)}
                            </p>
                          </>
                        }
                      </TableCell>
                      {/**table cell to show activity status, the color of the chip is changed based on status */}
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        {
                          // table cell to display activity status
                          <Chip
                            label={row.activityStatus}
                            size="small"
                            // change color based on activity status
                            color={
                              row.activityStatus.toLowerCase() === "started"
                                ? "success"
                                : row.activityStatus.toLowerCase() ===
                                  "review start"
                                ? "primary"
                                : row.activityStatus.toLowerCase() ===
                                  "sent for approval"
                                ? "success"
                                : row.activityStatus.toLowerCase() ===
                                  "rejected"
                                ? "error"
                                : "default"
                            }
                          ></Chip>
                        }
                      </TableCell>

                      {/* table cell to show actual start and end time */}
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        {
                          <>
                            <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                              {row.activityActualstart === null ||
                              row.activityActualstart === undefined
                                ? "-"
                                : formatDatetime(row.activityActualstart)}
                            </p>
                            <p style={{ margin: 0, padding: 0 }}>
                              {row.activityActualend === null ||
                              row.activityActualend === undefined
                                ? "-"
                                : formatDatetime(row.activityActualend)}
                            </p>
                          </>
                        }
                      </TableCell>
                      {/* Table cell to upload and down a file */}
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        {row.activityStatus === "Started" && (
                          <div>
                            {uploadFileDisabled.some(
                              (obj) => obj.jobid === row.jobid
                            ) ? (
                              <div>
                                <LinearProgress />
                              </div>
                            ) : (
                              <div>
                                <Tooltip
                                  title={
                                    row.attachmentData
                                      ? "Change File"
                                      : "Upload File"
                                  }
                                  placement="top"
                                >
                                  {/*Change button label based on file existence*/}

                                  <IconButton
                                    component="label"
                                    variant="contained"
                                    color="info"
                                    // disable the upload button if a file is getting uploaded
                                    disabled={uploadFileDisabled.some((row) => {
                                      if (
                                        row.activityId ===
                                          uploadFileDisabled.activityId &&
                                        row.jobid === uploadFileDisabled.jobid
                                      )
                                        return true;
                                      else return false;
                                    })} //disable upload button for the given row
                                  >
                                    {/* change the upload icons based on what is uploaded */}
                                    {row.attachmentData ? (
                                      <SaveAsIcon color="secondary" />
                                    ) : (
                                      <CloudUploadIcon color="secondary" />
                                    )}
                                    <input
                                      type="file"
                                      style={{ display: "none" }}
                                      onChange={(e) => {
                                        handleFileUpload(e, row); //Function called to upload the file
                                      }}
                                    />
                                  </IconButton>
                                </Tooltip>

                                {row.attachmentData &&
                                  row.activityStatus === "Started" && (
                                    <Tooltip
                                      title="Download File"
                                      placement="top"
                                    >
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
                              </div>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        {row?.remarks?.length > 0 && (
                          <IconButton
                            onClick={(e) => {
                              setModalInfo({
                                header: "Reviewer Remarks",
                                content: row.remarks,
                              }); //set the modal info with the current remarks
                              op.current.toggle(e); //toggle the useRef variable to display the overlay panel
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        )}
                      </TableCell>
                      {/* Table cell to show buttons to start or stop the activity */}
                      <TableCell
                        align="center"
                        className="MuiDatatableBodyPadding"
                      >
                        <div>
                          <Button
                            variant="contained"
                            size="small"
                            color={
                              row.activityStatus === "Started"
                                ? "inherit"
                                : "success"
                            }
                            onClick={() => {
                              //function to show popup if an activity of a group is started
                              if (
                                row.activityStatus === "Started" &&
                                row.performerType === "Group"
                              ) {
                                setOpenConfirmPopup(true); //display confirm popup for activities performed by group
                                setConfirmationRow(row); //update the state which holds the row data
                              } else handleStartButtonClick(row); //directly call the function to start/stop the activity
                            }}
                            disabled={
                              //disable those rows whose activities are already submitted to the reviewer
                              isDisabled.some(
                                (isDisabledRow) =>
                                  row.activityId === isDisabledRow.activityId &&
                                  row.jobid === isDisabledRow.jobid
                              ) ||
                              row.enableActivityPerformance === false ||
                              row.activityStatus === "Sent For Approval" || //disable button if activity is sent for approval
                              row.activityStatus === "Review Started" || //disable button if activity is getting reviewed
                              row.activityStatus === "Completed" || //disable button if activity is approved
                              (!row.enforceStart &&
                                row.expectedStartTimeForBuffer &&
                                row.expectedStartTimeForBuffer?.getTime() >
                                  new Date().getTime()) || //disable button during buffer time
                              (row.enforceStart &&
                                new Date(row.scheduledStartTime).getTime() >
                                  new Date().getTime())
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
                          {/* <CountDownTimer duration={row.durationToStart} /> */}
                          {/**timer for buffered activities*/}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/*
      Modal to display file preview
      - open: boolean to indicate if the modal is open or not
      - onClose: function to call when the modal is closed
      - aria-labelledby and aria-describedby: accessibility attributes
      - Box component with styles for the modal
      - If a fileUrl is provided, display it in an iframe for preview
      */}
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
      {/* custom dialog to show confirmation popup */}
      <ConfirmationDialog
        open={openConfirmPopup}
        setOpen={setOpenConfirmPopup}
        proceedButtonText={"Proceed"}
        proceedButtonClick={handleProceed}
        cancelButtonText={"Cancel"}
        content={
          "This particular activity was started by someone in the group. Are you sure you wish to stop this activity?"
        }
      />
      {/* Overlay panel to show information to the user */}
      <OverlayPanel ref={op}>{modalInfo?.content}</OverlayPanel>
      <SnackbarComponent
        openPopup={openSnackbar}
        setOpenPopup={setOpenSnackbar}
        dialogMessage={snackContent?.dialog}
        snackbarSeverity={snackContent?.severity}
      />
      {showUpcomingActivities && (
        <ActivityFlowForUpcomingActivities
          job={jobToShowUpcomingActivities}
          setJob={setJobToShowUpcomingActivities}
          showDialog={showUpcomingActivities}
          setShowDialog={setshowUpcomingActivities}
          groupDetails={groupDetails}
          currentSequence={currentSequence}
          performer={performer}
        />
      )}
    </Box>
  );
}
