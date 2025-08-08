import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID; //key of session storage stored in env
const REACT_APP_USERID = process.env.REACT_APP_USERID; //key of session storage stored in env

const REACT_APP_JOBAPI = process.env.REACT_APP_JOBAPI; //key of local storage stored in env

/**
 *
 * @returns jobs to review
 */
export async function fetchJobsToReview() {
  try {
    //fetch tenant and user from session storage and then decrypt it
    const tenant = localStorage.getItem(REACT_APP_TENANTID);
    const user = localStorage.getItem(REACT_APP_USERID);
    const tenantId = decryptTokenId(tenant);
    const reviewer = decryptTokenId(user);
    const response = await axios.get(
      `${REACT_APP_JOBAPI}/jobs/jobreview/${reviewer}/${tenantId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response;
  } catch (error) {
    console.log("Error in fetchJobsToReview:", error);
  }
}
/**
 * Fetch jobs which are approved based on approver
 */
export async function fetchApprovedJobsCount() {
  try {
    //fetch tenant and user from session storage and then decrypt it

    const tenant = localStorage.getItem(REACT_APP_TENANTID);
    const user = localStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const reviewer = decryptTokenId(user);

    const responseApprovedCount = await axios.get(
      `${REACT_APP_JOBAPI}/jobperform/getCompletedJobCount/${tenantid}/${reviewer}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,

          "Content-Type": "application/json",
        },
      }
    );
    return responseApprovedCount;
  } catch (error) {
    console.log("Error in fetchApprovedJobsCount", error);
  }
}

export async function updateSequentialStatus(
  jobid,
  activityid,
  sequence
) {
  try {
    //fetch tenant and user from session storage and then decrypt it

    const tenant = localStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);

    const response = await axios.put(
      `${REACT_APP_JOBAPI}/jobs/updateSequentialStatus/${jobid}/${activityid}/${sequence}/${tenantid}`,{},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,

          "Content-Type": "application/json",
        },
      }
    );
    console.log("Job successfully updated")
    return response;
  } catch (error) {
    console.log("Error in updateSequentialStatus", error);
  }
}

export async function fetchJobDetails(
  jobid
) {
  try {
    //fetch tenant and user from session storage and then decrypt it

    const tenant = localStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);

    const response = await axios.get(
      `${REACT_APP_JOBAPI}/jobs/${jobid}/${tenantid}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,

          "Content-Type": "application/json",
        },
      }
    );
    
    return response;
  } catch (error) {
    console.log("Error in fetchJobDetails", error);
  }
}
