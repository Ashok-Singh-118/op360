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
 const User_API=process.env.REACT_APP_USERMODULE

 const getAllUserGroupsData = async () => {
  try {
    console.log("getAllUserGroupsData() called ");
    const tenantId=getTenantID();

    const response = await axios.get(
      `${User_API}/usermodule/getallgroupnamesbytenantid/${tenantId}`,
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
  
  
   export const fetchAllUsers = async () => {//ask sreepriya to change the import
    try {
      const response = await axios.get(`${User_API}/usermodule/allusersbytenantid/${getTenantID()}`, {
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
  //   "${User_API}/usermodule/gettransactionbyuserid?userId="+userId;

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


  export const getAllGroupDetails= async () => { //ask ashok to change the import
      try {
        const response = await axios.get(`${User_API}/usermodule/getallgroupdetails/${getTenantID()}`,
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

   const getAllDepartmentDetails= async () => {
    try {
      const response = await axios.get(`${User_API}/usermodule/getalldepartmentdetails/${getTenantID()}`,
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


     const saveUser= async (userDetails) => {
      try {
        const response = await axios.post(`${User_API}/usermodule/adduser`,userDetails,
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


    export const fetchAllPageDetails= async () => {//ask tredipta to change the import 
      try {
        const response = await axios.get(`${User_API}/usermodule/getallpagedetails`,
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
     const fetchAllPageDetailsMap= async () => {
      try {
        const response = await axios.get(`${User_API}/usermodule/getallpagemap`,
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


     const saveNewGroup= async (group) => {
      try {
        const response = await axios.post(`${User_API}/usermodule/addgroup`,group,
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


     const saveNewDepartment= async (department) => {
      try {
        const response = await axios.post(`${User_API}/usermodule/savedepartmentdetails`,department,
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


     const updateDepartmentDetails= async (department) => {//!need to change it with put
      try {
        const response = await axios.post(`${User_API}/usermodule/savedepartmentdetails`,department,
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


     const checkGroupAssociation= async (groupId) => {
      try {
        // console.log('URL : ',`${User_API}/usermodule/checkgroupexists/${getTenantID()}?groupId=${groupId}`)
        const response = await axios.get(`${User_API}/usermodule/checkgroupexists/${getTenantID()}`,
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

     const deleteGroupById= async (group) => {
      console.log('The group that will be deleted : ',group)
      try {
        const response = await axios.delete(`${User_API}/usermodule/deletegroupbygroupid/${getTenantID()}`,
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


     const checkDepartmentAssociation= async (deptId) => {
      try {
        const response = await axios.get(`${User_API}/usermodule/checkdeptexists/${getTenantID()}`,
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

     const deleteDepartmentById= async (dept) => {
      try {
        const response = await axios.delete(`${User_API}/usermodule/deletedepartmentbyid/${getTenantID()}`,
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


     const saveMergedGroups= async (groupId,userIdList) => {
      try {
        const response = await axios.post(`${User_API}/usermodule/mapgroupwithusers/${getTenantID()}?`,userIdList,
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


     const getUserDetailsByUserID= async (userId) => {
      try {
        const response = await axios.get(`${User_API}/usermodule/userbyuseridandtenantid/${userId}/${getTenantID()}`,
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


     const getTransactionsDataByUserId= async (userId) => {
      try {
        const tenantId=getTenantID()
        const response = await axios.get(`${User_API}/usermodule/gettransactionbyuseridandtenantid`,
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


     const getAllUsersData= async (userId) => {
      try {
        const tenantId=getTenantID();
        const response = await axios.get(`${User_API}/usermodule/allusersbytenantid/${tenantId}`,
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

     const changeUserPassword= async (user) => {
      try {
        const env_userId = process.env.REACT_APP_USERID;
        const currentUser = decryptTokenId(sessionStorage.getItem(env_userId));
        const updatedUser={...user,modifiedBy:currentUser}
        const tenantId=getTenantID();
        const response = await axios.put(`${User_API}/usermodule/changepassword`,updatedUser,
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

  



  