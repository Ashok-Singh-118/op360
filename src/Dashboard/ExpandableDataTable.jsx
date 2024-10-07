import React, { useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Avatar as MuiAvater } from "@mui/material";
import { Tooltip } from "primereact/tooltip";
import { Tooltip as MuiTooltip } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import TransactionTable from "./TransactionTable";
// import LogbookViewTest from "../Logbook/View/LogbookViewTest";
import { Card, Chip, Typography } from "@mui/material";
import EllipsisText from "./EllipsisText";
import LViewWithProps from "../Logbook/View/LViewWithProps";

export default function ExpandableDataTable({ key, data, header, groupBy }) {
  const [expandedRows, setExpandedRows] = useState(null);
  //const toast = useRef(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [displayDialog, setDisplayDialog] = useState(false);
  const [activityNameClick, setactivityNameClick] = useState(false);
  const [logbookClick, setLogbookClick] = useState(false);

  const getActivitySeverity = (status) => {
    switch (status) {
      case "Not Started":
        return "info";
      case "Started":
        return "warning";
      case "Completed":
        return "success";
      case "Approved":
        return "success";
      default:
        return "info";
    }
  };

  const statusActivityBodyTemplate = (rowData) => {
    return (
      <>
        {/* <Tag
          style={{ fontSize: "0.7rem" }}
          rounded
          value={rowData.actvityStatus}
          severity={getActivitySeverity(rowData.actvityStatus)}
        /> */}

        {rowData.actvityStatus === "Completed" ? (
          <MuiTooltip title="Completed" placement="right">
            <Button
              icon="pi pi-check"
              rounded
              text
              raised
              //size="small"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e3f2fd",
              }}
              aria-label="Filter"
            />
          </MuiTooltip>
        ) : rowData.actvityStatus === "Rejected" ? (
          <MuiTooltip title="Rejected" placement="right">
            <Button
              icon="pi pi-times"
              rounded
              text
              raised
              //size="small"
              severity="danger"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#fce4ec",
              }}
            />
          </MuiTooltip>
        ) : rowData.actvityStatus === "Sent For Approval" ? (
          <MuiTooltip title="Sent For Approval" placement="right">
            <Button
              icon="pi pi-send"
              rounded
              text
              raised
              // size="small"
              severity="success"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e8f5e9",
              }}
            />
          </MuiTooltip>
        ) : rowData.actvityStatus === "Started" ? (
          <MuiTooltip title="Started" placement="right">
            <Button
              icon="pi pi-play"
              rounded
              text
              raised
              size="small"
              severity="help"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#ede7f6",
              }}
            />
          </MuiTooltip>
        ) : rowData.actvityStatus === "Review Started" ? (
          <MuiTooltip title="Review Started" placement="right">
            <Button
              icon="pi pi-file-check"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : rowData.actvityStatus === "Not Started" ? (
          <MuiTooltip title="Not Started" placement="right">
            <Button
              icon="pi pi-stopwatch"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : (
          ""
        )}
      </>
    );
  };
  const activityNameBodyTemplate = (jobId) => (rowData) => {
    // console.log(jobId);
    return (
      <Chip
        disabled={
          rowData.actvityStatus.toLowerCase() === "Not Started".toLowerCase() ||
          rowData.actvityStatus.toLowerCase() === "Started".toLowerCase()
        }
        style={{ cursor: "pointer" }}
        onClick={() => onActivityNameClick(rowData, jobId)}
        // variant="outlined"
        // color="info"
        icon={
          rowData.actvityStatus === "Started" ? (
            <i
              className="pi pi-spin pi-spinner"
              style={{ fontSize: "0.8rem" }}
            ></i>
          ) : rowData.actvityStatus === "Completed" ? (
            <i className="pi pi-check" style={{ fontSize: "0.8rem" }}></i>
          ) : (
            ""
          )
        }
        size="small"
        // disabled={
        //   rowData.actvityStatus.toLowerCase() === "Not Started".toLowerCase()
        // }
        label={rowData.activityName}
      />
    );
  };
  const isYearLessThan2000 = (datetime) => {
    const year = new Date(datetime).getFullYear();
    return year < 2000;
  };
  function formatDateTime(startTime) {
    console.log("DATETIME : ", startTime);
    const d = isYearLessThan2000(startTime);
    if (d) {
      return "----";
    }
    if (!startTime) {
      return "---";
    }

    let startDate;

    // Check if the input is in ISO format
    if (startTime.includes("T")) {
      startDate = new Date(startTime);
    } else {
      // Handle "DD/MM/YYYY HH:MM:SS" format
      const [datePart, timePart] = startTime.split(" ");
      const [day, month, year] = datePart.split("/").map(Number);
      const [hours, minutes, seconds] = timePart.split(":").map(Number);
      startDate = new Date(year, month - 1, day, hours, minutes, seconds);
    }

    // Define formatting options for time
    const optionsTime = {
      hour: "2-digit", // Hour in 12-hour format
      minute: "2-digit", // Minutes
      hour12: true, // AM/PM format
    };

    // Helper function to get short year
    const getShortYear = (date) => date.getFullYear().toString().slice(-2);

    // Format the date and time
    const formattedDate = `${startDate.getDate()} ${new Intl.DateTimeFormat(
      "en-US",
      { month: "short" }
    ).format(startDate)} ${getShortYear(startDate)}`;
    const formattedTime = new Intl.DateTimeFormat("en-US", optionsTime).format(
      startDate
    );

    return `${formattedDate} ${formattedTime}`;
  }

  // Testing the function with both date formats
  const startTimeISO = "2024-08-26T07:34:03.000+00:00";
  const startTimeCustom = "26/08/2024 11:28:03";

  console.log(formatDateTime(startTimeISO)); // Output: "26 Aug 24, 07:34 AM"
  console.log(formatDateTime(startTimeCustom)); // Output: "26 Aug 24, 11:28 AM"

  // const starttime = "26/08/2024 11:28:03";
  // console.log(formatDateTime(starttime)); // Output: "26 Aug 24, 11:28 AM"

  const logbookBodyTemplate = (jobId) => (rowData) => {
    console.log("rowData.logbook", rowData.logbook);
    return (
      <>
        {rowData?.logbook !== null &&
        rowData?.logbook !== undefined &&
        rowData?.logbook !== " " ? (
          <Chip
            size="small"
            style={{ cursor: "pointer" }}
            disabled={
              rowData.actvityStatus.toLowerCase() ===
                "Not Started".toLowerCase() ||
              rowData.actvityStatus.toLowerCase() === "Started".toLowerCase()
            }
            variant="outlined"
            color="info"
            onClick={() => onLogbookClick(rowData, jobId)}
            label={rowData.logbook}
          />
        ) : (
          "----"
        )}
      </>
    );
  };

  const ScheduleStatAndStopTime = (rowData) => {
    return (
      <>
        <p style={{ margin: "0 0 4px 0", padding: 0 }}>
          {formatDateTime(rowData.scheduledActivityStartTime)}
        </p>
        <p style={{ margin: 0, padding: 0 }}>
          {formatDateTime(rowData.scheduledActivityEndTime)}
        </p>{" "}
      </>
    );
  };

  const activityStatAndStopTime = (rowData) => {
    return (
      <>
        <p style={{ margin: "0 0 4px 0", padding: 0 }}>
          {formatDateTime(rowData.actualActivityStartTime)}
        </p>
        <p style={{ margin: 0, padding: 0 }}>
          {formatDateTime(rowData.actualActivityEndTime)}
        </p>{" "}
      </>
    );
  };

  // const formatDate = (datetime) => {
  //   const d = isYearLessThan2000(datetime);
  //   if (d) {
  //     return "----";
  //   }

  //   const date = new Date(datetime);
  //   const day = String(date.getDate()).padStart(2, "0");
  //   const month = String(date.getMonth() + 1).padStart(2, "0");
  //   const year = date.getFullYear();
  //   const hours = String(date.getHours()).padStart(2, "0");
  //   const minutes = String(date.getMinutes()).padStart(2, "0");
  //   const seconds = String(date.getSeconds()).padStart(2, "0");
  //   return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  // };

  const rowExpansionTemplate = (rowData, jobId) => {
    // console.log("rowData.activityList => ", rowData.actvityList);
    // console.log("{rowData.jobName} => ", rowData.jobName);
    return (
      <Card>
        {/* <h5>Activities for {rowData.jobName}</h5> */}
        <DataTable
          className="HeaderColorExpandable"
          stripedRows
          value={rowData.actvityList}
        >
          <Column field="sequence" header="Sequence" />
          <Column
            field="activityName"
            header="Activity Name"
            body={activityNameBodyTemplate(jobId)}
            // sortable
          />
          <Column
            field="logbook"
            header="Logbook"
            body={logbookBodyTemplate(jobId)}
            // sortable
          />
          <Column
            field="assetName"
            header="Assets"
            // sortable
            body={assetsBodyTemplateTest}
          />
          <Column
            field="scheduledActivityStartTime"
            header="Schedule Start Time vs Stop Time"
            //body={(rowData) => formatDate(rowData.scheduledActivityStartTime)}
            body={ScheduleStatAndStopTime}
          />
          {/* <Column
            field="scheduledActivityEndTime"
            header="Activity Schedule Stop Time"
            body={(rowData) => formatDate(rowData.scheduledActivityEndTime)}
            // sortable
          /> */}

          <Column
            field="actualActivityStartTime"
            header="Activity Start Time vs Stop Time"
            // sortable
            //body={(rowData) => formatDate(rowData.actualActivityStartTime)}
            body={activityStatAndStopTime}
          />
          {/* <Column
            field="actualActivityEndTime"
            header="Activity Stop Time"
            body={(rowData) => formatDate(rowData.actualActivityEndTime)}
            // sortable
          /> */}

          <Column
            field="actvityStatus"
            header="Status"
            body={statusActivityBodyTemplate}
            // sortable
          />

          {/* Add more columns as needed */}
        </DataTable>
      </Card>
    );
  };
  const statusBodyTemplate = (rowData) => {
    return (
      <>
        {/* <Tag
          rounded
          value={rowData.jobstatus}
          severity={getSeverity(rowData.jobstatus)}
        /> */}

        {rowData.jobstatus === "Completed" ? (
          <MuiTooltip title="Completed" placement="right">
            <Button
              icon="pi pi-check"
              rounded
              text
              raised
              //size="small"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e3f2fd",
              }}
              aria-label="Filter"
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Rejected" ? (
          <MuiTooltip title="Rejected" placement="right">
            <Button
              icon="pi pi-times"
              rounded
              text
              raised
              //size="small"
              severity="danger"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#fce4ec",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Sent For Approval" ? (
          <MuiTooltip title="Sent For Approval" placement="right">
            <Button
              icon="pi pi-send"
              rounded
              text
              raised
              // size="small"
              severity="success"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e8f5e9",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Started" ? (
          <MuiTooltip title="Started" placement="right">
            <Button
              icon="pi pi-play"
              rounded
              text
              raised
              size="small"
              severity="help"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#ede7f6",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Review Started" ? (
          <MuiTooltip title="Review Started" placement="right">
            <Button
              icon="pi pi-file-check"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Not Started" ? (
          <MuiTooltip title="Not Started" placement="right">
            <Button
              icon="pi pi-stopwatch"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Review Started" ? (
          <MuiTooltip title="Review Started" placement="right">
            <Button
              icon="pi pi-file-check"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : rowData.jobstatus === "Approved" ? (
          <MuiTooltip title="Approved" placement="right">
            <Button
              icon="pi pi-check-square"
              rounded
              text
              raised
              //size="small"
              severity="secondary"
              style={{
                height: "2.2rem",
                width: "2.2rem",
                cursor: "default",
                boxShadow: "none",
                background: "#e0e0e0",
              }}
            />
          </MuiTooltip>
        ) : (
          ""
        )}
      </>
    );
  };

  const progressBodyTemplate = (rowData) => {
    return (
      <ProgressBar
        value={rowData.progress}
        style={{ borderRadius: "20px", height: "1rem" }} //
        showValue={true}
      />
    );
  };

  const jobStartandStoptime = (rowData) => {
    return (
      <>
        <p style={{ margin: "0 0 4px 0", padding: 0 }}>
          {formatDateTime(rowData.jobActualStartTime)}
        </p>
        <p style={{ margin: 0, padding: 0 }}>
          {formatDateTime(rowData.jobActualStopTime)}
        </p>{" "}
      </>
    );
  };

  const getSeverity = (status) => {
    switch (status) {
      case "Not Started":
        return "info";
      case "Started":
        return "success";
      case "Approved":
        return "success";
      case "Rejected":
        return "danger";
      default:
        return "info";
    }
  };

  const priorityBodyTemplate = (rowData) => {
    let severityClass;
    let priorityValue;
    switch (rowData.priority) {
      case "Critical":
        severityClass = "p-tag-danger";
        priorityValue = rowData.priority;
        break;
      case "High":
        severityClass = "p-tag-warning";
        priorityValue = rowData.priority;
        break;
      case "Medium":
        severityClass = "p-tag-info";
        priorityValue = rowData.priority;
        break;
      case " ":
        severityClass = "p-tag-custom";
        priorityValue = "None"; // Change the value to 'None'
        break;
      default:
        severityClass = "";
        priorityValue = rowData.priority;
    }
    return (
      <Tag
        rounded
        value={priorityValue}
        className={severityClass}
        style={{ fontSize: "12px" }}
      />
    );
  };

  const performersBodyTemplate = (rowData) => {
    // Split the performers string by commas to determine if there are multiple names
    const performerNames = rowData.performers?.split(",");

    let initials = "";

    if (performerNames.length > 1) {
      // Multiple names case
      initials = performerNames
        .map((name) => name.trim().charAt(0).toUpperCase())
        .join(",");
    } else {
      // Single name case
      initials = rowData.performers
        ?.split(" ")
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
    }

    return (
      <div className="performers-avatar-container">
        <Tooltip
          target={`.performers-avatar-${rowData.jobId}`}
          // onBeforeShow={() => {
          //   console.log("inside : ", rowData.jobName);
          // }}
          position="bottom"
        >
          {rowData.performers}
        </Tooltip>
        <Avatar
          shape="circle"
          label={initials}
          className={`performers-avatar-${rowData.jobId}`}
          style={{ backgroundColor: "#10c455", color: "#ffffff" }}
        />
      </div>
    );
  };

  const assetsBodyTemplate = (rowData) => {
    return (
      <>
        <Tooltip target={`.assets-tooltip-${rowData.jobId}`} position="bottom">
          {rowData.assets}
        </Tooltip>

        <span className={`assets-tooltip-${rowData.jobId}`}>
          <EllipsisText text={rowData.assets} maxWidth={"80px"}></EllipsisText>
        </span>
      </>
    );
  };

  const assetsBodyTemplateTest = (rowData) => {
    return (
      <>
        {rowData.assetName === null || rowData.assetName === undefined ? (
          "----"
        ) : (
          <MuiTooltip
            // target={`.assets-tooltip-${rowData.activityId}`}
            title={rowData.assetName}
            placement="bottom"
          >
            <span
              style={{ fontWeight: "600" }}
              className={`assets-tooltip-${rowData.activityId}`}
            >
              <EllipsisText
                text={rowData.assetName}
                maxWidth={"120px"}
              ></EllipsisText>
            </span>
          </MuiTooltip>
        )}
      </>
    );
  };
  function getCurrentStartedActivity(activityData) {
    return activityData.actvityList.find(
      (activity) => activity.actvityStatus === "Started"
    );
  }
  const currentPerformerBodyTemplate = (rowData) => {
    const currentActivity = getCurrentStartedActivity(rowData);
    // console.log("RowData A : ", JSON.stringify(rowData));
    const initials = currentActivity?.performer
      ?.split("@")[0]
      .split(".")
      .map((name) => name.charAt(0).toUpperCase())
      .join("");
    //console.log("dateCheck", rowData.assets);

    return (
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignContent: "center",
            alignItems: "center",
            columnGap: "0.25rem",
          }}
        >
          <div className="current-performer-avatar-container">
            <Tooltip
              target={`.current-performer-avatar-${rowData.jobId}`}
              position="bottom"
            >
              {currentActivity?.performer}
            </Tooltip>
            {currentActivity?.performer === null ||
            currentActivity?.performer === " " ||
            currentActivity?.performer === undefined ? (
              "---- "
            ) : (
              <Avatar
                shape="circle"
                size="normal"
                label={initials ? initials : "NA"}
                className={`current-performer-avatar-${rowData.jobId}`}
                style={{
                  backgroundColor: "#04888d",
                  color: "#ffffff",
                  width: "30px",
                  height: "30px",
                  fontSize: "0.8rem",
                }}
              />
            )}
          </div>
          <div>
            {/* {console.log("Current ACitvity : ", currentActivity)} */}
            {currentActivity?.assetName === undefined ? (
              " ---- "
            ) : (
              <>
                <Tooltip
                  target={`.assets-tooltip-${rowData.jobId}`}
                  position="bottom"
                >
                  {currentActivity?.assetName}
                </Tooltip>

                <span className={`assets-tooltip-${rowData.jobId}`}>
                  <EllipsisText
                    text={currentActivity?.assetName}
                    maxWidth={"80px"}
                  ></EllipsisText>
                </span>
              </>
            )}
          </div>
          <div>
            {currentActivity?.activityName === null ||
            currentActivity?.activityName === " " ||
            currentActivity?.activityName === undefined ? (
              " ----"
            ) : (
              <Chip size="small" label={currentActivity?.activityName} />
            )}
          </div>
        </div>
      </>
    );
  };

  const renderDateTime = (datetime) => {
    return isYearLessThan2000(datetime) ? "---" : datetime;
  };
  // const isYearLessThan2000 = (datetime) => {
  //   const year = new Date(datetime).getFullYear();
  //   return year < 2000;
  // };
  const onActivityNameClick = (rowData, jobId) => {
    setactivityNameClick(true);
    setLogbookClick(false);
    setSelectedActivity({
      jobName: jobId,
      activityName: rowData.activityId,
    });
    setDisplayDialog(true);
  };
  const onLogbookClick = (rowData, jobId) => {
    setactivityNameClick(false);
    setLogbookClick(true);
    setSelectedActivity({
      jobName: jobId,
      activityName: rowData.activityId,
    });
    setDisplayDialog(true);
  };
  const dialogFooter = (
    <div>
      <Button
        label="Close"
        icon="pi pi-times"
        onClick={() => setDisplayDialog(false)}
      />
    </div>
  );
  const jobNameTemplate = (rowData) => {
    const emailinitials = rowData.approver
      ?.split("@")[0]
      .split(".")
      .map((name) => name.charAt(0).toUpperCase())
      .join("");

    return (
      <div
        className="Test"
        style={{
          display: "flex",
          columnGap: "0.5rem",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* <MuiTooltip title={rowData.approver} placement="top">
          <MuiAvater
            sx={{
              width: 35,
              height: 35,
              fontSize: "0.9rem",
              background: "#06B6D4",
            }}
          >
            {emailinitials ? emailinitials : "NA"}
          </MuiAvater>
        </MuiTooltip> */}
        <MuiTooltip
          //title={`${rowData.approver} ${rowData.jobName} (${rowData.jobId})`}
          title={
            <>
              <Typography>Approver : {rowData.approver}</Typography>
              <Typography>Job Name : {rowData.jobName}</Typography>
              <Typography>Job Id : {rowData.jobId}</Typography>
            </>
          }
          placement="top"
        >
          <Chip
            color={
              rowData.priority === "Normal"
                ? "success"
                : rowData.priority === "Critical"
                ? "error"
                : rowData.priority === "Low"
                ? "warning"
                : "default"
            }
            label={
              <EllipsisText
                text={rowData.jobName}
                maxWidth={"80px"}
              ></EllipsisText>
            }
            avatar={
              <MuiAvater
                sx={{
                  width: 35,
                  height: 35,
                  fontSize: "0.9rem",
                  background:
                    rowData.priority === "Normal"
                      ? "#2e7d32"
                      : rowData.priority === "Critical"
                      ? "#d32f2f"
                      : rowData.priority === "Low"
                      ? "#ed6c02"
                      : "gray",
                  color: "#ffff !important",
                }}
              >
                {emailinitials ? emailinitials : "NA"}
              </MuiAvater>
            }
            variant="outlined"
          />
        </MuiTooltip>
      </div>
    );
  };
  const formatElapsedTime = (elapsedTime) => {
    // Regex to match the pattern -Xd:-Xh:-Xm
    const negativeTimePattern = /^-\d+d:-\d+h:-\d+m$/;

    if (negativeTimePattern.test(elapsedTime)) {
      return "0d:0h:0m";
    }

    return elapsedTime;
  };

  return (
    <>
      <Card>
        {/* <Toast ref={toast} /> */}
        <DataTable
          removableSort
          header={header}
          value={data}
          //showGridlines
          stripedRows
          expandedRows={expandedRows}
          onRowToggle={(e) => setExpandedRows(e.data)}
          paginator
          rows={5}
          //rowsPerPageOptions={[5, 10, 25, 50]}
          // onRowExpand={onRowExpand}
          // onRowCollapse={onRowCollapse}
          rowExpansionTemplate={(rowData) =>
            rowExpansionTemplate(rowData, rowData.jobId)
          }
          dataKey="jobId"
          className="dashboardDatatable HeaderColor primereactPaginatorStyle"
        >
          <Column expander />

          <Column
            headerStyle={{ maxWidth: "12rem !important" }}
            bodyStyle={{ maxWidth: "12rem" }}
            field="jobName"
            header="Job Name"
            //sortable
            body={jobNameTemplate}
          />

          {groupBy === "Tag" && (
            <Column field="taskTemplate" header="Task Template" sortable />
          )}

          <Column
            field="jobScheduleStartTime"
            //headerStyle={{ maxWidth: "10rem" }}
            //bodyStyle={{ maxWidth: "10rem" }}
            header="Assign Time"
            body={(rowData) => formatDateTime(rowData.jobScheduleStartTime)}
            sortable
          />
          <Column
            className="dateTimeSection"
            // field="jobActualStartTime"
            header="Job Start Time vs Stop Time"
            // body={(rowData) => renderDateTime(rowData.jobActualStartTime)}
            body={jobStartandStoptime}
            //sortable
          />
          {/* <Column
            field="jobActualStopTime"
            header="Job Stop Time"
            body={(rowData) => renderDateTime(rowData.jobActualStartTime)}
            sortable
          /> */}
          <Column
            field="progress"
            header="Progress"
            body={progressBodyTemplate}
            //sortable
          />
          {/* <Column
            field="priority"
            header="Priority"
            body={priorityBodyTemplate}
            sortable
          /> */}
          {/* <Column field="groupId" header="Tag" sortable /> */}
          {/* {groupBy === "Task" && (
            <Column field="groupId" header="Tag" sortable />
          )} */}

          {/* <Column
            field="jobElapsedTime"
            header="Elapsed Time"
            body={(rowData) => formatElapsedTime(rowData.jobElapsedTime)}
            sortable
          /> */}
          {/* <Column field="currentActivity" header="Current Activity" sortable /> */}
          <Column
            field="currentPerformer"
            header="Current Performer / Activity /Asset"
            body={currentPerformerBodyTemplate}
          />
          {/* <Column
            field="assets"
            header="Assets"
            body={assetsBodyTemplate}
          ></Column> */}
          {/* <Column
            field="performers"
            header="Performers"
            body={performersBodyTemplate}
          /> */}
          <Column
            field="jobstatus"
            header="Job Status"
            body={statusBodyTemplate}
            //sortable
          />
        </DataTable>

        <Dialog
          visible={displayDialog}
          onHide={() => setDisplayDialog(false)}
          maximizable
          // maximized={true}
          // style={{ width: "50vw" }}
          blockScroll
          // style={{
          //   width: "50vw",
          //   height: "50vh",
          //   // display: "flex",
          //   // justifyContent: "center",
          //   // alignItems: "center",
          // }}
          // footer={dialogFooter}
        >
          <div>
            <center>
              {/* <p>Job Name: {selectedActivity?.jobName}</p>
          <p>Activity Name: {selectedActivity?.activityName}</p> */}
              {activityNameClick && (
                <TransactionTable
                  jobId={selectedActivity?.jobName}
                  activityId={selectedActivity?.activityName}
                />
              )}
              {logbookClick && (
                // <LogbookViewTest
                //   jobId={selectedActivity?.jobName}
                //   activityId={selectedActivity?.activityName}
                // />
                <LViewWithProps
                  jobId={selectedActivity?.jobName}
                  activityId={selectedActivity?.activityName}
                ></LViewWithProps>
              )}
            </center>
          </div>
        </Dialog>
      </Card>
      <br />
    </>
  );
}
