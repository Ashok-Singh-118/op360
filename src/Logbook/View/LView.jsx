import LogbookReportViewComponent from "./LogbookReportViewComponent";
import {
  fetchAllFormInfoApi,
  forminfoByformNameAndVersionApi,
  getTransactionsByFormnameAndVersionBetweenDates,
  pdfDownloadApi,
  getTransactionByJobidAndActivityidApi,
} from "../../LogbookReports/LogbookReportsApi";
import { Button, IconButton } from "@mui/material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import ArrowCircleRightIcon from "@mui/icons-material/ArrowCircleRight";
import { useEffect, useState } from "react";
import { InputText } from "primereact/inputtext";

const LView = () => {
  const [jobId, setJobId] = useState("");
  const [selectedVersion, setSelectedVersion] = useState(0);
  const [activityId, setActivityId] = useState("");
  const [allFormInfo, setAllFormInfo] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [transactionData, setTransactionData] = useState([]);
  const [error, setError] = useState("");
  const [departments, setDepartments] = useState([]);
  const [logbooks, setLogbooks] = useState([]);
  const [versions, setVersions] = useState([]);
  const [showDataGrid, setShowDataGrid] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [formatId, setFormatId] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [gridData, setGridData] = useState([]);
  // const [reportPdf, setReportPdf] = usePDF();

  // useEffect(() => {
  //   if (selectedLogbook !== "") {
  //     const versions = allFormInfo
  //       .filter((item) => item.formName === selectedLogbook)
  //       .map((item) => item.versionNumber);
  //     setVersions(versions);
  //     setSelectedVersion(0);
  //   } else {
  //     setVersions([]);
  //   }
  // }, [selectedLogbook]);

  useEffect(() => {
    console.log("transactionData.length : ", transactionData.length);
    const updateCurrentData = async () => {
      if (transactionData.length > 0) {
        setGridData(transactionData);
        console.log("gridData : ", gridData);
      }
    };
    updateCurrentData();
  }, [transactionData]);

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % gridData.length);
  };

  const handlePrev = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + gridData.length) % gridData.length
    );
  };

  // const forminfoByformNameAndVersion = async () => {
  //   const data = await forminfoByformNameAndVersionApi(
  //     selectedLogbook,
  //     selectedVersion
  //   );
  //   setFormatId(data.formatId);
  //   setDocumentId(data.documentID);
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("jobId : ", jobId, " : activityId : ", activityId);
    try {
      const data = await getTransactionByJobidAndActivityidApi(
        jobId,
        activityId
      );
      setTransactionData(data);
      console.log("allTransactionData : ", data);
      setError("");
      setShowDataGrid(true);
      // forminfoByformNameAndVersion();
    } catch (error) {
      setError("Error fetching logbook data");
      console.error(error);
    }
  };

  return (
    <div>
      <h1>Logbook View</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Enter JobId :
            <InputText
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              placeholder="Enter JobId:"
              required
            />
          </label>
          <br />
          <label>
            Enter ActivityId :
            <InputText
              value={activityId}
              onChange={(e) => setActivityId(e.target.value)}
              placeholder="Enter ActivityId :"
              required
            />
          </label>
          <br />
          <Button variant="contained" type="submit">
            Submit
          </Button>
        </div>
      </form>
      {showDataGrid && (
        <>
          <div>
            {gridData.length !== 0 && (
              <>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div className="card flex justify-content-center">
                    {/* <Image
                      src="../components/shared/Image/Greenwave.jpg"
                      alt="Greenwave logo"
                    /> */}
                  </div>
                  <div className="LogbookName">
                    <span>{gridData[currentIndex].formName}</span>
                  </div>
                  <div className="HeaderRightSideText">
                    <p>
                      Version Number:{" "}
                      <span>{gridData[currentIndex].formversion}</span>
                    </p>
                    <p>Format id: {formatId}</p>
                    <p>Document id: {documentId}</p>
                    <p>
                      Time Stamp: {gridData[currentIndex].transactionTimestamp}
                    </p>
                  </div>
                </div>
                <div>
                  <LogbookReportViewComponent
                    gridData={gridData[currentIndex]}
                  />
                  <div
                    className="footer"
                    style={{
                      display: "flex",
                      justifyContent: "space-around",
                      width: "100%",
                    }}
                  >
                    <div className="FooterLeftSide">
                      <p>Greenwave Solutions Pvt Ltd.</p>
                      <p>
                        Office-GB, 32/3Q Gariahat Road South, Kolkata - 700031
                      </p>
                      <p>
                        Works- Webel HRDC, P1 Taratala Road, Kolkata- 700088
                      </p>
                      <p>Phone-033 24148203, CIN-U72200WB2010PTC150431</p>
                      <p>Email-info@greenwave.co.in</p>
                    </div>
                    <div className="FooterRightSide">
                      <p>Task Name: NA </p>
                      <p>Job Id: {gridData[currentIndex].jobId} </p>
                      <p>Activity Name: NA </p>
                      <p>Asset: NA </p>
                      <p>Activity Id: {gridData[currentIndex].activityId} </p>
                    </div>
                  </div>
                  {gridData.length > 1 && (
                    <div>
                      <IconButton
                        disabled={currentIndex === 0}
                        onClick={handlePrev}
                        variant="contained"
                        color="primary"
                        size="large"
                      >
                        <ArrowCircleLeftIcon fontSize="inherit" />
                      </IconButton>
                      <IconButton
                        disabled={currentIndex === gridData.length - 1}
                        onClick={handleNext}
                        variant="contained"
                        color="primary"
                        size="large"
                      >
                        <ArrowCircleRightIcon fontSize="inherit" />
                      </IconButton>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          {/* <div>
            <Button variant="contained" onClick={handleExportPDF}>
              Export PDF
            </Button>
          </div> */}
        </>
      )}
    </div>
  );
};

export default LView;
