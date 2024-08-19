import React, { useState } from "react";
import { DataView, DataViewLayoutOptions } from "primereact/dataview";
import { Tag } from "primereact/tag";
import Chip from "@mui/material/Chip";
import { Rating } from "primereact/rating";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Panel } from "primereact/panel";
import { Tooltip } from "primereact/tooltip";
import { Tooltip as MuiTooltip } from "@mui/material";
import { Divider, Grid, Typography } from "@mui/material";
import { Divider as PrimereactDivider } from "primereact/divider";
import "primeicons/primeicons.css";
import { PrimeReactProvider } from "primereact/api";
import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Gauge } from "@mui/x-charts";
import CircleIcon from "@mui/icons-material/Circle";
import { Carousel } from "primereact/carousel";
import moment from "moment";
import { Badge } from "primereact/badge";

export default function CardDataView({ products, header }) {
  console.log("Json Data Products : ", products);
  const [layout, setLayout] = useState("grid");

  // const activityCardDate = [
  //   {
  //     activityWaitingTime: 0,
  //     activitylists: "",
  //     actualJobEndTime: null,
  //     actualJobStartTime: null,
  //     adhoc: false,
  //     approver: "awadesh.verma@itc.in",
  //     assigner: "awadesh.verma@itc.in",
  //     awatingTime: null,
  //     completedJob: 0,
  //     currentActivityName: null,
  //     currentPerformer: null,
  //     end: null,
  //     fileName: null,
  //     groupId: null,
  //     instrument: null,
  //     jobCount: 0,
  //     jobID: "J20240813T121447687",
  //     jobName: "job 1",
  //     jobRemainingTime: 0,
  //     jobStatus: "Started",
  //     pendingJob: 0,
  //     performerLists: "",
  //     priority: "Low",
  //     priorityColor: null,
  //     progress: null,
  //     rejectedjob: 0,
  //     remarks: null,
  //     reviewerIntimationTime: null,
  //     scheduledJobEndTime: "2024-08-18T18:59:00.000+00:00",
  //     scheduledJobStartTime: "2024-08-18T18:30:00.000+00:00",
  //     start: null,
  //     task: {
  //       activityList: [
  //         {
  //           actAbrv: null,
  //           actFile: null,
  //           activityFileData: null,
  //           activityId: "A20240807T161937992",
  //           activityName: "Act1",
  //           actualActivityEndTime: "2024-08-13T06:45:55.000+00:00",
  //           actualActivityStartTime: "2024-08-13T06:45:33.000+00:00",
  //           actualActvtEnd: null,
  //           actualActvtyStrt: null,
  //           actvityBtnDisableOnCompletion: false,
  //           actvityBtnDisbleForActvtOrder: false,
  //           actvityStatus: "Completed",
  //           actvtCount: 0,
  //           approver: "awadesh.verma@itc.in",
  //           assetAvailable: true,
  //           assetAvlReasons: [],
  //           assetIDList: null,
  //           assetId: null,
  //           assetName: "CLS Filling",
  //           assetNameList: null,
  //           available: true,
  //           booleanForActivityStatus: false,
  //           buffer: 0,
  //           completedActivity: 0,
  //           date: null,
  //           delayDueToBuffer: null,
  //           disable: false,
  //           disableForAction: false,
  //           duration: 17,
  //           enforce: false,
  //           getGroupOrDeptWisePerformer: null,
  //           groupOrDept: false,
  //           groupOrDeptName: "",
  //           jobId: null,
  //           logbook: "CL-ULB-CLSFMT-03-00",
  //           notBelongToApprover: false,
  //           notBelongToPerformer: false,
  //           pendingActivity: 0,
  //           performer: "awadesh.verma@itc.in",
  //           performerAvlReasons: [],
  //           performerType: "Performer",
  //           rejectedActivity: 0,
  //           remarks: null,
  //           reviewerActivityStartTime: null,
  //           reviewerActivityStopTime: null,
  //           scheduledActivityEndTime: "2024-08-18T18:47:00.000+00:00",
  //           scheduledActivityStartTime: "2024-08-18T18:30:00.000+00:00",
  //           selectedAssetIdsList: null,
  //           selectedAssetList: null,
  //           sequence: 1,
  //           taskId: "T20240807T161903864",
  //           taskName: null,
  //           xPos: null,
  //           yPos: null,
  //         },
  //         {
  //           actAbrv: null,
  //           actFile: null,
  //           activityFileData: null,
  //           activityId: "A20240807T162006338",
  //           activityName: "Act2",
  //           actualActivityEndTime: "2024-08-13T06:46:02.000+00:00",
  //           actualActivityStartTime: "2024-08-13T06:45:58.000+00:00",
  //           actualActvtEnd: null,
  //           actualActvtyStrt: null,
  //           actvityBtnDisableOnCompletion: false,
  //           actvityBtnDisbleForActvtOrder: false,
  //           actvityStatus: "Started",
  //           actvtCount: 0,
  //           approver: "awadesh.verma@itc.in",
  //           assetAvailable: true,
  //           assetAvlReasons: [],
  //           assetIDList: null,
  //           assetId: null,
  //           assetName: "GBB Packing",
  //           assetNameList: null,
  //           available: true,
  //           booleanForActivityStatus: false,
  //           buffer: 0,
  //           completedActivity: 0,
  //           date: null,
  //           delayDueToBuffer: null,
  //           disable: false,
  //           disableForAction: false,
  //           duration: 12,
  //           enforce: false,
  //           getGroupOrDeptWisePerformer: null,
  //           groupOrDept: false,
  //           groupOrDeptName: "",
  //           jobId: null,
  //           logbook: "80360 FiamaGBB FamilyClebrtnPck",
  //           notBelongToApprover: false,
  //           notBelongToPerformer: false,
  //           pendingActivity: 0,
  //           performer: "awadesh.verma@itc.in",
  //           performerAvlReasons: [],
  //           performerType: "Performer",
  //           rejectedActivity: 0,
  //           remarks: null,
  //           reviewerActivityStartTime: null,
  //           reviewerActivityStopTime: null,
  //           scheduledActivityEndTime: "2024-08-18T18:59:00.000+00:00",
  //           scheduledActivityStartTime: "2024-08-18T18:47:00.000+00:00",
  //           selectedAssetIdsList: null,
  //           selectedAssetList: null,
  //           sequence: 2,
  //           taskId: "T20240807T161903864",
  //           taskName: null,
  //           xPos: null,
  //           yPos: null,
  //         },
  //         {
  //           actAbrv: null,
  //           actFile: null,
  //           activityFileData: null,
  //           activityId: "A20240807T162006338",
  //           activityName: "Act3",
  //           actualActivityEndTime: "2024-08-13T06:46:02.000+00:00",
  //           actualActivityStartTime: "2024-08-13T06:45:58.000+00:00",
  //           actualActvtEnd: null,
  //           actualActvtyStrt: null,
  //           actvityBtnDisableOnCompletion: false,
  //           actvityBtnDisbleForActvtOrder: false,
  //           actvityStatus: "Started",
  //           actvtCount: 0,
  //           approver: "awadesh.verma@itc.in",
  //           assetAvailable: true,
  //           assetAvlReasons: [],
  //           assetIDList: null,
  //           assetId: null,
  //           assetName: "GBB Packing",
  //           assetNameList: null,
  //           available: true,
  //           booleanForActivityStatus: false,
  //           buffer: 0,
  //           completedActivity: 0,
  //           date: null,
  //           delayDueToBuffer: null,
  //           disable: false,
  //           disableForAction: false,
  //           duration: 12,
  //           enforce: false,
  //           getGroupOrDeptWisePerformer: null,
  //           groupOrDept: false,
  //           groupOrDeptName: "",
  //           jobId: null,
  //           logbook: "80360 FiamaGBB FamilyClebrtnPck",
  //           notBelongToApprover: false,
  //           notBelongToPerformer: false,
  //           pendingActivity: 0,
  //           performer: "awadesh.verma@itc.in",
  //           performerAvlReasons: [],
  //           performerType: "Performer",
  //           rejectedActivity: 0,
  //           remarks: null,
  //           reviewerActivityStartTime: null,
  //           reviewerActivityStopTime: null,
  //           scheduledActivityEndTime: "2024-08-18T18:59:00.000+00:00",
  //           scheduledActivityStartTime: "2024-08-18T18:47:00.000+00:00",
  //           selectedAssetIdsList: null,
  //           selectedAssetList: null,
  //           sequence: 2,
  //           taskId: "T20240807T161903864",
  //           taskName: null,
  //           xPos: null,
  //           yPos: null,
  //         },
  //       ],
  //       noOfActivites: 0,
  //       statusTransition: 0,
  //       taskId: "T20240807T161903864",
  //       userDeptsList: [],
  //       userGroupsList: [],
  //     },
  //     weekdays: 5,
  //   },
  // ];

  const activityItems = products[0]?.task?.activityList || [];

  //Email to retrieve avatar data value
  const getInitials = (email) => {
    if (!email) {
      return "NA";
    }
    const namePart = email?.split("@")[0];
    const nameParts = namePart?.split(".");
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    return initials;
  };

  //Convert into actual date time formate
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) {
      return "---";
    }
    const [datePart, timePart] = dateTimeString?.split("T");
    const formattedTimePart = timePart?.split(".")[0];
    return `${datePart} ${formattedTimePart}`;
  };

  const activityTemplate = (activity) => {
    return (
      <div className="activity-item">
        <div
          style={{
            //background: "red",
            borderRadius: "0.5rem",
            //paddingTop: "0.5rem",
            boxShadow: "1",
          }}
        >
          <Grid container spacing={1}>
            <Grid item xs={12} className="activity-header">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  //marginLeft: "0.5rem",
                  columnGap: "0.5rem",
                  justifyContent: "space-between",
                  borderBottom: "1px solid #bcaeae",
                  borderTop: "1px solid #d6d4d4",
                  background: "#e2e1e1",
                  padding: "0.7rem",
                }}
              >
                <MuiTooltip title={activity.activityId} placement="top">
                  <Typography sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                    {activity.activityName}
                  </Typography>
                </MuiTooltip>
                <Chip label="00" size="small" color="primary" />
              </div>
            </Grid>

            <Grid item xs={12}>
              <Grid
                container
                spacing={1}
                //sx={{ borderRight: "1px solid #bcaeae" }}
                //sx={{background:"#e0e0e0"}}
              >
                <Grid container xs={12}>
                  <Grid
                    justifyContent="center"
                    alignItems="center"
                    container
                    xs={12}
                    sx={{ background: "#eeeeee" }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        margin: "0.2rem 0",
                        fontWeight: "600",
                      }}
                    >
                      Start Time
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography sx={{ fontSize: "0.75rem", fontWeight: "500" }}>
                      Schedule
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography textAlign="center" sx={{ fontSize: "0.75rem" }}>
                      {formatDateTime(activity.scheduledActivityStartTime)}
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography sx={{ fontSize: "0.75rem", fontWeight: "500" }}>
                      Actual
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography textAlign="center" sx={{ fontSize: "0.75rem" }}>
                      {formatDateTime(activity.actualActivityStartTime)}
                    </Typography>
                  </Grid>
                </Grid>

                <Grid container xs={12}>
                  <Grid
                    justifyContent="center"
                    alignItems="center"
                    container
                    xs={12}
                    sx={{ background: "#eeeeee" }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        margin: "0.2rem 0",
                        fontWeight: "600",
                      }}
                    >
                      Duration
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography sx={{ fontSize: "0.75rem", fontWeight: "500" }}>
                      Benchmark
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography textAlign="center" sx={{ fontSize: "0.75rem" }}>
                      {`${moment
                        .duration(
                          moment(activity.scheduledActivityEndTime).diff(
                            moment(activity.scheduledActivityStartTime)
                          )
                        )
                        .minutes()} MIN`}
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography sx={{ fontSize: "0.75rem", fontWeight: "500" }}>
                      Actual
                      {console.log("Asset Name obj : ", activity)}
                      {console.log("Asset Name : ", activity.assetName)}
                    </Typography>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    xs={6}
                    sx={{ marginBottom: "0.5rem" }}
                  >
                    <Typography textAlign="center" sx={{ fontSize: "0.75rem" }}>
                      {`${moment
                        .duration(
                          moment(activity.actualActivityEndTime).diff(
                            moment(activity.actualActivityStartTime)
                          )
                        )
                        .minutes()} MIN`}
                    </Typography>
                  </Grid>
                </Grid>
                <Grid
                  container
                  direction="column"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                  sx={{ margin: "0.7rem 0" }}
                >
                  <MuiTooltip title="Asset Name" placement="top">
                    <Chip
                      size="small"
                      color="info"
                      label={activity.assetName}
                    />
                  </MuiTooltip>
                </Grid>
                <Grid item xs={6}>
                  <div
                    style={{
                      display: "grid",
                      justifyItems: "center",
                      rowGap: "0.4rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <Avatar
                      label={getInitials(activity.performer)}
                      style={{
                        backgroundColor: "#2196F3",
                        color: "#ffffff",
                      }}
                      shape="circle"
                    />
                    <Typography sx={{ fontSize: "0.65rem" }}>
                      Performer
                    </Typography>
                  </div>
                </Grid>
                <Grid item xs={6}>
                  <div
                    style={{
                      display: "grid",
                      justifyItems: "center",
                      rowGap: "0.4rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <Avatar
                      label={getInitials(activity.approver)}
                      style={{
                        backgroundColor: "#2196F3",
                        color: "#ffffff",
                      }}
                      shape="circle"
                    />
                    <Typography sx={{ fontSize: "0.65rem" }}>
                      Reviewer
                    </Typography>
                  </div>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </div>
      </div>
    );
  };

  const getSeverity = (priority) => {
    switch (priority) {
      case "Critical":
        return "danger";
      case "Normal":
        return "success";
      default:
        return "warning";
    }
  };
  const getpriorityColor = (priority) => {
    switch (priority) {
      case "Critical":
        return "danger";
      case "Normal":
        return "success";
      default:
        return "warning";
    }
  };
  const getSeverityWithIcon = (workStatus) => {
    switch (workStatus) {
      case "Late":
        return "danger";
      case "On-Time":
        return "Success";
      case "Yet-to-Start":
        return "info";
      default:
        return "warning";
    }
  };

  const getAvatarLabel = (email) => {
    if (email === "NA") {
      return "NA";
    }
    const namePart = email?.split("@")[0];
    const initials = namePart
      ?.split(".")
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    return initials;
  };

  const getTooltipText = (currentPerformer) => {
    if (currentPerformer === "NA") {
      return "CurrentPerformer";
    } else {
      return currentPerformer + " (CurrentPerformer)";
    }
  };

  const listItem = (product, index) => {
    const avatarLabel = getAvatarLabel(product.currentPerformer);
    const tooltipText = getTooltipText(product.currentPerformer);

    return (
      <div
        className="col-12"
        key={index}
        style={{
          padding: "0.5rem 0.5rem 0rem 0.5rem",
          boxSizing: "border-box",
        }}
      >
        <div
          className="product-list-item"
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "1em",
            backgroundColor: "#f9f9f9",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div className="product-details">
              <Tooltip target=".tag" position="right" />
              <Tag
                icon="pi pi-check"
                value={
                  <div>
                    {product.jobName} ({product.jobId})
                  </div>
                }
                severity={getSeverity(product.priority)}
                style={{ marginBottom: "0.7em" }}
                className="tag" // Add a class name to target the Tag component
                data-pr-tooltip={product.jobId}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  columnGap: "0.7rem",
                  marginBottom: "0.5rem",
                }}
              >
                <Chip label={product.asset} />
                <Tag
                  rounded
                  value={product.priority === " " ? "NA" : product.priority}
                  severity={getSeverityWithIcon(product.priority)}
                />
              </div>
            </div>
            <div style={{ display: "grid" }}>
              <Tag
                rounded
                value={product.workStatus === " " ? "NA" : product.workStatus}
                severity={getSeverityWithIcon(product.workStatus)}
                style={{ marginBottom: "0.5em" }}
              />
              <Chip label={product.statusMsg} />
            </div>
          </div>
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "12px", marginBottom: "0.5em" }}
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              color="#64b5f6"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "12px" }}
            />
          </div>
        </div>
      </div>
    );
  };
  const gridItem = (product) => {
    const avatarLabel = getAvatarLabel(product?.currentPerformer);
    const tooltipText = getTooltipText(product?.currentPerformer);

    return (
      // <Grid container>
      //   <Grid xs={6}>p</Grid>
      //   <Grid xs={6}>q</Grid>
      // </Grid>
      <div
        className="col-6 p-1"
        key={product.jobId}
        // style={{ padding: "1em", boxSizing: "border-box", width: "50%" }}
      >
        <div
          className="product-grid-item"
          style={{
            border: "1px solid #f0ebeb",
            borderRadius: "8px",
            padding: "0.5em",
            backgroundColor: "white",
          }}
        >
          {/* <div className="product-details">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "grid", justifyItems: "start" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "0.5rem",
                  }}
                >
                  <Avatar
                    label={avatarLabel}
                    style={{
                      backgroundColor: "#2196F3",
                      color: "#ffffff",
                      marginRight: "0.7rem",
                    }}
                    shape="circle"
                    data-pr-tooltip={tooltipText}
                  />

                  <Tooltip target=".tag" position="right" />
                  <Tag
                    rounded
                    value={product.jobName}
                    icon="pi pi-check"
                    severity={getSeverity(product.priority)}
                    className="tag" // Add a class name to target the Tag component
                    tooltip={product.jobName}
                    data-pr-tooltip={product.jobId}
                  />
                </div>
                <Chip label={product.asset} style={{ marginBottom: "0.5em" }} />
                <Tag
                  value={
                    product.currentActivity === " "
                      ? "NA"
                      : product.currentActivity
                  }
                  style={{ marginBottom: "0.5em" }}
                />
              </div>
              <div
                style={{
                  display: "grid",
                  alignContent: "center",
                  marginBottom: "1.52rem",
                }}
              >
                <Tooltip target=".p-avatar" />
                <Tag
                  value={product.workStatus === " " ? "NA" : product.workStatus}
                  severity={getSeverityWithIcon(product.workStatus)}
                  style={{ marginBottom: "0.5em" }}
                />

                <Chip
                  label={product.statusMsg}
                  style={{ marginBottom: "0.5em" }}
                />
              </div>
            </div>
          </div>
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "12px", marginBottom: "0.5em" }} // Set the width to 80%
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              color="#64b5f6"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "12px" }}
            />
          </div> */}
          <br />
          <br />
          <div
            className="new-Card-style"
            style={{
              //border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          >
            <Grid container spacing={1}>
              <Grid
                container
                direction="column"
                justifyContent="center"
                alignItems="center"
                item
                xs={2}
              >
                <Avatar
                  label={avatarLabel}
                  style={{
                    backgroundColor: "#2196F3",
                    color: "#ffffff",
                  }}
                  shape="circle"
                  data-pr-tooltip={tooltipText}
                />
              </Grid>
              <Grid item xs={10}>
                <Grid
                  container
                  sx={{
                    background: "#f5f5f5",
                    borderRadius: "2rem",
                    margin: "0.5rem 0.5rem 0.5rem 0rem",
                    padding: "0.5rem",
                    //boxShadow: "1",
                  }}
                >
                  <Grid
                    container
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    xs={6}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginLeft: "0.5rem",
                        columnGap: "0.5rem",
                      }}
                    >
                      <CircleIcon
                        fontSize="14px"
                        color={getpriorityColor(product.priority)}
                      />
                      <MuiTooltip title={product.jobId} placement="top">
                        <Typography
                          sx={{ fontWeight: "600", fontSize: "0.8rem" }}
                        >
                          {product.jobName}
                        </Typography>
                      </MuiTooltip>
                    </div>
                  </Grid>
                  <Grid item xs={6}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginRight: "0.5rem",
                      }}
                    >
                      <Chip label="00" size="small" color="primary" />
                    </div>
                  </Grid>
                </Grid>
              </Grid>
              {/* <Grid item xs={6}>
                <div
                  style={{
                    background: "#e0e0e0",
                    borderRadius: "0.5rem",
                    padding: "0.5rem",
                    boxShadow: "1",
                  }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginLeft: "0.5rem",
                          columnGap: "0.5rem",
                          justifyContent: "space-between",
                          borderBottom: "1px solid #bcaeae",
                          paddingBottom: "0.5rem",
                        }}
                      >
                        <Typography
                          sx={{ fontWeight: "600", fontSize: "0.8rem" }}
                        >
                          Activity Name
                        </Typography>
                        <Chip label="00" size="small" color="primary" />
                      </div>
                    </Grid>
                    <Divider />
                    <Grid item xs={6}>
                      <Grid
                        container
                        spacing={1}
                        sx={{ borderRight: "1px solid #bcaeae" }}
                      >
                        <Grid container xs={12}>
                          <Grid
                            justifyContent="flex-end"
                            alignItems="center"
                            container
                            xs={12}
                          >
                            <Typography
                              sx={{
                                fontSize: "0.75rem",
                                marginRight: "0.3rem",
                                fontWeight: "600",
                              }}
                            >
                              Start Time
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="center"
                            alignItems="center"
                            xs={6}
                            sx={{ marginBottom: "0.5rem" }}
                          >
                            <Typography
                              sx={{ fontSize: "0.75rem", fontWeight: "600" }}
                            >
                              Schedule
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="center"
                            alignItems="center"
                            xs={6}
                            sx={{ marginBottom: "0.5rem" }}
                          >
                            <Typography
                              textAlign="center"
                              sx={{ fontSize: "0.75rem" }}
                            >
                              00
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="center"
                            alignItems="center"
                            xs={6}
                            sx={{ marginBottom: "0.5rem" }}
                          >
                            <Typography
                              sx={{ fontSize: "0.75rem", fontWeight: "600" }}
                            >
                              Actual
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="center"
                            alignItems="center"
                            xs={6}
                            sx={{ marginBottom: "0.5rem" }}
                          >
                            <Typography
                              textAlign="center"
                              sx={{ fontSize: "0.75rem" }}
                            >
                              00
                            </Typography>
                          </Grid>
                        </Grid>
                        <Grid item xs={6}>
                          <div
                            style={{
                              display: "grid",
                              justifyItems: "center",
                              rowGap: "0.4rem",
                            }}
                          >
                            <Avatar
                              label="AS"
                              style={{
                                backgroundColor: "#2196F3",
                                color: "#ffffff",
                              }}
                              shape="circle"
                            />
                            <Typography sx={{ fontSize: "0.65rem" }}>
                              Performer
                            </Typography>
                          </div>
                        </Grid>
                        <Grid item xs={6}>
                          <div
                            style={{
                              display: "grid",
                              justifyItems: "center",
                              rowGap: "0.4rem",
                            }}
                          >
                            <Avatar
                              label="SS"
                              style={{
                                backgroundColor: "#2196F3",
                                color: "#ffffff",
                              }}
                              shape="circle"
                            />
                            <Typography sx={{ fontSize: "0.65rem" }}>
                              Reviewer
                            </Typography>
                          </div>
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid item xs={6}>
                      <Grid
                        container
                        direction="column"
                        justifyContent="center"
                        alignItems="center"
                        spacing={1}
                        xs={12}
                      >
                        <Grid
                          justifyContent="center"
                          alignItems="center"
                          container
                          xs={12}
                        >
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              marginRight: "0.3rem",
                              fontWeight: "600",
                            }}
                          >
                            Duration
                          </Typography>
                        </Grid>
                        <Grid xs={6} sx={{ marginBottom: "0.5rem" }}>
                          <Typography
                            sx={{ fontSize: "0.75rem", fontWeight: "600" }}
                          >
                            Benchmark
                          </Typography>
                        </Grid>
                        <Grid xs={6} sx={{ marginBottom: "0.5rem" }}>
                          <Typography
                            textAlign="center"
                            sx={{ fontSize: "0.75rem" }}
                          >
                            00
                          </Typography>
                        </Grid>
                        <Grid xs={6} sx={{ marginBottom: "0.5rem" }}>
                          <Typography
                            sx={{ fontSize: "0.75rem", fontWeight: "600" }}
                          >
                            Actual
                          </Typography>
                        </Grid>
                        <Grid
                          container
                          direction="row"
                          justifyContent="center"
                          alignItems="center"
                          xs={6}
                          sx={{ marginBottom: "0.5rem" }}
                        >
                          <Typography
                            textAlign="center"
                            sx={{ fontSize: "0.75rem" }}
                          >
                            00
                          </Typography>
                        </Grid>
                      </Grid>
                      <Grid
                        container
                        direction="row"
                        justifyContent="center"
                        alignItems="center"
                        spacing={1}
                        xs={12}
                      >
                        <Chip color="primary" size="small" label="Asset Name" />
                      </Grid>
                    </Grid>
                  </Grid>
                </div>
              </Grid> */}
              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    //padding: "0.5rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <Carousel
                    value={activityItems}
                    itemTemplate={activityTemplate}
                    numVisible={1}
                    numScroll={1}
                    //circular
                    showIndicators={false}
                    //  showNavigators={false}
                    verticalViewPortHeight="325px"
                    orientation="vertical"
                  />
                </div>
              </Grid>
              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    //padding: "0.5rem",
                    marginTop: "0.5rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <div
                    style={{
                      //background: "red",
                      borderRadius: "0.5rem",
                      //paddingTop: "0.5rem",
                      boxShadow: "1",
                    }}
                  >
                    <Grid container spacing={1}>
                      <Grid item xs={12} className="activity-header">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            marginTop: "1.6rem",
                            columnGap: "0.5rem",
                            justifyContent: "center",
                            borderBottom: "1px solid #bcaeae",
                            borderTop: "1px solid #d6d4d4",
                            background: "#e2e1e1",
                            padding: "0.85rem",
                          }}
                        >
                          <Typography
                            sx={{
                              fontWeight: "600",
                              fontSize: "0.8rem",
                              textAlign: "center",
                            }}
                          >
                            Job Information
                          </Typography>
                        </div>
                      </Grid>

                      <Grid item xs={12}>
                        <Grid
                          container
                          spacing={1}
                          //sx={{ borderRight: "1px solid #bcaeae" }}
                          sx={{ marginTop: "0.3rem" }}
                        >
                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              //sx={{ background: "#eeeeee" }}
                            >
                              <PrimereactDivider
                                className="primereact-chip-style"
                                align="center"
                              >
                                <Chip label="Start Time" size="small" />
                              </PrimereactDivider>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{
                                paddingBottom: "0.5rem",
                                borderRight: "1px solid #e5e7eb",
                              }}
                            >
                              <Typography
                                sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                              >
                                Expected
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{ paddingBottom: "0.5rem" }}
                            >
                              <Typography
                                textAlign="center"
                                sx={{ fontSize: "0.75rem" }}
                              >
                                {formatDateTime(
                                  products[0].scheduledJobEndTime
                                )}
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{
                                paddingBottom: "0.5rem",
                                borderRight: "1px solid #e5e7eb",
                              }}
                            >
                              <Typography
                                sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                              >
                                Actual
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{ marginBottom: "0.5rem" }}
                            >
                              <Typography
                                textAlign="center"
                                sx={{ fontSize: "0.75rem" }}
                              >
                                {formatDateTime(products[0].actualJobStartTime)}
                              </Typography>
                            </Grid>
                          </Grid>

                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              //sx={{ background: "#eeeeee" }}
                            >
                              <PrimereactDivider
                                className="primereact-chip-style"
                                align="center"
                              >
                                <Chip label="Duration" size="small" />
                              </PrimereactDivider>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{
                                paddingBottom: "0.5rem",
                                borderRight: "1px solid #e5e7eb",
                              }}
                            >
                              <Typography
                                sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                              >
                                Expected
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{ paddingBottom: "0.5rem" }}
                            >
                              <Typography
                                textAlign="center"
                                sx={{ fontSize: "0.75rem" }}
                              >
                                {`${moment
                                  .duration(
                                    moment(
                                      products[0].scheduledJobEndTime
                                    ).diff(
                                      moment(products[0].scheduledJobStartTime)
                                    )
                                  )
                                  .minutes()} MIN`}
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{
                                paddingBottom: "0.5rem",
                                borderRight: "1px solid #e5e7eb",
                              }}
                            >
                              <Typography
                                sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                              >
                                Actual
                              </Typography>
                            </Grid>
                            <Grid
                              container
                              direction="row"
                              justifyContent="center"
                              alignItems="center"
                              xs={6}
                              sx={{ marginBottom: "0.5rem" }}
                            >
                              <Typography
                                textAlign="center"
                                sx={{ fontSize: "0.75rem" }}
                              >
                                {`${moment
                                  .duration(
                                    moment(products[0].actualJobEndTime).diff(
                                      moment(products[0].actualJobStartTime)
                                    )
                                  )
                                  .minutes()} MIN`}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Grid>
                      </Grid>
                      <Grid
                        container
                        direction="column"
                        justifyContent="center"
                        alignItems="center"
                        xs={12}
                      >
                        <div
                          style={{
                            position: "relative",
                            width: "135px",
                            height: "135px",
                            marginLeft: "3rem",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: "0",
                              left: "0",
                              zIndex: 2,
                            }}
                          >
                            <Gauge
                              width={135}
                              height={135}
                              innerRadius="90%"
                              value={"90"}
                              startAngle={0}
                              endAngle={180}
                            />
                          </div>
                          <div
                            style={{
                              position: "absolute",
                              top: "27px",
                              left: "15px",
                              zIndex: 2,
                            }}
                          >
                            <Gauge
                              width={85}
                              height={85}
                              innerRadius="90%"
                              value={"30"}
                              startAngle={0}
                              endAngle={180}
                              // sx={{
                              //   "& .MuiGauge-valueText": {
                              //     display: "none",
                              //   },
                              // }}
                            />
                          </div>
                        </div>
                      </Grid>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </Grid>
          </div>
        </div>
      </div>
    );
  };

  const itemTemplate = (product) => {
    if (!product) {
      return;
    }

    //return layout === "list" ? listItem(product) : gridItem(product);

    if (layout === "list") return listItem(product);
    else if (layout === "grid") return gridItem(product);
  };

  return (
    <div className="card">
      <Panel
        style={{ padding: "0" }}
        className="col-12 panelContant"
        header={<div>{header === " " ? "Self Assigned Job" : header}</div>}
        toggleable
      >
        <DataView
          style={{
            borderLeft: "1px solid #ccc",
            borderRight: "1px solid #ccc",
            padding: "0",
          }}
          value={products}
          layout={layout}
          itemTemplate={itemTemplate}
          header={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: "bold" }}></span>

              <DataViewLayoutOptions
                layout={layout}
                onChange={(e) => setLayout(e.value)}
              />
            </div>
          }
        />
      </Panel>
    </div>
  );
}
