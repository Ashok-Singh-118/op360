import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const username = "user123";
const password = "pass123";
const encoded = btoa(username + ":" + password);
// const tenantId = `${decryptTokenId(sessionStorage.getItem("tenantId"))}`;
const getTenantID=()=>
  {
    const env_tenant=process.env.REACT_APP_TENANTID;
    console.log('Tenant Varaible from env : ',env_tenant)
    const encryptedTenant= sessionStorage.getItem(env_tenant);
    const tenant= decryptTokenId(encryptedTenant)
    console.log('Current Tenant ID : ',tenant)
    return tenant;
  }
const API_SERVER_1 = `${process.env.REACT_APP_ASSETAPI}`;
const GET_ASSET_GROUPS_LIST = API_SERVER_1 + "/api/assetgroups/";
const GET_ASSET_GROUP_TREE = API_SERVER_1 + "/api/assetGroups/";
const env_userId = process.env.REACT_APP_USERID;
// const user = sessionStorage.getItem(env_userId);

const POST_DATA =
  API_SERVER_1 +
  `/api/assetgroup/${decryptTokenId(sessionStorage.getItem(env_userId))}/`;
// "/assetgroup/{createdBy}/{tenantId}"
const DELETE_ASSET_GROUP = API_SERVER_1 + "/api/assetgroup/";

const API_SERVER_2 = `${process.env.REACT_APP_USERMODULE}`;
const GET_ALL_DEPARTMENTS =
  API_SERVER_2 + "/usermodule/getalldeptartmentsbytenantid/";
const GET_ALL_GROUP = API_SERVER_2 + "/usermodule/getallgroupnamesbytenantid/";

export const getAssetGroupsList = async () => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(GET_ASSET_GROUPS_LIST+tenantId, {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching Asset Groups List with versions:", error);
    return null;
  }
};

export const CheckAssetGroupExists = async (groupName) => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(`${process.env.REACT_APP_TASKAPI}/task/checkTaskExist/${groupName}/${tenantId}`, {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    console.log("Check response : ",response.data)
    return response.data;
  } catch (error) {
    console.error("Error fetching Asset Groups List with versions:", error);

    return false;
  }
};

export const assetInfoByAssetIdApi = async (
  assetId
) => {
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_ASSETAPI}/api/assetInfoByAssetId/${assetId}/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("response : ", response);
    return response.data;
  } catch (error) {
    console.error("error >: ", error);
  }
};

export const getAllDepartments = async () => {
  try {
    const response = await axios.get(GET_ALL_DEPARTMENTS + getTenantID(), {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching department list:", error);
    return null;
  }
};

export const getAllGroup = async () => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(GET_ALL_GROUP + tenantId, {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching group list:", error);
    return null;
  }
};

export const getAssetGroupTree = async (assetGroupId) => {
  try { const tenantId=getTenantID();
    const response = await axios.get(
      GET_ASSET_GROUP_TREE + `${assetGroupId}/` + tenantId,
      // `${process.env.REACT_APP_ASSETAPI}/api/assetGroups/${assetGroupId}&tenantId=` +
      //   tenantId,
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          // Accept: "application/json",
          "Content-type": "text/plain",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching Asset Group Tree:", error);
    return null;
  }
};

export const handlePostData = async (dataLocal) => {
  try {
    // const response = await axios.post("http://192.168.7.4:9999/saveTree/", {
    //   method: "POST",
    //   headers: {
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify(dataLocal),
    // });
    const tenantId=getTenantID();
    console.log("dataLocal : ", dataLocal);
    console.log("URL : ", POST_DATA+`${tenantId}`);
 
    const response = await axios.post(
      POST_DATA+`${tenantId}`,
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
    console.log(response.status);
    return response;

  } catch (error) {
    console.error("Error posting data:", error);
    
  }
};

export const deleteAnAssetGroup = async (assetgroup) => {
  try {
    const response = await axios.delete(
      DELETE_ASSET_GROUP + `${assetgroup}/` + getTenantID(),
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          // Accept: "application/json",
          // "Content-type": "text/plain",
        },
      }
    );
    console.log("response : ",response);
    return response
  } catch (error) {
    console.error("Error posting data:", error);
  }
};

export const getAllAssetGroups = async () => {//!need to import later on
  try {
    const tenantId=getTenantID();

    const response = await axios.get(`${API_SERVER_1}/api/assetgroups/${tenantId}`, {
      headers: {
        // //Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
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

export const getGroupByGroupId = async (groupId) => {
  try {
    const tenantId=getTenantID();
    const response = await axios.get(`${API_SERVER_2}/usermodule/getGroupByGroupId?groupId=${groupId}&tenantId=${tenantId}`, {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching group list:", error);
    return null;
  }
};
