import React, { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import { Avatar } from "primereact/avatar";
import { Dialog } from "primereact/dialog";
import TransactionTable from "./TransactionTable";
import LogbookViewTest from "../Logbook/View/LogbookViewTest";
import { Chip, Container, Typography } from "@mui/material";
import { Tooltip as MuiTooltrip } from "@mui/material";
import { Avatar as MuiAvatar } from "@mui/material";
import { deepPurple } from "@mui/material/colors";

export default function DatatableForUser({ key, data, header, groupBy }) {
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [displayDialog, setDisplayDialog] = useState(false);
  const [activityNameClick, setactivityNameClick] = useState(false);
  const [logbookClick, setLogbookClick] = useState(false);
  console.log("user data : ", data);
  const performersBodyTemplate = (rowData) => {
    // const initials = rowData.performer
    //   .split(" ")
    //   .map((word) => word.charAt(0).toUpperCase())
    //   .join("");

    const nameOrGroup = rowData.performer;

    // Split the string at the '@' and take the first part
    const namePart = nameOrGroup.split("@")[0];

    // Split the name part by '.' to get individual names
    const names = namePart.split(".");

    // Get the first letter of each name and join them
    const initials = names.map((name) => name.charAt(0).toUpperCase()).join("");

    console.log(initials);

    return (
      <div className="performers-avatar-container">
        <center>
          <MuiTooltrip
            // target={`.performers-avatar-${rowData.jobId}`}
            // position="right"
            title={rowData.performer}
            placement="right"
          >
            {/* <Avatar
            size="normal"
            style={{ backgroundColor: "#2196F3", color: "#ffffff" }}
            shape="circle"
            label={initials}
            className={`performers-avatar performers-avatar-${rowData.jobId}`}
          /> */}
            {/* {rowData.performer} */}
            <MuiAvatar
              sizes="small"
              sx={{ bgcolor: deepPurple[500], width: 33, height: 33 }}
            >
              <Typography sx={{ fontSize: "5" }}>{initials}</Typography>
            </MuiAvatar>
          </MuiTooltrip>
        </center>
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
      <>
        {rowData.logBook !== " " &&
        rowData.logBook !== "" &&
        rowData.logBook !== null ? (
          <Chip
            variant="outlined"
            color="info"
            style={{ cursor: "pointer" }}
            onClick={() => onLogbookClick(rowData)}
            label={rowData.logBook}
          />
        ) : (
          "----"
        )}
      </>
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
    if (rowData.assets) {
      return rowData.assets;
    } else {
      return "----";
    }

    // const initials = rowData.assets
    //   .split(" ")
    //   .map((word) => word.charAt(0).toUpperCase())
    //   .join("");

    // return (
    //   <div className="assets-avatar-container">
    //     <Tooltip target={`.assets-avatar-${rowData.jobId}`} position="right">
    //       {rowData.assets}
    //     </Tooltip>
    //     <Avatar
    //       label={initials}
    //       className={`assets-avatar assets-avatar-${rowData.jobId}`}
    //     />
    //   </div>
    // );
  };
  const renderDateTime = (datetime) => {
    if (isYearLessThan2000(datetime)) {
      return "----";
    }

    // Parse the input format "30/09/2024 16:04:17"
    const [datePart, timePart] = datetime.split(" ");
    const [day, month, year] = datePart.split("/").map(Number);
    const [hours, minutes, seconds] = timePart.split(":").map(Number);

    // Create a Date object
    const date = new Date(year, month - 1, day, hours, minutes, seconds);

    const formattedDay = String(date.getDate()).padStart(2, "0");
    const formattedMonth = date.toLocaleString("default", { month: "short" });
    const formattedYear = String(date.getFullYear()).slice(-2);
    const formattedHours = String(date.getHours() % 12 || 12).padStart(2, "0");
    const formattedMinutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = date.getHours() >= 12 ? "PM" : "AM";

    return `${formattedDay} ${formattedMonth} ${formattedYear} ${formattedHours}:${formattedMinutes} ${ampm}`;
  };
  const isYearLessThan2000 = (datetime) => {
    const year = new Date(datetime).getFullYear();
    return year < 2000;
  };
  const renderElapsedTime = (rowData) => {
    const elapsedTime = rowData.elapsedtime?.trim();
    console.log("Elapsed Time : ", elapsedTime);
    // Regular expression to validate the time format
    const timePattern = /^\d+d:\d+h:\d+m$/;

    if (!timePattern.test(elapsedTime)) {
      // console.log("Invalid time format");
      return "----";
    } else {
      // console.log("Valid time format");
      // return elapsedTime === "0d:0h:0m" ? "----" : elapsedTime;
      const activityStoptime = rowData.activityStoptime;

      // Extract the year from the date string
      const year = new Date(activityStoptime).getFullYear();

      // Check if the year is less than 2000
      if (year < 2000) {
        console.log("invalid");
        return "----";
      } else {
        console.log("valid");
        return elapsedTime;
      }

      // Proceed with further processing if needed
    }
    // console.log(
    //   "elapsed time ",
    //   rowData.jobName,
    //   " ==>  ",
    //   rowData.jobElapsedTime
    // );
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
          paginator
          rows={5} //rowsPerPageOptions={[5, 10, 25, 50]}
        >
          {groupBy === "User" && (
            <Column
              field="assets"
              header="Assets"
              sortable
              body={assetsBodyTemplate}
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
            header="Logbook"
            body={logbookBodyTemplate}
            sortable
          ></Column>
          <Column
            field="activityStartTime"
            header="Activity Start Time vs Stop Time"
            //body={(rowData) => renderDateTime(rowData.activityStartTime)}
            body={(rowData) => {
              return (
                <>
                  <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                    {renderDateTime(rowData.activityStartTime)}
                  </p>
                  <p style={{ margin: 0, padding: 0 }}>
                    {renderDateTime(rowData.activityStoptime)}
                  </p>{" "}
                </>
              );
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
            // field="jobElapsedTime"
            header="Elapsed Time"
            body={(rowData) => renderElapsedTime(rowData)}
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
        maximizable
        style={{ width: "50rem" }}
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
