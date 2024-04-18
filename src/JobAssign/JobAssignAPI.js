import axios from "axios";

const username = "user123";
const password = "pass123";
const encoded = btoa(username + ":" + password);

export const getAllAssetGroups = async () => {
  try {
    const response = await axios.get("http://localhost:8088/api/assetgroups", {
      headers: {
        Authorization: "Basic " + encoded,
      },
    });
    if(response.data)
    {
      console.log("Current response for AssetGroup : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching Asset Groups List with versions:", error);
    // return null;
  }
};

export const getSelectedOptionTask = async (selected_asset) => {
  try {
    console.log("getSelectedOptionTask() called ", selected_asset);

    const response = await axios.get(
      `http://localhost:8086/usergroup/jobAssetGroup/${selected_asset} `,
      {
        headers: {
          Authorization: "Basic " + encoded,
        },
      }
    );
    //console.log("Current Response for Task Dropdown : ",response)
    //The current response is giving all the groups information not to the selected option so i am filtering the data and returning that response
    console.log("Response Data : ",response.data," Selected Option : ",selected_asset)
    let selectedOptionData=response.data.filter((element)=>element.assetGroup===selected_asset)
    console.log("Final Selected Option Data : ",selectedOptionData)
    return selectedOptionData;
  } catch (error) {
    console.error("Error for fetching the task dropdown value : ", error);
    // return null;
  }
};


export const getAllUserGroupsData = async () => {
  try {
    console.log("getAllUserGroupsData() called ");

    const response = await axios.get(
      `http://localhost:8082/usermodule/getallgroupdetails`,
      {
        headers: {
          Authorization: "Basic " + encoded,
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
    const response = await axios.get("http://localhost:8082/usermodule/allusers", {
      headers: {
        Authorization: "Basic " + encoded,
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


export const getAllGroupId= async () => {
  try {
    const response = await axios.get("http://localhost:8099/jobassign/tags", {
      headers: {
        Authorization: "Basic " + encoded,
      },
    });
    if(response.data)
    {
      console.log("Current response for Group ID : ",response.data)
    return response.data;
    }
  } catch (error) {
    console.error("Error fetching  GroupID List :", error);
    // return null;
  }
};

