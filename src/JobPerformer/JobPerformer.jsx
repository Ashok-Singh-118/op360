// Importing necessary plugins for FullCalendar functionality
import dayGridPlugin from "@fullcalendar/daygrid"; // Plugin for day grid view
import interactionPlugin from "@fullcalendar/interaction"; // Plugin for interaction features (drag, drop)
import listPlugin from "@fullcalendar/list"; // Plugin for list view
import FullCalendar from "@fullcalendar/react"; // Main FullCalendar component
import timeGridPlugin from "@fullcalendar/timegrid"; // Plugin for time grid view

// Importing Material UI icons for UI elements
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth"; // Icon for calendar month
import InfoIcon from "@mui/icons-material/Info"; // Icon for information
import TableChartIcon from "@mui/icons-material/TableChart"; // Icon for table chart

// Importing components from Material UI for layout and styling
import { TabContext, TabList, TabPanel } from "@mui/lab"; // Tab components for navigation

// Importing various Material UI components
import {
  AppBar,
  Badge,
  BottomNavigation,
  BottomNavigationAction, // Component for displaying badges
  Box, // Component for layout
  Chip, // Component for displaying chips
  Container, // Floating action button
  Grid, // Component for grid layout
  IconButton, // Button component with an icon
  Paper, // Component for paper-like surfaces
  Tab, // Tab component
  Tooltip, // Component for tooltips
  Typography, // Component for text
  styled, // Utility for styled components
  useMediaQuery,
  useTheme,
} from "@mui/material";

// Importing OverlayPanel from PrimeReact for overlay functionality
import { OverlayPanel } from "primereact/overlaypanel";

// Importing React and hooks for component functionality
import { useEffect, useRef, useState } from "react"; // React and hooks for state and lifecycle management

// Importing hooks from react-router-dom for navigation and location management
import { useLocation, useNavigate } from "react-router-dom";

// Importing API functions for fetching data related to user and jobs
import { fetchAllotedPagesByUserId } from "../CommonAPI"; // Function to fetch allotted pages for a user
import {
  getTenantID,
  getUserDetailsByUserID,
} from "../UserModuleUpdated/UsermoduleApi"; // Function to get user details by ID
import { getCurrentUser } from "../UserModuleUpdated/helper"; // Function to get current user information
import { decryptTokenId } from "../helper/AuthService"; // Functions for token management

// Importing custom components for displaying activity details and stats
import ActivityDetailTable from "./ActivityDetailTable"; // Component for displaying activity details in a table
import {
  fetchJobsSSE,
  getAllJobsDataBasedOnPerformerAndTimeRange,
  getAllJobsDataBasedOnPerformerAndTimeRangeSSE,
} from "./JobPerformerAPI"; // API functions for job performer related actions

// import Stats from "./Stats"; // Component for displaying statistics
import dayjs from "dayjs";
import ActivityHistory from "./ActivityHistory";
import JobPerformSekeleton from "./JobPerformSkeleton";
import "./Performer.css";

const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center",
  color: theme.palette.text.secondary,
}));

