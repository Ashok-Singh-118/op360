import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const REACT_APP_TENANTID=process.env.REACT_APP_TENANTID
const REACT_APP_USERID=process.env.REACT_APP_USERID

export async function getCurrentUser() {
  try {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const userid = decryptTokenId(user);

    let currentUserName;
    await fetch(
      `http://localhost:8082/usermodule/userbyuseridandtenantid/${userid}/${tenantid}`,
      options
    )
      .then((resp) => resp.json())
      .then((data) => {
        currentUserName = data.userName;
      });
    return currentUserName;
  } catch (error) {
    console.log("Error in Menubar:", error);
  }
}
export async function getMenuDetails() {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const tenantid = decryptTokenId(tenant);
    const userid = decryptTokenId(user);

    const response = await axios.get(
      `http://localhost:8086/menu/${userid}/${tenantid}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.log("Error in menubar:", error);
  }
}

export async function getActivityStatusCount(userlist) {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);
    const response = await axios.get(
      `http://localhost:8099/jobperform/activityStatusCount/${tenantid}/${userlist}`,

      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("Count response:",response)
    return response.data;
  } catch (error) {
    console.error("Error in getActivityStatusCount", error);
  }
}

export async function getNotStartedJobsCount() {
  try {
    const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
    const tenantid = decryptTokenId(tenant);
    const user = sessionStorage.getItem(REACT_APP_USERID);
    const userid = decryptTokenId(user);

    const response = await axios.get(
      `http://localhost:8099/jobassign/notStartedJobsCount/${tenantid}/${userid}`,

      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error in getNotStartedJobsCount", error);
  }
}

export async function getTasksToReviewCount() {
  let count = 0;

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    },
  };

  try {
    const response = await fetch(
      "http://localhost:8095/tasks/alltasks?tenantId=" +
        decryptTokenId(sessionStorage.getItem(REACT_APP_TENANTID)),
      options
    );

    if (!response.ok) {
      // Handle HTTP errors
      console.error(`HTTP error! Status: ${response.status}`);
      return count; // Return count as 0 or handle as needed
    }

    const data = await response.json();
    const filteredTask =
      data && data.length > 0
        ? data.filter(
            (task) =>
              task.reviewer ===
                decryptTokenId(sessionStorage.getItem("username")) &&
              task.status === "Pending"
          )
        : [];

    count = filteredTask.length;
  } catch (error) {
    // Handle network or other unexpected errors
    console.error("Error fetching tasks:", error);
  }

  return count;
}

