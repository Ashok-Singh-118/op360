import dayjs from "dayjs";
import { getCurrentUser } from "../UserModuleUpdated/helper";

/**
 * Sets local variables for self job.
 * @param {string} jobId - The ID of the job to be created
 * @param {string} activityId - The ID of the activity to be created
 * @param {string} jobName - The name of the job to be created
 * @param {string} reviewer - The reviewer of the job to be created
 * @param {string} performer - The performer of the job to be created
 * @param {string} status - The status of the job to be created
 * @param {string} remarks - The remarks of the job to be created
 * @param {string} formName - The name of the form to be used for the job
 * @param {string} formVersion - The version of the form to be used for the job
 * @param {string} jobstarttime - The start time of the job to be created
 * @param {string} jobendtime - The end time of the job to be created
 * @param {string} reviewerstarttime - The start time of the reviewer
 */
export function getLocalVariablesForSelfJob(
  jobId,
  activityId,
  jobName,
  reviewer,
  performer,
  status,
  remarks,
  formName,
  formVersion,
  jobstarttime,
  jobendtime,
  reviewerstarttime
) {
  const env_jobId_key = process.env.REACT_APP_JOBID;
  const env_activityId_key = process.env.REACT_APP_ACTIVITYID;
  const env_jobname_key = process.env.REACT_APP_JOBNAME;
  const env_approver_key = process.env.REACT_APP_APPROVER;
  const env_status_key = process.env.REACT_APP_JOBSTATUS;
  const env_remarks_key = process.env.REACT_APP_REMARKS;
  const env_formName_key = process.env.REACT_APP_FORMNAME;
  const env_formVersion_key = process.env.REACT_APP_VERSIONNUMBER;
  const env_performer_key = process.env.REACT_APP_CURRENTPERFORMER;
  const env_jobstart_time = process.env.REACT_APP_ACTUALJOBSTARTTIME;
  const env_jobstop_time = process.env.REACT_APP_ACTUALJOBENDTIME;
  const env_reviewer_starttime = process.env.REACT_APP_REVIEWERINTIMATIONTIME;

  // Return the object
  return {
      [env_jobId_key]: jobId ?? '',
      [env_activityId_key]: activityId ?? '',
      [env_jobname_key]: jobName ?? '',
      [env_approver_key]: reviewer ?? '',
      [env_status_key]: status ?? '',
      [env_remarks_key]: remarks ?? '',
      [env_formName_key]: formName ?? '',
      [env_formVersion_key]: formVersion ?? '',
      [env_performer_key]: performer ?? '',
      [env_jobstart_time]: jobstarttime ?? '',
      [env_jobstop_time]: jobendtime ?? '',
      [env_reviewer_starttime]: reviewerstarttime ?? ''
  };
}

//Not used
export function setLocalVariablesForSelfJob()
{

}






/**
 * Creates an object for auto-created jobs based on the parameters provided.
 * The 'activityid', 'assetid', and 'assetname' parameters are optional and default to null if not provided.
 * The 'jobname' parameter is used as-is without any prefix.
 * The object has the following keys: jobid, activityid, jobname, assetid, assetname, logbookid, formname, logbookversion, performer, reviewer, and status.
 * @param {string} jobid - ID of the job
 * @param {string} [activityid] - ID of the activity
 * @param {string} jobname - Name of the job
 * @param {string} [assetid] - ID of the asset
 * @param {string} [assetname] - Name of the asset
 * @param {string} logbookid - ID of the logbook
 * @param {string} formname - Name of the form
 * @param {string} logbookversion - Version number of the logbook
 * @param {string} performer - ID of the performer
 * @param {string} reviewer - ID of the reviewer
 * @param {string} status - Status of the job
 * @returns {Object} Object with the above keys
 */
export function createAutoJob(
    jobid,
    activityid,
    jobname,
    assetid,
    assetname,
    logbookid,
    formname,
    logbookversion,
    performer,
    reviewer,
    status
  ) {
    return {
      jobid: jobid,
      activityid: activityid !== undefined ? activityid : null,
      // jobname: "Auto job created by " + jobname,
      jobname: jobname,
      assetid: assetid !== undefined ? assetid : null,
      assetname: assetname !== undefined ? assetname : null,
      logbookid: logbookid,
      formname: formname,
      logbookversion: logbookversion,
      performer: performer,
      reviewer: reviewer,
      //activitystarttime: activitystarttime,
      status: status,
    };
  }

  

  export const getTodaysFilteredSelfJobs = (allSelfJobs, formDetails) => {
    
  
    const logbookJobsForCurrentUser = allSelfJobs.filter(job => isTodayLogbookJob(job, formDetails));
  
    console.log("Logbook Jobs:", logbookJobsForCurrentUser);
    return logbookJobsForCurrentUser;
  };

  const isTodayLogbookJob = (job, formDetails) => {
    const currentDate = dayjs().format("YYYY-MM-DD"); // Get today's date in "YYYY-MM-DD" format

    return  job?.logbookid === formDetails?.formID &&
            // job.performer === getCurrentUser() &&
            dayjs(job.activitystarttime).format("YYYY-MM-DD") === currentDate;
  
  }


  export const defaultJobNamePrefix="SelfJob created with";


  