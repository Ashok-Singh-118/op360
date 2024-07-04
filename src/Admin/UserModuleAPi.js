import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";



export const getAllUserGroupsData = async () => {
    try {
      console.log("getAllUserGroupsData() called ");
  
      const response = await axios.get(
        `http://localhost:8082/usermodule/getalldeptartmentsbytenantid/${decryptTokenId(sessionStorage.getItem("tenantId"))}`,
        {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${decryptTokenId(sessionStorage.getItem("token"))}`
          },
        }
      );
      console.log("Current Response for All UserGroups : ",response)
      //The current response is giving all the groups information not to the selected option
      return response.data.payload;
    } catch (error) {
      console.error("Error for fetching the task dropdown value : ", error);
      // return null;
    }
  };
  
  
  export const fetchAllUsers = async () => {
    try {
      const response = await axios.get(`http://localhost:8082/usermodule/allusersbytenantid/${decryptTokenId(sessionStorage.getItem("tenantId"))}`, {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${decryptTokenId(sessionStorage.getItem("token"))}`
        },
      });
      if(response.data)
      {
        console.log("Current response for All Users  : ",response.data.payload)
        // let approverList=[];
        // response.data.payload.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data.payload;
      }
    } catch (error) {
      console.error("Error fetching Approver List:", error);
      // return null;
    }
  };

  export const fetchTransactions = (userId) => {

    const usersDataUrl =
    "http://localhost:8082/usermodule/gettransactionbyuserid?userId="+userId;

    const newColors = ["#ff6f00", "#0097a7"];


    const fetchData = async () => {
      const options = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      };

      await fetch(usersDataUrl, options)
        .then((resp) => resp.json())
        .then((data) => {
          let userDataPayload = data.payload;
          // console.log("userDataPayload", userDataPayload);
          // data.payload.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));
          let modifiedPayload = userDataPayload.map((row, idx) => {
            row = { ...row, avatarBgColor: newColors[idx % 2] };
            return row;
          });
          // setRows(modifiedPayload);
        });
    };

    fetchData();
  }
  

  export const getAllUserGroupsData = async () => {//! usermodule need to be changed 
    try {
      console.log("getAllUserGroupsData() called ");
      const tenantId=getTenantID();
  
      const response = await axios.get(
        `http://localhost:8082/usermodule/getallgroupnamesbytenantid/${tenantId}`,
        {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          // params: { tenantId:tenantId }
        }
      );
      console.log("Current Response for All UserGroups : ",response)
      //The current response is giving all the groups information not to the selected option
      return response.data.payload;
    } catch (error) {
      console.error("Error for fetching the task dropdown value : ", error);
      // return null;
    }
  };
  
  
  export const fetchAllUsers = async () => {
    try {
      const response = await axios.get("http://localhost:8082/usermodule/allusers", {//!usermodule need to be changed
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      if(response.data)
      {
        console.log("Current response for All Users  : ",response.data.payload)
        // let approverList=[];
        // response.data.payload.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data.payload;
      }
    } catch (error) {
      console.error("Error fetching Approver List:", error);
      // return null;
    }
  };
  
  