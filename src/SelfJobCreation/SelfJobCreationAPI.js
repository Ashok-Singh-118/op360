
import axios from "axios";

// const username = "user123";
// const password = "pass123";
// const encoded = btoa(username + ":" + password);

export const getAssetLogbooks = async (assetId) => {
    try {
      const response = await axios.get(`http://localhost:8099/selfJob/assetlogbooks/${assetId}`, {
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
      const response = await axios.get(`http://localhost:8099/selfJob/pendingJobs/${assetId}`, {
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

  export const getAllActiveForms = async (userId) => {
    try {
      console.log('UserId : ',userId)
      const response = await axios.get(`http://localhost:8079/logbookreport/getLogbooksByUserId`, {
        headers: {
          //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        params:
        {
            userId:userId
        }
      });
      if(response.data)
      {
        console.log("Current response for All active forms: ",response.data)
      return response.data.payload;
      }
    } catch (error) {
      console.error("Error fetching active forms :", error);
      // return null;
    }
  };

  export const updateJobTime = async (assetDetails) => {
    try {
      const response = await axios.put(`http://localhost:8099/selfJob/updateJob`, 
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
      const response = await axios.post(`http://localhost:8099/selfJob`, 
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

  
