import React, { useEffect, useState } from "react";
import { DataView, DataViewLayoutOptions } from "primereact/dataview";
import { Tag } from "primereact/tag";
import Chip from "@mui/material/Chip";
import { Rating } from "primereact/rating";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Avatar as MuiAvatar, useMediaQuery, useTheme } from "@mui/material";
import { Panel } from "primereact/panel";
import { Tooltip } from "primereact/tooltip";
import { Tooltip as MuiTooltip } from "@mui/material";
import { Chip as PrimeChip } from "primereact/chip";
import { Divider, Grid, Typography } from "@mui/material";
import { Divider as PrimereactDivider } from "primereact/divider";
import "primeicons/primeicons.css";
import { PrimeReactProvider } from "primereact/api";
import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Gauge, gaugeClasses } from "@mui/x-charts";
import CircleIcon from "@mui/icons-material/Circle";
import { Carousel } from "primereact/carousel";
import moment from "moment";
import { Badge } from "primereact/badge";
import ScheduleIcon from "@mui/icons-material/Schedule";
import HistoryIcon from "@mui/icons-material/History";
import TimerOffOutlinedIcon from "@mui/icons-material/TimerOffOutlined";
import NotStartedOutlinedIcon from "@mui/icons-material/NotStartedOutlined";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import DangerousIcon from "@mui/icons-material/Dangerous";
import DescriptionIcon from "@mui/icons-material/Description";
import { Dialog } from "primereact/dialog";
import LViewWithProps from "../Logbook/View/LViewWithProps";

