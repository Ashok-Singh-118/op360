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
import { getUserByTenantIdApi } from "../../Tenant/TenantApi";
import {
  Alert,
  AlertTitle,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Fab,
  Grid,
  IconButton,
  Typography,
} from "@mui/material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import ArrowCircleRightIcon from "@mui/icons-material/ArrowCircleRight";
import { extendTokenExpiration } from "../../helper/AuthService";
import SaveIcon from "@mui/icons-material/Save";
import GetAppIcon from "@mui/icons-material/GetApp";
import { Sidebar } from "primereact/sidebar";
import SearchIcon from "@mui/icons-material/Search";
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
  // const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedVersion, setSelectedVersion] = useState(0);
  const [selectedLogbook, setSelectedLogbook] = useState("");
  const [allFormInfo, setAllFormInfo] = useState([]);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [transactionData, setTransactionData] = useState([]);
  const [error, setError] = useState("");
  // const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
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
  const [isFormValid, setIsFormValid] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tenentUserData, setTenentUserData] = useState();
  useEffect(() => {
    extendTokenExpiration();
  }, []);

  useEffect(() => {
    fetchAllFormInfo();
  }, [
    // selectedDepartment,
    selectedGroup,
  ]);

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
          setActivityName(data.activityName ? data.activityName : "NA");
          setAssetName(data.assetName ? data.assetName : "NA");
          setTaskName(data.taskName ? data.taskName : "NA");
          console.log("pdfDetails : ", data);
          console.log("data.activityName : ", data.activityName);
          console.log("data.assetName : ", data.assetName);
          console.log("data.taskName : ", data.taskName);
        };
        console.log("gridData : ", gridData);
        pdfDetails();
      }
    };
    updateCurrentData();
  }, [transactionData, currentIndex]);

  useEffect(() => {
    setIsFormValid(
      // selectedDepartment &&
      selectedGroup && selectedLogbook && selectedVersion && fromDate && toDate
    );
  }, [
    // selectedDepartment,
    selectedGroup,
    selectedLogbook,
    selectedVersion,
    fromDate,
    toDate,
  ]);

  const handleNext = () => {
    // setActivityName("NA");
    // setAssetName("NA");
    // setTaskName("NA");
    setCurrentIndex((prevIndex) => (prevIndex + 1) % gridData.length);
  };

  const handlePrev = () => {
    // setActivityName("NA");
    // setAssetName("NA");
    // setTaskName("NA");
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + gridData.length) % gridData.length
    );
  };

  const fetchAllFormInfo = async () => {
    const data = await fetchAllFormInfoApi();
    // const uniqueDepartments = new Set();
    const uniqueGroups = new Set();
    const uniqueLogbooks = new Set();
    let GroupArray = [];
    if (data) {
      console.log("fetchAllFormInfo : ", data);
      setAllFormInfo(data);
      // data.forEach((item) => {
      //   let splitGroups = item.userGroup.split(",");
      //   GroupArray.push(...splitGroups);
      //   console.log("item.userGroup : ", item.userGroup);
      //   if (
      //     item.userGroup === selectedGroup
      //   ) {
      //     uniqueLogbooks.add(item.formName);
      //   }
      // });
      data.forEach((item) => {
        let splitGroups = item.userGroup.split(",");
        GroupArray.push(...splitGroups);
        console.log("item.userGroup : ", item.userGroup);
        if (splitGroups.includes(selectedGroup)) {
          uniqueLogbooks.add(item.formName);
        }
      });
      console.log("GroupArray : ", GroupArray);
      GroupArray.forEach((item) => {
        console.log("userGroups : ", item);
        uniqueGroups.add(item);
      });
      console.log("uniqueGroups : ", uniqueGroups);
      // data.forEach((item) => {
      //   console.log("item.department : ", item.department);
      //   uniqueDepartments.add(item.department);
      //   if (
      //     item.department === selectedDepartment
      //     // && item.isActiveForm === true
      //   ) {
      //     uniqueLogbooks.add(item.formName);
      //   }
      // });
      // setDepartments(Array.from(uniqueDepartments).sort());
      setLogbooks(Array.from(uniqueLogbooks).sort());
      setGroups(Array.from(uniqueGroups).sort());
    } else {
      setAllFormInfo([]);
      // setDepartments([]);
      setGroups([]);
      setLogbooks([]);
    }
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
      const tenentUserData = await getUserByTenantIdApi();
      if (tenentUserData) {
        setTenentUserData(tenentUserData);
      }
      console.log("tenentUserData : ", tenentUserData);
      setTransactionData(data);
      setVisible(false);
      console.log("allTransactionData : ", data);
      setError("");
      // setShowDataGrid(true);
      forminfoByformNameAndVersion();
      setTimeout(() => {
        setShowDataGrid(true);
        setIsDelayedLoading(false);
      }, 1000);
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
    <Container maxWidth="lg" sx={{ padding: "0" }}>
      <Card>
        {gridData.length > 0 && (
          // <Grid
          //   container
          //   sx={{ padding: "1rem 0.7rem", background: "#e7e7e7" }}
          // >
          //   <Grid xs={10}>
          //     <Typography sx={{ fontSize: "1rem", fontWeight: "600" }}>
          //       Logbook View
          //     </Typography>
          //   </Grid>
          //   <Grid
          //     xs={12}
          //     display={"flex"}
          //     justifyContent={"space-between"}
          //     alignItems={"center"}
          //   >
          //     <Typography sx={{ fontSize: "0.9rem", fontWeight: "600" }}>
          //       {gridData[currentIndex].formName}
          //     </Typography>
          //     {/* </Grid>
          //           <Grid xs={6}> */}
          //     {gridData.length > 0 && (
          //       <div style={{ background: "#f7f7f7" }}>
          //         <IconButton
          //           disabled={currentIndex === 0}
          //           onClick={handlePrev}
          //           variant="contained"
          //           color="primary"
          //           size="large"
          //         >
          //           <ArrowCircleLeftIcon fontSize="inherit" />
          //         </IconButton>
          //         <IconButton
          //           disabled={currentIndex === gridData.length - 1}
          //           onClick={handleNext}
          //           variant="contained"
          //           color="primary"
          //           size="large"
          //         >
          //           <ArrowCircleRightIcon fontSize="inherit" />
          //         </IconButton>
          //       </div>
          //     )}
          //   </Grid>
          //   <Grid
          //     container
          //     direction="row"
          //     justifyContent="center"
          //     alignItems="center"
          //     xs={2}
          //   >
          //     <Button
          //       size="small"
          //       color="success"
          //       variant="contained"
          //       onClick={handleExportPDF}
          //       startIcon={<GetAppIcon />}
          //     >
          //       Export PDF
          //     </Button>
          //   </Grid>
          // </Grid>
          <Grid
            container
            sx={{
              padding: "1rem 0.7rem",
              background: "#e7e7e7",
              alignItems: "center",
            }}
          >
            <Grid
              item
              xs={12}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography sx={{ fontSize: "1rem", fontWeight: "600" }}>
                <span
                  style={{
                    color: "green",
                    fontSize: "1.5rem",
                    fontWeight: "600",
                  }}
                >
                  {gridData[currentIndex].formName}
                </span>{" "}
                Logbook View
              </Typography>
              {/* <Typography sx={{ fontSize: "0.9rem", fontWeight: "600" }}>
                {gridData[currentIndex].formName}
              </Typography> */}
              <Button
                size="small"
                color="success"
                variant="contained"
                onClick={handleExportPDF}
                startIcon={<GetAppIcon />}
                sx={{ marginLeft: "1rem" }}
              >
                Export PDF
              </Button>
              {gridData.length > 0 && (
                <div
                  style={{
                    background: "#f7f7f7",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {" "}
                  {/* Added flex styling for icon buttons */}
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
            </Grid>
          </Grid>
        )}

        <div>
          <Fab
            size="small"
            color="inherit"
            sx={{
              position: "fixed",
              left: "94%",
              top: "2%",
            }}
            onClick={() => {
              console.log("visible ", visible);
              setVisible(true);
            }}
          >
            <SearchIcon />
          </Fab>

          <Sidebar
            // style={{ zIndex: "99999999999999999", margin: "55px" }}
            visible={visible}
            onHide={() => setVisible(false)}
            position="right"
          >
            <div>
              <Divider>
                <Chip label="Filter Logbook" size="small" />
              </Divider>
              <Grid xs={12} sx={{ padding: "1rem 0.7rem" }}>
                <Grid xs={12} sx={{ padding: "1rem 0.7rem" }}>
                  <form onSubmit={handleSubmit}>
                    <div
                      style={
                        {
                          // display: "flex",
                          // justifyContent: "space-evenly",
                          // alignItems: "center",
                          // columnGap: "0.6rem",
                        }
                      }
                    >
                      {/* <label style={{ marginBottom: "1rem" }}>
                        Select Department
                        <Dropdown
                          value={selectedDepartment}
                          options={departments}
                          onChange={(e) => setSelectedDepartment(e.value)}
                          placeholder="Select a Department"
                          required
                          filter
                          style={{ width: "14rem" }}
                        />
                      </label> */}
                      <label style={{ marginBottom: "1rem" }}>
                        Select Group
                        <Dropdown
                          value={selectedGroup}
                          options={groups}
                          onChange={(e) => setSelectedGroup(e.value)}
                          placeholder="Select a Group"
                          required
                          filter
                          style={{ width: "14rem" }}
                        />
                      </label>
                      <br />
                      <label>
                        Select Logbook
                        <Dropdown
                          value={selectedLogbook}
                          options={logbooks}
                          onChange={(e) => {
                            setSelectedLogbook(e.value);
                          }}
                          placeholder="Select a Logbook"
                          required
                          filter
                          style={{ width: "14rem" }}
                        />
                      </label>
                      <label>
                        Select Version
                        <Dropdown
                          value={selectedVersion}
                          options={versions}
                          onChange={(e) => {
                            setSelectedVersion(e.value);
                          }}
                          placeholder="Select a Version"
                          required
                          filter
                          style={{ width: "14rem" }}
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
                      <Button
                        variant="contained"
                        type="submit"
                        size="small"
                        sx={{ marginTop: "1.2rem" }}
                        // startIcon={<SaveIcon />}
                        disabled={!isFormValid}
                      >
                        Submit
                      </Button>
                    </div>
                  </form>
                </Grid>
              </Grid>
            </div>
          </Sidebar>
        </div>

        {/* {isLoading && (
          <div>
            <CircularProgress />
          </div>
        )} */}
        {/* {showDataGrid && isDelayedLoading && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
            }}
          >
            <CircularProgress />
          </div>
        )} */}

        {showDataGrid && !isDelayedLoading && (
          <>
            <div>
              {gridData.length !== 0 ? (
                <>
                  {/* <Grid
                    container
                    sx={{ padding: "1rem 0.7rem", background: "#f7f7f7" }}
                  >
                    <Grid
                      xs={12}
                      display={"flex"}
                      justifyContent={"space-between"}
                      alignItems={"center"}
                    >
                      <Typography
                        sx={{ fontSize: "0.9rem", fontWeight: "600" }}
                      >
                        {gridData[currentIndex].formName}
                      </Typography>
                      {gridData.length > 0 && (
                        <div style={{ background: "#f7f7f7" }}>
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
                    </Grid>
                  </Grid> */}

                  {/* <Divider sx={{ opacity: 1 }} />
                  <Grid container sx={{ padding: "0.2rem 0.7rem" }}>
                    <Grid xs={3}>
                      <p>
                        Version Number:{" "}
                        <span>{gridData[currentIndex].formversion}</span>
                      </p>
                    </Grid>
                    <Grid xs={3}>
                      <p>Format Id: {formatId}</p>
                    </Grid>
                    <Grid xs={3}>
                      <p>Document Id: {documentId}</p>
                    </Grid>
                    <Grid xs={3}>
                      <p>
                        Timestamp:{" "}
                        {new Date(gridData[currentIndex].transactionTimestamp)
                          .toISOString()
                          .replace("T", " ")
                          .substring(0, 16)}
                      </p>
                    </Grid>
                  </Grid> */}
                  <Divider />

                  {/* <div>
                    <div className="card flex justify-content-center">
                       <Image
                      src="../components/shared/Image/Greenwave.jpg"
                      alt="Greenwave logo"
                    />  
                    </div>
                    <div className="LogbookName">
                      <span>{gridData[currentIndex].formName}</span>
                    </div>
                    <div className="HeaderRightSideText">
                      <p>
                        Version Nuddmber:{" "}
                        <span>{gridData[currentIndex].formversion}</span>
                      </p>
                      <p>Format id: {formatId}</p>
                      <p>Document id: {documentId}</p>
                      <p>
                        Time Stamp:{" "}
                        {gridData[currentIndex].transactionTimestamp}
                      </p>
                    </div>
                  </div> */}
                  <div>
                    {/* {isLoading ? (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          height: "100vh", // Make sure the height covers the viewport or container
                          position: "relative",
                        }}
                      >
                        <CircularProgress />
                      </div>
                    ) : ( */}
                    <div>
                      <center>
                        <LogbookReportViewComponent
                          gridData={gridData[currentIndex]}
                          formatId={formatId}
                          documentId={documentId}
                          isLoading={isLoading}
                          tenentUserData={tenentUserData}
                          taskName={taskName}
                          activityName={activityName}
                          assetName={assetName}
                        />
                      </center>
                    </div>
                    {/* )} */}
                    {/* <div
                      className="footer"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        width: "100%",
                        //background: "#f7f7f7",
                      }}
                    >
                      <div
                        className="FooterLeftSide"
                        style={{ marginLeft: "5rem" }}
                      >
                       
                        <p>
                          {tenentUserData.plantName
                            ? tenentUserData.plantName
                            : "NA"}
                        </p>
                        <p>
                          {tenentUserData.address
                            ? tenentUserData.address
                            : "NA"}
                        </p>
                        <p>
                          Division:{" "}
                          {tenentUserData.division
                            ? tenentUserData.division
                            : "NA"}
                        </p>
                        <p>
                          Phone:{" "}
                          {tenentUserData.phoneNumber
                            ? tenentUserData.phoneNumber
                            : "0000"}
                        </p>
                        <p>
                          Email:{" "}
                          {tenentUserData.email ? tenentUserData.email : "NA"}
                        </p>
                      </div>
                      <div
                        className="FooterRightSide"
                        style={{ marginRight: "5rem" }}
                      >
                        <Typography>Task Name: {taskName} </Typography>
                        <Typography>
                          Job Id: {gridData[currentIndex].jobId}{" "}
                        </Typography>
                        <Typography>Activity Name: {activityName} </Typography>
                        <Typography>Asset: {assetName} </Typography>
                        <Typography>
                          Activity Id: {gridData[currentIndex].activityId}{" "}
                        </Typography>
                      </div>
                    </div> */}
                    <Divider />
                    {gridData.length > 0 && (
                      <div
                        style={{
                          background: "#f7f7f7",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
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
                  {/* <Typography variant="h6" component="h6" sx={{padding:"1.2rem"}}>
                    No Logbook found between Date Range{" "}
                    {formatDateForMSSQL(fromDate)} and{" "}
                    {formatDateForMSSQL(toDate)}
                  </Typography> */}
                  <Alert sx={{ padding: "1.2rem" }} severity="warning">
                    {" "}
                    <AlertTitle>Warning</AlertTitle>
                    No Logbook found between Date Range{" "}
                    {formatDateForMSSQL(fromDate)} and{" "}
                    {formatDateForMSSQL(toDate)}
                  </Alert>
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
