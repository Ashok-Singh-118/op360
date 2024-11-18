import dayjs from "dayjs";

/**
 * Function to add job details in localStorage with hardcoded keys
 * This function takes in an object details with the job details
 * and stores them in localStorage with the corresponding keys
 * @param {Object} details - Object with job details
 */
export async function addLocalVariablesForJob(details,activity,version) {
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
  const currentPerformerKey = process.env.REACT_APP_CURRENTPERFORMER;
  const fileNameKey = process.env.REACT_APP_FILENAME;
  const performerListsKey = process.env.REACT_APP_PERFORMERLISTS;
  const activityListsKey = process.env.REACT_APP_ACTIVITYLISTS;

  // // Set the job details in localStorage
  // localStorage.setItem(jobNameKey, details.jobName || '');
  // localStorage.setItem(jobIdKey, details.jobID || '');
  // localStorage.setItem(assignerKey, details.assigner || '');
  // localStorage.setItem(approverKey, details.approver || '');
  // localStorage.setItem(scheduledJobStartTimeKey, dayjs(details.scheduledJobStartTime).format('DD-MM-YYYY HH:mm:ss') || '');
  // localStorage.setItem(scheduledJobEndTimeKey, dayjs(details.scheduledJobEndTime).format('DD-MM-YYYY HH:mm:ss') || '');
  // localStorage.setItem(actualJobStartTimeKey, dayjs(details.actualJobStartTime).format('DD-MM-YYYY HH:mm:ss') || '');
  // localStorage.setItem(actualJobEndTimeKey, dayjs(details.actualJobEndTime).format('DD-MM-YYYY HH:mm:ss') || '');
  // localStorage.setItem(reviewerIntimationTimeKey, dayjs(details.reviewerIntimationTime).format('DD-MM-YYYY HH:mm:ss') || '');
  // localStorage.setItem(priorityKey, details.priority || '');
  // localStorage.setItem(instrumentKey, details.instrument || '');
  // localStorage.setItem(groupIdKey, details.groupId || '');
  // localStorage.setItem(remarksKey, details.remarks || '');
  // localStorage.setItem(jobStatusKey, details.jobStatus || ''); // Status in JSON but jobStatusKey in env
  // localStorage.setItem(priorityColorKey, details.priorityColor || ''); // Not present in JSON, assume empty
  // localStorage.setItem(awaitingTimeKey, details.awatingTime || '');
  // localStorage.setItem(progressKey, details.progress || '');
  // localStorage.setItem(weekdaysKey, details.weekdays || ''); // Weekdays not present in JSON, assume empty
  // localStorage.setItem(currentActivityNameKey, details.currentActivityName || ''); // CurrentActivity in JSON but currentActivityNameKey in env
  // localStorage.setItem(currentPerformerKey, details.currentPerformer || ''); // CurrentPerformer not present in JSON, assume empty
  // localStorage.setItem(fileNameKey, details.fileName || '');
  // localStorage.setItem(performerListsKey, details.performerLists || '');
  // localStorage.setItem(activityListsKey, details.activitylists || '');
  // localStorage.setItem(process.env.REACT_APP_ACTIVITYID, activity.activityId); //Store the activity id into the local storage
  //   localStorage.setItem(process.env.REACT_APP_FORMNAME, activity.logbook); //store the logbook into the local storage
  //   localStorage.setItem(process.env.REACT_APP_VERSIONNUMBER, version); //store the version of the logbook into the session storage

  // Return an object with keys and values corresponding to the details object
  return {
    [jobNameKey]: details.jobName || '',
    [jobIdKey]: details.jobID || '',
    [assignerKey]: details.assigner || '',
    [approverKey]: details.approver || '',
    [scheduledJobStartTimeKey]: dayjs(details.scheduledJobStartTime).format('DD-MM-YYYY HH:mm:ss') || '',
    [scheduledJobEndTimeKey]: dayjs(details.scheduledJobEndTime).format('DD-MM-YYYY HH:mm:ss') || '',
    [actualJobStartTimeKey]: dayjs(details.actualJobStartTime).format('DD-MM-YYYY HH:mm:ss') || '',
    [actualJobEndTimeKey]: dayjs(details.actualJobEndTime).format('DD-MM-YYYY HH:mm:ss') || '',
    [reviewerIntimationTimeKey]: dayjs(details.reviewerIntimationTime).format('DD-MM-YYYY HH:mm:ss') || '',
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
    [process.env.REACT_APP_VERSIONNUMBER]: version //store the version of the logbook into the session storage

  };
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
