import React, { useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Tooltip } from "primereact/tooltip";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import TransactionTable from "./TransactionTable";
// import LogbookViewTest from "../Logbook/View/LogbookViewTest";
import { Card, Chip } from "@mui/material";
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
      <Tag
        style={{ fontSize: "0.7rem" }}
        rounded
        value={rowData.actvityStatus}
        severity={getActivitySeverity(rowData.actvityStatus)}
      />
    );
  };
  const activityNameBodyTemplate = (jobId) => (rowData) => {
    // console.log(jobId);
    return (
      <Chip
        style={{ cursor: "pointer" }}
        onClick={() => onActivityNameClick(rowData, jobId)}
        // variant="outlined"
        // color="info"
        size="small"
        label={rowData.activityName}
      />
    );
  };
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

  const formatDate = (datetime) => {
    const d = isYearLessThan2000(datetime);
    if (d) {
      return "----";
    }

    const date = new Date(datetime);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  const rowExpansionTemplate = (rowData, jobId) => {
    // console.log("rowData.activityList => ", rowData.actvityList);
    // console.log("{rowData.jobName} => ", rowData.jobName);
    return (
      <Card>
        {/* <h5>Activities for {rowData.jobName}</h5> */}
        <DataTable
          className="HeaderColor"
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
            field="scheduledActivityStartTime"
            header="Activity Schedule Start Time"
            body={(rowData) => formatDate(rowData.scheduledActivityStartTime)}
            // sortable
          />
          <Column
            field="scheduledActivityEndTime"
            header="Activity Schedule Stop Time"
            body={(rowData) => formatDate(rowData.scheduledActivityEndTime)}
            // sortable
          />

          <Column
            field="actualActivityStartTime"
            header="Activity Start Time"
            // sortable
            body={(rowData) => formatDate(rowData.actualActivityStartTime)}
          />
          <Column
            field="actualActivityEndTime"
            header="Activity Stop Time"
            body={(rowData) => formatDate(rowData.actualActivityEndTime)}
            // sortable
          />

          <Column
            field="assetName"
            header="Assets"
            // sortable
            body={assetsBodyTemplateTest}
          />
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
      <Tag
        rounded
        value={rowData.jobstatus}
        severity={getSeverity(rowData.jobstatus)}
      />
    );
  };

  const progressBodyTemplate = (rowData) => {
    return <ProgressBar value={rowData.progress} showValue={true} />;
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
        severityClass = "p-tag-success";
        priorityValue = "None"; // Change the value to 'None'
        break;
      default:
        severityClass = "";
        priorityValue = rowData.priority;
    }
    return <Tag rounded value={priorityValue} className={severityClass} />;
  };

  const performersBodyTemplate = (rowData) => {
    // Split the performers string by commas to determine if there are multiple names
    const performerNames = rowData.performers.split(",");

    let initials = "";

    if (performerNames.length > 1) {
      // Multiple names case
      initials = performerNames
        .map((name) => name.trim().charAt(0).toUpperCase())
        .join(",");
    } else {
      // Single name case
      initials = rowData.performers
        .split(" ")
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
        {/* <span>{"firstAsset"}...</span> */}

        <span className={`assets-tooltip-${rowData.jobId}`}>
          <EllipsisText text={rowData.assets} maxWidth={"80px"}></EllipsisText>
        </span>
      </>
    );
  };

  const assetsBodyTemplateTest = (rowData) => {
    return (
      <>
        <Tooltip
          target={`.assets-tooltip-${rowData.activityId}`}
          position="bottom"
        >
          {rowData.assetName}
        </Tooltip>
        <span className={`assets-tooltip-${rowData.activityId}`}>
          <EllipsisText
            text={rowData.assetName}
            maxWidth={"80px"}
          ></EllipsisText>
        </span>
      </>
    );
  };

  const currentPerformerBodyTemplate = (rowData) => {
    const initials = rowData.currentPerformer
      .split(" ")
      .map((name) => name.charAt(0).toUpperCase())
      .join("");

    return (
      <div className="current-performer-avatar-container">
        <Tooltip
          target={`.current-performer-avatar-${rowData.jobId}`}
          position="bottom"
        >
          {rowData.currentPerformer}
        </Tooltip>
        <Avatar
          shape="circle"
          label={initials ? initials : "NA"}
          className={`current-performer-avatar-${rowData.jobId}`}
          style={{ backgroundColor: "#04888d", color: "#ffffff" }}
        />
      </div>
    );
  };

  const renderDateTime = (datetime) => {
    return isYearLessThan2000(datetime) ? "----" : datetime;
  };
  const isYearLessThan2000 = (datetime) => {
    const year = new Date(datetime).getFullYear();
    return year < 2000;
  };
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
    return (
      <div className="Test">
        <span className={`job-name-${rowData.jobId}`}>{rowData.jobName}</span>
        <Tooltip target={`.job-name-${rowData.jobId}`} position="bottom">
          {rowData.jobName}({rowData.jobId})
        </Tooltip>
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
          showGridlines
          stripedRows
          expandedRows={expandedRows}
          onRowToggle={(e) => setExpandedRows(e.data)}
          // onRowExpand={onRowExpand}
          // onRowCollapse={onRowCollapse}
          rowExpansionTemplate={(rowData) =>
            rowExpansionTemplate(rowData, rowData.jobId)
          }
          dataKey="jobId"
          className="dashboardDatatable HeaderColor"
        >
          <Column expander />

          <Column
            headerStyle={{ maxWidth: "10rem !important" }}
            bodyStyle={{ maxWidth: "10rem" }}
            field="jobName"
            header="Job Name"
            sortable
            body={jobNameTemplate}
          />

          {groupBy === "Tag" && (
            <Column field="taskTemplate" header="Task Template" sortable />
          )}

          <Column
            field="jobScheduleStartTime"
            headerStyle={{ maxWidth: "10rem" }}
            bodyStyle={{ maxWidth: "10rem" }}
            header="Assign Time"
            body={(rowData) => renderDateTime(rowData.jobScheduleStartTime)}
            sortable
          />
          <Column
            className="dateTimeSection"
            field="jobActualStartTime"
            header="Job Start Time"
            body={(rowData) => renderDateTime(rowData.jobActualStartTime)}
            sortable
          />
          <Column
            field="jobActualStopTime"
            header="Job Stop Time"
            body={(rowData) => renderDateTime(rowData.jobActualStopTime)}
            sortable
          />
          <Column
            field="progress"
            header="Progress"
            body={progressBodyTemplate}
            sortable
          />
          <Column
            field="priority"
            header="Priority"
            body={priorityBodyTemplate}
            sortable
          />
          {/* <Column field="groupId" header="Tag" sortable /> */}
          {groupBy === "Task" && (
            <Column field="groupId" header="Tag" sortable />
          )}

          <Column
            field="jobElapsedTime"
            header="Elapsed Time"
            body={(rowData) => formatElapsedTime(rowData.jobElapsedTime)}
            sortable
          />
          <Column field="currentActivity" header="Current Activity" sortable />
          <Column
            field="currentPerformer"
            header="Current Performer"
            body={currentPerformerBodyTemplate}
          />
          <Column
            field="assets"
            header="Assets"
            body={assetsBodyTemplate}
          ></Column>
          <Column
            field="performers"
            header="Performers"
            body={performersBodyTemplate}
          />
          <Column
            field="jobstatus"
            header="Job Status"
            body={statusBodyTemplate}
            sortable
          />
        </DataTable>

        <Dialog
          visible={displayDialog}
          onHide={() => setDisplayDialog(false)}
          maximizable
          // style={{ width: "50vw" }}
          blockScroll
          // style={{
          //   width: "50vw",
          //   // height: "50vh",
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
