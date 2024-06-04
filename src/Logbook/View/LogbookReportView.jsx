import React, { useEffect, useState } from "react";
import { Calendar } from "primereact/calendar";
// import Image from "../../components/shared/Image/Image.component";
import { Dropdown } from "primereact/dropdown";
import LogbookReportViewComponent from "./LogbookReportViewComponent";
import {
  fetchAllFormInfoApi,
  forminfoByformNameAndVersionApi,
  getTransactionsByFormnameAndVersionBetweenDates,
  pdfDetailsApi,
  pdfDownloadApi,
} from "../../LogbookReports/LogbookReportsApi";
import {
  Button,
  Card,
  CircularProgress,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import ArrowCircleRightIcon from "@mui/icons-material/ArrowCircleRight";
import { extendTokenExpiration } from "../../helper/AuthService";
// import ReactPDF, {
//   Document,
//   Page,
//   StyleSheet,
//   View,
//   Text,
//   Image,
//   usePDF,
// } from "@react-pdf/renderer";

const LogbookReportView = () => {
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedVersion, setSelectedVersion] = useState(0);
  const [selectedLogbook, setSelectedLogbook] = useState("");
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
  const [activityName, setActivityName] = useState("");
  const [taskName, setTaskName] = useState("");
  const [assetName, setAssetName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDelayedLoading, setIsDelayedLoading] = useState(false);

  useEffect(() => {
    extendTokenExpiration();
  }, []);

  useEffect(() => {
    fetchAllFormInfo();
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedLogbook !== "") {
      const versions = allFormInfo
        .filter((item) => item.formName === selectedLogbook)
        .map((item) => item.versionNumber);
      setVersions(versions);
      setSelectedVersion(0);
    } else {
      setVersions([]);
    }
  }, [selectedLogbook]);

  useEffect(() => {
    console.log("transactionData.length : ", transactionData.length);
    const updateCurrentData = async () => {
      if (transactionData.length > 0) {
        setGridData(transactionData);
        const pdfDetails = async () => {
          const data = await pdfDetailsApi(
            transactionData[currentIndex].jobId,
            transactionData[currentIndex].activityId
          );
          setActivityName(data.activityName || "NA");
          setAssetName(data.assetName || "NA");
          setTaskName(data.taskName || "NA");
          console.log("pdfDetails : ", data);
        };
        console.log("gridData : ", gridData);
        pdfDetails();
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

  const fetchAllFormInfo = async () => {
    const data = await fetchAllFormInfoApi();
    console.log("fetchAllFormInfo : ", data);
    setAllFormInfo(data);

    const uniqueDepartments = new Set();
    const uniqueLogbooks = new Set();

    data.forEach((item) => {
      uniqueDepartments.add(item.department);
      if (
        item.department === selectedDepartment
        // && item.isActiveForm === true
      ) {
        uniqueLogbooks.add(item.formName);
      }
    });

    setDepartments(Array.from(uniqueDepartments).sort());
    setLogbooks(Array.from(uniqueLogbooks).sort());
  };

  const forminfoByformNameAndVersion = async () => {
    const data = await forminfoByformNameAndVersionApi(
      selectedLogbook,
      selectedVersion
    );
    console.log("forminfoByformNameAndVersion : ", data);
    if (data === null) {
      setError("No Form exist with this FormName and Version !");
      setFormatId("NA");
      setDocumentId("NA");
    } else {
      setFormatId(data.formatId);
      setDocumentId(data.documentID);
    }
  };

  const formatDateForMSSQL = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setIsDelayedLoading(true);
    const formattedFromDate = fromDate ? formatDateForMSSQL(fromDate) : "";
    const formattedToDate = toDate ? formatDateForMSSQL(toDate) : "";
    e.preventDefault();
    try {
      const data = await getTransactionsByFormnameAndVersionBetweenDates(
        selectedLogbook,
        selectedVersion,
        formattedFromDate,
        formattedToDate
      );
      setTransactionData(data);
      console.log("allTransactionData : ", data);
      setError("");
      // setShowDataGrid(true);
      forminfoByformNameAndVersion();
      setTimeout(() => {
        setShowDataGrid(true);
        setIsDelayedLoading(false);
      }, 5000);
    } catch (error) {
      setError("Error fetching logbook data");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // const handleExportPDF = async () => {
  //   const formattedFromDate = fromDate ? formatDateForMSSQL(fromDate) : "";
  //   const formattedToDate = toDate ? formatDateForMSSQL(toDate) : "";
  //   try {
  //     const response = await pdfDownloadApi(
  //       selectedLogbook,
  //       selectedVersion,
  //       formattedFromDate,
  //       formattedToDate,
  //       currentIndex
  //     );
  //     const blob = new Blob([response.data], { type: "application/pdf" });
  //     console.log("pdf response : ", response);
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", `filename.pdf`);
  //     document.body.appendChild(link);
  //     link.click();
  //     window.URL.revokeObjectURL(url);
  //     document.body.removeChild(link);
  //   } catch (error) {
  //     console.error("Error downloading PDF:", error);
  //   }
  // };

  // const generateFilename = (formName) => {
  //   const todaysDate = new Date();
  //   const formattedDate = formatDateForMSSQL(todaysDate).replace(/-/g, "_");
  //   const frmName = formName.replace(" ", "-");
  //   return `${frmName}_${formattedDate}_.pdf`;
  // };

  const generateFilename = (formName) => {
    const todaysDate = new Date();
    const formattedDate = formatDateForMSSQL(todaysDate);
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
    const formattedTime = `${formattedHour}:${formattedMinute}:${formattedSecond}`;
    console.log("formattedTime : ", formattedTime);
    const frmName = formName.replace(/ /g, "_");
    return `${frmName}-${formattedDate}-${formattedHour}:${formattedMinute}:${formattedSecond}.pdf`;
  };

  const handleExportPDF = async () => {
    const formattedFromDate = fromDate ? formatDateForMSSQL(fromDate) : "";
    const formattedToDate = toDate ? formatDateForMSSQL(toDate) : "";
    try {
      const response = await pdfDownloadApi(
        selectedLogbook,
        selectedVersion,
        formattedFromDate,
        formattedToDate,
        currentIndex
      );

      console.log("response : ", response);

      // const contentDisposition = response.headers["Content-Disposition"];
      // console.log("contentDisposition : ", response.headers);
      // console.log("contentDisposition : ", contentDisposition);
      const fileName = generateFilename(selectedLogbook);

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ background: "green", padding: "0" }}>
      <Card variant="outlined">
        <h1>Logbook View</h1>
        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-evenly",
              alignItems: "center",
            }}
          >
            <label>
              Select Department:
              <Dropdown
                value={selectedDepartment}
                options={departments}
                onChange={(e) => setSelectedDepartment(e.value)}
                placeholder="Select a Department"
                required
              />
            </label>
            <br />
            <label>
              Select Logbook:
              <Dropdown
                value={selectedLogbook}
                options={logbooks}
                onChange={(e) => {
                  setSelectedLogbook(e.value);
                }}
                placeholder="Select a Logbook"
                required
              />
            </label>
            <label>
              Select Version:
              <Dropdown
                value={selectedVersion}
                options={versions}
                onChange={(e) => {
                  setSelectedVersion(e.value);
                }}
                placeholder="Select a Version"
                required
              />
            </label>
            <br />
            <label>
              From Date:
              <Calendar
                value={fromDate}
                onChange={(e) => setFromDate(e.value)}
                dateFormat="dd-mm-yy"
                placeholder="From Date"
                required
              />
            </label>
            <br />
            <label>
              To Date:
              <Calendar
                value={toDate}
                onChange={(e) => setToDate(e.value)}
                dateFormat="dd-mm-yy"
                placeholder="To Date"
                required
              />
            </label>
            <br />
            <Button variant="contained" type="submit">
              Submit
            </Button>
          </div>
        </form>
        {isLoading && (
          <div style={{ textAlign: "center", margin: "20px 0" }}>
            <CircularProgress />
          </div>
        )}
        {showDataGrid && isDelayedLoading && (
          <div style={{ textAlign: "center", margin: "20px 0" }}>
            <CircularProgress />
          </div>
        )}
        {showDataGrid && !isDelayedLoading && (
          <>
            <div>
              {gridData.length !== 0 ? (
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
                        Time Stamp:{" "}
                        {gridData[currentIndex].transactionTimestamp}
                      </p>
                    </div>
                  </div>
                  <div>
                    <Button
                      style={{ margin: "20px" }}
                      variant="contained"
                      onClick={handleExportPDF}
                    >
                      Export PDF
                    </Button>
                  </div>
                  <div>
                    {isLoading ? (
                      <div>Loading...</div>
                    ) : (
                      <LogbookReportViewComponent
                        gridData={gridData[currentIndex]}
                      />
                    )}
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
                        <p>Task Name: {taskName} </p>
                        <p>Job Id: {gridData[currentIndex].jobId} </p>
                        <p>Activity Name: {activityName} </p>
                        <p>Asset: {assetName} </p>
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
              ) : (
                <div>
                  <Typography variant="h6" component="h6">
                    No Logbook found between Date Range{" "}
                    {formatDateForMSSQL(fromDate)} and{" "}
                    {formatDateForMSSQL(toDate)}
                  </Typography>
                </div>
              )}
            </div>
          </>
        )}
      </Card>
    </Container>
  );
};

export default LogbookReportView;
