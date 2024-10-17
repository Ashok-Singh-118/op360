import LogbookReportViewComponent from "./LogbookReportViewComponent";
import {
  forminfoByformNameAndVersionApi,
  getTransactionByJobidAndActivityidApi,
  pdfDetailsApi,
  singlePdfDownloadApi,
} from "../../LogbookReports/LogbookReportsApi";
import { Button, Chip } from "@mui/material";
import { useEffect, useState } from "react";
import { getUserByTenantIdApi } from "../../Tenant/TenantApi";

const LViewWithProps = ({ jobId, activityId }) => {
  const [transactionData, setTransactionData] = useState();
  const [error, setError] = useState(false);
  const [showDataGrid, setShowDataGrid] = useState(false);
  const [formatId, setFormatId] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [gridData, setGridData] = useState([]);
  const [activityName, setActivityName] = useState("");
  const [taskName, setTaskName] = useState("");
  const [assetName, setAssetName] = useState("");
  const [tenentUserData, setTenentUserData] = useState();

  useEffect(() => {
    if (jobId && activityId) {
      const fetchTransactionData = async () => {
        try {
          const data = await getTransactionByJobidAndActivityidApi(
            jobId,
            activityId
          );
          const tenentUserData = await getUserByTenantIdApi();
          if (tenentUserData) {
            setTenentUserData(tenentUserData);
          }
          console.log("tenentUserData : ", tenentUserData);
          setTransactionData(data);
          console.log("allTransactionData : ", data);
          if (data === false) setError(true);
          setShowDataGrid(true);
        } catch (error) {
          setError(true);
          console.error(error);
        }
      };

      fetchTransactionData();
    }
  }, [jobId, activityId]);

  useEffect(() => {
    const updateCurrentData = async () => {
      setGridData(transactionData);
      if (transactionData) {
        forminfoByformNameAndVersion(
          transactionData.formName,
          transactionData.formversion
        );
        const pdfDetails = async () => {
          const data = await pdfDetailsApi(
            transactionData.jobId,
            transactionData.activityId
          );
          setActivityName(data.activityName || "NA");
          setAssetName(data.assetName || "NA");
          setTaskName(data.taskName || "NA");
          console.log("pdfDetails : ", data);
        };
        pdfDetails();
      }
    };
    updateCurrentData();
  }, [transactionData]);

  const forminfoByformNameAndVersion = async (formName, formversion) => {
    const data = await forminfoByformNameAndVersionApi(formName, formversion);
    setFormatId(data.formatId);
    setDocumentId(data.documentID);
  };

  const handleExportPDF = async () => {
    try {
      const response = await singlePdfDownloadApi(
        gridData.formName,
        gridData.formversion,
        0
      );
      const fileName = generateFilename(gridData.formName); // Generate a filename for the PDF
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      // link.setAttribute("download", `filename.pdf`);
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  // This function generates a filename for the PDF
  const generateFilename = (formName) => {
    const todaysDate = new Date(); // Get today's date
    const formattedDate = formatDateForMSSQL(todaysDate); // Format today's date for SQL

    // Get the current time and format it
    const formattedHour = todaysDate.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
    });
    const formattedMinute = todaysDate.toLocaleTimeString("en-US", {
      hour12: false,
      minute: "2-digit",
    });
    const formattedSecond = todaysDate.toLocaleTimeString("en-US", {
      hour12: false,
      second: "2-digit",
    });

    // Combine the formatted hour, minute, and second into a string
    const formattedTime = `${formattedHour}:${formattedMinute}:${formattedSecond}`;
    console.log("formattedTime : ", formattedTime); // Log the formatted time

    const frmName = formName.replace(/ /g, "_"); // Replace spaces in form name with underscores
    // Return a filename like "FormName-2024-10-12-10:30:45.pdf"
    return `${frmName}-${formattedDate}-${formattedHour}:${formattedMinute}:${formattedSecond}.pdf`;
  };

  // This function formats a date into a string for SQL Server
  const formatDateForMSSQL = (date) => {
    const year = date.getFullYear(); // Get the full year (e.g., 2024)
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Get the month (0-11) and add 1, then pad with zero if needed (e.g., "01" for January)
    const day = String(date.getDate()).padStart(2, "0"); // Get the day of the month and pad with zero if needed (e.g., "05" for the 5th)
    const formattedDate = `${year}-${month}-${day}`; // Combine year, month, and day into a string like "2024-10-12"
    return formattedDate; // Return the formatted date
  };

  return (
    <div>
      {showDataGrid && (
        <>
          <div>
            {gridData && (
              <>
                <LogbookReportViewComponent
                  gridData={gridData}
                  formatId={formatId}
                  documentId={documentId}
                  tenentUserData={tenentUserData}
                  taskName={taskName}
                  activityName={activityName}
                  assetName={assetName}
                  handleExportPDF={handleExportPDF}
                />
              </>
            )}
          </div>
        </>
      )}
      {error && <Chip label={<h3>No Transaction Found</h3>}></Chip>}
    </div>
  );
};

export default LViewWithProps;
