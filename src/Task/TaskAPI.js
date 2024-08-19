import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";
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
      // const response = await axios.post("http://192.168.7.4:9999/saveTree/", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify(dataLocal),
      // });
      console.log("dataLocal : ", dataLocal);
     // console.log("URL : ", POST_DATA);
      const response = await axios.post(
       `${process.env.REACT_APP_TASKAPI}/tasks/saveTask`,
        // "http://192.168.7.28:8081/logbook/forminfo/getresultforquery",
        // JSON.stringify(body),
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


  export const handleSaveActivityConnections = async (dataLocal) => {
    try {
      // const response = await axios.post("http://192.168.7.4:9999/saveTree/", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify(dataLocal),
      // });
      console.log("dataLocal : ", dataLocal);
     // console.log("URL : ", POST_DATA);
      const response = await axios.post(
       `${process.env.REACT_APP_TASKAPI}/tasks/saveAllActivityConnections`,
        // "http://192.168.7.28:8081/logbook/forminfo/getresultforquery",
        // JSON.stringify(body),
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
      console.log("Connect : ",`${process.env.REACT_APP_TASKAPI}/tasks/getAllActivityConnectionsByTaskId?taskId=${taskId}&tenantId=${tenantId}`)
  
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/tasks/getAllActivityConnectionsByTaskId?taskId=${taskId}&tenantId=${tenantId}`, {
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
      console.log("getAllTaskByTenantId : ",`${process.env.REACT_APP_TASKAPI}/tasks/alltasks?tenantId=${tenantId}`)
  
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/tasks/alltasks?tenantId=${tenantId}`, {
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
      const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/tasks/checkjobexists?taskId=${taskId}&tenantId=${tenantId}`, {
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
      const response = await axios.delete(
        `${process.env.REACT_APP_TASKAPI}/tasks/deletebytaskidandtenantid`,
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