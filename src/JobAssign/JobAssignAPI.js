import axios from "axios";
import { decryptTokenId } from '../helper/AuthService'

// const username = "user123";
// const password = "pass123";
// const encoded = btoa(username + ":" + password);
const getTenantID=()=>
  {
    const env_tenant=process.env.REACT_APP_TENANTID;
    console.log('Tenant Varaible from env : ',env_tenant)
    const encryptedTenant= sessionStorage.getItem(env_tenant);
    const tenant= decryptTokenId(encryptedTenant)
    console.log('Current Tenant ID : ',tenant)
    return tenant;
  }

// const tenantId=getTenantID();

 const JOB_API=process.env.REACT_APP_JOBAPI
 const MAIL_API=process.env.REACT_APP_MAILAPI

//  tenantId=async()= await sessionStorage.getItem("tenantId")
//  tenantId=async()= await sessionStorage.getItem("tenantId")

// export const getAllAssetGroups = async () => {//!need to import later on
//   try {
//     const tenantId=getTenantID();

//     const response = await axios.get(`http://localhost:8088/api/assetgroups/${tenantId}`, {
//       headers: {
//         // //Authorization: "Basic " + encoded,
//         Authorization: `Bearer ${sessionStorage.getItem("token")}`
//       },
//     });
//     if(response.data)
//     {
//       console.log("Current response for AssetGroup : ",response.data)
//     return response.data;
//     }
//   } catch (error) {
//     console.error("Error fetching Asset Groups List with versions:", error);
//     // return null;
//   }
// };

// export const getSelectedOptionTask = async (selected_asset) => {
//   try {
//     console.log("getSelectedOptionTask() called ", selected_asset);

//     const response = await axios.get(
//       `http://localhost:8086/usergroup/jobAssetGroup/${selected_asset}/${tenantId} `,
//       {
//         headers: {
//           // ////Authorization: "Basic " + encoded,
//           Authorization: `Bearer ${sessionStorage.getItem("token")}`
//         },
//       }
//     );
//     //console.log("Current Response for Task Dropdown : ",response)
//     //The current response is giving all the groups information not to the selected option so i am filtering the data and returning that response
//     console.log("Response Data : ",response.data," Selected Option : ",selected_asset)
//     // let selectedOptionData=response.data.filter((element)=>element.assetGroup===selected_asset)
//     // console.log("Final Selected Option Data : ",selectedOptionData)
//     // return selectedOptionData;
//     return response.data;
//   } catch (error) {
//     console.error("Error for fetching the task dropdown value : ", error);
//     // return null;
//   }
// };


// export const getAllUserGroupsData = async () => {//! usermodule need to be changed 
//   try {
//     console.log("getAllUserGroupsData() called ");
//     const tenantId=getTenantID();

//     const response = await axios.get(
//       `http://localhost:8082/usermodule/getallgroupnamesbytenantid/${tenantId}`,
//       {
//         headers: {
//           ////Authorization: "Basic " + encoded,
//           Authorization: `Bearer ${sessionStorage.getItem("token")}`
//         },
//         // params: { tenantId:tenantId }
//       }
//     );
//     console.log("Current Response for All UserGroups : ",response)
//     //The current response is giving all the groups information not to the selected option
//     return response.data.payload;
//   } catch (error) {
//     console.error("Error for fetching the task dropdown value : ", error);
//     // return null;
//   }
// };


// export const fetchAllUsers = async () => {
//   try {
//     const response = await axios.get("http://localhost:8082/usermodule/allusers", {//!usermodule need to be changed
//       headers: {
//         ////Authorization: "Basic " + encoded,
//         Authorization: `Bearer ${sessionStorage.getItem("token")}`
//       },
//     });
//     if(response.data)
//     {
//       console.log("Current response for All Users  : ",response.data.payload)
//       // let approverList=[];
//       // response.data.payload.forEach(user=>{if(
//       //   user.allotedPages.includes("JobReviewer"))
//       //   approverList.push(user.userId
//       //     )})
//       // console.log("Current response for All Approvers  : ",approverList)
  
//     return response.data.payload;
//     }
//   } catch (error) {
//     console.error("Error fetching Approver List:", error);
//     // return null;
//   }
// };


export const getAllGroupId= async () => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(`${JOB_API}/jobassign/tags/${tenantId}`, {
      headers: {
        ////Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      },
    });
    if(response.data)
    {
      console.log("Current response for Group ID : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching  GroupID List :", error);
    // return null;
  }
};

