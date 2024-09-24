import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";
import { getCurrentUser } from "./helper";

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

 export const fetchAllUsers = async () => {
    try {
        console.log("fetchAllUsers() called : ")
      const response = await axios.get(`${User_API}/users/allusers/${getTenantID()}`, {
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

  export const getAllGroupDetails= async () => {
    console.log("getAllGroupDetails() called ")
    try {
      const response = await axios.get(`${User_API}/users/allgroups/${getTenantID()}`,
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
      console.error("Error fetching getAllGroupDetails:", error);
      // return null;
    }
}


export const getAllDepartmentDetails= async () => {
    try {
      const response = await axios.get(`${User_API}/users/alldepartments/${getTenantID()}`,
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


  export const fetchAllPageDetails= async () => {//ask tredipta to use this  
    try {
      const response = await axios.get(`${User_API}/users/pages/${getTenantID()}`,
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
      const response = await axios.get(`${User_API}/users/pagesMap/${getTenantID()}`,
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


  export const checkGroupAssociation= async (groupId) => {
    try {
      // console.log('URL : ',`${User_API}/usermodule/checkgroupexists/${getTenantID()}?groupId=${groupId}`)
      const response = await axios.get(`${User_API}/users/groups/${groupId}/${getTenantID()}`,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        // params:{
        //   groupId:groupId
        // }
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


 export const checkDepartmentAssociation= async (deptId) => {
    try {
      const response = await axios.get(`${User_API}/users/departments/${deptId}/${getTenantID()}`,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        // params:{
        //   deptId:deptId
        // }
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


 export const getUserDetailsByUserID= async (userId) => {
    try {
      const response = await axios.get(`${User_API}/users/${userId}/${getTenantID()}`,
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


 export  const getTransactionsDataByUserId= async (userId) => {
    try {
      const tenantId=getTenantID()
      const response = await axios.get(`${User_API}/users/logs/${userId}/${getTenantID()}`,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        // params:{
        //   userId:userId,
        //   tenantId:tenantId
        // }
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


  export const saveUser= async (userDetails) => {
    try {
      const response = await axios.post(`${User_API}/users/`,userDetails,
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

 export const saveNewGroup= async (group) => {
    try {
      const response = await axios.post(`${User_API}/users/groups`,group,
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
      const response = await axios.post(`${User_API}/users/departments`,department,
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


  export const updateDepartmentDetails= async (department) => {
    try {
      const response = await axios.put(`${User_API}/users/departments`,department,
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


  export const updateGroupDetails= async (group) => {
    try {
      const response = await axios.put(`${User_API}/users/groups`,group,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      console.log("Group was updated : ",response)
      if(response.status===200)
      {
        // console.log("Current response for All Users  : ",response.data)
        // let approverList=[];
        // response.data.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
        console.log('Group has been updated')
    
      return true;
      }
    } catch (error) {
      console.error("Error Updating Group:", error);
      // return null;
    }
  }












  export const deleteGroupById= async (group) => {
    console.log('The group that will be deleted : ',group)
    try {
      const response = await axios.delete(`${User_API}/users/groups`,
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

 export const deleteDepartmentById= async (dept) => {
    try {
      const response = await axios.delete(`${User_API}/users/departments`,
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


export  const saveMergedGroups= async (groupID,userIdList) => {
    try {
        const tenant=getTenantID();
        const mergeData=
        {
            "groupID":groupID,
            usersList:userIdList,
            tenantId:tenant
        }

        console.log("Created Object for mergeData : ",mergeData)
      const response = await axios.post(`${User_API}/users/mergeGroups/`,mergeData,
       {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      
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


  export const changeUserPassword= async (user) => {
    try {
      const env_userId = process.env.REACT_APP_USERID;
      const currentUser = decryptTokenId(sessionStorage.getItem(env_userId));
      const updatedUser={...user,modifiedBy:currentUser}
      const tenantId=getTenantID();
      const response = await axios.put(`${User_API}/users/password`,updatedUser,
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

  export const checkOldPassword = async (oldPassword) => {
    try {
        console.log("checkOldPassword() called : ")
      const response = await axios.get(`${User_API}/users/password/${getCurrentUser()}/${getTenantID()}/${oldPassword}`, {
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      console.log("Current Response for checkOldPassword : ",response)
      if(response.status===200)
      {
        console.log("Current response for checkOldPassword  : ",response.data)
        // let approverList=[];
        // response.data.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data;
      }
    } catch (error) {
      console.error("Error in  checkOldPassword:", error);
      // return null;
    }
  };


  export const updateLastLogin = async (user) => {
    try {
        console.log("updateLastLogin() called : ")
      const response = await axios.put(`${User_API}/users/login`, user,{
        headers: {
          ////Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
      });
      console.log("Current Response for updateLastLogin : ",response)
      if(response.status===200)
      {
        console.log("Current response for updateLastLogin  : ",response.data)
        // let approverList=[];
        // response.data.forEach(user=>{if(
        //   user.allotedPages.includes("JobReviewer"))
        //   approverList.push(user.userId
        //     )})
        // console.log("Current response for All Approvers  : ",approverList)
    
      return response.data;
      }
    } catch (error) {
      console.error("Error in  updateLastLogin:", error);
      // return null;
    }
  };


