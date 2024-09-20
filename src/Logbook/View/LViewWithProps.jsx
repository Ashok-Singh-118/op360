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
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `filename.pdf`);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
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
                />

                <div>
                  <Button variant="contained" onClick={handleExportPDF}>
                    Export PDF
                  </Button>
                </div>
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
