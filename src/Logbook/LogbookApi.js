import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const username = "user123";
const password = "pass123";
const encoded = btoa(username + ":" + password);
const getTenantID = () => {
  const env_tenant = process.env.REACT_APP_TENANTID;
  console.log("Tenant Varaible from env : ", env_tenant);
  const encryptedTenant = sessionStorage.getItem(env_tenant);
  const tenant = decryptTokenId(encryptedTenant);
  console.log("Current Tenant ID : ", tenant);
  return tenant;
};
export const getAllFormInfo = async () => {
  const tenantId = getTenantID();
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/${tenantId}`,
      // "http://192.168.7.28:8079/logbook/forminfo/Employee/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/Azarul_TestLogbook/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/BL-1-ULB-CLSFMT-01-00/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/RM Preparation/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/versions/1",
      // "http://192.168.7.25:9090/logbooks/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/1",
      // "http://192.168.7.25:9090/logbooks/All%20Fields/8",
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching forminfo with versions:", error);
    return null;
  }
};

export const getAllActiveFormInfo = async () => {
  try {
    const tenantId = getTenantID();
    const response = await axios.get(
      `${process.env.REACT_APP_LOGBOOK}/logbook/activeforminfo/${tenantId}`,
      // "http://192.168.7.28:8079/logbook/forminfo/Employee/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/Azarul_TestLogbook/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/BL-1-ULB-CLSFMT-01-00/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/RM Preparation/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/versions/1",
      // "http://192.168.7.25:9090/logbooks/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/1",
      // "http://192.168.7.25:9090/logbooks/All%20Fields/8",
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching forminfo with versions:", error);
    return null;
  }
};
export const getAllTransactions = async (
  jobId,
  activityId,
  selectedFormName,
  selectedVersion
) => {
  console.log("Selected Form Details : ", selectedFormName, selectedVersion);
  console.log("Details : ", jobId, activityId);
  const tenantId = getTenantID();
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/getalltransactions/${tenantId}`,
      {
        params: {
          jobId: jobId,
          activityId: activityId,
          formName: selectedFormName,
          formVersion: selectedVersion,
          tenantId: getTenantID(),
        },
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching logbook Transactions", error);
    return null;
  }
};

export const getAllCellInfoByFormNameAndVersion = async (
  formName,
  versionNumber
) => {
  // const tenant = sessionStorage.getItem("tenantId");
  // const tenantid = decryptTokenId(tenant);
  const tenantId = getTenantID();
  const url = `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/${formName}/versions/${versionNumber}/${tenantId}`;

  console.log("url => ", url);
  try {
    const response = await axios.get(
      // "${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/versions/1",
      // "${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/Dependent_Test/versions/1",
      // "${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/BL-1-ULB-CLSFMT-01-00/versions/1",
      // "${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/Azarul_TestLogbook/versions/1",
      // "${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/Mespack-ULB-CLSFMT-02-00/versions/1",
      url,
      // "http://192.168.7.28:8079/logbook/forminfo/Employee/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/Azarul_TestLogbook/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/BL-1-ULB-CLSFMT-01-00/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/RM Preparation/versions/1",
      // "http://192.168.7.28:8079/logbook/forminfo/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/versions/1",
      // "http://192.168.7.25:9090/logbooks/76231%20Fiama%20GBB%20P&A%20125gx6_x0009_/1",
      // "http://192.168.7.25:9090/logbooks/All%20Fields/8",
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching forminfo with versions:", error);
    return null;
  }
};

export const getQueryResult = async (body) => {
  const tenantId = getTenantID();
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/getdropdownforquery/${tenantId}`,
      // "http://192.168.7.28:8079/logbook/forminfo/getresultforquery",
      // JSON.stringify(body),
      body,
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
    console.error("Error fetching dropdowns from SQL:", error);
    return null;
  }
};

export const getQueryResultForGlobalCellUpdate = async (body) => {
  const tenantId = getTenantID();
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/getqueryresultforglobalcellupdate/${tenantId}`,
      // "http://192.168.7.28:8079/logbook/forminfo/getqueryresultforglobalcellupdate",
      // JSON.stringify(body),
      body,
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
    console.error(
      "Error fetching getqueryresultforglobalcellupdate() from SQL:",
      error
    );
    return null;
  }
};

export const getCellEditHistory = async (cellId, jobId, activityId) => {
  console.log(cellId, jobId, activityId);
  const tenantId = getTenantID();
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/getcelledithistory/${tenantId}`,
      {
        params: {
          cellId: cellId,
          jobId: jobId,
          activityId: activityId,
        },
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching CellEdited History", error);
    return null;
  }
};

export const SaveTransaction = async (requestBody) => {
  requestBody.tenantid = getTenantID();
  console.log("SaveTransaction::", JSON.stringify(requestBody));
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/savetransaction`,
      requestBody,
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          Accept: "application/json",
          // "Content-type": "text/plain",
        },
      }
    );
    // console.log(response.status);
    return response.status;
  } catch (error) {
    console.error("Error saving transaction data.", error);
    return null;
  }
};

export const getRestData = async (url) => {
  console.log("getRestData", url);
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: "Basic " + encoded,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching Rest Data", error);
    return null;
  }
};

export const getFormInfoByFormName = async (formName) => {
  const tenant = getTenantID();
  // const tenantid = decryptTokenId(tenant);

  const url = `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/${formName}/${tenant}`;
  // const url = `${process.env.REACT_APP_LOGBOOK}/logbook/forminfo/${formName}/versions/${versionNumber}/${tenantid}`;
  // console.log(url);
  try {
    const response = await axios.get(url, {
      headers: {
        // Authorization: "Basic " + encoded,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching forminfo with formName:", error);
    return null;
  }
};
