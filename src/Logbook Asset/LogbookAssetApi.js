import axios from "axios";

const username = "user123";
const password = "pass123";
const encoded = btoa(username + ":" + password);

export const getAssetGroupsList = async () => {
  try {
    const response = await axios.get("http://localhost:8088/api/assetgroups", {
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

export const getAllDepartments = async () => {
  try {
    const response = await axios.get(
      "http://localhost:8082/usermodule/getalldeptartments",
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error("Error fetching department list:", error);
    return null;
  }
};

export const getAllGroup = async () => {
  try {
    const response = await axios.get(
      "http://localhost:8082/usermodule/getallgroupdetails",
      {
        headers: {
          // Authorization: "Basic " + encoded,
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error("Error fetching group list:", error);
    return null;
  }
};

export const getAssetGroupTree = async (assetGroupId) => {
  try {
    const response = await axios.get(
      `http://localhost:8088/api/assetGroups/${assetGroupId}`,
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

    const response = await axios.post(
      "http://localhost:8088/api/abc?createdby=qwerty",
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
  } catch (error) {
    console.error("Error posting data:", error);
  }
};

export const deleteAnAssetGroup = async (assetgroup) => {
  try {
    const response = await axios.delete(
      `http://localhost:8088/api/assetgroup/${assetgroup}`,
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
  } catch (error) {
    console.error("Error posting data:", error);
  }
};
