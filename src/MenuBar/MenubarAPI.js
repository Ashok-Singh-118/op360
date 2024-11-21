// Importing axios library for making HTTP requests
import axios from "axios";

// Importing decryptTokenId function from AuthService helper
import { decryptTokenId } from "../helper/AuthService";

// Defining environment variables
const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
const REACT_APP_USERID = process.env.REACT_APP_USERID;
const REACT_APP_USERMODULE = process.env.REACT_APP_USERMODULE;
const REACT_APP_USERGROUPS = process.env.REACT_APP_USERGROUPS;
const REACT_APP_TASKAPI = process.env.REACT_APP_TASKAPI;
const REACT_APP_JOBAPI = process.env.REACT_APP_JOBAPI;

// // Function to get the current user's name
// export async function getCurrentUser() {
//   try {
//     // Setting up options for GET request
//     const options = {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${localStorage.getItem("token")}`,
//       },
//     };

//     // Getting tenant and user IDs from session storage
//     const tenant = localStorage.getItem(REACT_APP_TENANTID);
//     const user = localStorage.getItem(REACT_APP_USERID);

//     // Decrypting tenant and user IDs
//     const tenantid = decryptTokenId(tenant);
//     const userid = decryptTokenId(user);

//     let currentUserName;

//     // Making GET request to get user by user ID and tenant ID
//     await fetch(
//       `${REACT_APP_USERMODULE}/usermodule/userbyuseridandtenantid/${userid}/${tenantid}`,
//       options
//     )
//       .then((resp) => resp.json())
//       .then((data) => {
//         currentUserName = data.userName;
//       });

//     return currentUserName;
//   } catch (error) {
//     console.log("Error in Menubar:", error);
//   }
// }

// Function to get menu details
export async function getMenuDetails() {
  try {
    // Getting tenant and user IDs from session storage
    const tenant = localStorage.getItem(REACT_APP_TENANTID);
    const user = localStorage.getItem(REACT_APP_USERID);

    // Decrypting tenant and user IDs
    const tenantid = decryptTokenId(tenant);
    const userid = decryptTokenId(user);

    // Making GET request to get menu details
    const response = await axios.get(
      `${REACT_APP_USERGROUPS}/menu/${userid}/${tenantid}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.log("Error in menubar:", error);
  }
}

// // Function to get activity status count
// export async function getActivityStatusCount(userlist) {
//   try {
//     // Getting tenant ID from session storage
//     const tenant = localStorage.getItem(REACT_APP_TENANTID);

//     // Decrypting tenant ID
//     const tenantid = decryptTokenId(tenant);

//     // Making GET request to get activity status count
//     const response = await axios.get(
//       `${REACT_APP_JOBAPI}/jobperform/activityStatusCount/${tenantid}/${userlist}`,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//       }
//     );
//     return response.data;
//   } catch (error) {
//     console.error("Error in getActivityStatusCount", error);
//   }
// }

// // Function to get not started jobs count
// export async function getNotStartedJobsCount() {
//   try {
//     // Getting tenant and user IDs from session storage
//     const tenant = localStorage.getItem(REACT_APP_TENANTID);
//     const user = localStorage.getItem(REACT_APP_USERID);

//     // Decrypting tenant and user IDs
//     const tenantid = decryptTokenId(tenant);
//     const userid = decryptTokenId(user);

//     // Making GET request to get not started jobs count
//     const response = await axios.get(
//       `${REACT_APP_JOBAPI}/jobassign/notStartedJobsCount/${tenantid}/${userid}`,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//       }
//     );

//     return response.data;
//   } catch (error) {
//     console.error("Error in getNotStartedJobsCount", error);
//   }
// }
