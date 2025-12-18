import dayjs from "dayjs";
import { decryptTokenId } from "../helper/AuthService";
import { sendMailForNextActivities } from "./JobPerformerAPI";

/**
 * Function to add job details in localStorage with hardcoded keys
 * This function takes in an object details with the job details
 * and stores them in localStorage with the corresponding keys
 * @param {Object} details - Object with job details
 */
export  function addLocalVariablesForJob(details,activity,version,currentuser,loc,selectedDate) {
  // Retrieve environment variables for keys
  const jobNameKey = process.env.REACT_APP_JOBNAME;
  const jobIdKey = process.env.REACT_APP_JOBID;
  const assignerKey = process.env.REACT_APP_ASSIGNER;
  const approverKey = process.env.REACT_APP_APPROVER;
  const scheduledJobStartTimeKey = process.env.REACT_APP_SCHEDULEDJOBSTARTTIME;
  const scheduledJobEndTimeKey = process.env.REACT_APP_SCHEDULEDJOBENDTIME;
  const actualJobStartTimeKey = process.env.REACT_APP_ACTUALJOBSTARTTIME;
  const actualJobEndTimeKey = process.env.REACT_APP_ACTUALJOBENDTIME;
  const reviewerIntimationTimeKey = process.env.REACT_APP_REVIEWERINTIMATIONTIME;
  const priorityKey = process.env.REACT_APP_PRIORITY;
  const instrumentKey = process.env.REACT_APP_INSTRUMENT;
  const groupIdKey = process.env.REACT_APP_GROUPID;
  const remarksKey = process.env.REACT_APP_REMARKS;
  const jobStatusKey = process.env.REACT_APP_JOBSTATUS;
  const priorityColorKey = process.env.REACT_APP_PRIORITYCOLOR;
  const awaitingTimeKey = process.env.REACT_APP_AWATINGTIME;
  const progressKey = process.env.REACT_APP_PROGRESS;
  const weekdaysKey = process.env.REACT_APP_WEEKDAYS;
  const currentActivityNameKey = process.env.REACT_APP_CURRENTACTIVITYNAME;
  const fileNameKey = process.env.REACT_APP_FILENAME;
  const performerListsKey = process.env.REACT_APP_PERFORMERLISTS;
  const activityListsKey = process.env.REACT_APP_ACTIVITYLISTS;
  const scheduledActivityStart=process.env.REACT_APP_SCHEDULEDACTIVITYSTARTTIME
  const scheduledActivityEnd=process.env.REACT_APP_SCHEDULEDACTIVITYENDTIME
  const actualActivityStart=process.env.REACT_APP_ACTUALACTIVITYSTARTTIME
  const actualActivityEnd=process.env.REACT_APP_ACTUALACTIVITYENDTIME
  const currentPerformerKey = process.env.REACT_APP_CURRENTPERFORMER;
  const currentLoc=process.env.REACT_APP_LOCATION;
  console.log("Selected date logbook:",selectedDate)
  console.log("Activity details:",activity)
  console.log("Prop:",[process.env.REACT_APP_SELECTEDDATEINPERFORMER])
  return {
    [jobNameKey]: details.jobName || '',
    [jobIdKey]: details.jobID || '',
    [assignerKey]: details.assigner || '',
    [approverKey]: details.approver || '',
    [scheduledJobStartTimeKey]: formatDatetime(details.scheduledJobStartTime) ,
    [scheduledJobEndTimeKey]: formatDatetime(details.scheduledJobEndTime),
    [actualJobStartTimeKey]: formatDatetime(details.actualJobStartTime),
    [actualJobEndTimeKey]: formatDatetime(details.actualJobEndTime) ,
    [reviewerIntimationTimeKey]: formatDatetime(details.reviewerIntimationTime),
    [priorityKey]: details.priority || '',
    [instrumentKey]: details.instrument || '',
    [groupIdKey]: details.groupId || '',
    [remarksKey]: details.remarks || '',
    [jobStatusKey]: details.jobStatus || '',
    [priorityColorKey]: details.priorityColor || '',
    [awaitingTimeKey]: details.awatingTime || '',
    [progressKey]: details.progress || '',
    [weekdaysKey]: details.weekdays || '',
    [currentActivityNameKey]: details.currentActivityName || '',
    [currentPerformerKey]: details.currentPerformer || '',
    [fileNameKey]: details.fileName || '',
    [performerListsKey]: details.performerLists || '',
    [activityListsKey]: details.activitylists || '',
    [process.env.REACT_APP_ACTIVITYID]: activity.activityId, //Store the activity id into the local storage
    [process.env.REACT_APP_FORMNAME]: activity.logbook, //store the logbook into the local storage
    [process.env.REACT_APP_VERSIONNUMBER]: version ,//store the version of the logbook into the session storage
    [scheduledActivityStart]:formatDatetime(activity.scheduledStartTime),
    [scheduledActivityEnd]:formatDatetime(activity.scheduledEndTime) ,
    [actualActivityStart]:formatDatetime(activity.activityActualstart) ,
    [actualActivityEnd]:formatDatetime(activity.activityActualend) ,
    [currentLoc]:loc,
    [process.env.REACT_APP_USERID]:currentuser,
    [process.env.REACT_APP_SELECTEDDATEINPERFORMER]:selectedDate
  };
}
export function formatDatetime(datetime){
  return dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') ==='Invalid Date'? null:dayjs(datetime).format('YYYY-MM-DD HH:mm:ss')
}

/**
 * Derive initials from a given userid or group name
 * @param {string} str - user id or group name
 * @returns {string} - Initials of the given string
 */
export function deriveInitials (str){
  if (str === undefined || str === null || str === "") return;//returns if the param is undefined
  str=str.split("@")[0]//Fetch the string before the @
  let list = str.split(".");//further split the string based on .
  let initials = (
    list.length > 1 ? list[0][0] + list[1][0] : list[0][0]
  ).toUpperCase();//find the first letter of the strings and convert it to upper case
  return initials;
};


/**
 * Fetches the current user's ID from local storage.
 * @returns {string} The decrypted user ID of the current user.
 */
export const fetchCurrentUser = () => {
  const env_userId = process.env.REACT_APP_USERID;

  const user = localStorage.getItem(env_userId);
  const current_User = decryptTokenId(user);
  return current_User;
};
export const handleDownloadFileClick = (file, filename) => {
  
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

  export async function emailPerformerForNextActivities(job){
    try{
    if(job && job.task.activityList[0].actvityStatus.toLowerCase() ===
        "Completed".toLowerCase()){
          
          const response=await sendMailForNextActivities(job.jobID)
          if(response?.status===200)
            console.log("Email sent successfully")
          else
            console.error("Email unsuccessful")
          
        }
      }catch(e){
        console.error("Error in sending mail")
      }
  }