export const getPerformerAvailability = async (start, stop, userId) => {
  try {
    const tenantId=getTenantID();
    console.log('getPerformerAvailability()')
    const response = await fetch(
      `${JOB_API}/jobassign/performer/availability/${tenantId}?start=${start}&stop=${stop}&userId=${userId}`,
      {
        method: "GET",
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
   console.log('Response : ',response)
   if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
    if (response.ok) {
      console.log("Current response for Performer Availability : ", data);
      return data;
    }
  } catch (error) {
    console.error("Error fetching Performer Availability List", error);
    // return null;
  }
};

export const getAssetAvailability = async (start, stop, assetId) => {
  try {
    console.log('getPerformerAvailability()')
    const tenantId=getTenantID();
    const response = await fetch(
      `${JOB_API}/jobassign/performer/availability/${tenantId}?start=${start}&stop=${stop}&userId=${assetId}`,
      {
        method: "GET",
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
   console.log('Response : ',response)
   if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
    if (response.ok) {
      console.log("Current response for Performer Availability : ", data);
      return data;
    }
  } catch (error) {
    console.error("Error fetching Performer Availability List", error);
    // return null;
  }
};




// export const saveJobDetails = async (job) => {
//   console.log("Job Details : ",job)
//   try {
//     const response = await axios.put(`http://localhost:8084/tasks/${tenantId}/${job.task.taskId}/${job.jobID}/activities/activity`, 
//       job,
//       {
//         headers: {
//           Authorization: `Bearer ${sessionStorage.getItem("token")}`,
//           "Content-Type": "application/json"
//         },
//       }
//     );

//     if (response.status === 200) {
//       return true;
//     } else {
//       return false;
//     }
//   } catch (error) {
//     console.error("Error occurred while saving job details:", error);
//     return false;
//   }
// };


 const getAllDepartmentMap = async () => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(`${JOB_API}/jobassign/deptcredentials/${tenantId}`, {
      headers: {
        ////Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      },
    });
    if(response.data)
    {
      console.log("Current response for Department Map : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching Department Map:", error);
    // return null;
  }
};


export const getAllCalendarAssignedEvents = async (userId) => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(`${JOB_API}/jobassign/events/${tenantId}?userId=${userId}`, {
      headers: {
        //Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      },
    });
    if(response.data)
    {
      console.log("Current response for Calendar Events  : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching Calendar Events:", error);
    // return null;
  }
};

export const getOnEventClickJob = async (start,stop,jobname,jobId) => {//taskname will later be converted to jobname
  try {
    console.log('getOnEventClickJob() called ')
    const tenantId=getTenantID();
    const response = await axios.get(`${JOB_API}/jobassign/jobdetails/${tenantId}`, {
      headers: {
        //Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      },
      params: { start: start, stop: stop,jobname:jobname,jobId:jobId }
    });
    if(response.data)
    {
      console.log("Current response for Calendar Click Job  : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching Calendar JobDetails:", error);
     return null;
  }
};


export const deleteJobDetails = async (job) => {
  console.log("Job Details to Detete: ",job)
  try {
    const tenantId=getTenantID();
    const response = await axios.delete(`${JOB_API}/jobassign/deletejobs/${tenantId}`, 
    
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        data: job,
      }
    );
    console.log('Current Response for delete : ',response)
    if (response.status === 200) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error("Error occurred while deleting job details:", error);
    return false;
  }
};

export const geAllJobsByTenant = async () => {//taskname will later be converted to jobname
  try {
    console.log('getOnEventClickJob() called ')
    const tenantId=getTenantID();
    const response = await axios.get(`${JOB_API}/jobs/allJobs/${tenantId}`, {
      headers: {
        //Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      },
      // params: { start: start, stop: stop,jobname:jobname }
    });
    if(response.data)
    {
      console.log("Current response for All Jobs  : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching All JobDetails:", error);
     return null;
  }
};



export const sendEmail = async (mailProperties) => {
  console.log("sendEmail: ",mailProperties)
  try {
    const tenantId=getTenantID();
    console.log(" Stringified Mail  : ",JSON.stringify(mailProperties))
    const response = await axios.post(`${MAIL_API}/mail/notifications`, 
      mailProperties,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json"
        },
      }
    );

    if (response.status === 200) {
      return response;
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error occurred while sending mail : ", error);
    return false;
  }
};




