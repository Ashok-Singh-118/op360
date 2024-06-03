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
import { extendTokenExpiration } from "../helper/AuthService";
import axios from "axios";

export default function ReportView() {
  // const creator = "info@greenwave.co.in";
  const creator = sessionStorage.getItem("username");
  const [allLogbookReportNames, setAllLogbookReportNames] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [reportName, setReportName] = useState(null);
  const [allLogbookReports, setAllLogbookReports] = useState([]);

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
    console.log(
      `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
        fromDate
      )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
    );
    try {
      const response = await axios.get(
        `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
          fromDate
        )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        }
      );
      console.log("data.payload : ", response.data.payload);
      // return response.data.payload;
      setAllLogbookReports(response.data.payload);
      //   await fetch(
      //     `http://localhost:8079/logbookreport/reportData?fromdate=${getFormattedDate(
      //       fromDate
      //     )}&todate=${getFormattedDate(toDate)}&reportName=${reportName}`
      //   )
      //     .then((response) => response.json())
      //     .then((data) => {
      //       console.log("data.payload : ", data.payload);
      //       setAllLogbookReports(data.payload);
      //     });
    } catch (error) {
      console.log(error);
    }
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
    <div>
      <h3>Logbook Report View</h3>
      <div
        style={{
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "center",
        }}
      >
        <div>
          <label htmlFor="reportViewName" className="font-bold block mb-2">
            <h3>Select Report Name : </h3>
            <h3>{reportName}</h3>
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
        <div>
          <label htmlFor="fromDate" className="font-bold block mb-2">
            <h3>From Date : </h3>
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
        <div>
          <label htmlFor="toDate" className="font-bold block mb-2">
            <h3>To Date : </h3>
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
            label="OK"
            className="p-button-raised p-button-rounded"
            onClick={() => {
              getLogbookReports();
            }}
          />
        </div>
      </div>
      {allLogbookReports.length > 0 && (
        <DataTable value={allLogbookReports}>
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
      )}
    </div>
  );
}
