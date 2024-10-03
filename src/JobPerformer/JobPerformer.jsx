import {
  Avatar,
  Badge,
  Box,
  Button,
  ButtonGroup,
  Chip,
  Container,
  Fab,
  Grid,
  IconButton,
  Paper,
  Stack,
  Switch,
  Tab,
  Tooltip,
  Typography,
  styled,
  tooltipClasses,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import React, { useEffect, useRef, useState } from "react";
import { blue, deepOrange, green, orange, red } from "@mui/material/colors";
import { formatDate } from "@fullcalendar/core";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import AcitivityDetailTable from "./AcitivityDetailTable";
import JobDetails from "./JobDetails";
import axios from "axios";
import {
  fetchJobs,
  getLast10JobDetails,
  getPerformerStats,
  updateEnforcedActivitiesDetails,
} from "./JobPerformerAPI";
import {
  getUserDetailsByUserID,
  getAllGroupDetails,
} from "../UserModuleUpdated/UsermoduleApi";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import Stats from "./Stats";
import { fetchAllotedPagesByUserId } from "../CommonAPI";
import { useLocation, useNavigate } from "react-router-dom";
import ViewComfyIcon from "@mui/icons-material/ViewComfy";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import TableChartIcon from "@mui/icons-material/TableChart";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import dayjs from "dayjs";
import { getCurrentUser } from "../UserModuleUpdated/helper";
import CustomDialog from "../components/CustomDialog/CustomDialog";
import { geAllJobsByTenant } from "../JobAssign/JobAssignAPI";
import { OverlayPanel } from 'primereact/overlaypanel'

const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center",
  color: theme.palette.text.secondary,
}));

const BootstrapTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
    fontSize: theme.typography.pxToRem(16),
  },
}));
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start", // Align items at the top
    height: "100%", // Ensure container takes full height of Paper
    width: "100%",
  },
};
const JobPerformer = () => {
  const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
  const REACT_APP_USERID = process.env.REACT_APP_USERID;

  const currentPathName = useLocation().pathname;
  const navigate = useNavigate();
  //State to hold
  const [showCalendar, setshowCalendar] = useState(true);
  const [tabvalue, setTabvalue] = useState("2");
  const [currentActivityDetails, setCurrentActivityDetails] = useState([]);
  const [pendingActivityDetails, setPendingActivityDetails] = useState([]);
  const [upcomingActivityDetails, setUpcomingActivityDetails] = useState([]);
  const [enforcedActivityDetails, setEnforcedActivityDetails] = useState([]);
  const [allActivityDetails, setAllActivityDetails] = useState([]);
  const [upcomingActivityCount, setUpcomingActivityCount] = useState(0);
  const [approvedActivityCount, setApprovedActivityCount] = useState(0);
  const [rejectedActivityCount, setRejectedActivityCount] = useState(0);
  const [criticalCount, setCriticalCount] = useState(0);
  const [normalCount, setNormalCount] = useState(0);
  const [minorCount, setMinorCount] = useState(0);
  const [jobData, setJobData] = useState(null);
  const [calenderData, setCalenderData] = useState([]);
  const [dateBasedRows, setDateBasedRows] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filter, setFilter] = useState("");
  const [showpipispinner, setShowpipispinner] = useState(true);
  const [isDisabledButton, setDisabledButton] = useState([]);
  const [uploadFileDisabled, setUploadFileDisabled] = useState([]);
  const [tableType, setTableType] = useState("Individual");
  const [statsModal, setStatsModal] = useState(false);
  const [customDialogVisibility, setCustomDialogVisibility] = useState(false);
  const [customDialogContent, setCustomDialogContent] = useState("");
  const [customDialogHeader, setCustomDialogHeader] = useState("");
  //State to call use effect on change
  const [renderTrigger, setRenderTrigger] = useState(0);

  //State to show stats
  const [stats, setStats] = useState(null);

  //State to set badge values for performer,group and department type
  const [badgeValue, setBadgeValue] = useState({
    individualbadgeValue: 0,
    groupbadgeValue: 0,
    departmentbadgeValue: 0,
  });

  //State to set last 10 job details
  const [jobDetails, setJobDetails] = useState(null);
  const [showLast10Jobs, setShowLast10Jobs] = useState(false);

  //Overlay panel to give info about current, upcoming, pending and enforced activities
  const op=useRef(null)
  //const performer='ashok.singh@greenwave.co.in'
  const user = sessionStorage.getItem(REACT_APP_USERID);
  const performer = decryptTokenId(user);
  // const tenantid=sessionStorage.getItem("tenantId")
  const setInitialStates = () => {
    //setshowCalendar(true);
    //setTabvalue("1");
    setCurrentActivityDetails([]);
    setPendingActivityDetails([]);
    setUpcomingActivityDetails([]);
    setUpcomingActivityCount(0);
    setApprovedActivityCount(0);
    setRejectedActivityCount(0);
    setCriticalCount(0);
    setNormalCount(0);
    setMinorCount(0);
    setJobData(null);
    setCalenderData([]);
  };
  const convertToDate = (date) => {
    const scheduledDateParts = date.split(/[T\-:]/);
    const scheduledDate = new Date(
      scheduledDateParts[0], // Year
      scheduledDateParts[1] - 1, // Month (months are zero-based in JavaScript)
      scheduledDateParts[2], // Day
      scheduledDateParts[3], // Hour
      scheduledDateParts[4], // Minute
      scheduledDateParts[5].split(".")[0] // Second (remove milliseconds)
    );
    return scheduledDate;
  };
  const handleDateClick = (obj) => {
    let match = calenderData.find((dateObj) => {
      // Compare the date strings to find a match
      return dateObj.date === obj?.dateStr;
    });
    if (!match)
      match = calenderData.find((dateObj) => {
        // Compare the date strings to find a match

        return dateObj.date === obj;
      });
    if (!match) {
      setDateBasedRows([]);
      setshowCalendar(true);
      setSelectedDate(null);
    }

    if (match) {
      let matchingObjects = allActivityDetails.filter((activity) => {
        const scheduledStartDateTime =
          activity.scheduledStartTime.split(",")[0];
        const scheduledStartDate = scheduledStartDateTime.split("-");

        // Extract the date components for comparison
        const matchDate = new Date(match.date);

        // Check if the date components match
        const yearMatches =
          Number(scheduledStartDate[2]) === matchDate.getFullYear();
        const monthMatches =
          Number(scheduledStartDate[1]) === matchDate.getMonth() + 1;
        const dayMatches =
          Number(scheduledStartDate[0]) === matchDate.getDate();

        return yearMatches && monthMatches && dayMatches;
      });

      obj?.dateStr ? setSelectedDate(obj.dateStr) : setSelectedDate(obj);

      setDateBasedRows(matchingObjects);
      setshowCalendar(false);
    }
  };
  const handleCalendarEventClick = (inf) => {
    setTableType(
      inf.event.extendedProps.performerType === "Performer"
        ? "Individual"
        : inf.event.extendedProps.performerType
    );
    inf.event.extendedProps.performerType === undefined ||
    inf.event.extendedProps.performerType === null
      ? handleDateClick(inf.event.start)
      : handleDateClick(inf.event.extendedProps.date);
  };
  const handleSetDateBasedRows = (allActivityDetails) => {
    if (
      selectedDate === null ||
      selectedDate === undefined ||
      selectedDate === ""
    ) {
      return;
    }
    let matchingObjects = allActivityDetails.filter((activity) => {
      const scheduledStartDateTime = activity.scheduledStartTime.split(",")[0];
      const scheduledStartDate = scheduledStartDateTime.split("-");

      // Check if the date components match
      const yearMatches =
        Number(scheduledStartDate[2]) === Number(selectedDate.split("-")[0]);
      const monthMatches =
        Number(scheduledStartDate[1]) === Number(selectedDate.split("-")[1]);
      const dayMatches =
        Number(scheduledStartDate[0]) === Number(selectedDate.split("-")[2]);

      return yearMatches && monthMatches && dayMatches;
    });
    if (matchingObjects) {
      setDateBasedRows(matchingObjects);
    }
  };

  const fetchData = async () => {
    try {
      const allJobDetailsTenant = await geAllJobsByTenant();
      const loggedInUser = getCurrentUser();
      const responsedata = await getUserDetailsByUserID(loggedInUser);

      const responseUserGroupName = responsedata.group;

      let groups = "";
      responseUserGroupName.forEach((group) => {
        groups += group.groupName + ","; // Concatenate group names with a comma
      });
      // let groups = responseUserGroupName?.data;
      let userlist = performer?.concat(
        ",",

        groups
      );
      await updateEnforcedActivitiesDetails();
      const response = await fetchJobs(userlist);

      let data = response.data;
      setJobData(data);
      const responsejobs = await getLast10JobDetails(userlist);
      setJobDetails(responsejobs);
      const responseStats = await getPerformerStats(userlist);
      setStats(responseStats);
      function getFormattedDateTime(currentDate) {
        var options = {
          //timeZone: 'Asia/Kolkata',
          hour12: false, // Use 24-hour format
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        };

        if (currentDate === undefined) return null;
        let date = new Date(currentDate);
        return date.toLocaleString("en-IN", options).replace(/\//g, "-");
      }

      // function getFormattedDateTime(startTime) {
      //   if (!startTime) {
      //     return "---";
      //   }
      //   // Create a Date object from the ISO string
      //   const startDate = new Date(startTime);

      //   // Define formatting options for day, month, and time
      //   const optionsDate = {
      //     day: "numeric", // Day of the month
      //     month: "short", // Short month name
      //   };

      //   const optionsTime = {
      //     hour: "2-digit", // Hour in 12-hour format
      //     minute: "2-digit", // Minutes
      //   };

      //   // Helper function to get short year
      //   const getShortYear = (date) => date.getFullYear().toString().slice(-2);

      //   // Format the date and time
      //   const formattedDate = `${startDate.getDate()} ${new Intl.DateTimeFormat(
      //     "en-US",
      //     { month: "short" }
      //   ).format(startDate)} ${getShortYear(startDate)}`;
      //   const formattedTime = new Intl.DateTimeFormat("en-US", optionsTime).format(
      //     startDate
      //   );

      //   return `${formattedDate}, ${formattedTime}`;
      // }

      function getFormattedDate(currentDate) {
        var options = {
          timeZone: "Asia/Kolkata",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        };
        let date = new Date(currentDate);
        return date
          .toLocaleString("en-IN", options)
          .split("/")
          .reverse()
          .join("-");
      }

      let upcomingActivity = [];
      let pendingActivity = [];
      let currentActivity = [];
      let allActivities = [];
      let enforcedActivity = [];
      let calenderDetails = [];
      let approvedCount = 0;
      let rejectedCount = 0;
      let upcomingCount = 0;
      let majorActivityCount = 0;
      let minorActivityCount = 0;
      let criticalActivityCount = 0;
      data.forEach((item) => {
        const jobname = item.jobName;
        const jobid = item.jobID;
        item.task.activityList.forEach((activity) => {
          const activityName = activity.activityName;
          const logbook = activity.logbook;
          const scheduledStartTime = activity.scheduledActivityStartTime;
          const scheduledEndTime = activity.scheduledActivityEndTime;

          const activityActualstart = activity.actualActivityStartTime;
          const activityActualend = activity.actualActivityEndTime;
          const activityId = activity.activityId;
          const activityStatus = activity.actvityStatus;
          const priority = item.priority;
          const currentJob = allJobDetailsTenant.find(
            (job) => job.jobID === jobid
          );
          const previousActivityList =
            activity?.sequence > 1
              ? currentJob?.task?.activityList?.filter(
                  (act) => act?.sequence === activity.sequence - 1
                )
              : [];
              let expectedStartTime = null;

              expectedStartTime = previousActivityList.reduce((maxTime, act) => {
                  const endTime = new Date(act.actualActivityEndTime);
                  return maxTime === null || endTime > maxTime ? endTime : maxTime;
              }, null);
              expectedStartTime= expectedStartTime && new Date(expectedStartTime.getTime() + activity.buffer*60000);
              getFormattedDateTime(scheduledStartTime);
          const jobDetail = {
            jobname: jobname,
            jobid: jobid,
            scheduledStartTime: getFormattedDateTime(scheduledStartTime),
            scheduledEndTime: getFormattedDateTime(scheduledEndTime),
            activityName: activityName,
            approver: item.approver,
            activityId: activityId,
            performerType: activity.performerType,
            logbook: logbook,
            remarks: activity.remarks,
            activityStatus: activityStatus,
            activityActualstart: activityActualstart,
            activityActualend: activityActualend,
            //Datetimes to display in ui
            scheduledStart: dayjs(scheduledStartTime).format("lll"),
            scheduledEnd: dayjs(scheduledEndTime).format("lll"),
            activitystart:
              activityActualstart !== null
                ? dayjs(activityActualstart).format("lll")
                : "-",
            activityend:
              activityActualend !== null
                ? dayjs(activityActualend).format("lll")
                : "-",
            actFile: activity.actFile,
            performer: activity.performer,
            attachmentData: activity.activityFileData,
            enforce: activity.enforce,
            expectedStartTimeForBuffer:expectedStartTime,
            durationToStart:expectedStartTime?.getTime()>new Date().getTime() ? Math.floor((expectedStartTime?.getTime()-new Date().getTime())/1000):0
                      
          };
          allActivities = [...allActivities, jobDetail];
          setAllActivityDetails(allActivities);

          const currentDate = new Date();

          const scheduledStart = new Date(scheduledStartTime);

          const twelveHoursAgo = new Date(
            currentDate.getTime() - 12 * 60 * 60 * 1000
          ); // Subtract 12 hours from the current date

          if (
            scheduledStart.getTime() < twelveHoursAgo.getTime() //&&
            //(activityActualstart === null || activityActualend === null)
          ) {
            pendingActivity = [...pendingActivity, jobDetail];
          }
          const twelveHoursLater = new Date(
            currentDate.getTime() + 12 * 60 * 60 * 1000
          ); // Add 12 hours to the current date
          if (
            scheduledStart.getTime() >= twelveHoursAgo.getTime() &&
            scheduledStart.getTime() < twelveHoursLater.getTime()
          ) {
            currentActivity = [...currentActivity, jobDetail];
          }
          calenderDetails = [
            ...calenderDetails,
            {
              title: activityName,

              extendedProps: {
                performerType: activity.performerType,
                jobname: jobname,
                activityname: activityName,
                date: getFormattedDate(
                  activity.scheduledActivityStartTime
                ).toString(),
              },
              date: getFormattedDate(
                activity.scheduledActivityStartTime
              ).toString(),
              color:
                activityStatus === "Not Started"
                  ? "blue"
                  : activityStatus === "Started" ||
                    activityStatus === "Sent For Approval"
                  ? "green"
                  : activityStatus === "Completed"
                  ? "green"
                  : "red",
            },
          ];
          if (activity.enforce === true && activityStatus === "Started")
            enforcedActivity = [...enforcedActivity, jobDetail];
          if (scheduledStart > twelveHoursLater) {
            upcomingActivity = [...upcomingActivity, jobDetail];
            const sevenDaysDate =
              currentDate.getTime() + 7 * 24 * 60 * 60 * 1000;
            if (scheduledStart.getTime() <= sevenDaysDate) {
              upcomingCount = upcomingCount + 1;
            }
          }
          if (activityStatus === "Completed") approvedCount = approvedCount + 1;
          if (activityStatus === "Rejected") rejectedCount = rejectedCount + 1;

          if (priority === "Critical")
            criticalActivityCount = criticalActivityCount + 1;

          if (priority === "Major") majorActivityCount = majorActivityCount + 1;
          if (priority === "Minor") minorActivityCount = minorActivityCount + 1;
        });
      });
      if (calenderDetails.length === 0) {
        setDateBasedRows([]);
        setshowCalendar(true);
        setSelectedDate(null);
      }
      setUpcomingActivityDetails(upcomingActivity);
      setCurrentActivityDetails(currentActivity);
      setPendingActivityDetails(pendingActivity);
      setCalenderData(calenderDetails);
      setCriticalCount(criticalActivityCount);
      setMinorCount(minorActivityCount);
      setNormalCount(majorActivityCount);
      setApprovedActivityCount(approvedCount);
      setRejectedActivityCount(rejectedCount);
      setUpcomingActivityCount(upcomingCount);
      setEnforcedActivityDetails(enforcedActivity);
      handleSetDateBasedRows(allActivities);
      //changed
    } catch (error) {
      console.error(error);
    }
  };

  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration();
    await fetchData();
    setShowpipispinner(false);
  };
  useEffect(() => {
    fetchAllotedPages();

    handleUseeffectFunctions();
  }, []);
  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages.includes(currentPathName)) navigate("/restricted");
  };
  useEffect(() => {
    handleCallUseEffectOnValueChange();
  }, [renderTrigger]);
  const handleCallUseEffectOnValueChange = async () => {
    setDisabledButton([]);
    setUploadFileDisabled([]);

    await handleUseeffectFunctions();
  };
  useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 3000);

    return () => clearInterval(interval);
  }, [jobData]);

  //setInterval(()=>{
  // setInitialStates()
  //},10000)

  return (
    <div>
      <Grid container>
        <Grid item xs={12}>
          <Container maxWidth="lg">
            <Grid container spacing={1} mt={3}>
              <Grid item xs={12}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      // alignItems: "center",
                    }}
                  >
                    {!showCalendar && (
                      <Chip label={<>Jobs To Perform {selectedDate}</>} />
                    )}
                    {showCalendar && <Chip label="Calendar View" />}
                    <Box
                      className="tooltipbox"
                      sx={{ display: "flex", flexDirection: "column" }}
                    >
                      {/* <BootstrapTooltip
                        title="Calendar View On/Off"
                        placement="top"
                      >
                        <Switch
                          color="primary"
                          checked={showCalendar}
                          onChange={(event) => {
                            setshowCalendar(event.target.checked);
                            if (event.target.checked === true) {
                              setDateBasedRows([]);
                              setSelectedDate(null);
                            }
                          }}
                          inputProps={{ "aria-label": "controlled" }}
                        />
                      </BootstrapTooltip> */}

                      <Tooltip title="Calendar View On/Off" placement="top">
                        <IconButton
                          color="primary"
                          onClick={() => {
                            const newValue = !showCalendar;
                            setshowCalendar(newValue);
                            if (newValue === true) {
                              setDateBasedRows([]);
                              setSelectedDate(null);
                            }
                          }}
                          aria-label="toggle calendar/table view"
                        >
                          {showCalendar ? (
                            <TableChartIcon />
                          ) : (
                            <CalendarMonthIcon />
                          )}
                        </IconButton>
                      </Tooltip>
                    </Box>
                    {/* {showCalendar && (
                      <> */}
                    {/* <Button
                      component="label"
                      variant="contained"
                      color="warning"
                      onClick={() => setStatsModal(true)}
                    >
                      View Stats
                    </Button> */}

                    <Fab
                      size="medium"
                      color="primary"
                      variant="extended"
                      sx={{
                        position: "fixed",
                        right: "3%",
                        bottom: "8%",
                      }}
                      onClick={() => {
                        setStatsModal(true);
                      }}
                    >
                      <ViewComfyIcon sx={{ mr: 1 }} />
                      View Stats
                    </Fab>

                    {/* <Button
                      component="label"
                      variant="contained"
                      color="secondary"
                      onClick={() => setShowLast10Jobs(true)}
                    >
                      View Jobs
                    </Button> */}
                    {/* </>
                    )} */}
                  </Box>
                </PaddedPaper>
              </Grid>
              <Grid item xs={12}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Box sx={{ width: "100%", typography: "body1" }}>
                    {showCalendar ? (
                      <Box>
                        <FullCalendar
                          themeSystem="bootstrap5"
                          eventBackgroundColor="red"
                          eventContent={(inf) => (
                            <Tooltip
                              title={inf.event.extendedProps.activityname}
                            >
                              {inf.event.extendedProps.jobname}
                            </Tooltip>
                          )}
                          height="68vh"
                          plugins={[
                            dayGridPlugin,
                            timeGridPlugin,
                            interactionPlugin,
                            listPlugin,
                          ]}
                          headerToolbar={{
                            left: "prev,next today",
                            center: "title",
                            right:
                              "dayGridMonth,timeGridWeek,timeGridDay,listMonth",
                          }}
                          initialView="dayGridMonth"
                          //editable={true}
                          //selectable={true}
                          selectMirror={true}
                          dayMaxEvents={true}
                          // select={handleDateClick}
                          eventClick={(event) =>
                            handleCalendarEventClick(event)
                          }
                          // eventsSet={(events) => setCurrentEvents(events)}
                          //initialEvents={calenderData}
                          events={calenderData}
                          dateClick={handleDateClick}
                        />
                      </Box>
                    ) : (
                      <Box>
                        {dateBasedRows.length === 0 ||
                        selectedDate === null ||
                        selectedDate === undefined ? (
                          <Box>
                            <TabContext value={tabvalue}>
                              <Box
                                sx={{ borderBottom: 1, borderColor: "divider" }}
                              >
                                <TabList
                                  onChange={(event, newValue) =>
                                    setTabvalue(newValue)
                                  }
                                  aria-label="lab API tabs example"
                                >
                                  {enforcedActivityDetails.length > 0 && (
                                    <Tab
                                      label={
                                        <div
                                          style={{
                                            display: "flex",
                                            flexDirection: "row",
                                            marginLeft: 1,
                                          }}
                                        >
                                          <Badge
                                            badgeContent={
                                              enforcedActivityDetails.length
                                            }
                                            color="info"
                                          >
                                            <Typography
                                              sx={{
                                                fontSize: "0.85rem",
                                                fontWeight: "600",
                                              }}
                                            >
                                              <IconButton
                                                onClick={(e) => {
                                                  e.stopPropagation()
                                                  op.current.toggle(e)
                                                  setCustomDialogHeader(
                                                    "Enforced Activity"
                                                  );
                                                  setCustomDialogContent(
                                                    "The job having an enforced activity will get rejected if the activity is not stopped within scheduled duration"
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                              >
                                                <InfoIcon />
                                              </IconButton>{" "}
                                              Enforced Activity
                                            </Typography>
                                          </Badge>
                                        </div>
                                      }
                                      value="1"
                                    />
                                  )}
                                  <Tab
                                    label={
                                      <Badge
                                        badgeContent={
                                          currentActivityDetails.length
                                        }
                                        color="info"
                                      >
                                        <Typography
                                          sx={{
                                            fontSize: "0.85rem",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <IconButton
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              op.current.toggle(e)
                                                  
                                              setCustomDialogHeader(
                                                "Current Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in current date"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Current Activity
                                        </Typography>
                                      </Badge>
                                    }
                                    value="2"
                                  />
                                  <Tab
                                    label={
                                      <Badge
                                        badgeContent={
                                          pendingActivityDetails.length
                                        }
                                        color="info"
                                      >
                                        <Typography
                                          sx={{
                                            fontSize: "0.85rem",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <IconButton
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              op.current.toggle(e)
                                                  
                                              setCustomDialogHeader(
                                                "Pending Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in previous dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Pending Activity
                                        </Typography>
                                      </Badge>
                                    }
                                    value="3"
                                  />
                                  <Tab
                                    label={
                                      <Badge
                                        badgeContent={
                                          upcomingActivityDetails.length
                                        }
                                        color="info"
                                      >
                                        <Typography
                                          sx={{
                                            fontSize: "0.85rem",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <IconButton
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              op.current.toggle(e)
                                                  
                                              setCustomDialogHeader(
                                                "Upcoming Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in upcoming dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Upcoming Activity
                                        </Typography>
                                      </Badge>
                                    }
                                    value="4"
                                  />
                                </TabList>
                              </Box>
                              <TabPanel value="1" sx={{ padding: 0 }}>
                                <AcitivityDetailTable
                                  tableType={tableType}
                                  setBadgeValue={setBadgeValue}
                                  setTableType={setTableType}
                                  setRenderTrigger={setRenderTrigger}
                                  renderTrigger={renderTrigger}
                                  filter={filter}
                                  setFilter={setFilter}
                                  activityDetails={enforcedActivityDetails}
                                  setActivityDetails={
                                    setEnforcedActivityDetails
                                  }
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton}
                                  setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                                />
                              </TabPanel>
                              <TabPanel value="2" sx={{ padding: 0 }}>
                                <AcitivityDetailTable
                                  tableType={tableType}
                                  setTableType={setTableType}
                                  setBadgeValue={setBadgeValue}
                                  filter={filter}
                                  renderTrigger={renderTrigger}
                                  setRenderTrigger={setRenderTrigger}
                                  setFilter={setFilter}
                                  activityDetails={currentActivityDetails}
                                  setActivityDetails={setCurrentActivityDetails}
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton}
                                  setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                                />
                              </TabPanel>
                              <TabPanel value="3" sx={{ padding: 0 }}>
                                <AcitivityDetailTable
                                  filter={filter}
                                  tableType={tableType}
                                  setBadgeValue={setBadgeValue}
                                  setTableType={setTableType}
                                  setRenderTrigger={setRenderTrigger}
                                  renderTrigger={renderTrigger}
                                  setFilter={setFilter}
                                  activityDetails={pendingActivityDetails}
                                  setActivityDetails={setPendingActivityDetails}
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton}
                                  setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                                />
                              </TabPanel>
                              <TabPanel value="4" sx={{ padding: 0 }}>
                                <AcitivityDetailTable
                                  tableType={tableType}
                                  setBadgeValue={setBadgeValue}
                                  setTableType={setTableType}
                                  setRenderTrigger={setRenderTrigger}
                                  renderTrigger={renderTrigger}
                                  filter={filter}
                                  setFilter={setFilter}
                                  activityDetails={upcomingActivityDetails}
                                  setActivityDetails={
                                    setUpcomingActivityDetails
                                  }
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton}
                                  setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                                />
                              </TabPanel>
                            </TabContext>
                          </Box>
                        ) : (
                          <Box>
                            <AcitivityDetailTable
                              tableType={tableType}
                              setTableType={setTableType}
                              setBadgeValue={setBadgeValue}
                              setRenderTrigger={setRenderTrigger}
                              renderTrigger={renderTrigger}
                              filter={filter}
                              setFilter={setFilter}
                              activityDetails={dateBasedRows}
                              setActivityDetails={setDateBasedRows}
                              jobDetails={jobData}
                              isDisabled={isDisabledButton}
                              setDisabled={setDisabledButton}
                              uploadFileDisabled={uploadFileDisabled}
                              setUploadFileDisabled={setUploadFileDisabled}
                            />
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                </PaddedPaper>
              </Grid>
            </Grid>
          </Container>
        </Grid>
        <Stats
          open={statsModal}
          setOpen={setStatsModal}
          data={stats}
          jobDetails={jobDetails}
        />
        {/* <JobDetails
          open={statsModal}
          setOpen={setStatsModal}
          
        /> */}
      </Grid>
      <OverlayPanel ref={op} >
      
        <div>
          {customDialogContent}
        </div>
      </OverlayPanel>
    </div>
  );
};

export default JobPerformer;
