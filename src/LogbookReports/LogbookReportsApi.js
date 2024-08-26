import axios from "axios";
import { decryptTokenId } from "../helper/AuthService";

const logbook = process.env.REACT_APP_LOGBOOK;
const userModule = process.env.REACT_APP_USERMODULE;
const job = process.env.REACT_APP_JOBAPI;

let numberOfReportDate = null;
export const getLogbookReportsApi = async (fromDate, toDate, reportName) => {
  // try {
  //   await fetch(
  //     `${logbook}/logbookreport/reportData?fromdate=${getFormattedDate(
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
  //       console.log("getLogbookReportsApi : ", data);
  //       return data;
  //     });
  // } catch (error) {
  //   console.log(error);
  // }
  console.log(
    `${logbook}/logbookreport/reportData/${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}?fromdate=${getFormattedDate(fromDate)}&todate=${getFormattedDate(
      toDate
    )}&reportName=${reportName}`
  );
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/reportData/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?fromdate=${getFormattedDate(fromDate)}&todate=${getFormattedDate(
        toDate
      )}&reportName=${reportName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("data : ", response.data);
    return response.data;
    // setAllLogbookReports(response.data);
    //   await fetch(
    //     `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
    //       fromDate
    //     )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
    //   )
    //     .then((response) => response.json())
    //     .then((data) => {
    //       console.log("data : ", data);
    //       setAllLogbookReports(data);
    //     });
  } catch (error) {
    console.log(error);
  }
};

export const allLogbookReportsApi = async (creator) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/distinctreportnames/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?creator=${creator}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("data : ", response.data);
    //let numberOfReportDate = response.data;
    //console.log("number", numberOfReport.length);
    return response.data;
    // await fetch(
    //   `${logbook}/logbookreport/distinctreportnames?creator=${creator}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    //     },
    //   }
    // )
    //   .then((response) => response.json())
    //   .then((data) => {
    //     console.log("data : ", data);
    //     return data;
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
      `${logbook}/logbookreport/getTransactionsByFormNameAndVersion/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?formName=${formName}&version=${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching transactions:", error);
    // throw error;
  }
};

// API call to fetch all form information
export const fetchAllFormInfoApi = async () => {
  try {
    const response = await axios.get(`${logbook}/logbook/forminfo`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });
    console.log("response.data : ", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    // throw new Error("Error fetching all form info");
  }
};

// API call to fetch form information by form name
export const fetchFormInfoApi = async (formName) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/forminfo/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}/${formName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
    // throw new Error("Error fetching form info by form name");
  }
};

// API call to fetch cell information by form name and version
export const fetchCellInfoApi = async (formName, version) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/forminfo/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}/${formName}/versions/${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
    // throw new Error("Error fetching cell info by form name and version");
  }
};

export const getTransactionsByFormnameAndVersionBetweenDates = async (
  selectedLogbook,
  selectedVersion,
  formattedFromDate,
  formattedToDate
) => {
  try {
    console.log(
      `${logbook}/logbookreport/getTransactionsByFormnameAndVersionBetweenDates/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?formName=${selectedLogbook}&version=${selectedVersion}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`
    );
    const response = await axios.get(
      `${logbook}/logbookreport/getTransactionsByFormnameAndVersionBetweenDates/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?formName=${selectedLogbook}&version=${selectedVersion}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
  }
};

export const forminfoByformNameAndVersionApi = async (formName, version) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/formInfoByformNameAndVersion/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?formName=${formName}&version=${version}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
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
    const response = await axios.get(
      `${logbook}/logbookreport/logbookPdf/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
      {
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
      }
    );
    return response;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};

export const singlePdfDownloadApi = async (formName, version, index) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/singleLogbookPdf/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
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
    // throw error;
  }
};

export const getTransactionByJobidAndActivityidApi = async (
  jobId,
  activityId
) => {
  console.log(
    `${logbook}/logbookreport/getTransactionByJobidAndActivityid/${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}?jobId=${jobId}&activityId=${activityId}`
  );
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/getTransactionByJobidAndActivityid/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?jobId=${jobId}&activityId=${activityId}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("response.data : => ", response.data);
    console.log("response.data : ==> ", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};

export const pdfDetailsApi = async (jobId, activityId) => {
  try {
    console.log(
      `${job}/jobs/pdfDetails/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?jobId=${jobId}&activityId=${activityId}`
    );
    const response = await axios.get(
      `${job}/jobs/pdfDetails/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?jobId=${jobId}&activityId=${activityId}`,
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
    // throw error;
  }
};

export const getActiveFormInfoApi = async () => {
  console.log(
    `${logbook}/logbook/activeforminfo?tenantId=${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}`
  );
  try {
    const response = await axios.get(
      `${logbook}/logbook/activeforminfo?tenantId=${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};

export const getUsersApi = async () => {
  console.log(
    `${userModule}/usermodule/allusersbytenantid/${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}`
  );
  try {
    const response = await axios.get(
      // `${logbook}/logbookreport/users/${decryptTokenId(
      //   sessionStorage.getItem("tenantId")
      // )}`
      `${userModule}/usermodule/allusersbytenantid/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("/usermodule/allusersbytenantid/", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};

export const getUserWiseReportApi = async (creator) => {
  console.log(
    `${logbook}/logbookreport/userwisereport/${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}?userId=${creator}`
  );
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/userwisereport/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?userId=${creator}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("response.data", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};

export const getUserWiseReportInfoApi = async (reportName) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/userwisereportinfo/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?reportName=${reportName}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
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
      `${logbook}/logbookreport/insertreport/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}?reportName=${reportName}`,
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
    // throw error;
  }
};

export const getEditableFormInfoApi = async (selectedCity) => {
  try {
    const response = await axios.get(
      `${logbook}/logbookreport/editableforminfo/versions/${decryptTokenId(
        sessionStorage.getItem(process.env.REACT_APP_TENANTID)
      )}`,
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
    return response.data;
  } catch (error) {
    console.error(error);
    // throw error;
  }
};
