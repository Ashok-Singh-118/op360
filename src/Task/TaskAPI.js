import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";
import { getCurrentUser } from "../UserModuleUpdated/helper";
const getTenantID=()=>
  {
    const env_tenant=process.env.REACT_APP_TENANTID;
    const encryptedTenant= sessionStorage.getItem(env_tenant);
    const tenant= decryptTokenId(encryptedTenant)
    console.log('Current Tenant ID : ',tenant)
    return tenant;
  }
export const handleSaveTask = async (dataLocal) => {
    try {
      
      console.log("dataLocal for Post : ", dataLocal);
      console.log("dataLocal for Post as JSON : ", JSON.stringify(dataLocal) );
     const tenantId=getTenantID();
      const response = await axios.post(
       `${process.env.REACT_APP_TASKAPI}/task/saveTaskDetails/${tenantId}`,
        dataLocal,
        {
          headers: {
           Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
        }
      );
      console.log("status : ",response.status);
      return response.status;
  
    } catch (error) {
      console.error("Error posting data:", error);
      
    }
  };


  export const handleSaveActivityConnections = async (dataLocal) => {
    try {
      console.log("dataLocal : ", dataLocal);
      const tenantId=getTenantID();
      const response = await axios.post(
       `${process.env.REACT_APP_TASKAPI}/task/saveActivityConnection/${tenantId}`,
        dataLocal,
        {
          headers: {
            // Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            // Accept: "application/json",
            // "Content-type": "text/plain",
          },
        }
      );
      console.log("status : ",response.status);
      return response.status;
  
    } catch (error) {
      console.error("Error posting data:", error);
      
    }
  };

  export const getActivityConnections = async (taskId) => {//!need to import later on
    try {
       const tenantId=getTenantID();
  
      console.log("Connect : ",`${process.env.REACT_APP_TASKAPI}/task/acivityConnections/${taskId}/${tenantId}`)
  
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/task/acivityConnections/${taskId}/${tenantId}`, {
        headers: {
          // //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("ConnectionList  : ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching Asset Groups List with versions:", error);
      // return null;
    }
  };

  export const getAllTaskByTenantId = async () => {//!need to import later on
    try {
       const tenantId=getTenantID();
       const loggedInuser = getCurrentUser();
      console.log("getAllTaskByTenantId : ",`${process.env.REACT_APP_TASKAPI}/task/alltask/${loggedInuser}/${tenantId}`)
  
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/task/alltask/${loggedInuser}/${tenantId}`, {
        headers: {
          // //Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("ConnectionList  : ",response.data)
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching Asset Groups List with versions:", error);
      // return null;
    }
  };

  export const CheckTaskIdExists = async (taskId) => {
    try {
      const tenantId=getTenantID();
      console.log("Api URL JobCheck : ",`${process.env.REACT_APP_TASKAPI}/task/checkJobExist/${taskId}/${tenantId}`)
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/task/checkJobExist/${taskId}/${tenantId}`, {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      });
      console.log("Check response : ",response.data)
      return response.data;
    } catch (error) {
      console.error("Error fetching Asset Groups List with versions:", error);
      return null;
    }
  };

  export const deleteATask = async (task) => {
    console.log("MyTask : ",task);
    try {
      const tenantId=getTenantID();
      const response = await axios.delete(
        `${process.env.REACT_APP_TASKAPI}/task/deleteTask/${tenantId}`,
        {
          headers: {
            // Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            // Accept: "application/json",
            // "Content-type": "text/plain",
          },
          data:task,
        }
      );
      console.log("response delete  : ",response.status);
      return response
    } catch (error) {
      console.error("Error posting data:", error);
    }
  };
