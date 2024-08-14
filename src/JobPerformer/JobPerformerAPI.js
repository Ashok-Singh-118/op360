import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
const REACT_APP_USERID = process.env.REACT_APP_USERID;

export async function getuserbyuseridandtenantid() {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);

    // const performer=sessionStorage.getItem("username")
    const responseUserGroup = await axios.get(
      `http://localhost:8082/usermodule/userbyuseridandtenantid/${performer}/${tenantid}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return responseUserGroup;
  } catch (error) {
    console.error("Error in getuserbyuseridandtenantid", error);
  }
}
export async function getLast10JobDetails(userlist) {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);

    // const performer=sessionStorage.getItem("username")
    const response = await axios.get(
      `http://localhost:8099/jobperform/lasttenjobs/${tenantid}/${userlist}`,

      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error in getuserbyuseridandtenantid", error);
  }
}
export async function getPerformerStats(userlist) {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);
    const response = await axios.get(
      `http://localhost:8099/jobperform/performerstats/${tenantid}/${userlist}`,

      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error in getuserbyuseridandtenantid", error);
  }
}

export async function getgroupnamesbyuserid() {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);
    // const performer=sessionStorage.getItem("username")
    const responseUserGroup = await axios.get(
      `http://localhost:8082/usermodule/getgroupnamesbyuseridandtenantid?userId=${performer}&tenantId=${tenantid}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return responseUserGroup;
  } catch (error) {
    console.error("Error in getuserbyuseridandtenantid", error);
  }
}
export async function fetchJobs(userlist) {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);
    const response = await axios.get(
      `http://localhost:8099/jobperform/joblistperformerlist/${tenantid}/${userlist}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Error in fetchJobs:", fetchJobs);
  }
}
export async function updateJobAndActivity(job) {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);
    const response = await axios.put(
      `http://localhost:8095/task/addUpdateJobDetails/${tenantid}/${job.task.taskId}`,
      job,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Error in updateJobandActivity:", error);
  }
}

export async function updateActivityStatus(job) {
  try {
    const response = await axios.put(
      `http://localhost:8099/jobperform/updateactivitystatus`,
      job,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Error in updateActivityStatus:", error);
  }
}
const updateJobStatus = async (jobid) => {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);

    const response = await axios.put(
      `http://localhost:8084/tasks/${tenantid}/updateJobStatus/${jobid}`,
      {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      }
    );
    return response;
  } catch (error) {
    console.error("Error in updateJobStatus()", error);
  }
};

export async function getJobDetailsBasedOnJobId (jobid)  {
  try {
    const response = await axios.get(
      `http://localhost:8099/jobperform/getJobDetailsBasedOnJobId/${jobid}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data
  } catch (error) {
    console.log(error);
  }
};

export async function addJobDetailsInLocalStorage(details)  {
  // Retrieve environment variables for keys
  const jobNameKey = process.env.REACT_APP_JOBNAME;
  const jobIdKey = process.env.REACT_APP_JOBID;
  const assignerKey = process.env.REACT_APP_ASSIGNER;
  const approverKey = process.env.REACT_APP_APPROVER;
  const scheduledJobStartTimeKey = process.env.REACT_APP_SCHEDULEDJOBSTARTTIME;
  const scheduledJobEndTimeKey = process.env.REACT_APP_SCHEDULEDJOBENDTIME;
  const actualJobStartTimeKey = process.env.REACT_APP_ACTUALJOBSTARTTIME;
  const actualJobEndTimeKey = process.env.REACT_APP_ACTUALJOBENDTIME;
  const reviewerIntimationTimeKey =
    process.env.REACT_APP_REVIEWERINTIMATIONTIME;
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

  // Store the job details in localStorage with hardcoded keys
 // Store the job details in localStorage with hardcoded keys
 localStorage.setItem(jobNameKey, details.JobName || '');
 localStorage.setItem(jobIdKey, details.JobId || '');
 localStorage.setItem(assignerKey, details.Assigner || '');
 localStorage.setItem(approverKey, details.Approver || '');
 localStorage.setItem(scheduledJobStartTimeKey, details.ScheduleStart || '');
 localStorage.setItem(scheduledJobEndTimeKey, details.ScheduleStop || '');
 localStorage.setItem(actualJobStartTimeKey, details.ActualStart || '');
 localStorage.setItem(actualJobEndTimeKey, details.ActualStop || '');
 localStorage.setItem(reviewerIntimationTimeKey, details.ReviewerIntimationTime || '');
 localStorage.setItem(priorityKey, details.Priority || '');
 localStorage.setItem(instrumentKey, details.Instrument || '');
 localStorage.setItem(groupIdKey, details.GroupId || '');
 localStorage.setItem(remarksKey, details.Remarks || '');
 localStorage.setItem(jobStatusKey, details.Status || ''); // Status in JSON but jobStatusKey in env
 localStorage.setItem(priorityColorKey, details.PriorityColor || ''); // Not present in JSON, assume empty
 localStorage.setItem(awaitingTimeKey, details.AwaitingTime || '');
 localStorage.setItem(progressKey, details.Progress || '');
 localStorage.setItem(weekdaysKey, details.Weekdays || ''); // Weekdays not present in JSON, assume empty
 localStorage.setItem(currentActivityNameKey, details.CurrentActivity || ''); // CurrentActivity in JSON but currentActivityNameKey in env
 localStorage.setItem(currentPerformerKey, details.CurrentPerformer || ''); // CurrentPerformer not present in JSON, assume empty
 localStorage.setItem(fileNameKey, details.FileName || '');
 localStorage.setItem(performerListsKey, details.PerformerList || '');
 localStorage.setItem(activityListsKey, details.ActivityList || '');
};
