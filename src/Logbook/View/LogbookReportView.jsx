import React, { useEffect, useState } from "react";
import { Calendar } from "primereact/calendar";
// import Image from "../../components/shared/Image/Image.component";
import { Dropdown } from "primereact/dropdown";
import LogbookReportViewComponent from "./LogbookReportViewComponent";
import {
  fetchAllFormInfoApi,
  forminfoByformNameAndVersionApi,
  getTransactionsByFormnameAndVersionBetweenDates,
  pdfDownloadApi,
} from "../../LogbookReports/LogbookReportsApi";
import { Button, IconButton } from "@mui/material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import ArrowCircleRightIcon from "@mui/icons-material/ArrowCircleRight";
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
  // const [reportPdf, setReportPdf] = usePDF();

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
      setShowDataGrid(true);
      forminfoByformNameAndVersion();
    } catch (error) {
      setError("Error fetching logbook data");
      console.error(error);
    }
  };

  // const styles = StyleSheet.create({
  //   page: {
  //     flexDirection: "row",
  //     backgroundColor: "#E4E4E4",
  //     padding: 10,
  //   },
  //   section: {
  //     margin: 10,
  //     padding: 10,
  //     flexGrow: 1,
  //   },
  // });

  // const handleExportPDF = async () => {
  //   const pdfData = (
  //     <Document>
  //       <Page size="A4">
  //         <View style={styles.page}>
  //           <View style={styles.section}>
  //             <View
  //               style={{
  //                 width: "100%",
  //                 display: "flex",
  //                 alignItems: "center",
  //                 justifyContent: "space-between",
  //               }}
  //             >
  //               <View className="card flex justify-content-center">
  //                 <Image
  //                   src="../components/shared/Image/Greenwave.jpg"
  //                   alt="Greenwave logo"
  //                 />
  //               </View>
  //               <View className="LogbookName">
  //                 <Text>{gridData[currentIndex].formName}</Text>
  //               </View>
  //               <View className="HeaderRightSideText">
  //                 <Text>{`Version Number: ${gridData[currentIndex].formversion}`}</Text>
  //                 <Text>{`Format id: ${formatId}`}</Text>
  //                 <Text>{`Document id: ${documentId}`}</Text>
  //                 <Text>{`Time Stamp: ${gridData[currentIndex].transactionTimestamp}`}</Text>
  //               </View>
  //             </View>
  //             <View>
  //               <LogbookReportViewComponent gridData={gridData[currentIndex]} />
  //               <View
  //                 className="footer"
  //                 style={{
  //                   display: "flex",
  //                   justifyContent: "space-around",
  //                   width: "100%",
  //                 }}
  //               >
  //                 <View className="FooterLeftSide">
  //                   <Text>Greenwave Solutions Pvt Ltd.</Text>
  //                   <Text>
  //                     Office-GB, 32/3Q Gariahat Road South, Kolkata - 700031
  //                   </Text>
  //                   <Text>
  //                     Works- Webel HRDC, P1 Taratala Road, Kolkata- 700088
  //                   </Text>
  //                   <Text>Phone-033 24148203, CIN-U72200WB2010PTC150431</Text>
  //                   <Text>Email-info@greenwave.co.in</Text>
  //                 </View>
  //                 <View className="FooterRightSide">
  //                   <Text>Task Name: NA</Text>
  //                   <Text>{`Job Id: ${gridData[currentIndex].jobId}`}</Text>
  //                   <Text>Activity Name: NA</Text>
  //                   <Text>Asset: NA</Text>
  //                   <Text>{`Activity Id: ${gridData[currentIndex].activityId}`}</Text>
  //                 </View>
  //               </View>
  //               {gridData.length > 1 && (
  //                 <View>
  //                   <Text>More elements here</Text>
  //                 </View>
  //               )}
  //             </View>
  //           </View>
  //         </View>
  //       </Page>
  //     </Document>
  //   );
  //   const blob = await pdfData.toBlob();
  //   saveAs(blob, "logbook_report.pdf");
  // };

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
          <div>
            <Button variant="contained" onClick={handleExportPDF}>
              Export PDF
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default LogbookReportView;