const JobPerformer = () => {
  //Env variable to find the keys in session storage
  const REACT_APP_USERID = process.env.REACT_APP_USERID;

  const currentPathName = useLocation().pathname; //React hook to find path name
  const navigate = useNavigate(); //React hook to navigate to a page
  //State to hold
  const [showCalendar, setshowCalendar] = useState(true); //State to toggle between calendar and tabular view
  const [tabvalue, setTabvalue] = useState("2"); //State  to hold tab value
  const [activityDetails, setActivityDetails] = useState({
    current: [],
    upcoming: [],
    enforced: [],
    reviewed: [],
    calendarData: [],
    all: [],
  }); //state to hold activity details of current date
  const [jobData, setJobData] = useState(null); //state to hold all job details
  const [dateBasedRows, setDateBasedRows] = useState([]); //state to hold date based rows,i.e. the activity details of a selected date
  const [selectedDate, setSelectedDate] = useState(null); //state to hold the selected date
  const [filter, setFilter] = useState(""); //state to hold filter value
  const [selectedCalendarTabularDetails, setSelectedCalendarTabularDetails] =
    useState(null);
  const [showpipispinner, setShowpipispinner] = useState(true); //state to show spinner when data is loading,currently unused
  const [isDisabledButton, setDisabledButton] = useState([]); //state to hold the row  of the start/stop button which is disabled
  const [uploadFileDisabled, setUploadFileDisabled] = useState([]); //state to hold the row  of the file upload button which is disabled
  const [tableType, setTableType] = useState("Individual"); //state to hold the table type of tabular view
  // const [activityHistoryModal, setActivityHistoryModal] = useState(false); //state to hold whether to display stats modal or not
  const [customDialogVisibility, setCustomDialogVisibility] = useState(false); //state to hold whether to display custom dialog or not,currently not used
  const [customDialogContent, setCustomDialogContent] = useState(""); //state to  hold the content of custom dialog
  const [customDialogHeader, setCustomDialogHeader] = useState(""); //state to hold custom dialog header,currently not used
  const [renderTrigger, setRenderTrigger] = useState(0); //State to call use effect on change of a given activity row
  // const [stats, setStats] = useState(null); //State to show stats
  const [badgeValue, setBadgeValue] = useState({
    individualbadgeValue: 0,
    groupbadgeValue: 0,
    departmentbadgeValue: 0,
  }); //State to set badge values for performer,group and department type
  const [jobDetails, setJobDetails] = useState(null); //State to set last 10 job details
  const op = useRef(null); //Overlay panel to give info about current, upcoming and enforced activities
  //const performer='ashok.singh@greenwave.co.in'
  const user = localStorage.getItem(REACT_APP_USERID); //Encrypted User taken from session storage
  const performer = decryptTokenId(user); //Decrypted user
  const [allJobsForTenant, setAllJobsForTenant] = useState(null);
  const [groupDetails, setGroupDetails] = useState(null);
  // const tenantid=localStorage.getItem("tenantId")
  const [valueBottomNavigation, setBottomNavigation] = useState(0);
  const theme = useTheme();
  // Checking if the screen size is mobile based on theme breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const abortControllerRef = useRef(null);
  const jobsEventSourceRef = useRef(null);
  const allJobsEventSourceRef = useRef(null);
  const allJobsRef = useRef(null);
  const loggedInUserRef = useRef(null);
  const responseUserGroupNameRef = useRef(null);

  /**
   *
   * Function called when a date is clicked or on interval call
   */
  const handleDateClick = (obj) => {
    let match = activityDetails?.calendarData?.find((dateObj) => {
      // Compare the date strings to find a match
      return compareDates(
        new Date(dateObj.date),
        new Date(obj?.dateStr ?? obj),
        "==="
      );
    }); //checks whether activities are present on a clicked  date or not

    if (!match) {
      setDateBasedRows([]);
      // setshowCalendar(true);

      setTabvalue(
        activityDetails?.enforced?.length > 0
          ? "1"
          : activityDetails?.current?.length > 0
          ? "2"
          : activityDetails?.upcoming?.length > 0
          ? "3"
          : activityDetails?.reviewed?.length > 0
          ? "4"
          : "2"
      );
      setSelectedDate(null);
    } //If match is not found then everything is reset to default state and calendar view

    /**
     * If match is found then all activity of the selected date are filtered
     */
    if (match) {
      let matchingObjects = activityDetails?.all.filter((activity) =>
        compareDates(
          new Date(activity.scheduledStartTime),
          new Date(match.date),
          "==="
        )
      );
      const date = obj?.dateStr ?? obj;
      const formattedDate =
        typeof date === "string" ? date : formatLocalDate(date);
      setSelectedDate(formattedDate);
      setDateBasedRows(matchingObjects); //sets date based rows
      setshowCalendar(false); //toggle offs  the calendar view
    }
  };
  /**
   * functions to set enforced,upcoming,reviewed and all activity details
   */
  const handleSetAllActivities = (activities) => {
    setActivityDetails((prev) => ({
      ...prev,
      all: activities,
    }));
  };
  const handleSetReviewedActivities = (activities) => {
    setActivityDetails((prev) => ({
      ...prev,
      reviewed: activities,
    }));
  };

  const handleSetUpcomingActivities = (activities) => {
    setActivityDetails((prev) => ({
      ...prev,
      upcoming: activities,
    }));
  };
  const handleSetEnforcedActivities = (activities) => {
    setActivityDetails((prev) => ({
      ...prev,
      enforced: activities,
    }));
  };
  const handleSetCalendarTabularDetails = (rangeStart, rangeEnd, tabValue) => {
    console.log("Start Date:", rangeStart.toDate());
    setSelectedCalendarTabularDetails({
      startDate: new Date(rangeStart),
      endDate: new Date(rangeEnd),
      tabValue: tabValue,
    });
  };
  const handleDateSet = (args) => {
    // Start of visible month
    const monthStart = dayjs(args.view.currentStart).startOf("month");

    // End of visible month
    const monthEnd = monthStart.endOf("month");

    // Extend by 15 days on both sides
    const rangeStart = monthStart.subtract(15, "day");
    const rangeEnd = monthEnd.add(15, "day");
    setSelectedCalendarTabularDetails({
      startDate: new Date(rangeStart),
      endDate: new Date(rangeEnd),
      tabValue: 0,
    });
  };
  const handleSetStartDate = (rangeStart) => {
    setSelectedCalendarTabularDetails((prev) => ({
      ...prev,
      startDate: new Date(rangeStart),
    }));
    console.log(
      "After pushing selected date:",
      dayjs(rangeStart).format("YYYY-MM-DD")
    );
  };
  const handleSetEndDate = (rangeEnd) => {
    setSelectedCalendarTabularDetails((prev) => ({
      ...prev,
      endDate: new Date(rangeEnd),
    }));
  };
  const handleSetCurrentActivities = (activities) => {
    setActivityDetails((prev) => ({
      ...prev,
      current: activities,
    }));
  };
  /**
   * Converts a date-like input into a local YYYY-MM-DD string.
   * Handles invalid dates gracefully.
   *
   * @param {Date|string|number} input - A Date object, date string, or timestamp.
   * @returns {string} A string in 'YYYY-MM-DD' format or an empty string if invalid.
   */
  function formatLocalDate(input) {
    const date = new Date(input); // Convert input to Date object

    // Check if the date is invalid (e.g., new Date('invalid'))
    if (isNaN(date.getTime())) {
      console.warn("Invalid date passed to formatLocalDate:", input);
      return ""; // Return an empty string for safety
    }

    // Extract year, month, and day in local time
    const year = date.getFullYear(); // e.g., 2025
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, "0"); // Day of the month

    // Return date in 'YYYY-MM-DD' format
    return `${year}-${month}-${day}`;
  }

  //Function called when a date is clicked
  const handleCalendarEventClick = (inf) => {
    setTableType(
      inf.event.extendedProps.performerType === "Performer"
        ? "Individual"
        : inf.event.extendedProps.performerType
    ); //Sets  the table type based on performer type of the activity
    //check whether the activity is performed by an individual or a group
    inf.event.extendedProps.performerType === undefined ||
    inf.event.extendedProps.performerType === null
      ? handleDateClick(inf.event.start)
      : handleDateClick(inf.event.extendedProps.date);
  };
  /**
   *
   * Function called on interval to filter date based rows if a date is selected
   */
  const handleSetDateBasedRows = (allActivityDetails) => {
    if (
      selectedDate === null ||
      selectedDate === undefined ||
      selectedDate === ""
    ) {
      return;
    } //If a date is not selected then exit from the function

    let matchingObjects = allActivityDetails.filter((activity) => {
      return compareDates(
        new Date(activity.scheduledStartTime),
        new Date(selectedDate),
        "==="
      );
    });
    if (matchingObjects) {
      setDateBasedRows(matchingObjects);
      //  selectedDateFromSessionStorage&& sessionStorage.removeItem(([process.env.REACT_APP_SELECTEDDATEINPERFORMER]));
    } //If data is found then update the date based rows
  };
  const compareDates = (date1, date2, operator) => {
    return operator === ">"
      ? new Date(date1.setHours(0, 0, 0, 0)).getTime() >
          new Date(date2.setHours(0, 0, 0, 0)).getTime()
      : operator === "<"
      ? new Date(date1.setHours(0, 0, 0, 0)).getTime() <
        new Date(date2.setHours(0, 0, 0, 0)).getTime()
      : operator === "==="
      ? new Date(date1.setHours(0, 0, 0, 0)).getTime() ===
        new Date(date2.setHours(0, 0, 0, 0)).getTime()
      : "Invalid input";
  };

  const fetchData = async () => {
    try {
      const loggedInUser = getCurrentUser();
      loggedInUserRef.current = loggedInUser; // ✅ ADD
      const tenantid = getTenantID();
      const responsedata = await getUserDetailsByUserID(loggedInUser);
      const responseUserGroupName = responsedata.group;
      responseUserGroupNameRef.current = responseUserGroupName; // ✅ ADD
      setGroupDetails(responsedata.group);

      let groups = "";
      responseUserGroupName.forEach((group) => {
        groups += group.groupName + ",";
      });

      let userlist = performer?.concat(",", groups);
      console.log("User list in performer", userlist);
      console.log("Job event:", jobsEventSourceRef);
      jobsEventSourceRef?.current?.close();
      allJobsEventSourceRef?.current?.close();

      /* ================= ALL JOBS SSE ================= */
      allJobsEventSourceRef.current =
        getAllJobsDataBasedOnPerformerAndTimeRangeSSE(
          tenantid,
          userlist,
          dayjs(selectedCalendarTabularDetails.startDate).format("YYYY-MM-DD"),
          dayjs(selectedCalendarTabularDetails.endDate).format("YYYY-MM-DD"),
          (allJobDetailsTenant) => {
            allJobsRef.current = allJobDetailsTenant; // ✅ ADD
            setAllJobsForTenant(allJobDetailsTenant); // UI only
          }
        );

      /* ================= PERFORMABLE DATA SSE ================= */
      jobsEventSourceRef.current = fetchJobsSSE(
        tenantid,
        userlist,
        selectedCalendarTabularDetails.tabValue,
        dayjs(selectedCalendarTabularDetails.startDate).format("YYYY-MM-DD"),
        dayjs(selectedCalendarTabularDetails.endDate).format("YYYY-MM-DD"),
        (data) => {
          if (!allJobsRef.current) return; // ⛔ wait for first SSE
          setJobData(data);
          processFetchedJobs(data); // ✅ unchanged
        }
      );
    } catch (error) {
      console.error("error in fetch data", error);
    }
  };

  const processFetchedJobs = (data) => {
    const allJobDetailsTenant = allJobsRef.current;
    const loggedInUser = loggedInUserRef.current;
    const responseUserGroupName = responseUserGroupNameRef.current;
    const allJobs = structuredClone(allJobDetailsTenant);
    setAllJobsForTenant(allJobs); //Set all jobs for the given tenant
    setJobData(data); //Set the job
    const responsejobs = allJobDetailsTenant
      ?.filter((job) => {
        // Filter activities for each job, keeping only those where the performer matches the logged-in user
        const filteredActivities = job.task.activityList.filter((activity) => {
          return (
            activity.performer?.toLowerCase() === loggedInUser?.toLowerCase() ||
            responseUserGroupName?.some(
              (group) =>
                group.groupName?.toLowerCase().trim() ===
                activity.groupOrDeptName?.toLowerCase().trim()
            )
          );
        });

        // If there are matching activities, update the job to keep only those activities
        if (filteredActivities.length > 0) {
          job.task.activityList = filteredActivities;
          return true; // Keep this job in the responsejobs array
        }

        return false; // Remove this job from the responsejobs array if no matching activities
      })
      .sort((a, b) => {
        // Sort jobs by the `scheduledJobStartTime`, make sure it's a valid Date
        const dateA = new Date(a.scheduledJobStartTime); // Use correct date field
        const dateB = new Date(b.scheduledJobStartTime);
        return dateB - dateA; // Sort in descending order (most recent first)
      })
      .filter((job) => {
        // Filter jobs where the `scheduledJobStartTime` is before or equal to the current date
        return new Date(job.scheduledJobStartTime) <= new Date();
      })
      .slice(0, 10); // Limit to the top 10 most recent jobs

    setJobDetails(responsejobs); //Set the jobs

    //reset the details
    let upcomingActivity = [];
    let currentActivity = [];
    let allActivities = [];
    let enforcedActivity = [];
    let calenderDetails = [];
    let reviewedActivities = [];

    //iterate through the fetch job
    data.forEach((item) => {
      const jobname = item.jobName; //fetch the job name
      const jobid = item.jobID; //fetch the job id
      const currentJob = allJobDetailsTenant.find((job) => job.jobID === jobid); //Fetch  all information of the current job
      console.log("All job details:", allJobDetailsTenant);
      item.task.activityList.forEach((activity) => {
        //iterate through the activity list
        const activityName = activity.activityName; //fetch the activity name
        const logbook = activity.logbook; //fetch the activity id
        const scheduledStartTime = activity.scheduledActivityStartTime; //fetch  the scheduled start time
        const scheduledEndTime = activity.scheduledActivityEndTime; //fetch the scheduled end time
        const activityActualstart = activity.actualActivityStartTime; //fetch the actual start time
        const activityActualend = activity.actualActivityEndTime; //fetch the actual end time
        const activityId = activity.activityId; //fetch the activity id
        const activityStatus = activity.actvityStatus; //fetch the activity status
        const priority = item.priority; //fetch the priority of the job
        const previousActivityList =
          activity?.sequence > 1
            ? currentJob?.task?.activityList?.filter(
                (act) => act?.sequence === activity.sequence - 1
              )
            : []; //Fetch all activities of previous sequence, needed to disable activities with buffer
        let expectedStartTime = null;

        expectedStartTime = previousActivityList && previousActivityList.reduce((maxTime, act) => {
          const endTime = new Date(act.actualActivityEndTime);
          return maxTime === null || endTime > maxTime ? endTime : maxTime;
        }, null); //Expected start time of a buffered activity, before which the activity is disabled

        expectedStartTime =
          expectedStartTime &&
          activity.buffer &&
          new Date(expectedStartTime.getTime() + activity.buffer * 60000);
        new Date(scheduledStartTime); //Format date

        //Update the current activity
        const jobDetail = {
          jobname: jobname,
          jobid: jobid,
          //modify the scheduled stop time in given format
          activityName: activityName,
          approver: activity.approver,
          activityId: activityId,
          performerType: activity.performerType,
          logbook: logbook,
          remarks: activity.remarks,
          activityStatus: activityStatus,
          activityActualstart: activityActualstart,
          activityActualend: activityActualend,
          scheduledStartTime: scheduledStartTime,
          scheduledEndTime: scheduledEndTime,
          //Datetimes to display in ui
          approver: activity.approver,
          actFile: activity.actFile,
          performer: activity.performer,
          // attachmentData: activity.activityFileData,
          enforce: activity.enforce,
          enforceStart: activity.enforceStart,
          expectedStartTimeForBuffer: expectedStartTime, //start time for buffered activities
          durationToStart:
            expectedStartTime &&
            expectedStartTime?.getTime() > new Date().getTime()
              ? Math.floor(
                  (expectedStartTime?.getTime() - new Date().getTime()) / 1000
                )
              : 0, //countdown time to start an activity
          sequence: activity.sequence,
          enableActivityPerformance: activity.enableActivityPerformance,
        };
        //Add the current activity to allactivities
        allActivities.push(jobDetail);

        if (
          activityStatus === "Review Started" ||
          activityStatus === "Sent For Approval"
        ) {
          //If an activity is getting reviewed then keep it in a separate tab
          reviewedActivities.push(jobDetail);
        } else {
          if (activity.enableActivityPerformance === true) {
            currentActivity.push(jobDetail); //activities that are scheduled to start in the current date
          }
          if (activity.enforce === true)
            //add the enforced activities
            enforcedActivity.push(jobDetail);
          if (activity.enableActivityPerformance === false) {
            //activities that are scheduled to start in upcoming dates
            //add the upcoming activities
            upcomingActivity.push(jobDetail);
          }
        }
        //Update the calenderdetails array with current activity
        calenderDetails.push({
          title: activityName, //Title of the event

          extendedProps: {
            //Additional properties to be added in the calender details
            performerType: activity.performerType, //Performer  type of the activity, whether individual or group

            jobname: jobname,
            activityname: activityName,
            date: dayjs(activity.scheduledActivityStartTime).format(
              "YYYY-MM-DD"
            ), //format the starttime to display in the calendar
          },
          date: dayjs(activity.scheduledActivityStartTime).format("YYYY-MM-DD"), //format the stop time to display in the calendar
          //color of the calendar event
          color:
            activityStatus === "Not Started"
              ? "blue"
              : activityStatus === "Sent For Approval"
              ? "orange"
              : activityStatus === "Started" || activityStatus === "Completed"
              ? "green"
              : activityStatus === "Review Started"
              ? "orange"
              : "red",
        });
      });
    });
    console.log("Calendar details:", calenderDetails);
    // if (calenderDetails.length === 0) {
    //   //reset the date based rows if  there are no activities

    //   setDateBasedRows([]);
    //   // setshowCalendar(true);
    //   setTabvalue(enforcedActivityDetails?.length>0?"1":currentActivityDetails?.length>0?"2":upcomingActivityDetails?.length>0?"3":reviewedActivityDetails?.length>0?"4":"2");
    //   setSelectedDate(null);
    // }
    //Update the states

    setActivityDetails({
      current: currentActivity,
      upcoming: upcomingActivity,
      enforced: enforcedActivity,
      reviewed: reviewedActivities,
      all: allActivities,
      calendarData: calenderDetails,
    });
    console.log("After setting all activities");
    // handleSetDateBasedRows(allActivities);
    //changed
  };

  //Wrap all functions to be called in useEffect
  const handleUseeffectFunctions = async () => {
    // await extendTokenExpiration(); //function to extend  the token expiration time
    await fetchData(); //Function to fetch datea
    setShowpipispinner(false);
    console.log("After setting loader to false");
  };
  //Function to fetch the pages alloted to the user and navigate to restricted page if the current page is not alloted
  const fetchAllotedPages = async () => {
    try {
      const allotedPages = await fetchAllotedPagesByUserId();
      if (!allotedPages?.includes(currentPathName)) navigate("/restricted");
    } catch (e) {
      console.error(e);
    }
  };

  //Function called in useEffect which is called when an activity is updated
  const handleCallUseEffectOnValueChange = async () => {
    await handleUseeffectFunctions();
    setDisabledButton([]); //The array which contains the list of activities whose start , stop button is disabled is reset
    setUploadFileDisabled([]); //The array which contains the list of activities whose start , stop button is disabled is reset
  };

  useEffect(() => {
    abortControllerRef.current = new AbortController();
    const key = process.env.REACT_APP_SELECTEDDATEINPERFORMER;
    const date = sessionStorage.getItem(key);
    const tabkey = process.env.REACT_APP_TABVALUE;
    const tabval = sessionStorage.getItem(tabkey);
    if (!date && !tabval) {
      handleSetCalendarTabularDetails(
        dayjs().startOf("month").subtract(15, "day"),
        dayjs().endOf("month").add(15, "day"),
        0
      );
    }
    let mounted = true;
    if (!mounted) return;
    if (date) {
      handleSetCalendarTabularDetails(dayjs(date), dayjs(date), 0);
      setSelectedDate(date);
      setshowCalendar(false);
      sessionStorage.removeItem(key);
    } else {
      if (tabval) {
        handleSetCalendarTabularDetails(
          dayjs().subtract(7, "day"),
          dayjs(),
          tabval
        );
        setTabvalue(tabval);
        setshowCalendar(false);
        sessionStorage.removeItem(tabkey);
      }
    }

    fetchAllotedPages();

    // handleUseeffectFunctions();
    // if (intervalRef.current) return; // prevent duplicates

    // intervalRef.current = setInterval(() => {
    //   handleUseeffectFunctions();
    // }, 3000);

    return () => {
      closeSSE()
    };
  }, []);
  const closeSSE=()=>{
    jobsEventSourceRef.current?.close();
      allJobsEventSourceRef.current?.close();
  }
  useEffect(() => {
    if (!selectedDate) return;
    if (activityDetails?.all?.length === 0) return;

    handleSetDateBasedRows(activityDetails?.all);

    
  }, [selectedDate, activityDetails]);
  //useEffect called when an activity is updated,handled through renderTrigger
  useEffect(() => {
    handleCallUseEffectOnValueChange();
    return () => {
      closeSSE()
    };
  }, [renderTrigger]);
  useEffect(() => {
    handleUseeffectFunctions();
    return () => {
      closeSSE()
    };
  }, [selectedCalendarTabularDetails]);
  //Component to be dispayed on ui
  return (
    <div>
      {/* Grid to wrap the calendar and tab */}
      {showpipispinner && <JobPerformSekeleton />}
      {!showpipispinner && (
        <div>
          <Grid container>
            <Grid item xs={12}>
              <Container maxWidth="lg" sx={{ padding: isMobile ? 0 : "" }}>
                <Grid container spacing={1} mt={isMobile ? 1 : 0}>
                  <Grid item xs={12}>
                    {!isMobile && (
                      <PaddedPaper
                        elevation={3}
                        sx={{ padding: "0.2rem 0.8rem" }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          {/* Chip to show the selected date */}
                          {!showCalendar && (
                            <Chip
                              size="small"
                              label={<>Jobs To Perform {selectedDate}</>}
                            />
                          )}
                          {showCalendar && (
                            <Chip size="small" label="Calendar View" />
                          )}
                          <Box
                            className="tooltipbox"
                            sx={{ display: "flex", flexDirection: "column" }}
                          >
                            <Tooltip
                              title="Calendar View On/Off"
                              placement="top"
                            >
                              {/* Toggle button to switch between calendar view and tabular view */}
                              <IconButton
                                color="primary"
                                onClick={() => {
                                  const newValue = !showCalendar;
                                  setshowCalendar(newValue);
                                  if (newValue === true) {
                                    setDateBasedRows([]);
                                    setSelectedDate(null);
                                    handleSetCalendarTabularDetails(
                                      dayjs()
                                        .startOf("month")
                                        .subtract(15, "day"),
                                      dayjs().endOf("month").add(15, "day"),
                                      0
                                    );
                                  }
                                  if (newValue === false) {
                                    const tabval =
                                      activityDetails?.enforced?.length > 0
                                        ? "1"
                                        : activityDetails?.current?.length > 0
                                        ? "2"
                                        : activityDetails?.upcoming?.length > 0
                                        ? "3"
                                        : activityDetails?.reviewed?.length > 0
                                        ? "4"
                                        : "2";
                                    setTabvalue(tabval);
                                    handleSetCalendarTabularDetails(
                                      dayjs().subtract(7, "day"),
                                      dayjs(),
                                      tabval
                                    );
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
                        </Box>
                      </PaddedPaper>
                    )}
                    {/* {!isMobile && (
                  <Fab
                    size="small"
                    color="primary"
                    variant="extended"
                    sx={{
                      position: "fixed",
                      right: "2%",
                      bottom: "3%",
                    }}
                    onClick={() => {
                      setActivityHistoryModal(true);
                    }}
                  >
                    <HistoryIcon sx={{ mr: 1, fontSize: "1.2rem" }} />
                    View History
                  </Fab>
                )} */}
                    {isMobile && ( // Check if on mobile device
                      <AppBar
                        position="fixed" // Fix position at the bottom
                        color="primary" // Set color of the AppBar
                        sx={{ top: "auto", bottom: 0 }} // Position at the bottom
                      >
                        <BottomNavigation
                          showLabels
                          value={valueBottomNavigation}
                          onChange={(event, newValue) => {
                            setBottomNavigation(newValue);
                          }}
                        >
                          <BottomNavigationAction
                            label={showCalendar ? "Calendar" : "Tabular"}
                            icon={
                              showCalendar ? (
                                <CalendarMonthIcon />
                              ) : (
                                <TableChartIcon />
                              )
                            }
                            onClick={() => {
                              const newValue = !showCalendar;
                              setshowCalendar(newValue);
                              if (newValue === true) {
                                setDateBasedRows([]);
                                setSelectedDate(null);
                                handleSetCalendarTabularDetails(
                                  dayjs().startOf("month").subtract(15, "day"),
                                  dayjs().endOf("month").add(15, "day"),
                                  0
                                );
                              }
                              if (newValue === false) {
                                handleSetCalendarTabularDetails(
                                  dayjs().subtract(7, "day"),
                                  dayjs(),
                                  2
                                );
                              }
                            }}
                          />

                          {/* <BottomNavigationAction
                        label="View History" // Label for the button
                        icon={<HistoryIcon size="small" />} // Icon for the button
                        onClick={() => {
                          setActivityHistoryModal(true);
                        }}
                      /> */}
                        </BottomNavigation>
                      </AppBar>
                    )}
                  </Grid>
                  <Grid item xs={12}>
                    <PaddedPaper
                      elevation={3}
                      // sx={{ display: "flex", justifyContent: "center" }}
                    >
                      <Box sx={{ width: "100%", typography: "body1" }}>
                        {/* Render calendar when show calendar is true */}
                        {showCalendar ? (
                          <Box>
                            <FullCalendar
                              themeSystem="bootstrap5"
                              eventBackgroundColor="red"
                              // Show jobname as event title and activity name in tooltip
                              eventContent={(inf) => (
                                <Tooltip
                                  title={inf.event.extendedProps.activityname}
                                  style={{
                                    cursor: "pointer",
                                    zIndex: "10000000000 !important",
                                  }}
                                >
                                  {inf.event.extendedProps.jobname}
                                </Tooltip>
                              )}
                              height="68vh"
                              plugins={[
                                dayGridPlugin, // For month view
                                timeGridPlugin, // For week/day views
                                interactionPlugin, // For user interaction capabilities (selecting, dragging)
                                listPlugin, // For list view of events
                              ]}
                              // Define the toolbar layout and buttons for navigation and view selection
                              headerToolbar={{
                                left: "prev,next today", // Navigation buttons
                                center: "title", // Center title of the current view
                                right:
                                  "dayGridMonth,timeGridWeek,timeGridDay,listMonth", // View selection buttons
                              }}
                              initialView="dayGridMonth" // Set the initial view to month view
                              selectMirror={true} // Enable mirror selection for better user experience
                              dayMaxEvents={true} // Allow the display of "more" when there are too many events in a day
                              eventClick={(event) =>
                                handleCalendarEventClick(event)
                              } //Function called on calendar event click
                              events={activityDetails?.calendarData} //show the events by using the state calendardata
                              dateClick={handleDateClick} //function called on dateclick
                              datesSet={handleDateSet}
                            />
                          </Box>
                        ) : (
                          <Box>
                            {/* render tabular view when date based rows is blank and showcalendar is false */}
                            {dateBasedRows.length === 0 ||
                            selectedDate === null ||
                            selectedDate === undefined ? (
                              <Box>
                                <TabContext value={tabvalue}>
                                  <Box
                                    sx={{
                                      borderBottom: 1,
                                      borderColor: "divider",
                                    }}
                                  >
                                    <TabList
                                      onChange={(event, newValue) =>
                                        setTabvalue(newValue)
                                      }
                                      //visibleScrollbar
                                      variant="scrollable"
                                      scrollButtons="auto"
                                      aria-label="scrollable auto tabs example"
                                    >
                                      {/* tab to show enforced activities */}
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
                                                activityDetails?.enforced.length //add length of enforced activities to badge
                                              }
                                              color="info"
                                            >
                                              <Typography className="tab-label">
                                                {/* Icon button to display the definition of icon button on click */}
                                                <IconButton
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    op.current.toggle(e);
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
                                                  onMouseEnter={(e) => {
                                                    //display the definition of current activity on click
                                                    e.stopPropagation(); //Prevents the click event from propagating to the parent
                                                    op.current.toggle(e);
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
                                                  onMouseLeave={(e) =>
                                                    op.current.toggle(e)
                                                  }
                                                >
                                                  <InfoIcon className="tab-info" />
                                                </IconButton>{" "}
                                                Enforced Activities
                                              </Typography>
                                            </Badge>
                                          </div>
                                        }
                                        value="1"
                                      />

                                      {/* tab to show current activities */}
                                      <Tab
                                        label={
                                          <Badge
                                            badgeContent={
                                              activityDetails?.current?.length
                                            } //add length of current activities  in the badge
                                            color="info"
                                          >
                                            <Typography className="tab-label">
                                              <IconButton
                                                onClick={(e) => {
                                                  //display the definition of current activity on click
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Executable Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities currently enabled for execution."
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseEnter={(e) => {
                                                  //display the definition of current activity on click
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Executable Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities currently enabled for execution."
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseLeave={(e) =>
                                                  op.current.toggle(e)
                                                }
                                              >
                                                <InfoIcon className="tab-info" />
                                              </IconButton>
                                              Executable Activities
                                            </Typography>
                                          </Badge>
                                        }
                                        value="2"
                                      />
                                      {/* tab to show upcoming' activities */}

                                      <Tab
                                        label={
                                          <Badge
                                            badgeContent={
                                              activityDetails?.upcoming?.length
                                            }
                                            color="info"
                                          >
                                            <Typography className="tab-label">
                                              <IconButton
                                                onClick={(e) => {
                                                  //display the definition of upcoming activity on click
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Queued Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities that will be activated later."
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseEnter={(e) => {
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Queued Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities that will be activated later."
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseLeave={(e) =>
                                                  op.current.toggle(e)
                                                }
                                              >
                                                <InfoIcon className="tab-info" />
                                              </IconButton>
                                              Queued Activities
                                            </Typography>
                                          </Badge>
                                        }
                                        value="3"
                                      />
                                      {/* tab to show enforced activities */}

                                      <Tab
                                        label={
                                          <Badge
                                            badgeContent={
                                              activityDetails?.reviewed?.length
                                            }
                                            color="info"
                                          >
                                            <Typography className="tab-label">
                                              <IconButton
                                                onClick={(e) => {
                                                  //display the definition of upcoming activity on click
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Reviewed Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities whose review is in progress"
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseEnter={(e) => {
                                                  //display the definition of current activity on click
                                                  e.stopPropagation();
                                                  op.current.toggle(e);

                                                  setCustomDialogHeader(
                                                    "Reviewed Activities"
                                                  );
                                                  setCustomDialogContent(
                                                    "The activities whose review is in progress"
                                                  );
                                                  setCustomDialogVisibility(
                                                    true
                                                  );
                                                }}
                                                onMouseLeave={(e) =>
                                                  op.current.toggle(e)
                                                }
                                              >
                                                <InfoIcon className="tab-info" />
                                              </IconButton>
                                              Activities Getting Reviewed
                                            </Typography>
                                          </Badge>
                                        }
                                        value="4"
                                      />

                                      <Tab
                                        label={
                                          <Typography className="tab-label">
                                            <IconButton
                                              onClick={(e) => {
                                                //display the definition of upcoming activity on click
                                                e.stopPropagation();
                                                op.current.toggle(e);

                                                setCustomDialogHeader(
                                                  "Historical Activities"
                                                );
                                                setCustomDialogContent(
                                                  "The activities that were completed or aborted in the past. Data shown based on date selection."
                                                );
                                                setCustomDialogVisibility(true);
                                              }}
                                              onMouseEnter={(e) => {
                                                //display the definition of current activity on click
                                                e.stopPropagation();
                                                op.current.toggle(e);

                                                setCustomDialogHeader(
                                                  "Historical Activities"
                                                );
                                                setCustomDialogContent(
                                                  "The activities that were completed or aborted in the past. Data shown based on date selection."
                                                );
                                                setCustomDialogVisibility(true);
                                              }}
                                              onMouseLeave={(e) =>
                                                op.current.toggle(e)
                                              }
                                            >
                                              <InfoIcon className="tab-info" />
                                            </IconButton>
                                            Historical Activities
                                          </Typography>
                                        }
                                        value="5"
                                      />
                                    </TabList>
                                  </Box>
                                  {/* tab panel of enforced activities */}
                                  <TabPanel value="1" sx={{ padding: 0 }}>
                                    <ActivityDetailTable
                                      tableType={tableType}
                                      setBadgeValue={setBadgeValue}
                                      setTableType={setTableType}
                                      setRenderTrigger={setRenderTrigger}
                                      renderTrigger={renderTrigger}
                                      filter={filter}
                                      setFilter={setFilter}
                                      activityDetails={
                                        activityDetails?.enforced
                                      }
                                      setActivityDetails={
                                        handleSetEnforcedActivities
                                      }
                                      jobDetails={jobData}
                                      isDisabled={isDisabledButton}
                                      setDisabled={setDisabledButton}
                                      uploadFileDisabled={uploadFileDisabled}
                                      setUploadFileDisabled={
                                        setUploadFileDisabled
                                      }
                                      allJobDetailsForTenant={allJobsForTenant}
                                      groupDetails={groupDetails}
                                      performer={performer}
                                      tabValue={1}
                                      fromDate={
                                        selectedCalendarTabularDetails.startDate
                                      }
                                      toDate={
                                        selectedCalendarTabularDetails.endDate
                                      }
                                      setFromDate={handleSetStartDate}
                                      setToDate={handleSetEndDate}
                                    />
                                  </TabPanel>
                                  {/* tab panel of current activities */}
                                  <TabPanel value="2" sx={{ padding: 0 }}>
                                    <ActivityDetailTable
                                      tableType={tableType}
                                      setTableType={setTableType}
                                      setBadgeValue={setBadgeValue}
                                      filter={filter}
                                      renderTrigger={renderTrigger}
                                      setRenderTrigger={setRenderTrigger}
                                      setFilter={setFilter}
                                      activityDetails={activityDetails?.current}
                                      setActivityDetails={
                                        handleSetCurrentActivities
                                      }
                                      jobDetails={jobData}
                                      isDisabled={isDisabledButton}
                                      setDisabled={setDisabledButton}
                                      uploadFileDisabled={uploadFileDisabled}
                                      setUploadFileDisabled={
                                        setUploadFileDisabled
                                      }
                                      allJobDetailsForTenant={allJobsForTenant}
                                      groupDetails={groupDetails}
                                      performer={performer}
                                      tabValue={2}
                                      fromDate={
                                        selectedCalendarTabularDetails.startDate
                                      }
                                      toDate={
                                        selectedCalendarTabularDetails.endDate
                                      }
                                      setFromDate={handleSetStartDate}
                                      setToDate={handleSetEndDate}
                                    />
                                  </TabPanel>

                                  {/* tab panel of upcoming activities */}
                                  <TabPanel value="3" sx={{ padding: 0 }}>
                                    <ActivityDetailTable
                                      tableType={tableType}
                                      setBadgeValue={setBadgeValue}
                                      setTableType={setTableType}
                                      setRenderTrigger={setRenderTrigger}
                                      renderTrigger={renderTrigger}
                                      filter={filter}
                                      setFilter={setFilter}
                                      activityDetails={
                                        activityDetails?.upcoming
                                      }
                                      setActivityDetails={
                                        handleSetUpcomingActivities
                                      }
                                      jobDetails={jobData}
                                      isDisabled={isDisabledButton}
                                      setDisabled={setDisabledButton}
                                      uploadFileDisabled={uploadFileDisabled}
                                      setUploadFileDisabled={
                                        setUploadFileDisabled
                                      }
                                      allJobDetailsForTenant={allJobsForTenant}
                                      groupDetails={groupDetails}
                                      performer={performer}
                                      tabValue={3}
                                      fromDate={
                                        selectedCalendarTabularDetails.startDate
                                      }
                                      toDate={
                                        selectedCalendarTabularDetails.endDate
                                      }
                                      setFromDate={handleSetStartDate}
                                      setToDate={handleSetEndDate}
                                    />
                                  </TabPanel>
                                  {/* tab panel of activities getting reviewed */}
                                  <TabPanel value="4" sx={{ padding: 0 }}>
                                    <ActivityDetailTable
                                      tableType={tableType}
                                      setBadgeValue={setBadgeValue}
                                      setTableType={setTableType}
                                      setRenderTrigger={setRenderTrigger}
                                      renderTrigger={renderTrigger}
                                      filter={filter}
                                      setFilter={setFilter}
                                      activityDetails={
                                        activityDetails?.reviewed
                                      }
                                      setActivityDetails={
                                        handleSetReviewedActivities
                                      }
                                      jobDetails={jobData}
                                      isDisabled={isDisabledButton}
                                      setDisabled={setDisabledButton}
                                      uploadFileDisabled={uploadFileDisabled}
                                      setUploadFileDisabled={
                                        setUploadFileDisabled
                                      }
                                      allJobDetailsForTenant={allJobsForTenant}
                                      groupDetails={groupDetails}
                                      performer={performer}
                                      tabValue={4}
                                      fromDate={
                                        selectedCalendarTabularDetails.startDate
                                      }
                                      toDate={
                                        selectedCalendarTabularDetails.endDate
                                      }
                                      setFromDate={handleSetStartDate}
                                      setToDate={handleSetEndDate}
                                    />
                                  </TabPanel>

                                  <TabPanel value="5" sx={{ padding: 0 }}>
                                    <ActivityHistory fromDate={
                                        selectedCalendarTabularDetails.startDate
                                      }
                                      toDate={
                                        selectedCalendarTabularDetails.endDate
                                      }
                                      setFromDate={handleSetStartDate}
                                      setToDate={handleSetEndDate}/>
                                  </TabPanel>
                                </TabContext>
                              </Box>
                            ) : (
                              // render when a date is clicked and there are activities present on that date
                              <Box>
                                <ActivityDetailTable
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
                                  allJobDetailsForTenant={allJobsForTenant}
                                  groupDetails={groupDetails}
                                  performer={performer}
                                  selectedDate={selectedDate}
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
            {/* Stats Modal  to display the stats*/}

            {/* <Stats
          open={activityHistoryModal}
          setOpen={setActivityHistoryModal}
          data={stats}
          jobDetails={jobDetails}
        /> */}
            {/* <JobDetails
          open={activityHistoryModal}
          setOpen={setActivityHistoryModal}
          
        /> */}
          </Grid>
          {/* Overlay panel to display the explanation of the tabs*/}
          <OverlayPanel ref={op}>
            <div>{customDialogContent}</div>
          </OverlayPanel>
        </div>
      )}
    </div>
  );
};

export default JobPerformer;
