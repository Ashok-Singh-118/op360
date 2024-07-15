import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const getTenantID=()=>
  {
    const encryptedTenant= sessionStorage.getItem("tenantId");
    const tenant= decryptTokenId(encryptedTenant)
    console.log('Current Tenant ID : ',tenant)
    return tenant;
  }

export const getAllUserGroupsData = async () => {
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
      const response = await axios.get(`http://localhost:8082/usermodule/allusersbytenantid/${decryptTokenId(sessionStorage.getItem("tenantId"))}`, {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      console.log("Current Response for All Users : ",response)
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


  export const getAllGroupDetails= async () => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/getallgroupdetails/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Users : ",response)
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
    
  

  }

  export const getAllDepartmentDetails= async () => {
    try {
      const response = await axios.get(`http://localhost:8082/usermodule/getalldepartmentdetails/${getTenantID()}`,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      console.log("Current Response for All Users : ",response)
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
  }


    export const saveUser= async (userDetails) => {
      try {
        const response = await axios.post(`http://localhost:8082/usermodule/adduser`,userDetails,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Users : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('User has been updated or created')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching Approver List:", error);
        // return null;
      }
    }


    export const fetchAllPageDetails= async () => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/getallpagemap?tenantId=${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Pages : ",response)
        if(response.data)
        {
          console.log("Current response for All Pages  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data.payload;
        }
      } catch (error) {
        console.error("Error fetching Pages List:", error);
        // return null;
      }
    }


    export const saveNewGroup= async (group) => {
      try {
        const response = await axios.post(`http://localhost:8082/usermodule/addgroup`,group,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Users : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('User has been updated or created')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching Approver List:", error);
        // return null;
      }
    }


    export const saveNewDepartment= async (department) => {
      try {
        const response = await axios.post(`http://localhost:8082/usermodule/savedepartmentdetails`,department,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Users : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('User has been updated or created')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching Approver List:", error);
        // return null;
      }
    }


    export const updateDepartmentDetails= async (department) => {//!need to change it with put
      try {
        const response = await axios.post(`http://localhost:8082/usermodule/savedepartmentdetails`,department,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Department that was updated : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('Department has been updated or created')
      
        return true;
        }
      } catch (error) {
        console.error("Error Updating department:", error);
        // return null;
      }
    }


    export const checkGroupAssociation= async () => {//!need to change the endpoint haven't checked the tenant
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Pages : ",response)
        if(response.data)
        {
          console.log("Current response for All Pages  : ",response.data.payload)
          // let approverList=[];
          // response.data.payload.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data.payload;
        }
      } catch (error) {
        console.error("Error fetching Pages List:", error);
        // return null;
      }
    }
  



  