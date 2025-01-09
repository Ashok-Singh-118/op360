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
import ViewComfyIcon from "@mui/icons-material/ViewComfy"; // Icon for comfy view

// Importing components from Material UI for layout and styling
import { TabContext, TabList, TabPanel } from "@mui/lab"; // Tab components for navigation

// Importing various Material UI components
import {
  AppBar,
  Badge, BottomNavigation, BottomNavigationAction, // Component for displaying badges
  Box, // Component for layout
  Chip, // Component for displaying chips
  Container, // Component for a fixed-width container
  Fab, // Floating action button
  Grid, // Component for grid layout
  IconButton, // Button component with an icon
  Paper, // Component for paper-like surfaces
  Tab, // Tab component
  Tooltip, // Component for tooltips
  Typography, // Component for text
  styled, // Utility for styled components
  tooltipClasses,
  useMediaQuery,
  useTheme, // Classes for tooltip styling
} from "@mui/material";

// Importing OverlayPanel from PrimeReact for overlay functionality
import { OverlayPanel } from "primereact/overlaypanel";

// Importing React and hooks for component functionality
import React, { useEffect, useRef, useState } from "react"; // React and hooks for state and lifecycle management

// Importing hooks from react-router-dom for navigation and location management
import { useLocation, useNavigate } from "react-router-dom";

// Importing API functions for fetching data related to user and jobs
import { fetchAllotedPagesByUserId } from "../CommonAPI"; // Function to fetch allotted pages for a user
import { geAllJobsByTenant } from "../JobAssign/JobAssignAPI"; // Function to get all jobs by tenant
import { formatDatetime } from "../JobAssign/helper"; // Helper function to format datetime
import { getUserDetailsByUserID } from "../UserModuleUpdated/UsermoduleApi"; // Function to get user details by ID
import { getCurrentUser } from "../UserModuleUpdated/helper"; // Function to get current user information
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService"; // Functions for token management

// Importing custom components for displaying activity details and stats
import AcitivityDetailTable from "./AcitivityDetailTable"; // Component for displaying activity details in a table
import {
  fetchJobs, // Function to fetch jobs
  getPerformerStats, // Function to get performer statistics
  updateEnforcedActivitiesDetails, // Function to update enforced activities details
} from "./JobPerformerAPI"; // API functions for job performer related actions