export default function CardDataView({ products, header }) {
  // console.log("Json Data Products : ", JSON.stringify(products));
  const [layout, setLayout] = useState("grid");
  const theme = useTheme();
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [displayDialog, setDisplayDialog] = useState(false);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  function formatDateTime(startTime) {
    if (!startTime) {
      return "---";
    }
    // Create a Date object from the ISO string
    const startDate = new Date(startTime);

    // Define formatting options for day, month, and time
    const optionsDate = {
      day: "numeric", // Day of the month
      month: "short", // Short month name
    };

    const optionsTime = {
      hour: "2-digit", // Hour in 12-hour format
      minute: "2-digit", // Minutes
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
  // const formatDateTime = (dateTimeString) => {
  //   if (!dateTimeString) {
  //     return "---";
  //   }
  //   const [datePart, timePart] = dateTimeString?.split("T");
  //   const formattedTimePart = timePart?.split(".")[0];
  //   return `${datePart} ${formattedTimePart}`;
  // };
  const onLogbookClick = (activityId, jobId) => {
    console.log("activityId", activityId);
    console.log("jobId", jobId);
    // setactivityNameClick(false);
    // setLogbookClick(true);
    setSelectedActivity({
      jobId: jobId,
      activityId: activityId,
    });
    setDisplayDialog(true);
  };
  const activityTemplate = (activity) => {
    const scheduledTime = moment(activity.scheduledActivityStartTime);
    const actualTime = activity.actualActivityStartTime
      ? moment(activity.actualActivityStartTime)
      : moment();

    let actActualdDuration = Math.floor(
      (new Date(activity.actualActivityEndTime) -
        new Date(activity.actualActivityStartTime)) /
        (1000 * 60) // Convert milliseconds to minutes
    );

    const actActualWeekendData = checkWeekend(
      activity.scheduledActivityStartTime,
      activity.scheduledActivityEndTime
    );
    console.log("ACT weekendData : ", actActualWeekendData);

    if (activity.weekdays === 6 && actActualWeekendData.hasSunday) {
      actActualdDuration =
        actActualdDuration - actActualWeekendData.sundayCount * 1440;
    }
    if (activity.weekdays === 5) {
      if (actActualWeekendData.hasSunday) {
        actActualdDuration =
          actActualdDuration - actActualWeekendData.sundayCount * 1440;
      }
      if (actActualWeekendData.hasSaturday) {
        actActualdDuration =
          actActualdDuration - actActualWeekendData.saturdayCount * 1440;
      }
    }

    const differenceInMinutes = actualTime.diff(scheduledTime, "minutes");
    let status;
    let differenceMessage;

    if (differenceInMinutes === 0) {
      status = "ontime";
      differenceMessage = "On Time";
    } else if (differenceInMinutes < 0) {
      status = "early";
      const minute = `${Math.abs(differenceInMinutes)}`;
      differenceMessage = formatDuration(minute);
      // differenceMessage = `${Math.abs(differenceInMinutes)} min`;
    } else {
      status = "late";
      const minute = `${Math.abs(differenceInMinutes)}`;
      differenceMessage = formatDuration(minute);
    }

    return (
      <div className="activity-item">
        <div
          style={{
            borderRadius: "0.5rem",
            boxShadow: "1",
          }}
        >
          <Grid container spacing={1}>
            <Grid item xs={12} className="activity-header">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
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
                    {activity.actvityStatus === "Started" ? (
                      <i
                        className="pi pi-spin pi-spinner"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          color: "#ffecb3",
                          background: "#ff8f00",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : activity.actvityStatus === "Completed" ? (
                      <i
                        className="pi pi-check"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          color: "#2e7d32",
                          background: "#c8e6c9",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : new Date(activity?.scheduledActivityStartTime) <
                      new Date() ? (
                      <i
                        className="pi pi-spin pi-cog"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          // color: "#2e7d32",
                          // background: "#c8e6c9",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : (
                      ""
                    )}

                    {/* {activity.actvityStatus} */}
                  </Typography>
                </MuiTooltip>

                <MuiTooltip title={status} placement="top">
                  <Chip
                    label={`${differenceMessage}`}
                    size="small"
                    color={
                      status === "ontime"
                        ? "success"
                        : status === "early"
                        ? "info"
                        : status === "late"
                        ? "error"
                        : "warning"
                    }
                    icon={
                      status === "ontime" ? (
                        <ScheduleIcon />
                      ) : status === "early" ? (
                        <HistoryIcon />
                      ) : status === "late" ? (
                        <TimerOffOutlinedIcon />
                      ) : (
                        <NotStartedOutlinedIcon />
                      )
                    }
                  />
                </MuiTooltip>
              </div>
            </Grid>

            <Grid item xs={12}>
              <Grid container spacing={1}>
                <Grid container xs={12}>
                  <Grid
                    justifyContent="center"
                    alignItems="center"
                    container
                    xs={12}
                    sx={{ background: "#eeeeee", marginBottom: "0.5rem" }}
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
                      {/* {console.log(
                        "Schedule Start ",
                        activity.scheduledActivityStartTime,
                        " Activity Id : ",
                        activity.jobId
                      )} */}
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
                      {/* {console.log(
                        "actual Start ",
                        activity.actualActivityStartTime,
                        " Activity Id : ",
                        activity.jobId
                      )} */}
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
                    sx={{ background: "#eeeeee", marginBottom: "0.5rem" }}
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
                      {/* {console.log("Activti")}
                      {`${moment
                        .duration(
                          moment(activity.scheduledActivityEndTime).diff(
                            moment(activity.scheduledActivityStartTime)
                          )
                        )
                        .minutes()} MIN`} */}
                      {isNaN || activity?.scheduledActivityStartTime === null
                        ? formatDuration(activity?.duration)
                        : "----"}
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
                      {/* {console.log("Asset Name obj : ", activity)}
                      {console.log("Asset Name : ", activity.assetName)} */}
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
                      {/* {console.log(
                        "actualActivityStartTime : ",
                        activity?.actualActivityStartTime,
                        " end  :",
                        activity.actualActivityStartTime
                      )}
                      {console.log(
                        "Diff : ",
                        moment
                          .duration(
                            moment(activity.actualActivityEndTime).diff(
                              moment(activity.actualActivityStartTime)
                            )
                          )
                          .minutes()
                      )} */}
                      {activity.actualActivityEndTime === null
                        ? "----"
                        : formatDuration(actActualdDuration)}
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
                  <div style={{ display: "flex", columnGap: "1rem" }}>
                    <MuiTooltip title="Asset Name" placement="top">
                      <Chip
                        size="small"
                        color="info"
                        label={
                          activity.assetName === null ||
                          activity.assetName === undefined ||
                          activity.assetName === ""
                            ? "NA"
                            : activity.assetName
                        }
                      />
                    </MuiTooltip>

                    {/* <Typography sx={{ fontSize: "0.65rem", color: "#43a047" }}>
                      Performer
                    </Typography> */}

                    {activity.logbook && (
                      // <Chip
                      //   size="small"
                      //   color="info"
                      //   onClick={() =>
                      //     onLogbookClick(activity.activityId, activity.jobId)
                      //   }
                      //   label={
                      //     activity.logbook === null ||
                      //     activity.logbook === undefined ||
                      //     activity.logbook === "" ? (
                      //       "NA"
                      //     ) : (
                      <MuiTooltip title={activity.logbook} placement="top">
                        <DescriptionIcon
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            onLogbookClick(activity.activityId, activity.jobId)
                          }
                        />
                      </MuiTooltip>
                      // )
                      // activity.logbook
                      //   }
                      // />
                    )}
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
                    <MuiTooltip title={activity.performer} placement="top">
                      <MuiAvatar
                        style={{
                          backgroundColor: "#43a047",
                          color: "#ffffff",
                          width: 32,
                          height: 32,
                          fontSize: "1.15rem",
                        }}
                        shape="circle"
                      >
                        {getInitials(activity.performer)}
                      </MuiAvatar>
                    </MuiTooltip>
                    <Typography sx={{ fontSize: "0.65rem", color: "#43a047" }}>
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
                    <MuiTooltip title={activity.approver} placement="top">
                      <MuiAvatar
                        style={{
                          backgroundColor: "#ff1744",
                          color: "#ffffff",
                          width: 32,
                          height: 32,
                          fontSize: "1.15rem",
                        }}
                        shape="circle"
                      >
                        {getInitials(activity.approver)}
                      </MuiAvatar>
                    </MuiTooltip>
                    <Typography sx={{ fontSize: "0.65rem", color: "#ff1744" }}>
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

  const activityTemplateForListView = (activity) => {
    const scheduledTime = moment(activity.scheduledActivityStartTime);

    // Use current date and time if actualActivityStartTime is null
    const actualTime = moment(activity.actualActivityStartTime);

    const differenceInMinutes = actualTime.diff(scheduledTime, "minutes");

    let actActualdDuration = Math.floor(
      (new Date(activity.actualActivityEndTime) -
        new Date(activity.actualActivityStartTime)) /
        (1000 * 60) // Convert milliseconds to minutes
    );

    const actActualWeekendData = checkWeekend(
      activity.scheduledActivityStartTime,
      activity.scheduledActivityEndTime
    );
    console.log("ACT weekendData : ", actActualWeekendData);

    if (activity.weekdays === 6 && actActualWeekendData.hasSunday) {
      actActualdDuration =
        actActualdDuration - actActualWeekendData.sundayCount * 1440;
    }
    if (activity.weekdays === 5) {
      if (actActualWeekendData.hasSunday) {
        actActualdDuration =
          actActualdDuration - actActualWeekendData.sundayCount * 1440;
      }
      if (actActualWeekendData.hasSaturday) {
        actActualdDuration =
          actActualdDuration - actActualWeekendData.saturdayCount * 1440;
      }
    }

    let status;
    let differenceMessage;

    if (differenceInMinutes === 0) {
      status = "ontime";
      differenceMessage = "On Time";
    } else if (differenceInMinutes < 0) {
      status = "early";
      const minutes = Math.abs(differenceInMinutes); // Directly get the absolute difference
      differenceMessage = formatDuration(minutes);
    } else {
      status = "late";
      const minutes = Math.abs(differenceInMinutes); // Directly get the absolute difference
      differenceMessage = formatDuration(minutes);
    }

    return (
      <div className="activity-item">
        <div
          style={{
            borderRadius: "0.5rem",
            boxShadow: "1",
          }}
        >
          <Grid container spacing={1}>
            <Grid item xs={12} className="activity-header">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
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
                    {activity.actvityStatus === "Started" ? (
                      <i
                        className="pi pi-spin pi-spinner"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          color: "#ffecb3",
                          background: "#ff8f00",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : activity.actvityStatus === "Completed" ? (
                      <i
                        className="pi pi-check"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          color: "#2e7d32",
                          background: "#c8e6c9",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : new Date(activity?.scheduledActivityStartTime) <
                      new Date() ? (
                      <i
                        className="pi pi-spin pi-cog"
                        style={{
                          fontSize: "0.8rem",
                          marginLeft: "0.5rem",
                          // color: "#2e7d32",
                          // background: "#c8e6c9",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          fontWeight: 600,
                        }}
                      ></i>
                    ) : (
                      ""
                    )}

                    {/* {activity.actvityStatus} */}
                  </Typography>
                </MuiTooltip>

                <Chip
                  label={`${differenceMessage}`}
                  size="small"
                  color={
                    status === "ontime"
                      ? "success"
                      : status === "early"
                      ? "info"
                      : status === "late"
                      ? "error"
                      : "warning"
                  }
                  icon={
                    status === "ontime" ? (
                      <ScheduleIcon />
                    ) : status === "early" ? (
                      <HistoryIcon />
                    ) : status === "late" ? (
                      <TimerOffOutlinedIcon />
                    ) : (
                      <NotStartedOutlinedIcon />
                    )
                  }
                />
              </div>
            </Grid>

            <Grid item xs={12}>
              <Grid container spacing={1}>
                <Grid container xs={8}>
                  <Grid container xs={12}>
                    <Grid
                      justifyContent="center"
                      alignItems="center"
                      container
                      xs={12}
                      sx={{ background: "#eeeeee", marginBottom: "0.5rem" }}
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
                      <Typography
                        sx={{ fontSize: "0.75rem", fontWeight: "500" }}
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
                      sx={{ background: "#eeeeee", marginBottom: "0.5rem" }}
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
                      <Typography
                        sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                      >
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
                      <Typography
                        textAlign="center"
                        sx={{ fontSize: "0.75rem" }}
                      >
                        {/* {`${moment
                          .duration(
                            moment(activity.scheduledActivityEndTime).diff(
                              moment(activity.scheduledActivityStartTime)
                            )
                          )
                          .minutes()} MIN`} */}
                        {activity.scheduledActivityStartTime === null
                          ? "----"
                          : formatDuration(activity?.duration)}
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
                        sx={{ fontSize: "0.75rem", fontWeight: "500" }}
                      >
                        Actual
                        {/* {console.log("Asset Name obj : ", activity)}
                      {console.log("Asset Name : ", activity.assetName)} */}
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
                        {/* {isNaN ||
                        activity?.actualActivityStartTime ===
                          null    || activity?.actualActivityEndTime ===
                          null(
                            moment
                              .duration(
                                moment(activity.actualActivityEndTime).diff(
                                  moment(activity.actualActivityStartTime)
                                )
                              )
                              .minutes()
                          )
                          ? "----"
                          : `${moment
                              .duration(
                                moment(activity.actualActivityEndTime).diff(
                                  moment(activity.actualActivityStartTime)
                                )
                              )
                              .minutes()} MIN`} */}
                        {/* {console.log(
                          "end time : ",
                          activity.actualActivityEndTime,
                          " activity Id : ",
                          activity.activityName
                        )} */}
                        {activity.actualActivityEndTime === null
                          ? "----"
                          : formatDuration(actActualdDuration)}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid container xs={4}>
                  <Grid
                    container
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    xs={12}
                    sx={{ margin: "0.7rem 0" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyItems: "center",
                        columnGap: "0.5rem",
                      }}
                    >
                      {/* <Typography sx={{ fontSize: "0.65rem",marginBottom:"0.5rem" }}>
                 Asset Name
                    </Typography> */}

                      <MuiTooltip title="Asset Name" placement="top">
                        <Chip
                          size="small"
                          color="info"
                          label={
                            activity.assetName === null ||
                            activity.assetName === undefined ||
                            activity.assetName === ""
                              ? "NA"
                              : activity.assetName
                          }
                        />
                      </MuiTooltip>
                      {activity.logbook && (
                        // <Chip
                        //   size="small"
                        //   color="info"
                        //   onClick={() =>
                        //     onLogbookClick(activity.activityId, activity.jobId)
                        //   }
                        //   label={
                        //     activity.logbook === null ||
                        //     activity.logbook === undefined ||
                        //     activity.logbook === "" ? (
                        //       "NA"
                        //     ) : (
                        <MuiTooltip title={activity.logbook} placement="top">
                          <DescriptionIcon
                            style={{ cursor: "pointer" }}
                            onClick={() =>
                              onLogbookClick(
                                activity.activityId,
                                activity.jobId
                              )
                            }
                          />
                        </MuiTooltip>
                        // )
                        // activity.logbook
                        //   }
                        // />
                      )}
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <div
                      style={{
                        display: "grid",
                        justifyItems: "center",
                        rowGap: "0.4rem",
                        marginBottom: "1rem",
                      }}
                    >
                      <MuiTooltip title={activity.performer} placement="top">
                        <MuiAvatar
                          style={{
                            backgroundColor: "#43a047",
                            color: "#ffffff",
                            width: 32,
                            height: 32,
                            fontSize: "1.15rem",
                          }}
                          shape="circle"
                        >
                          {getInitials(activity.performer)}
                        </MuiAvatar>
                      </MuiTooltip>
                      <Typography
                        sx={{ fontSize: "0.72rem", color: "#43a047" }}
                      >
                        Performer
                      </Typography>
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <div
                      style={{
                        display: "grid",
                        justifyItems: "center",
                        rowGap: "0.4rem",
                        marginBottom: "1rem",
                      }}
                    >
                      <MuiTooltip title={activity.approver} placement="top">
                        <MuiAvatar
                          style={{
                            backgroundColor: "#ff1744",
                            color: "#ffffff",
                            width: 32,
                            height: 32,
                            fontSize: "1.15rem",
                          }}
                          shape="circle"
                        >
                          {getInitials(activity.approver)}
                        </MuiAvatar>
                      </MuiTooltip>
                      <Typography
                        sx={{ fontSize: "0.72rem", color: "#ff1744" }}
                      >
                        Reviewer
                      </Typography>
                    </div>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </div>
      </div>
    );
  };
  function checkWeekend(startDate, endDate) {
    const date = new Date(startDate);
    const date1 = new Date(endDate);
    let hasSaturday = false;
    let hasSunday = false;
    let saturdayCount = 0;
    let sundayCount = 0;

    for (let d = date; d <= date1; d.setDate(d.getDate() + 1)) {
      const day = d.getDay();
      if (day === 6) {
        // Saturday
        hasSaturday = true;
        saturdayCount++;
      }
      if (day === 0) {
        // Sunday
        hasSunday = true;
        sundayCount++;
      }
    }

    return { hasSaturday, hasSunday, saturdayCount, sundayCount };
  }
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
        return "error";
      case "Normal":
        return "success";
      default:
        return "info";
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

    const MS_IN_A_MINUTE = 1000 * 60;

    let scheduledDuration = Math.floor(
      (new Date(product.scheduledJobEndTime) -
        new Date(product.scheduledJobStartTime)) /
        MS_IN_A_MINUTE
    );
    const schedulWeekendData = checkWeekend(
      product.scheduledJobStartTime,
      product.scheduledJobEndTime
    );
    console.log("weekendData : ", schedulWeekendData);

    if (product.weekdays === 6 && schedulWeekendData.hasSunday) {
      scheduledDuration =
        scheduledDuration - schedulWeekendData.sundayCount * 1440;
    }
    if (product.weekdays === 5) {
      if (schedulWeekendData.hasSunday) {
        scheduledDuration =
          scheduledDuration - schedulWeekendData.sundayCount * 1440;
      }
      if (schedulWeekendData.hasSaturday) {
        scheduledDuration =
          scheduledDuration - schedulWeekendData.saturdayCount * 1440;
      }
    }

    let actualDuration = Math.floor(
      (new Date(product.actualJobEndTime) -
        new Date(product.actualJobStartTime)) /
        MS_IN_A_MINUTE
    );
    const actualWeekendData = checkWeekend(
      product.actualJobStartTime,
      product.actualJobEndTime
    );
    if (product.weekdays === 6 && actualWeekendData.hasSunday) {
      actualDuration = actualDuration - actualWeekendData.sundayCount * 1440;
    }
    if (product.weekdays === 5) {
      if (actualWeekendData.hasSunday) {
        actualDuration = actualDuration - actualWeekendData.sundayCount * 1440;
      }
      if (actualWeekendData.hasSaturday) {
        actualDuration =
          actualDuration - actualWeekendData.saturdayCount * 1440;
      }
    }

    // Calculate the difference in duration
    const durationDifference = actualDuration - scheduledDuration;

    console.log("job datetime: ", durationDifference);

    // Determine status based on the difference
    let status = "";
    let differenceMessage = "N";

    if (!isNaN(durationDifference) && product.actualJobEndTime) {
      if (durationDifference === 0) {
        status = "ontime";
        differenceMessage = "on time.";
      } else if (durationDifference < 0) {
        status = "early";
        differenceMessage = `${formatDuration(
          Math.abs(durationDifference)
        )} early.`;
      } else {
        status = "late";
        differenceMessage = `${formatDuration(
          Math.abs(durationDifference)
        )} late.`;
      }
    } else {
      if (product?.jobStatus === "Not Started") {
        status = "Not Started";
        differenceMessage = "Not Started";
      }
      if (product?.jobStatus === "Started") {
        status = "Started";
        differenceMessage = "Started";
      }
      if (product?.jobStatus === "Sent For Approval") {
        status = "Sent For Approval";
        differenceMessage = "Sent For Approval";
      }
      if (product?.jobStatus === "Completed") {
        status = "Completed";
        differenceMessage = "Completed";
      }
      if (product?.jobStatus === "Rejected") {
        status = "Rejected";
        differenceMessage = "Rejected";
      }
    }

    const completedActivityCount = product?.task?.activityList?.filter(
      (activity) => activity.actvityStatus === "Completed"
    ).length;
    const completedPercent = Math.floor(
      (100 * completedActivityCount) / product?.task?.activityList?.length
    );

    const now = new Date();

    // Count the number of activities where scheduledActivityEndTime is less than or equal to the current date and time
    const pastActivitiesCount = product?.task?.activityList?.filter(
      (activity) => new Date(activity.scheduledActivityEndTime) <= now
    ).length;
    const pastActivitiesPercent = Math.floor(
      (100 * pastActivitiesCount) / product?.task?.activityList?.length
    );

    // console.log("completedActivityCount", completedActivityCount);
    // console.log("completedPercent", completedPercent);

    //For List View

    return (
      <div className="col-12 p-1" key={product.jobID}>
        <div
          className="product-grid-item"
          style={{
            border: "1px solid #f0ebeb",
            borderRadius: "8px",
            padding: "0.5em",
            backgroundColor: "white",
          }}
        >
          <div
            className="new-Card-style"
            style={{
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
                {/* <Avatar
                  label={avatarLabel}
                  style={{
                    backgroundColor: "#2196F3",
                    color: "#ffffff",
                  }}
                  shape="circle"
                  data-pr-tooltip={tooltipText}
                /> */}
                <MuiTooltip title={product?.approver} placement="top">
                  <MuiAvatar
                    style={{
                      backgroundColor: "#2196F3",
                      color: "#ffffff",
                      width: 32,
                      height: 32,
                      fontSize: "1.05rem",
                    }}
                    shape="circle"
                  >
                    {getInitials(product?.approver)}
                  </MuiAvatar>
                </MuiTooltip>
              </Grid>
              <Grid item xs={10}>
                <Grid
                  container
                  sx={{
                    background: "#f5f5f5",
                    borderRadius: "2rem",
                    margin: "0.5rem 0.5rem 0.5rem 0rem",
                    padding: "0.5rem",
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
                      <MuiTooltip title={product.jobID} placement="top">
                        <Typography
                          sx={{
                            fontWeight: "600",
                            fontSize: "0.8rem",
                            width: "18rem",
                          }}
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
                      {!isNaN(durationDifference) && (
                        <Chip
                          label={`${differenceMessage}`}
                          size="small"
                          color={
                            status === "ontime"
                              ? "success"
                              : status === "early"
                              ? "info"
                              : status === "late"
                              ? "error"
                              : status === "Not Started"
                              ? "info"
                              : status === "Started"
                              ? "success"
                              : "warning"
                          }
                          icon={
                            status === "ontime" ? (
                              <ScheduleIcon />
                            ) : status === "early" ? (
                              <HistoryIcon />
                            ) : status === "late" ? (
                              <TimerOffOutlinedIcon />
                            ) : status === "Not Started" ? (
                              <NotStartedOutlinedIcon />
                            ) : status === "Started" ? (
                              <PlayCircleOutlineIcon />
                            ) : status === "Rejected" ? (
                              <DangerousIcon />
                            ) : (
                              ""
                            )
                          }
                        />
                      )}
                    </div>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <Carousel
                    value={
                      product.task
                        ? [...product.task.activityList].sort((a, b) => {
                            if (
                              a.actvityStatus === "Started" &&
                              b.actvityStatus !== "Started"
                            ) {
                              return -1;
                            } else if (
                              a.actvityStatus !== "Started" &&
                              b.actvityStatus === "Started"
                            ) {
                              return 1;
                            }
                            return a.sequence - b.sequence; // Sorting by sequence
                          })
                        : []
                    }
                    itemTemplate={activityTemplateForListView}
                    numVisible={1}
                    numScroll={1}
                    // tabIndex={1}
                    // activeIndex={product.task?.activityList.findIndex(
                    //   (activity) => activity.actvityStatus === "Started"
                    // )}
                    showIndicators={false}
                    verticalViewPortHeight="240px"
                    orientation="vertical"
                  />
                </div>
              </Grid>
              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    marginTop: "0.5rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <div
                    style={{
                      borderRadius: "0.5rem",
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

                      <Grid item xs={8}>
                        <Grid
                          container
                          spacing={1}
                          //sx={{ borderRight: "1px solid #bcaeae" }}
                        >
                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              sx={{
                                background: "#eeeeee",
                                marginLeft: "0.5rem",
                                marginBottom: "0.5rem",
                              }}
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
                                {formatDateTime(product.scheduledJobStartTime)}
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
                                {formatDateTime(product.actualJobStartTime)}
                              </Typography>
                            </Grid>
                          </Grid>

                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              sx={{
                                background: "#eeeeee",
                                marginLeft: "0.5rem",
                                marginBottom: "0.5rem",
                              }}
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
                                {isNaN ||
                                product?.scheduledJobStartTime === null
                                  ? formatDuration(scheduledDuration)
                                  : "----"}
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
                                {/* {isNaN(
                                  moment
                                    .duration(
                                      moment(product.actualJobEndTime).diff(
                                        moment(product.actualJobStartTime)
                                      )
                                    )
                                    .minutes()
                                )
                                  ? "----"
                                  : `${moment
                                      .duration(
                                        moment(product.actualJobEndTime).diff(
                                          moment(product.actualJobStartTime)
                                        )
                                      )
                                      .minutes()} MIN`} */}
                                {product.actualJobEndTime === null
                                  ? "----"
                                  : formatDuration(actualDuration)}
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
                        xs={4}
                      >
                        <div
                          style={{
                            position: "relative",
                            width: "150",
                            height: "150",
                            marginLeft: "3rem",
                            marginTop: "0.8rem",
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
                              width={150}
                              height={150}
                              innerRadius="90%"
                              value={pastActivitiesPercent}
                              startAngle={0}
                              endAngle={180}
                              sx={(theme) => ({
                                [`& .${gaugeClasses.valueArc}`]: {
                                  fill: "#ff5722",
                                },
                                "& .MuiGauge-valueText": {
                                  display: "none",
                                },
                              })}
                            />
                          </div>
                          <div
                            style={{
                              position: "absolute",
                              top: "20px",
                              left: "10px",
                              zIndex: 2,
                            }}
                          >
                            <Gauge
                              width={110}
                              height={110}
                              innerRadius="90%"
                              value={completedPercent}
                              startAngle={0}
                              endAngle={180}
                              sx={(theme) => ({
                                [`& .${gaugeClasses.valueArc}`]: {
                                  fill: "#40c4ff",
                                },
                                "& .MuiGauge-valueText": {
                                  display: "none",
                                },
                              })}
                            />
                          </div>
                          <div
                            style={{
                              position: "absolute",
                              top: "66px",
                              left: "0px",
                              zIndex: 2,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                marginBottom: "0.5rem",
                              }}
                            >
                              {completedPercent} vs {pastActivitiesPercent}
                            </Typography>
                          </div>
                        </div>
                        <Typography
                          sx={{ fontSize: "0.75rem", margin: "1.5rem" }}
                        >
                          Actual vs Plan
                        </Typography>
                      </Grid>
                      <Grid sx={{ padding: "0.57rem" }} item xs={12}></Grid>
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
  function formatDuration(minutes) {
    console.log("minutes : ", minutes);
    const days = Math.floor(minutes / 1440); // 1440 minutes in a day
    const hours = Math.floor((minutes % 1440) / 60); // 60 minutes in an hour
    const mins = minutes % 60;

    return `${days > 0 ? `${days}d ` : ""}${
      hours > 0 ? `${hours}h ` : ""
    }${mins}m`;
  }
  const gridItem = (product) => {
    let scheduledDuration = Math.floor(
      (new Date(product.scheduledJobEndTime) -
        new Date(product.scheduledJobStartTime)) /
        (1000 * 60) // Convert milliseconds to minutes
    );

    const schedulWeekendData = checkWeekend(
      product.scheduledJobStartTime,
      product.scheduledJobEndTime
    );
    if (product.weekdays === 6 && schedulWeekendData.hasSunday) {
      scheduledDuration =
        scheduledDuration - schedulWeekendData.sundayCount * 1440;
    }
    if (product.weekdays === 5) {
      if (schedulWeekendData.hasSunday) {
        scheduledDuration =
          scheduledDuration - schedulWeekendData.sundayCount * 1440;
      }
      if (schedulWeekendData.hasSaturday) {
        scheduledDuration =
          scheduledDuration - schedulWeekendData.saturdayCount * 1440;
      }
    }

    let actualDuration = Math.floor(
      (new Date(product.actualJobEndTime) -
        new Date(product.actualJobStartTime)) /
        (1000 * 60) // Convert milliseconds to minutes
    );

    const actualWeekendData = checkWeekend(
      product.actualJobStartTime,
      product.actualJobEndTime
    );
    if (product.weekdays === 6 && actualWeekendData.hasSunday) {
      actualDuration = actualDuration - actualWeekendData.sundayCount * 1440;
    }
    if (product.weekdays === 5) {
      if (actualWeekendData.hasSunday) {
        actualDuration = actualDuration - actualWeekendData.sundayCount * 1440;
      }
      if (actualWeekendData.hasSaturday) {
        actualDuration =
          actualDuration - actualWeekendData.saturdayCount * 1440;
      }
    }

    // Calculate the difference in duration
    const durationDifference = actualDuration - scheduledDuration;

    // Determine status based on the difference
    let status = "";
    let differenceMessage = "";
    if (!isNaN(durationDifference) && product.actualJobEndTime) {
      if (durationDifference === 0) {
        status = "ontime";
        differenceMessage = "on time.";
      } else if (durationDifference < 0) {
        status = "early";
        const minute = `${Math.abs(durationDifference)}`;
        differenceMessage = formatDuration(minute);
      } else {
        status = "late";
        const minute = `${Math.abs(durationDifference)}`;
        differenceMessage = formatDuration(minute);
      }
    } else {
      if (product?.jobStatus === "Not Started") {
        status = "Not Started";
        differenceMessage = "Not Started";
      }
      if (product?.jobStatus === "Started") {
        status = "Started";
        differenceMessage = "Started";
      }
      if (product?.jobStatus === "Sent For Approval") {
        status = "Sent For Approval";
        differenceMessage = "Sent For Approval";
      }
      if (product?.jobStatus === "Completed") {
        status = "Completed";
        differenceMessage = "Completed";
      }
      if (product?.jobStatus === "Rejected") {
        status = "Rejected";
        differenceMessage = "Rejected";
      }
    }

    const completedActivityCount = product?.task?.activityList?.filter(
      (activity) => activity.actvityStatus === "Completed"
    ).length;
    const completedPercent = Math.floor(
      (100 * completedActivityCount) / product?.task?.activityList?.length
    );

    const now = new Date();

    // Count the number of activities where scheduledActivityEndTime is less than or equal to the current date and time
    const pastActivitiesCount = product?.task?.activityList?.filter(
      (activity) => new Date(activity.scheduledActivityEndTime) <= now
    ).length;
    const pastActivitiesPercent = Math.floor(
      (100 * pastActivitiesCount) / product?.task?.activityList?.length
    );

    // console.log("completedActivityCount", completedActivityCount);
    // console.log("completedPercent", completedPercent);

    const avatarLabel = getAvatarLabel(product?.approver);
    const tooltipText = getTooltipText(product?.approver);

    return (
      <div
        className="xl:col-6 lg:col-6 md:col-6 sm:col-12 p-1"
        key={product.jobID}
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
                    data-pr-tooltip={product.jobID}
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

          <div
            className="new-Card-style"
            style={{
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
                {/* <Avatar
                  label={avatarLabel}
                  style={{
                    backgroundColor: "red",
                    color: "#ffffff",
                  }}
                  shape="circle"
                  data-pr-tooltip={tooltipText}
                /> */}
                <MuiTooltip title={product?.approver} placement="top">
                  <MuiAvatar
                    style={{
                      backgroundColor: "#2196F3",
                      color: "#ffffff",
                      width: 32,
                      height: 32,
                      fontSize: "1.05rem",
                    }}
                    shape="circle"
                  >
                    {getInitials(product?.approver)}
                  </MuiAvatar>
                </MuiTooltip>
              </Grid>
              <Grid item xs={10}>
                <Grid
                  container
                  sx={{
                    background: "#f5f5f5",
                    borderRadius: "2rem",
                    margin: "0.5rem 0.5rem 0.5rem 0rem",
                    padding: "0.5rem",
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
                      <MuiTooltip title={product.jobID} placement="top">
                        <Typography
                          sx={{
                            fontWeight: "600",
                            fontSize: "0.8rem",
                            width: "18rem",
                          }}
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
                      {
                        <MuiTooltip title={product.jobStatus} placement="top">
                          <Chip
                            label={`${differenceMessage}`}
                            size="small"
                            color={
                              status === "ontime"
                                ? "success"
                                : status === "early"
                                ? "info"
                                : status === "late"
                                ? "error"
                                : status === "Not Started"
                                ? "info"
                                : status === "Started"
                                ? "success"
                                : "warning"
                            }
                            icon={
                              status === "ontime" ? (
                                <ScheduleIcon />
                              ) : status === "early" ? (
                                <HistoryIcon />
                              ) : status === "late" ? (
                                <TimerOffOutlinedIcon />
                              ) : status === "Not Started" ? (
                                <NotStartedOutlinedIcon />
                              ) : status === "Started" ? (
                                <PlayCircleOutlineIcon />
                              ) : status === "Rejected" ? (
                                <DangerousIcon />
                              ) : (
                                ""
                              )
                            }
                          />
                        </MuiTooltip>
                      }
                    </div>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <Carousel
                    value={
                      product.task
                        ? [...product.task.activityList].sort((a, b) => {
                            if (
                              a.actvityStatus === "Started" &&
                              b.actvityStatus !== "Started"
                            ) {
                              return -1;
                            } else if (
                              a.actvityStatus !== "Started" &&
                              b.actvityStatus === "Started"
                            ) {
                              return 1;
                            }
                            return a.sequence - b.sequence; // Sorting by sequence
                          })
                        : []
                    }
                    itemTemplate={activityTemplate}
                    numVisible={1}
                    numScroll={1}
                    // tabIndex={1}
                    // activeIndex={product.task?.activityList.findIndex(
                    //   (activity) => activity.actvityStatus === "Started"
                    // )}
                    showIndicators={false}
                    verticalViewPortHeight="345px"
                    orientation="vertical"
                  />
                </div>
              </Grid>
              <Grid item xs={6}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "0.5rem",
                    marginTop: "0.4rem",
                    boxShadow:
                      "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  <div
                    style={{
                      borderRadius: "0.5rem",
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
                        >
                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              sx={{
                                background: "#eeeeee",
                                marginLeft: "0.5rem",
                                marginBottom: "0.5rem",
                              }}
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
                                {formatDateTime(product.scheduledJobStartTime)}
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
                                {formatDateTime(product.actualJobStartTime)}
                              </Typography>
                            </Grid>
                          </Grid>

                          <Grid container xs={12}>
                            <Grid
                              justifyContent="center"
                              alignItems="center"
                              container
                              xs={12}
                              sx={{
                                background: "#eeeeee",
                                marginLeft: "0.5rem",
                                marginBottom: "0.5rem",
                              }}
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
                                {/* {`${moment
                                  .duration(
                                    moment(product.scheduledJobEndTime).diff(
                                      moment(product.scheduledJobStartTime)
                                    )
                                  )
                                  .minutes()} MIN`} */}
                                {product.scheduledJobStartTime === null
                                  ? "----"
                                  : formatDuration(scheduledDuration)}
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
                                {product.actualJobEndTime === null
                                  ? "----"
                                  : formatDuration(actualDuration)}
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
                            width: isMobile ? "85px" : "122px",
                            height: isMobile ? "85px" : "122px",
                            marginLeft: "3rem",
                            marginTop: "0.2rem",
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
                              width={isMobile ? 80 : 122}
                              height={isMobile ? 80 : 122}
                              innerRadius="90%"
                              value={pastActivitiesPercent}
                              startAngle={0}
                              endAngle={180}
                              sx={(theme) => ({
                                [`& .${gaugeClasses.valueArc}`]: {
                                  fill: "#ff5722",
                                },
                                "& .MuiGauge-valueText": {
                                  display: "none",
                                },
                              })}
                            />
                          </div>
                          <div
                            style={{
                              position: "absolute",
                              top: isMobile ? "13px" : "19px",
                              left: isMobile ? "7px" : "10px",
                              zIndex: 2,
                            }}
                          >
                            <Gauge
                              width={isMobile ? 55 : 85}
                              height={isMobile ? 55 : 85}
                              innerRadius="90%"
                              value={completedPercent}
                              startAngle={0}
                              endAngle={180}
                              sx={(theme) => ({
                                [`& .${gaugeClasses.valueArc}`]: {
                                  fill: "#40c4ff",
                                },
                                "& .MuiGauge-valueText": {
                                  display: "none",
                                },
                              })}
                            />
                          </div>
                          <div
                            style={{
                              position: "absolute",
                              top: isMobile ? "34px" : "54px",
                              left: isMobile ? "-10px" : "0px",
                              zIndex: 2,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "0.7rem",
                                marginBottom: "0.5rem",
                              }}
                            >
                              {completedPercent} vs {pastActivitiesPercent}
                            </Typography>
                          </div>
                        </div>
                        <Typography
                          sx={{ fontSize: "0.75rem", margin: "0.52rem 0" }}
                        >
                          Actual vs Plan
                        </Typography>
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
              <>
                <div className="card flex flex-wrap gap-2 ml-1">
                  <Chip
                    label="Low"
                    color="info"
                    variant="outlined"
                    size="small"
                    icon=<CircleIcon />
                  />
                  <Chip
                    label="Normal"
                    color="success"
                    variant="outlined"
                    size="small"
                    icon=<CircleIcon />
                  />
                  <Chip
                    label="Critical"
                    color="error"
                    variant="outlined"
                    size="small"
                    icon=<CircleIcon />
                  />
                </div>
              </>

              {isMobile ? (
                <>
                  <div className="flex justify-content-end">
                    <i
                      className="pi pi-th-large"
                      style={{
                        fontSize: "1rem",
                        marginRight: "1rem",
                        background: "#0288d1",
                        padding: "0.3rem",
                        color: "white",
                        borderRadius: "5px",
                      }}
                    ></i>
                  </div>
                </>
              ) : (
                <DataViewLayoutOptions
                  layout={layout}
                  onChange={(e) => setLayout(e.value)}
                />
              )}
            </div>
          }
        />
      </Panel>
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
          <LViewWithProps
            jobId={selectedActivity?.jobId}
            activityId={selectedActivity?.activityId}
          ></LViewWithProps>
        </div>
      </Dialog>
    </div>
  );
}
