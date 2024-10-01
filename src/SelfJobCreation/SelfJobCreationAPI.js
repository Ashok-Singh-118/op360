
import axios from "axios";
import { decryptTokenId } from '../helper/AuthService'
import { getCurrentUser } from "../UserModuleUpdated/helper";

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



  /*JOB API SERVER API */
  const JOB_API=process.env.REACT_APP_JOBAPI

// const tenantId=getTenantID();

export const getAssetLogbooks = async (assetId) => {
    try {
      const tenantId=getTenantID();
      console.log('Current URL for scanStr Asset : ',`${JOB_API}/selfJob/assetlogbooks/${assetId}/${tenantId}`)
      const response = await axios.get(`${JOB_API}/selfJob/assetlogbooks/${assetId}/${tenantId}`, {
        headers: {
          //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for AssetId: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching Asset Details :", error);
      // return null;
    }
  };


  export const getpendingJobDetails = async (assetId) => {
    try {
      const tenantId=getTenantID();
      const response = await axios.get(`${JOB_API}/selfJob/pendingJobs/${assetId}/${tenantId}`, {
        headers: {
          //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for pending Job: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching pending Job Details :", error);
      // return null;
    }
  };

  // export const getAllActiveForms = async (userId) => {//! Logbook API need to be changed
  //   try {
  //     console.log('UserId : ',userId)
  //     const tenantId=getTenantID();
  //     const response = await axios.get(`http://localhost:8079/logbook/getLogbooksByUserIdAndTenantId/${userId}/${tenantId}`, {
  //       headers: {
  //         //Authorization: "Basic " + encoded,
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`
  //       },
  //       // params:
  //       // {
  //       //     userId:userId,
  //       //     tenantId:tenantId
  //       // }
  //     });
      
  //     if(response.data)
  //     {
  //       console.log("Current response for All active forms: ",response.data)
  //     return response.data;
  //     }
  //   } catch (error) {
  //     console.error("Error fetching active forms :", error);
  //     // return null;
  //   }
  // };

  export const updateJobTime = async (assetDetails) => {
    try {
      const tenantId=getTenantID();
      const response = await axios.put(`${JOB_API}/selfJob/updateJob/${tenantId}`, 
      assetDetails,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for Update Job: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error updating job :", error);
      // return null;
    }
  };


  export const createNewAutoJob = async (autojob) => {
    try {
      const tenantId=getTenantID();
      const response = await axios.post(`${JOB_API}/selfJob/${tenantId}`, 
      autojob,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Job Posted Successfully : ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error posting job :", error);
      // return null;
    }
  };

  export const getPendingJobInfoforLogbook = async (formname,formid,version) => {
    try {
      const tenantId=getTenantID();
      const user=getCurrentUser();

      console.log('Current URL for pending Logbook : ',`${JOB_API}/selfJob/pendingJobs/${formname}/${formid}/${version}/${user}/${tenantId}`)

      const response = await axios.get(`${JOB_API}/selfJob/pendingJobs/${formname}/${formid}/${version}/${user}/${tenantId}`, {
        headers: {
          //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for pending SelfJob Logbook: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching pending SelfJob Logbook :", error);
      // return null;
    }
  };


  export const getPendingApprovalsForSelfJob = async (userId) => {
    try {
      const tenantId=getTenantID();
      console.log('Current URL for getPendingApprovalsForSelfJob : ',`${JOB_API}/selfJob/pendingApprovals/${userId}/${tenantId}`)

      const response = await axios.get(`${JOB_API}/selfJob/pendingApprovals/${userId}/${tenantId}`, {
        headers: {
          //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for getPendingApprovalsForSelfJob: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching getPendingApprovalsForSelfJob :", error);
      // return null;
    }
  };


  export const reviewForSelfAssignedJob = async (autojob) => {
    try {
      const tenantId=getTenantID();
      const response = await axios.put(`${JOB_API}/selfJob/review/${tenantId}`, 
        autojob,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for Update AutoJob: ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error updating AutoJob :", error);
      // return null;
    }
  };

