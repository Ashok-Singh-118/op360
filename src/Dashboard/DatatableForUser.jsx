import React, { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import { Avatar } from "primereact/avatar";
import { Dialog } from "primereact/dialog";
import TransactionTable from "./TransactionTable";
import LogbookViewTest from "../Logbook/View/LogbookViewTest";
import { Chip, Container } from "@mui/material";
import { Tooltip as MuiTooltrip } from "@mui/material";

export default function DatatableForUser({ key, data, header, groupBy }) {
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [displayDialog, setDisplayDialog] = useState(false);
  const [activityNameClick, setactivityNameClick] = useState(false);
  const [logbookClick, setLogbookClick] = useState(false);

  const performersBodyTemplate = (rowData) => {
    const initials = rowData.performer
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("");

    return (
      <div className="performers-avatar-container">
        <Tooltip
          target={`.performers-avatar-${rowData.jobId}`}
          position="right"
        >
          {rowData.performer}
        </Tooltip>
        <Avatar
          size="normal"
          style={{ backgroundColor: "#2196F3", color: "#ffffff" }}
          shape="circle"
          label={initials}
          className={`performers-avatar performers-avatar-${rowData.jobId}`}
        />
      </div>
    );
  };

  const activityNameBodyTemplate = (rowData) => {
    // console.log(jobId);
    return (
      <MuiTooltrip title={rowData.activityId} placement="right">
        <Chip
          style={{ cursor: "pointer" }}
          onClick={() => onActivityNameClick(rowData)}
          label={rowData.activityName}
        />
      </MuiTooltrip>
    );
  };
  const logbookBodyTemplate = (rowData) => {
    // console.log(jobId);
    return (
      <Chip
        variant="outlined"
        color="info"
        style={{ cursor: "pointer" }}
        onClick={() => onLogbookClick(rowData)}
        label={rowData.logBook}
      />
    );
  };

  const onActivityNameClick = (rowData) => {
    setactivityNameClick(true);
    setLogbookClick(false);
    setSelectedActivity({
      jobName: rowData.jobId,
      activityName: rowData.activityId,
    });
    setDisplayDialog(true);
  };

  const onLogbookClick = (rowData) => {
    setactivityNameClick(false);
    setLogbookClick(true);
    setSelectedActivity({
      jobName: rowData.jobId,
      activityName: rowData.activityId,
    });
    setDisplayDialog(true);
  };

  const assetsBodyTemplate = (rowData) => {
    const initials = rowData.assets
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("");

    return (
      <div className="assets-avatar-container">
        <Tooltip target={`.assets-avatar-${rowData.jobId}`} position="right">
          {rowData.assets}
        </Tooltip>
        <Avatar
          label={initials}
          className={`assets-avatar assets-avatar-${rowData.jobId}`}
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
  const renderElapsedTime = (elapsedTime) => {
    return elapsedTime === "0d:0h:0m" ? "----" : elapsedTime;
  };
  const onHide = () => {
    setSelectedRow(null);
  };
  return (
    <div className="card" style={{ marginBottom: "1rem" }}>
      <Container
        maxWidth={"xl"}
        //maxWidth={containerSize}
        sx={{ padding: "0 !important", marginLeft: "1.5rem" }}
      >
        <DataTable
          showGridlines
          className="UserInfoTableStyle dataTableStyle HeaderColor"
          filterDisplay="menu"
          header={header}
          value={data}
          stripedRows
          resizableColumns
          columnResizeMode="fit"
          removableSort
          paginator rows={5} //rowsPerPageOptions={[5, 10, 25, 50]}
        >
          {groupBy === "User" && (
            <Column
              field="assets"
              header="Assets"
              sortable
              // body={assetsBodyTemplate}
            ></Column>
          )}
          {groupBy === "Asset" && (
            <Column
              field="performer"
              header="User"
              sortable
              body={performersBodyTemplate}
            ></Column>
          )}
          {/* <Column field="jobId" header="Job ID" sortable></Column> */}
          <Column field="jobName" header="Job Name" sortable></Column>
          <Column field="taskTemplate" header="Task Template" sortable></Column>
          {/* <Column field="activityId" header="Activity ID" sortable></Column> */}
          <Column
            field="activityName"
            header="Activity Name"
            body={activityNameBodyTemplate}
            sortable
          ></Column>
          <Column
            field="logBook"
            header="Log Book"
            body={logbookBodyTemplate}
            sortable
          ></Column>
          <Column
            field="activityStartTime"
            header="Activity Start Time vs Stop Time"
            //body={(rowData) => renderDateTime(rowData.activityStartTime)}
            body={(rowData) => {
              return(
                <>
        <p style={{ margin: "0 0 4px 0", padding: 0 }}>
          {renderDateTime(rowData.activityStartTime)}
        </p>
        <p style={{ margin: 0, padding: 0 }}>
          {renderDateTime(rowData.activityStoptime)}
        </p>{" "}
      </>
              )
            }}
            //sortable
          ></Column>
          {/* <Column
            field="activityStoptime"
            header="Activity Stop Time"
            body={(rowData) => renderDateTime(rowData.activityStoptime)}
            sortable
          ></Column> */}
          <Column
            field="jobElapsedTime"
            header="Elapsed Time"
            body={(rowData) => renderElapsedTime(rowData.jobElapsedTime)}
            sortable
          ></Column>
        </DataTable>
      </Container>
      {/* <Dialog visible={selectedRow !== null} onHide={onHide}>
        {selectedRow && (
          <div>
            <p>Activity ID: {selectedRow.activityId}</p>
            <p>Job ID: {selectedRow.jobId}</p>
          </div>
        )}
      </Dialog> */}
      <Dialog
        visible={displayDialog}
        onHide={() => setDisplayDialog(false)}
        //maximized
        style={{ width: '50rem' }}
        //footer={dialogFooter}
      >
        <div>
          {/* <p>Job Name: {selectedActivity?.jobName}</p>
          <p>Activity Name: {selectedActivity?.activityName}</p> */}
          {activityNameClick && (
            <TransactionTable
              jobId={selectedActivity?.jobName}
              activityId={selectedActivity?.activityName}
            />
          )}
          {logbookClick && (
            <LogbookViewTest
              jobId={selectedActivity?.jobName}
              activityId={selectedActivity?.activityName}
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
