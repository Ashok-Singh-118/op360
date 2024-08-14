import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const getTenantID=()=>
  {
    const env_tenant=process.env.REACT_APP_TENANTID;
    console.log('Tenant Varaible from env : ',env_tenant)
    const encryptedTenant= sessionStorage.getItem(env_tenant);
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
    if(response.status===200)
    {
    //The current response is giving all the groups information not to the selected option
    return response.data;
    }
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
      if(response.status===200)
      {
        console.log("Current response for All Users  : ",response.data)
        // let approverList=[];
        // response.data.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching Approver List:", error);
      // return null;
    }
  };

  // export const fetchTransactions = (userId) => {

  //   const usersDataUrl =
  //   "http://localhost:8082/usermodule/gettransactionbyuserid?userId="+userId;

  //   const newColors = ["#ff6f00", "#0097a7"];


  //   const fetchData = async () => {
  //     const options = {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     };

  //     await fetch(usersDataUrl, options)
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         let userDataPayload = data;
  //         // console.log("userDataPayload", userDataPayload);
  //         // data.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));
  //         let modifiedPayload = userDataPayload.map((row, idx) => {
  //           row = { ...row, avatarBgColor: newColors[idx % 2] };
  //           return row;
  //         });
  //         // setRows(modifiedPayload);
  //       });
  //   };

  //   fetchData();
  // }


  export const getAllGroupDetails= async () => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/getallgroupdetails/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for getAllGroupDetails : ",response)
        if(response.status===200)
        {
          console.log("Current response for getAllGroupDetails  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching getAllGroupDetailst:", error);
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
      console.log("Current Response for All Departments : ",response)
      if(response.status===200)
      {
        console.log("Current response for All Departments  : ",response.data)
        // let approverList=[];
        // response.data.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data;
      }
    } catch (error) {
      console.error("Error fetching getAllDepartmentDetails:", error);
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
        console.log("Current Response for saveUser : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('User has been updated or created')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching saveUser:", error);
        // return null;
      }
    }


    export const fetchAllPageDetails= async () => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/getallpagedetails`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Pages : ",response)
        if(response.status===200)
        {
          console.log("Current response for All Pages  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching Pages List:", error);
        // return null;
      }
    }
    export const fetchAllPageDetailsMap= async () => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/getallpagemap`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
        });
        console.log("Current Response for All Pages map : ",response)
        if(response.status===200)
        {
          console.log("Current response for All Pages map : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching Pages List map:", error);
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
        console.log("Current Response for saveNewGroup : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('saveNewGroup success')
      
        return true;
        }
      } catch (error) {
        console.error("Error in saveNewGroup:", error);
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
        console.log("Current Response for saveNewDepartment : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('saveNewDepartment success')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching saveNewDepartment : ", error);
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
          // console.log("Current response for All Users  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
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


    export const checkGroupAssociation= async (groupId) => {
      try {
        // console.log('URL : ',`http://localhost:8082/usermodule/checkgroupexists/${getTenantID()}?groupId=${groupId}`)
        const response = await axios.get(`http://localhost:8082/usermodule/checkgroupexists/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          params:{
            groupId:groupId
          }
        });
        console.log(" Response for Group Association ?  : ",response)
        if(response.status===200)
        {
          console.log("Data Response for Group Association  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching Group Association:", error);
        // return null;
      }
    }

    export const deleteGroupById= async (group) => {
      console.log('The group that will be deleted : ',group)
      try {
        const response = await axios.delete(`http://localhost:8082/usermodule/deletegroupbygroupid/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          // params:{
          //   groupId:groupId
          // }
          data: group
        });
        console.log(" Response for Group Deleted ?  : ",response)
        if(response.status===200)
        {
          console.log("Data  Response for Group   : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error deleting group:", error);
        // return null;
      }
    }


    export const checkDepartmentAssociation= async (deptId) => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/checkdeptexists/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          params:{
            deptId:deptId
          }
        });
        console.log(" Response for Department association ?  : ",response)
        if(response.status===200)
        {
          console.log("Data Response for Department Association  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching Department Association:", error);
        // return null;
      }
    }

    export const deleteDepartmentById= async (dept) => {
      try {
        const response = await axios.delete(`http://localhost:8082/usermodule/deletedepartmentbyid/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          data:
          dept
          // params:{
          //   deptId:deptId
          // }
        });
        console.log(" Response for Department Deleted ?  : ",response)
        if(response.status===200)
        {
          console.log("Data payload Response for Department   : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error deleting Department:", error);
        // return null;
      }
    }


    export const saveMergedGroups= async (groupId,userIdList) => {
      try {
        const response = await axios.post(`http://localhost:8082/usermodule/mapgroupwithusers/${getTenantID()}?`,userIdList,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          params:
          {
             groupId:groupId
          }
        });
        console.log("Current Response for Merged Group Save : ",response)
        if(response.status===200)
        {
          // console.log("Current response for All Users  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
          console.log('Group has been merged successfully !')
      
        return true;
        }
      } catch (error) {
        console.error("Error fetching Approver List:", error);
        // return null;
      }
    }


    export const getUserDetailsByUserID= async (userId) => {
      try {
        const response = await axios.get(`http://localhost:8082/usermodule/userbyuseridandtenantid/${userId}/${getTenantID()}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          }
        });
        console.log(" Response for User  : ",response)
        if(response.status===200)
        {
          console.log("User Details  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching User Details:", error);
        // return null;
      }
    }


    export const getTransactionsDataByUserId= async (userId) => {
      try {
        const tenantId=getTenantID()
        const response = await axios.get(`http://localhost:8082/usermodule/gettransactionbyuseridandtenantid`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },params:{
            userId:userId,
            tenantId:tenantId
          }
        });
        console.log(" Response for Transaction  : ",response)
        if(response.status===200)
        {
          console.log("User Transaction Details  : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching User Transaction Details:", error);
        // return null;
      }
    }


    export const getAllUsersData= async (userId) => {
      try {
        const tenantId=getTenantID();
        const response = await axios.get(`http://localhost:8082/usermodule/allusersbytenantid/${tenantId}`,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          }
          // ,params:{
          //   userId:userId,
          //   tenantId:tenantId
          // }
        });
        console.log(" Response for Users Data  : ",response)
        if(response.status===200)
        {
          console.log("UserList Data : ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching User Transaction Details:", error);
        // return null;
      }
    }

    export const changeUserPassword= async (user) => {
      try {
        const tenantId=getTenantID();
        const response = await axios.put(`http://localhost:8082/usermodule/changepassword`,user,
         {
          headers: {
            ////Authorization: "Basic " + encoded,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          }
          // ,params:{
          //   userId:userId,
          //   tenantId:tenantId
          // }
        });
        console.log(" Response for Change Password : ",response)
        if(response.status===200)
        {
          console.log("Response for Change Password Data: ",response.data)
          // let approverList=[];
          // response.data.forEach(user=>{if(
          //   user.allotedPages.includes("JobReviewer"))
          //   approverList.push(user.userId
          //     )})
          // console.log("Current response for All Approvers  : ",approverList)
      
        return response.data;
        }
      } catch (error) {
        console.error("Error fetching User Change Password  Details:", error);
        // return null;
      }
    }

  



  