import axios from "axios";

export const getLogbookReportsApi = async (fromDate, toDate, reportName) => {
  try {
    await fetch(
      `http://localhost:8081/logbook/reportData?fromdate=${getFormattedDate(
        fromDate
      )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
    )
      .then((response) => response.json())
      .then((data) => {
        console.log("data.payload : ", data.payload);
        return data.payload;
      });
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
      `http://localhost:8081/logbook/getTransactionsByFormNameAndVersion?formName=${formName}&version=${version}`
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
    const response = await axios.get("http://localhost:8081/logbook/forminfo");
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
      `http://localhost:8081/logbook/forminfo/${formName}`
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
      `http://localhost:8081/logbook/forminfo/${formName}/versions/${version}`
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
      "http://localhost:8081/logbook/getTransactionsByFormnameAndVersionBetweenDates?formName=" +
        selectedLogbook +
        "&version=" +
        selectedVersion +
        "&fromDate=" +
        formattedFromDate +
        "&toDate=" +
        formattedToDate
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
  }
};

export const forminfoByformNameAndVersionApi = async (formName, version) => {
  try {
    const response = await axios.get(
      "http://localhost:8081/logbook/formInfoByformNameAndVersion?formName=" +
        formName +
        "&version=" +
        version
    );
    return response.data.payload;
  } catch (error) {
    console.error(error);
  }
};

export const pdfDownloadApi = async (
  formName,
  version,
  fromDate,
  toDate,
  index
) => {
  try {
    const response = await axios.get(
      "http://localhost:8081/logbook/logbookPdf",
      {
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
    throw error;
  }
};

export const singlePdfDownloadApi = async (formName, version, index) => {
  try {
    const response = await axios.get(
      "http://localhost:8081/logbook/singleLogbookPdf",
      {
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
    "http://localhost:8081/logbook/getTransactionByJobidAndActivityid?jobId=" +
      jobId +
      "&activityId=" +
      activityId
  );
  try {
    const response = await axios.get(
      "http://localhost:8081/logbook/getTransactionByJobidAndActivityid?jobId=" +
        jobId +
        "&activityId=" +
        activityId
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
    const response = await axios.get(
      "http://localhost:8099/jobs/pdfDetails?jobId=" +
        jobId +
        "&activityId=" +
        activityId
    );
    console.log("response.data : => ", response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
