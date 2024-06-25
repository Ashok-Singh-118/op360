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
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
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
      const response = await axios.get(`http://localhost:8082/usermodule/allusersbytenantid/${sessionStorage.getItem("tenantId")}`, {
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
  