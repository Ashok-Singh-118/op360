import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { useLocation } from "react-router-dom";
import {
  allLogbookReportsApi,
  getLogbookReportsApi,
} from "./LogbookReportsApi";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import axios from "axios";
import { Box, Chip, Container, Divider, Fab, Typography } from "@mui/material";
import { Sidebar } from "primereact/sidebar";
import SearchIcon from "@mui/icons-material/Search";
export default function ReportView() {
  // const creator = "info@greenwave.co.in";
  const creator = decryptTokenId(sessionStorage.getItem("username"));
  const [allLogbookReportNames, setAllLogbookReportNames] = useState([]);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [reportName, setReportName] = useState(null);
  const [allLogbookReports, setAllLogbookReports] = useState([]);
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);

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

  const allLogbookReportsUrl =
    "http://localhost:8081/logbook/distinctreportnames?creator=";

  useEffect(() => {
    extendTokenExpiration();
    fetchAllLogbookReports();
  }, []);

  useEffect(() => {
    const selectedReport = urlParams.get("selectedReport");
    if (selectedReport) {
      setReportName(selectedReport);
      setAllLogbookReports([]);
    }
  }, [location.search]);

  // const fetchAllLogbookReports = async () => {
  //   try {
  //     await fetch(allLogbookReportsUrl)
  //       .then((response) => response.json())
  //       .then((data) => {
  //         console.log("AllLogbookReports : ", data.payload);
  //         const uniqueReportsArray = Array.from(data.payload);
  //         const allLogbookReportsSet = new Set(uniqueReportsArray);
  //         console.log("Unique Logbook Reports : ", uniqueReportsArray);
  //         console.log("allLogbookReportsSet : ", allLogbookReportsSet)
  //         setAllLogbookReports(allLogbookReportsSet);
  //       });
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const getLogbookReports = async () => {
    // try {
    //   const response = await axios.get(
    //     `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
    //       fromDate
    //     )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`,
    //     {
    //       headers: {
    //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    //       },
    //     }
    //   );
    //   console.log("data.payload : ", response.data.payload);
    //   return response.data.payload;
    //   setAllLogbookReports(response.data.payload);
    // } catch (error) {
    //   console.log(error);
    // }
    const response = await getLogbookReportsApi(fromDate, toDate, reportName);
    setAllLogbookReports(response);
    setVisible(false);
  };

  // const getLogbookReports = async () => {
  //   try {
  //     const logbookReports = await getLogbookReportsApi(
  //       fromDate,
  //       toDate,
  //       reportName
  //     );
  //     console.log("logbookReports : ", logbookReports);
  //     setAllLogbookReports(logbookReports);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const fetchAllLogbookReports = async () => {
    try {
      const data = allLogbookReportsApi(creator);
      console.log("AllLogbookReports : ", data);
      setAllLogbookReportNames(data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div>
        <Fab
          size="small"
          color="inherit"
          sx={{
            position: "fixed",
            left: "94%",
            top: "5%",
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
            <Divider color="info">
              <Chip
                color="info"
                variant="outlined"
                label={reportName}
                size="small"
              />
            </Divider>
            <div style={{ display: "grid", justifyItems: "center" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  columnGap: "0.5rem",
                }}
              >
                <label
                  htmlFor="reportViewName"
                  className="font-bold block mb-2"
                >
                  {/* <h3>Select Report Name : </h3> */}
                  {/* <h3>{reportName}</h3> */}
                </label>
                {/* <Dropdown
                  id="reportViewName"
                  value={reportName}
                  onChange={(e) => {
                    setReportName(e.value);
                    console.log("e.value : ", e.value);
                  }}
                  options={allLogbookReportNames}
                  // optionLabel="formName"
                  placeholder="Select Report Name"
                /> */}
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label htmlFor="fromDate" className="font-bold block">
                  <Typography>From Date </Typography>
                </label>
                <Calendar
                  placeholder="From Date"
                  id="fromDate"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.value);
                    console.log("fromDate : ", e.value);
                  }}
                  showTime
                  hourFormat="24"
                  showButtonBar
                  dateFormat="dd-mm-yy"
                />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label htmlFor="toDate" className="font-bold block">
                  <Typography>To Date </Typography>
                </label>
                <Calendar
                  placeholder="To Date"
                  id="toDate"
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.value);
                    console.log("fromDate : ", e.value);
                  }}
                  showTime
                  hourFormat="24"
                  showButtonBar
                  dateFormat="dd-mm-yy"
                />
              </div>

              <div className="flex justify-center">
                <Button
                  label="Submit"
                  rounded
                  severity={!toDate || !fromDate ? "secondary" : "info"}
                  icon="pi pi-check"
                  disabled={!toDate || !fromDate}
                  size="small"
                  //className="p-button-raised p-button-rounded"
                  onClick={() => {
                    getLogbookReports();
                  }}
                />
              </div>
            </div>
          </div>
        </Sidebar>
      </div>

      <Container
        maxWidth="lg"
        sx={{ padding: "0 !important", background: "white" }}
      >
        {allLogbookReports.length > 0 ? (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.3rem 1rem",
              }}
            >
              <Typography sx={{ padding: "0.8rem 1rem", fontWeight: "600" }}>
                Logbook Report View
              </Typography>
              <Chip color="default" label={reportName} />
            </div>
            <Divider />
            <DataTable
              value={allLogbookReports}
              showGridlines
              tableStyle={{ fontSize: "0.8rem" }}
              className="UserInfoTableStyle HeaderStyle HeaderColor"
            >
              {Object.keys(allLogbookReports[0]).map((columnName, index) => (
                <Column
                  key={index}
                  field={columnName}
                  header={columnName}
                  sortable
                  filterField={columnName}
                  filter
                  // filterPlaceholder="Search"
                  // filterMatchMode="contains"
                />
              ))}
            </DataTable>
          </>
        ) : (
          <Box display={"flex"} alignItems={"center"} justifyContent={"center"}>
            <Typography variant="h5" color={"red"}>
              No Data Present
            </Typography>
          </Box>
        )}
      </Container>
    </>
  );
}
