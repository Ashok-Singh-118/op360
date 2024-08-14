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
