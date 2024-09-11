import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
const REACT_APP_USERID = process.env.REACT_APP_USERID;

const REACT_APP_TASKAPI=process.env.REACT_APP_TASKAPI
const REACT_APP_JOBAPI=process.env.REACT_APP_JOBAPI
const REACT_APP_USERMODULE=process.env.REACT_APP_USERMODULE

export async function getuserbyuseridandtenantid() {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);

    // const performer=sessionStorage.getItem("username")
    const responseUserGroup = await axios.get(
      `${REACT_APP_USERMODULE}/usermodule/userbyuseridandtenantid/${performer}/${tenantid}`,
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
      `${REACT_APP_JOBAPI}/jobperform/lasttenjobs/${tenantid}/${userlist}`,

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
      `${REACT_APP_JOBAPI}/jobperform/performerstats/${tenantid}/${userlist}`,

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
      `${REACT_APP_USERMODULE}/usermodule/getgroupnamesbyuseridandtenantid?userId=${performer}&tenantId=${tenantid}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("User groups::",responseUserGroup)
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
    console.log(`${REACT_APP_JOBAPI}/jobperform/joblistperformerlist/${tenantid}/${userlist}`)
    const response = await axios.get(
      `${REACT_APP_JOBAPI}/jobperform/joblistperformerlist/${tenantid}/${userlist}`,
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
    console.log("Update job activity",job)
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const performer = decryptTokenId(user);
    const response = await axios.put(
      `${REACT_APP_JOBAPI}/jobs/addUpdateJobDetails/${tenantid}/${job.task.taskId}`,
      job,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("Updated successfully")
    return response;
  } catch (error) {
    console.error("Error in updateJobandActivity:", error);
  }
}

export async function updateActivityStatus(job) {
  try {
    const response = await axios.put(
      `${REACT_APP_JOBAPI}/jobperform/updateactivitystatus`,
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
export async function getJobDetailsBasedOnJobId (jobid,tenantid)  {
  try {
    const response = await axios.get(
      `${REACT_APP_JOBAPI}/jobperform/getJobDetailsBasedOnJobId/${jobid}/${tenantid}`,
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

export async function updateEnforcedActivitiesDetails() {
  const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
  const tenantid = decryptTokenId(tenant);
  try {
    const response = await axios.put(
      `${REACT_APP_JOBAPI}/jobperform/updateEnforcedActivitiesDetails/${tenantid}`,
      {}, // Request body is empty if there's no data to send
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Error in updateEnforcedActivitiesDetails:", error);
    throw error; // Optionally rethrow the error if you want to handle it further up the call stack
  }
}
