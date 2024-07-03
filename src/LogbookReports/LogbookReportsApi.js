import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const baseUrl = "http://localhost:8079";

let numberOfReportDate = null;
export const getLogbookReportsApi = async (fromDate, toDate, reportName) => {
  // try {
  //   await fetch(
  //     `${baseUrl}/logbookreport/reportData?fromdate=${getFormattedDate(
  //       fromDate
  //     )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`,
  //     {
  //       headers: {
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     }
  //   )
  //     .then((response) => response.json())
  //     .then((data) => {
  //       console.log("getLogbookReportsApi : ", data.payload);
  //       return data.payload;
  //     });
  // } catch (error) {
  //   console.log(error);
  // }
  console.log(
    `${baseUrl}/logbookreport/reportData?fromdate=${getFormattedDate(
      fromDate
    )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
  );
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/reportData?fromdate=${getFormattedDate(
        fromDate
      )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("data.payload : ", response.data.payload);
    return response.data.payload;
    // setAllLogbookReports(response.data.payload);
    //   await fetch(
    //     `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
    //       fromDate
    //     )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
    //   )
    //     .then((response) => response.json())
    //     .then((data) => {
    //       console.log("data.payload : ", data.payload);
    //       setAllLogbookReports(data.payload);
    //     });
  } catch (error) {
    console.log(error);
  }
};

export const allLogbookReportsApi = async (creator) => {
  const tenant=sessionStorage.getItem("tenantId")
  const tenantId=decryptTokenId(tenant)
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/distinctreportnames/${tenantId}?creator=${creator}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("data.payload : ", response.data.payload);
    //let numberOfReportDate = response.data.payload;
    //console.log("number", numberOfReport.length);
    return response.data.payload;
    // await fetch(
    //   `${baseUrl}/logbookreport/distinctreportnames?creator=${creator}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    //     },
    //   }
    // )
    //   .then((response) => response.json())
    //   .then((data) => {
    //     console.log("data.payload : ", data.payload);
    //     return data.payload;
    //   });
  } catch (error) {
    console.log(error);
  }
};

const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const milliseconds = String(date.getMilliseconds()).padStart(3, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
};

export const getTransactionsByFormNameAndVersionApi = async (
  formName,
  version
) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/getTransactionsByFormNameAndVersion?formName=${formName}&version=${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching transactions:", error);
    throw error;
  }
};

// API call to fetch all form information
export const fetchAllFormInfoApi = async () => {
  try {
    const response = await axios.get(`${baseUrl}/logbook/forminfo`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    console.log("response.data.payload : ", response.data.payload);
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching all form info");
  }
};

// API call to fetch form information by form name
export const fetchFormInfoApi = async (formName) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/forminfo/${formName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching form info by form name");
  }
};

// API call to fetch cell information by form name and version
export const fetchCellInfoApi = async (formName, version) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/forminfo/${formName}/versions/${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching cell info by form name and version");
  }
};

export const getTransactionsByFormnameAndVersionBetweenDates = async (
  selectedLogbook,
  selectedVersion,
  formattedFromDate,
  formattedToDate
) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/getTransactionsByFormnameAndVersionBetweenDates?formName=${selectedLogbook}&version=${selectedVersion}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
  }
};

export const forminfoByformNameAndVersionApi = async (formName, version) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/formInfoByformNameAndVersion?formName=${formName}&version=${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
  }
};

// export const pdfDownloadApi = async (
//   formName,
//   version,
//   fromDate,
//   toDate,
//   index
// ) => {
//   try {
//     const response = await axios.get(
//       "http://localhost:8081/logbookreport/logbookPdf",
//       {
//         params: {
//           formName,
//           version,
//           fromDate,
//           toDate,
//           index,
//         },
//         responseType: "blob",
//       }
//     );
//     return response;
//   } catch (error) {
//     console.error(error);
//     throw error;
//   }
// };

export const pdfDownloadApi = async (
  formName,
  version,
  fromDate,
  toDate,
  index
) => {
  try {
    const response = await axios.get(`${baseUrl}/logbookreport/logbookPdf`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
      params: {
        formName,
        version,
        fromDate,
        toDate,
        index,
      },
      responseType: "blob",
    });
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const singlePdfDownloadApi = async (formName, version, index) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/singleLogbookPdf`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
        params: {
          formName,
          version,
          index,
        },
        responseType: "blob",
      }
    );
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getTransactionByJobidAndActivityidApi = async (
  jobId,
  activityId
) => {
  console.log(
    `${baseUrl}/logbookreport/getTransactionByJobidAndActivityid?jobId=${jobId}&activityId=${activityId}`
  );
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/getTransactionByJobidAndActivityid?jobId=${jobId}&activityId=${activityId}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("response.data : => ", response.data);
    console.log("response.data.payload : ==> ", response.data.payload);
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const pdfDetailsApi = async (jobId, activityId) => {
  try {
    console.log(
      `http://localhost:8099/jobs/pdfDetails?jobId=${jobId}&activityId=${activityId}`
    );
    const response = await axios.get(
      `http://localhost:8099/jobs/pdfDetails?jobId=${jobId}&activityId=${activityId}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("response.data : => ", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getActiveFormInfoApi = async () => {
  try {
    const response = await axios.get(`${baseUrl}/logbook/activeforminfo`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getUsersApi = async () => {
  try {
    const response = await axios.get(`${baseUrl}/logbookreport/users`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getUserWiseReportApi = async (creator) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/userwisereport?userId=${creator}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getUserWiseReportInfoApi = async (reportName) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/userwisereportinfo?reportName=${reportName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const saveLogbookConfigApi = async (
  reportName,
  reportConfig,
  reportData,
  creatorId,
  sharedUserLists
) => {
  try {
    const response = await axios.post(
      `${baseUrl}/logbookreport/insertreport?reportName=${reportName}`,
      {
        reportConfig,
        reportData,
        creatorId,
        sharedUserLists,
      },
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getEditableFormInfoApi = async (selectedCity) => {
  try {
    const response = await axios.get(
      `${baseUrl}/logbookreport/editableforminfo/versions`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
        params: {
          version: selectedCity.versionNumber,
          formName: selectedCity.formName,
        },
      }
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