import Stats from "./Stats"; // Component for displaying statistics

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
  //Env variable to find the keys in session storage
  const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
  const REACT_APP_USERID = process.env.REACT_APP_USERID;

  const currentPathName = useLocation().pathname; //React hook to find path name
  const navigate = useNavigate(); //React hook to navigate to a page
  //State to hold
  const [showCalendar, setshowCalendar] = useState(true); //State to toggle between calendar and tabular view
  const [tabvalue, setTabvalue] = useState("2"); //State  to hold tab value
  const [currentActivityDetails, setCurrentActivityDetails] = useState([]); //state to hold activity details of current date
  const [pendingActivityDetails, setPendingActivityDetails] = useState([]); //state to hold activity details of previous dates
  const [upcomingActivityDetails, setUpcomingActivityDetails] = useState([]); //state to hold  activity details of upcoming dates
  const [enforcedActivityDetails, setEnforcedActivityDetails] = useState([]); //state to hold enforced  activities, that is the activities which should be completed within  a certain time frame
  const [reviewedActivityDetails, setReviewedActivityDetails] = useState([]);
  const [allActivityDetails, setAllActivityDetails] = useState([]); //state to hold all activity details
  const [jobData, setJobData] = useState(null); //state to hold all job details
  const [calenderData, setCalenderData] = useState([]); //state to hold all calendar data
  const [dateBasedRows, setDateBasedRows] = useState([]); //state to hold date based rows,i.e. the activity details of a selected date
  const [selectedDate, setSelectedDate] = useState(null); //state to hold the selected date
  const [filter, setFilter] = useState(""); //state to hold filter value
  const [showpipispinner, setShowpipispinner] = useState(true); //state to show spinner when data is loading,currently unused
  const [isDisabledButton, setDisabledButton] = useState([]); //state to hold the row  of the start/stop button which is disabled
  const [uploadFileDisabled, setUploadFileDisabled] = useState([]); //state to hold the row  of the file upload button which is disabled
  const [tableType, setTableType] = useState("Individual"); //state to hold the table type of tabular view
  const [statsModal, setStatsModal] = useState(false); //state to hold whether to display stats modal or not
  const [customDialogVisibility, setCustomDialogVisibility] = useState(false); //state to hold whether to display custom dialog or not,currently not used
  const [customDialogContent, setCustomDialogContent] = useState(""); //state to  hold the content of custom dialog
  const [customDialogHeader, setCustomDialogHeader] = useState(""); //state to hold custom dialog header,currently not used
  const [renderTrigger, setRenderTrigger] = useState(0); //State to call use effect on change of a given activity row
  const [stats, setStats] = useState(null); //State to show stats
  const [badgeValue, setBadgeValue] = useState({
    individualbadgeValue: 0,
    groupbadgeValue: 0,
    departmentbadgeValue: 0,
  }); //State to set badge values for performer,group and department type
  const [jobDetails, setJobDetails] = useState(null); //State to set last 10 job details
  const op = useRef(null); //Overlay panel to give info about current, upcoming, pending and enforced activities
  //const performer='ashok.singh@greenwave.co.in'
  const user = localStorage.getItem(REACT_APP_USERID); //Encrypted User taken from session storage
  const performer = decryptTokenId(user); //Decrypted user
  const [upcomingDetails, setUpcomingDetails] = useState(null); //activities which will begin in near future
  const [allJobsForTenant, setAllJobsForTenant] = useState(null);
  // const tenantid=localStorage.getItem("tenantId")
  const [valueBottomNavigation,setBottomNavigation]=useState(0);
  const theme = useTheme();
  // Checking if the screen size is mobile based on theme breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  /**
   *
   * Function called when a date is clicked or on interval call
   */
  const handleDateClick = (obj) => {
    let match = calenderData.find((dateObj) => {
      // Compare the date strings to find a match
      return dateObj.date === obj?.dateStr;
    }); //checks whether activities are present on a clicked  date or not

    if (!match)
      match = calenderData.find((dateObj) => {
        // Compare the date strings to find a match

        return dateObj.date === obj;
      }); //checks whether activities are present on a selected date ,this particular check is needed when the function is called on interval
    if (!match) {
      setDateBasedRows([]);
      // setshowCalendar(true);
      setTabvalue("2");
      setSelectedDate(null);
    } //If match is not found then everything is reset to default state and calendar view
    /**
     * If match is found then all activity of the selected date are filtered
     */
    if (match) {
      let matchingObjects = allActivityDetails.filter((activity) => {
        const scheduledStartDateTime =
          activity.scheduledStartTime.split(",")[0];
        const scheduledStartDate = scheduledStartDateTime.split("-");

        // Extract the date components for comparison
        const matchDate = new Date(match.date);

        // Check if the date components match
        const yearMatches =
          Number(scheduledStartDate[2]) === matchDate.getFullYear(); //Matches the year
        const monthMatches =
          Number(scheduledStartDate[1]) === matchDate.getMonth() + 1; //Matches the month
        const dayMatches =
          Number(scheduledStartDate[0]) === matchDate.getDate(); //Matches the date

        return yearMatches && monthMatches && dayMatches;
      });

      obj?.dateStr ? setSelectedDate(obj.dateStr) : setSelectedDate(obj); //sets selected based on event click or inteval call

      setDateBasedRows(matchingObjects); //sets date based rows
      setshowCalendar(false); //toggle offs  the calendar view
    }
  };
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
      const scheduledStartDateTime = activity.scheduledStartTime.split(",")[0];
      const scheduledStartDate = scheduledStartDateTime.split("-");

      // Check if the date components match
      const yearMatches =
        Number(scheduledStartDate[2]) === Number(selectedDate.split("-")[0]); //Match year
      const monthMatches =
        Number(scheduledStartDate[1]) === Number(selectedDate.split("-")[1]); //Match month
      const dayMatches =
        Number(scheduledStartDate[0]) === Number(selectedDate.split("-")[2]); //Match date

      return yearMatches && monthMatches && dayMatches;
    });
    if (matchingObjects) {
      setDateBasedRows(matchingObjects);
    } //If data is found then update the date based rows
  };

  const fetchData = async () => {
    try {
      const allJobDetailsTenant = await geAllJobsByTenant(); //Function to fetch all jobs based on tenant
      setAllJobsForTenant(allJobDetailsTenant); //Set all jobs for the given tenant
      const loggedInUser = getCurrentUser(); //Find current user
      const responsedata = await getUserDetailsByUserID(loggedInUser); //Find  user details based on user ID
      const responseUserGroupName = responsedata.group; //Find the group with which the user is associated with

      let groups = "";
      responseUserGroupName.forEach((group) => {
        groups += group.groupName + ","; // Concatenate group names with a comma
      });
      // let groups = responseUserGroupName?.data;
      let userlist = performer?.concat(
        ",",

        groups
      );
      await updateEnforcedActivitiesDetails(); //Funtion called to reject enforced activities whose duration is crossed
      const response = await fetchJobs(userlist); //Function to fetch jobs whose activities are to be performed

      let data = response.data;
      setJobData(data); //Set the job
      // const responsejobs = await getLast10JobDetails(userlist); //Function to fetch last ten job based on date
      // setJobDetails(responsejobs); //Set the jobs
      const responsejobs = allJobDetailsTenant
        ?.filter((job) => {
          // Filter activities for each job, keeping only those where the performer matches the logged-in user
          const filteredActivities = job.task.activityList.filter(
            (activity) =>
              activity.performer.toLowerCase() === loggedInUser.toLowerCase() ||
              responseUserGroupName.some(
                (group) =>
                  group.groupName.toLowerCase().trim() ===
                  activity.groupOrDeptName.toLowerCase().trim()
              )
          );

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

      console.log(responsejobs);

      setJobDetails(responsejobs); //Set the jobs
      const responseStats = await getPerformerStats(userlist); //Fetch the data to be displayed on stats
      setStats(responseStats);
      /**
       * Function to format date time to use
       */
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
      //Function to format a date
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
      //reset the details
      let upcomingActivity = [];
      let pendingActivity = [];
      let currentActivity = [];
      let allActivities = [];
      let enforcedActivity = [];
      let calenderDetails = [];
      let reviewedActivities = [];

      //iterate through the fetch job
      data.forEach((item) => {
        const jobname = item.jobName; //fetch the job name
        const jobid = item.jobID; //fetch the job id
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
          const currentJob = allJobDetailsTenant.find(
            (job) => job.jobID === jobid
          ); //Fetch  all information of the current job

          const previousActivityList =
            activity?.sequence > 1
              ? currentJob?.task?.activityList?.filter(
                  (act) => act?.sequence === activity.sequence - 1
                )
              : []; //Fetch all activities of previous sequence, needed to disable activities with buffer
          let expectedStartTime = null;

          expectedStartTime = previousActivityList.reduce((maxTime, act) => {
            const endTime = new Date(act.actualActivityEndTime);
            return maxTime === null || endTime > maxTime ? endTime : maxTime;
          }, null); //Expected start time of a buffered activity, before which the activity is disabled
          expectedStartTime =
            expectedStartTime &&
            activity.buffer &&
            new Date(expectedStartTime.getTime() + activity.buffer * 60000);
          getFormattedDateTime(scheduledStartTime); //Format date

          //Update the current activity
          const jobDetail = {
            jobname: jobname,
            jobid: jobid,
            scheduledStartTime: getFormattedDateTime(scheduledStartTime), //modify the scheduled start time in given format
            scheduledEndTime: getFormattedDateTime(scheduledEndTime), //modify the scheduled stop time in given format
            activityName: activityName,
            approver: activity.approver,
            activityId: activityId,
            performerType: activity.performerType,
            logbook: logbook,
            remarks: activity.remarks,
            activityStatus: activityStatus,
            activityActualstart: activityActualstart,
            activityActualend: activityActualend,
            //Datetimes to display in ui
            scheduledStart: formatDatetime(scheduledStartTime),
            scheduledEnd: formatDatetime(scheduledEndTime),
            activitystart:
              activityActualstart !== null
                ? formatDatetime(activityActualstart)
                : "-", //modify the actual start in given format
            activityend:
              activityActualend !== null
                ? formatDatetime(activityActualend)
                : "-", //modify the actual end in given format
            actFile: activity.actFile,
            performer: activity.performer,
            attachmentData: activity.activityFileData,
            enforce: activity.enforce,
            expectedStartTimeForBuffer: expectedStartTime, //start time for buffered activities
            durationToStart:
              expectedStartTime &&
              expectedStartTime?.getTime() > new Date().getTime()
                ? Math.floor(
                    (expectedStartTime?.getTime() - new Date().getTime()) / 1000
                  )
                : 0, //countdown time to start an activity
          };
          //Add the current activity to allactivities
          allActivities = [...allActivities, jobDetail];
          setAllActivityDetails(allActivities);

          const currentDate = new Date(); //get the current date

          const scheduledStart = new Date(scheduledStartTime); //format date of scheduled start

          const twelveHoursAgo = new Date(
            currentDate.getTime() - 12 * 60 * 60 * 1000
          ); // Subtract 12 hours from the current date
          if (
            activityStatus === "Review Started" ||
            activityStatus === "Sent For Approval"
          ) {
            //If an activity is getting reviewed then keep it in a separate tab
            reviewedActivities = [...reviewedActivities, jobDetail];
          } else {
            if (
              scheduledStart.getTime() < twelveHoursAgo.getTime() //&&
              //(activityActualstart === null || activityActualend === null)
            ) {
              pendingActivity = [...pendingActivity, jobDetail];
            } //If the current activity is before 12 hours then add it to pending activity
            const twelveHoursLater = new Date(
              currentDate.getTime() + 12 * 60 * 60 * 1000
            ); // Add 12 hours to the current date
            if (
              scheduledStart.getTime() >= twelveHoursAgo.getTime() &&
              scheduledStart.getTime() < twelveHoursLater.getTime()
            ) {
              currentActivity = [...currentActivity, jobDetail]; //If the current activity is within 12 hours then add it to current activity
            }
            if (activity.enforce === true)
              //add the enforced activities
              enforcedActivity = [...enforcedActivity, jobDetail];
            if (scheduledStart > twelveHoursLater) {
              //add the upcoming activities
              upcomingActivity = [...upcomingActivity, jobDetail];
              const sevenDaysDate =
                currentDate.getTime() + 7 * 24 * 60 * 60 * 1000;
            }
          }
          //Update the calenderdetails array with current activity
          calenderDetails = [
            ...calenderDetails,
            {
              title: activityName, //Title of the event

              extendedProps: {
                //Additional properties to be added in the calender details
                performerType: activity.performerType, //Performer  type of the activity, whether individual or group

                jobname: jobname,
                activityname: activityName,
                date: getFormattedDate(
                  activity.scheduledActivityStartTime
                ).toString(), //format the starttime to display in the calendar
              },
              date: getFormattedDate(
                activity.scheduledActivityStartTime
              ).toString(), //format the stop time to display in the calendar
              //color of the calendar event
              color:
                activityStatus === "Not Started"
                  ? "blue"
                  : activityStatus === "Sent For Approval"
                  ? "orange"
                  : activityStatus === "Started" ||
                    activityStatus === "Completed"
                  ? "green"
                  : activityStatus === "Review Started"
                  ? "orange"
                  : "red",
            },
          ];
        });
      });
      let expectedActs = [];
      /*For upcoming jobs whose previous jobs are sent for approval */
      allJobDetailsTenant.map((currentJob) => {
        //Iterate through all jobs for the given tenant
        currentJob?.task?.activityList?.map((currentActivity, index) => {
          if (
            currentActivity?.sequence > 1 &&
            currentActivity.performer.toLowerCase() ===
              loggedInUser.toLowerCase() &&
            currentJob?.task?.activityList[index - 1]?.actvityStatus ===
              "Sent For Approval" &&
            currentActivity?.actvityStatus === "Not Started" //check whether the activity status of the previous activity in the sequence is not started
            //also check whether the current activity is not started then push the job details in the expectedActs array
          ) {
            expectedActs.push({
              ...currentActivity,
              activityStatus: currentActivity.actvityStatus,
              scheduledStartTime: getFormattedDateTime(
                currentActivity.scheduledActivityStartTime
              ),
              scheduledEndTime: getFormattedDateTime(
                currentActivity.scheduledActivityEndTime
              ),
              jobname: currentJob.jobName,
            });
          }
        });
      });
      setUpcomingDetails(expectedActs);

      if (calenderDetails.length === 0) {
        //reset the date based rows if  there are no activities

        setDateBasedRows([]);
        // setshowCalendar(true);
        setTabvalue("2");
        setSelectedDate(null);
      }
      //Update the states
      setUpcomingActivityDetails(upcomingActivity);
      setCurrentActivityDetails(currentActivity);
      setPendingActivityDetails(pendingActivity);
      setCalenderData(calenderDetails);
      setEnforcedActivityDetails(enforcedActivity);
      setReviewedActivityDetails(reviewedActivities);
      handleSetDateBasedRows(allActivities);
      //changed
    } catch (error) {
      console.error(error); //print the error
    }
  };

  //Wrap all functions to be called in useEffect
  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration(); //function to extend  the token expiration time

    await fetchData(); //Function to fetch datea
    setShowpipispinner(false);
  };
  useEffect(() => {
    fetchAllotedPages();

    handleUseeffectFunctions();
  }, []);
  //Function to fetch the pages alloted to the user and navigate to restricted page if the current page is not alloted
  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages?.includes(currentPathName)) navigate("/restricted");
  };
  //useEffect called when an activity is updated,handled through renderTrigger
  useEffect(() => {
    handleCallUseEffectOnValueChange();
  }, [renderTrigger]);
  //Function called in useEffect which is called when an activity is updated
  const handleCallUseEffectOnValueChange = async () => {
    setDisabledButton([]); //The array which contains the list of activities whose start , stop button is disabled is reset
    setUploadFileDisabled([]); //The array which contains the list of activities whose start , stop button is disabled is reset

    await handleUseeffectFunctions();
  };
  //Useffect called on interval
  useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 3000);

    return () => clearInterval(interval);
  }, [jobData]);

  //Component to be dispayed on ui
  return (
    <div>
      {/* Grid to wrap the calendar and tab */}
      <Grid container>
        <Grid item xs={12}>
          <Container maxWidth="lg" sx={{ padding: isMobile ? 0 : "" }}>
            <Grid container spacing={1} mt={isMobile ? 1 : 3}>
              <Grid item xs={12}>
                {!isMobile && (
                  <PaddedPaper elevation={3}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      {/* Chip to show the selected date */}
                      {!showCalendar && (
                        <Chip label={<>Jobs To Perform {selectedDate}</>} />
                      )}
                      {showCalendar && <Chip label="Calendar View" />}
                      <Box
                        className="tooltipbox"
                        sx={{ display: "flex", flexDirection: "column" }}
                      >
                        <Tooltip title="Calendar View On/Off" placement="top">
                          {/* Toggle button to switch between calendar view and tabular view */}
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
                      {/* Button to show stats  */}

                      {/* </>
                    )} */}
                    </Box>
                  </PaddedPaper>
                )}
                {!isMobile && (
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
                )}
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
                          }
                        }}
                      />

                      <BottomNavigationAction
                        label="View Stats" // Label for the button
                        icon={<ViewComfyIcon size="small" />} // Icon for the button
                        onClick={() => {
                          setStatsModal(true);
                        }}
                      />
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
                          // eventsSet={(events) => setCurrentEvents(events)}
                          //initialEvents={calenderData}
                          events={calenderData} //show the events by using the state calendardata
                          dateClick={handleDateClick} //function called on dateclick
                        />
                      </Box>
                    ) : (
                      <Box>
                        {/* render tabular view when date based rows is blank and showcalendar is false */}
                        {dateBasedRows.length === 0 ||
                        selectedDate === null ||
                        selectedDate === undefined ? (
                          <Box>
                            <TabContext value={tabvalue} >
                              <Box
                                sx={{ borderBottom: 1, borderColor: "divider" }}
                              >
                                <TabList
                                  onChange={(event, newValue) =>
                                    setTabvalue(newValue)
                                  }
                                  visibleScrollbar
                                  // variant="scrollable"
                                  // scrollButtons="auto"
                                  // aria-label="scrollable auto tabs example"
                                  
                                >
                                  {/* tab to show enforced activities */}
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
                                              enforcedActivityDetails.length //add length of enforced activities to badge
                                            }
                                            color="info"
                                          >
                                            <Typography
                                              sx={{
                                                fontSize: "0.85rem",
                                                fontWeight: "600",
                                              }}
                                            >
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
                                                <InfoIcon />
                                              </IconButton>{" "}
                                              Enforced Activities
                                            </Typography>
                                          </Badge>
                                        </div>
                                      }
                                      value="1"
                                    />
                                  )}
                                  {/* tab to show current activities */}
                                  <Tab
                                    label={
                                      <Badge
                                        badgeContent={
                                          currentActivityDetails.length
                                        } //add length of current activities  in the badge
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
                                              //display the definition of current activity on click
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Current Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in current date"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseEnter={(e) => {
                                              //display the definition of current activity on click
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Current Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in current date"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseLeave={(e) =>
                                              op.current.toggle(e)
                                            }
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Current Activities
                                        </Typography>
                                      </Badge>
                                    }
                                    value="2"
                                  />
                                  {/* tab to show pending activities */}
                                  <Tab
                                    label={
                                      <Badge
                                        badgeContent={
                                          pendingActivityDetails.length
                                        } //add the length of the pending activity details in the badge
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
                                              //add the definition of pending activity on click
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Pending Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in previous dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseEnter={(e) => {
                                              //display the definition of current activity on click
                                              //add the definition of pending activity on click
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Pending Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in previous dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseLeave={(e) =>
                                              op.current.toggle(e)
                                            }
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Pending Activities
                                        </Typography>
                                      </Badge>
                                    }
                                    value="3"
                                  />
                                  {/* tab to show upcoming activities */}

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
                                              //display the definition of upcoming activity on click
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Upcoming Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in upcoming dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseEnter={(e) => {
                                              e.stopPropagation();
                                              op.current.toggle(e);

                                              setCustomDialogHeader(
                                                "Upcoming Activity"
                                              );
                                              setCustomDialogContent(
                                                "The activities scheduled in upcoming dates"
                                              );
                                              setCustomDialogVisibility(true);
                                            }}
                                            onMouseLeave={(e) =>
                                              op.current.toggle(e)
                                            }
                                          >
                                            <InfoIcon />
                                          </IconButton>
                                          Upcoming Activities
                                        </Typography>
                                      </Badge>
                                    }
                                    value="4"
                                  />
                                  {/* tab to show enforced activities */}
                                  {reviewedActivityDetails.length > 0 && (
                                    <Tab
                                      label={
                                        <Badge
                                          badgeContent={
                                            reviewedActivityDetails.length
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
                                                //display the definition of upcoming activity on click
                                                e.stopPropagation();
                                                op.current.toggle(e);

                                                setCustomDialogHeader(
                                                  "Reviewed Activities"
                                                );
                                                setCustomDialogContent(
                                                  "The activities whose review is in progress"
                                                );
                                                setCustomDialogVisibility(true);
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
                                                setCustomDialogVisibility(true);
                                              }}
                                              onMouseLeave={(e) =>
                                                op.current.toggle(e)
                                              }
                                            >
                                              <InfoIcon />
                                            </IconButton>
                                            Activities Getting Reviewed
                                          </Typography>
                                        </Badge>
                                      }
                                      value="5"
                                    />
                                  )}
                                </TabList>
                              </Box>
                              {/* tab panel of enforced activities */}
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
                              {/* tab panel of current activities */}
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
                                  expectedUpcomingActivities={upcomingDetails}
                                  allJobDetailsForTenant={allJobsForTenant}
                                />
                              </TabPanel>
                              {/* tab panel of pending activities */}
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
                              {/* tab panel of upcoming activities */}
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
                              {/* tab panel of activities getting reviewed */}
                              {reviewedActivityDetails.length > 0 && (
                                <TabPanel value="5" sx={{ padding: 0 }}>
                                  <AcitivityDetailTable
                                    tableType={tableType}
                                    setBadgeValue={setBadgeValue}
                                    setTableType={setTableType}
                                    setRenderTrigger={setRenderTrigger}
                                    renderTrigger={renderTrigger}
                                    filter={filter}
                                    setFilter={setFilter}
                                    activityDetails={reviewedActivityDetails}
                                    setActivityDetails={
                                      setReviewedActivityDetails
                                    }
                                    jobDetails={jobData}
                                    isDisabled={isDisabledButton}
                                    setDisabled={setDisabledButton}
                                    uploadFileDisabled={uploadFileDisabled}
                                    setUploadFileDisabled={
                                      setUploadFileDisabled
                                    }
                                  />
                                </TabPanel>
                              )}
                            </TabContext>
                          </Box>
                        ) : (
                          // render when a date is clicked and there are activities present on that date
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
        {/* Stats Modal  to display the stats*/}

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
      {/* Overlay panel to display the explanation of the tabs*/}
      <OverlayPanel ref={op}>
        <div>{customDialogContent}</div>
      </OverlayPanel>
    </div>
  );
};

export default JobPerformer;
