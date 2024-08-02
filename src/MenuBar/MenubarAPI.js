import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";
export async function getCurrentUser() {
  try {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };
    const tenant = sessionStorage.getItem("tenantId");
    const user = sessionStorage.getItem("username");
    const tenantid = decryptTokenId(tenant);
    const userid = decryptTokenId(user);

    let currentUserName;
    await fetch(
      `http://localhost:8082/usermodule/userbyuseridandtenantid/${userid}/${tenantid}`,
      options
    )
      .then((resp) => resp.json())
      .then((data) => {
        console.log("Data:", data);
        currentUserName = data.userName;
      });
    return currentUserName;
  } catch (error) {
    console.log("Error in Menubar:", error);
  }
}
export async function getMenuDetails() {
  try {
    const tenant = sessionStorage.getItem("tenantId");
    const user = sessionStorage.getItem("username");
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
    const tenant = sessionStorage.getItem("tenantId");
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

    return response.data;
  } catch (error) {
    console.error("Error in getActivityStatusCount", error);
  }
}

export async function getNotStartedJobsCount() {
  try {
    const tenant = sessionStorage.getItem("tenantId");
    const tenantid = decryptTokenId(tenant);
    const user = sessionStorage.getItem("username");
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
  
  await fetch(
    "http://localhost:8095/tasks/alltasks?tenantId=" +
      decryptTokenId(sessionStorage.getItem("tenantId")),
    options
  )
    .then((resp) => resp.json())
    .then((data) => {
      // setAllTasks(data);

      console.log(data);

      const filteredTask =
        data && data
          ? data.filter(
              (task) =>
                task.reviewer ===
                  decryptTokenId(sessionStorage.getItem("username")) &&
                task.status === "Pending"
            )
          : [];
          console.log("Filtered tasks in menubar:",filteredTask)
      count = filteredTask.length;
    });
  return count;
}
