import LogbookReportViewComponent from "./LogbookReportViewComponent";
import {
  forminfoByformNameAndVersionApi,
  getTransactionByJobidAndActivityidApi,
  pdfDetailsApi,
  singlePdfDownloadApi,
} from "../../LogbookReports/LogbookReportsApi";
import { Chip } from "@mui/material";
import { useEffect, useState } from "react";
import { getUserByTenantIdApi } from "../../Tenant/TenantApi";

// This component displays a single logbook based on parameters like jobId and activityId
const LViewWithProps = ({ jobId, activityId }) => {
  // State to store transaction data, error status, and display conditions
  const [transactionData, setTransactionData] = useState();
  const [error, setError] = useState(false);
  const [showDataGrid, setShowDataGrid] = useState(false);

  // State to store format, document IDs, and grid data
  const [formatId, setFormatId] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [gridData, setGridData] = useState([]);

  // State to store task, activity, and asset names, along with tenant user data
  const [activityName, setActivityName] = useState("");
  const [taskName, setTaskName] = useState("");
  const [assetName, setAssetName] = useState("");
  const [tenentUserData, setTenentUserData] = useState();

  // useEffect to fetch transaction data when jobId and activityId are provided
  useEffect(() => {
    if (jobId && activityId) {
      const fetchTransactionData = async () => {
        try {
          // Fetch transaction data using jobId and activityId
          const data = await getTransactionByJobidAndActivityidApi(
            jobId,
            activityId
          );

          // Fetch tenant user data
          const tenentUserData = await getUserByTenantIdApi();
          if (tenentUserData) {
            setTenentUserData(tenentUserData);
          }
          console.log("tenentUserData : ", tenentUserData);

          // Set transaction data and handle errors
          setTransactionData(data);
          console.log("allTransactionData : ", data);
          if (data === false) setError(true); // If no data is returned, mark as error
          setShowDataGrid(true); // Show the grid if data is fetched successfully
        } catch (error) {
          setError(true); // Catch and handle any errors
          console.error(error);
        }
      };

      fetchTransactionData(); // Call the function to fetch data
    }
  }, [jobId, activityId]); // Dependency array to trigger this when jobId or activityId changes

  // useEffect to update grid data and fetch related PDF details once transaction data is available
  useEffect(() => {
    const updateCurrentData = async () => {
      setGridData(transactionData); // Set grid data from transaction data
      if (transactionData) {
        // Fetch form information using form name and version
        forminfoByformNameAndVersion(
          transactionData.formName,
          transactionData.formversion
        );

        // Fetch PDF details for the logbook and set names of activity, task, and asset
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
        pdfDetails(); // Call the function to fetch PDF details
      }
    };
    updateCurrentData(); // Call the function to update current data
  }, [transactionData]); // Dependency array to trigger this when transactionData changes

  // Function to fetch form information based on form name and version
  const forminfoByformNameAndVersion = async (formName, formversion) => {
    const data = await forminfoByformNameAndVersionApi(formName, formversion);
    setFormatId(data.formatId); // Set format ID
    setDocumentId(data.documentID); // Set document ID
  };

  // Function to handle exporting the logbook data as a PDF
  const handleExportPDF = async () => {
    try {
      // Fetch PDF data from the API using form name and version
      const response = await singlePdfDownloadApi(
        gridData.formName,
        gridData.formversion,
        gridData.activityId,
        gridData.jobId
      );

      // Generate a custom filename for the downloaded PDF
      const fileName = generateFilename(gridData.formName);
      const blob = new Blob([response.data], { type: "application/pdf" }); // Create a Blob object for the PDF data
      const url = window.URL.createObjectURL(blob); // Create a URL for the Blob
      const link = document.createElement("a"); // Create a link element for downloading the file
      link.href = url;

      // Set the download attribute with the generated filename
      link.setAttribute("download", fileName);
      document.body.appendChild(link); // Append the link to the document
      link.click(); // Programmatically click the link to start download

      window.URL.revokeObjectURL(url); // Revoke the object URL after download
      document.body.removeChild(link); // Remove the link element from the document
    } catch (error) {
      console.error("Error downloading PDF:", error); // Catch and log any errors
    }
  };

  // Function to generate a unique filename for the PDF
  const generateFilename = (formName) => {
    const todaysDate = new Date(); // Get today's date
    const formattedDate = formatDateForMSSQL(todaysDate); // Format the date for SQL server

    // Format the current time (hour, minute, and second)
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

    // Combine hour, minute, and second into a time string
    const formattedTime = `${formattedHour}:${formattedMinute}:${formattedSecond}`;
    console.log("formattedTime : ", formattedTime);

    // Replace spaces in the form name with underscores
    const frmName = formName.replace(/ /g, "_");

    // Return a filename in the format: "FormName-2024-10-12-10:30:45.pdf"
    return `${frmName}-${formattedDate}-${formattedHour}:${formattedMinute}:${formattedSecond}.pdf`;
  };

  // Function to format a date into a string compatible with SQL Server
  const formatDateForMSSQL = (date) => {
    const year = date.getFullYear(); // Get the full year
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Get month and pad with zero if necessary
    const day = String(date.getDate()).padStart(2, "0"); // Get day and pad with zero if necessary
    const formattedDate = `${year}-${month}-${day}`; // Format as "YYYY-MM-DD"
    return formattedDate;
  };

  return (
    <div>
      {showDataGrid && (
        <>
          <div>
            {gridData && (
              <>
                {/* Render the LogbookReportViewComponent with necessary props */}
                <LogbookReportViewComponent
                  gridData={gridData}
                  formatId={formatId}
                  documentId={documentId}
                  tenentUserData={tenentUserData}
                  taskName={taskName}
                  activityName={activityName}
                  assetName={assetName}
                  handleExportPDF={handleExportPDF} // PDF export handler
                />
              </>
            )}
          </div>
        </>
      )}
      {/* Display error message if no transaction data is found */}
      {error && <Chip label={<h3>No Transaction Found</h3>}></Chip>}
    </div>
  );
};

export default LViewWithProps;
