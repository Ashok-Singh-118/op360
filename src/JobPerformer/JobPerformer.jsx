import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Container,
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
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import React, { useEffect, useState } from "react";
import { deepOrange } from "@mui/material/colors";
import { formatDate } from "@fullcalendar/core";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import AcitivityDetailTable from "./AcitivityDetailTable";
import axios from "axios";
import { fetchJobs, getuserbyuseridandtenantid } from "./JobPerformerAPI";
import { decryptTokenId } from "../helper/AuthService";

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
  const [showCalendar, setshowCalendar] = useState(true);
  const [tabvalue, setTabvalue] = useState("1");
  const [currentActivityDetails, setCurrentActivityDetails] = useState([]);
  const [pendingActivityDetails, setPendingActivityDetails] = useState([]);
  const [upcomingActivityDetails, setUpcomingActivityDetails] = useState([]);
  const [allActivityDetails,setAllActivityDetails]=useState([])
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
  const [showpipispinner,setShowpipispinner]=useState(true)
  const [isDisabledButton,setDisabledButton]=useState([])
  const [uploadFileDisabled,setUploadFileDisabled]=useState([])
  const [tableType,setTableType]=useState("Individual")  

  //State to call use effect on change
  const [renderTrigger,setRenderTrigger]=useState(0)
  
  //const performer='ashok.singh@greenwave.co.in'
  const user = sessionStorage.getItem("username");
  const performer=decryptTokenId(user)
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
    const match = calenderData.find((dateObj) => {
      // Compare the date strings to find a match
      return dateObj.date === obj.dateStr;
    });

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

      setDateBasedRows(matchingObjects);
      setshowCalendar(false);
      setSelectedDate(obj.dateStr);
    }
  };
  const handleSetDateBasedRows=()=>{
    let matchingObjects = allActivityDetails.filter((activity) => {
      const scheduledStartDateTime =
        activity.scheduledStartTime.split(",")[0];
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
    if(matchingObjects)
      setDateBasedRows(matchingObjects)
  }

  const fetchData = async () => {
    try {
      const responseUserGroup=await getuserbyuseridandtenantid()
      const responsedata = responseUserGroup.data;
      let dept = responsedata.payload.department;
      let groups = responsedata.payload.group;
      let userlist = performer.concat(",", dept.trim(), ",", groups.join(","));
      const response=await fetchJobs(userlist)

      let data = response.data;
      setJobData(data);
      function getFormattedDateTime(currentDate) {
        var options = {
          //timeZone: 'Asia/Kolkata',
          hour12: false, // Use 24-hour format
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        };

        if (currentDate === undefined) return null;
        let date = new Date(currentDate);
        return date.toLocaleString("en-IN", options).replace(/\//g, "-");
      }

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
      let allActivities=[]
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

          getFormattedDateTime(scheduledStartTime);
          const jobDetail = {
            jobname: jobname,
            jobid: jobid,
            scheduledStartTime: getFormattedDateTime(scheduledStartTime),
            scheduledEndTime: getFormattedDateTime(scheduledEndTime),
            activityName: activityName,
            approver:item.approver,
            activityId: activityId,
            performerType: activity.performerType,
            logbook: logbook,
            activityStatus: activityStatus,
            activityActualstart:
              activityActualstart !== null
                ? getFormattedDateTime(activityActualstart)
                : "-",
            activityActualend:
              activityActualend !== null
                ? getFormattedDateTime(activityActualend)
                : "-",
            actFile: activity.actFile,
            performer: activity.performer,
            attachmentData: activity.activityFileData,
          };
          allActivities=[...allActivities,jobDetail]
          setAllActivityDetails(allActivities)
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
              date: getFormattedDate(
                activity.scheduledActivityStartTime
              ).toString(),
            },
          ];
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
      handleSetDateBasedRows()
      //changed
    } catch (error) {}
  };
  const handleUseeffectFunctions=async()=>{
    await fetchData()
    setShowpipispinner(false)
    
  }
  useEffect(() => {
    handleUseeffectFunctions();
  }, []);
 
  useEffect(() => {
    handleCallUseEffectOnValueChange()
  }, [renderTrigger]);
 const handleCallUseEffectOnValueChange=async()=>{
  await handleUseeffectFunctions();
  setDisabledButton([])
  setUploadFileDisabled([])
  }
  useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 1000);

    return () => clearInterval(interval);
  }, [jobData]);

  //setInterval(()=>{
  // setInitialStates()
  //},10000)

  return (
    <div>
      {showpipispinner &&
            <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
              <i className="pi pi-spin pi-spinner"  style={{ fontSize: '40px' }} />
              </div>
              
            }
      {!showpipispinner &&
      <Grid container>
        <Grid item xs={12}>
          <Container maxWidth="lg">
            {/* <Grid container spacing={2} mt={3}>
              <Grid item container xs={4} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper
                    elevation={24}
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography>Upcoming</Typography>
                    <Stack direction="row" spacing={2}>
                      <Button
                        variant="contained"
                        color="info"
                        startIcon={<InfoOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        {minorCount}
                      </Button>
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={
                          <WarningAmberOutlinedIcon fontSize="small" />
                        }
                        size="small"
                      >
                        {normalCount}
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        startIcon={<CancelOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        {criticalCount}
                      </Button>
                    </Stack>
                  </PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Job</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          0
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Activity</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          {upcomingActivityCount}
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={3} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={3} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item container xs={4} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper elevation={24}>Approved</PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Job</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          0
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Activity</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          {approvedActivityCount}
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={3} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={24} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item container xs={4} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper elevation={12}>Rejected</PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Job</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          0
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper
                      elevation={3}
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography>Activity</Typography>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          sx={{
                            bgcolor: deepOrange[500],
                            width: 24,
                            height: 24,
                          }}
                        >
                          0
                        </Avatar>
                      </Stack>
                    </PaddedPaper>
                  </Grid>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={12} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                  <Grid item xs={6}>
                    <PaddedPaper elevation={12} sx={{ height: "20vh" }}>
                      <div style={styles.container}>
                        <HorizontalGraph />
                      </div>
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid> */}
            <Grid container spacing={2} mt={3}>
              <Grid item xs={12}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Box sx={{ width: "100%", typography: "body1" }}>

                    <BootstrapTooltip
                      title="Calendar View On/Off"
                      placement="top"
                    >
                      <Switch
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
                    </BootstrapTooltip>
                    {!showCalendar &&
                    <ButtonGroup variant="contained" aria-label="Basic button group" sx={{marginLeft:'50vw'}}>
    
                        <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Individual')}}>
                          Individual
                        </Button>&nbsp;&nbsp;
                        <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Group')}}>
                          Group
                        </Button>&nbsp;&nbsp;
                        <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Department')}}>
                          Department
                        </Button>
                      </ButtonGroup>
                    }
                    {showCalendar ? (
                      <Box>
                        <Typography>Calendar View</Typography>

                        <FullCalendar
                          themeSystem="bootstrap5"
                          height="90vh"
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
                          // eventClick={handleEventClick}
                          // eventsSet={(events) => setCurrentEvents(events)}
                          //initialEvents={calenderData}
                          events={calenderData}
                          dateClick={handleDateClick}
                        />
                      </Box>
                    ) : (
                      <Box>
                        {dateBasedRows.length === 0 ? (
                          <Box>
                            <Typography>Tabular View</Typography>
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
                                  <Tab label="Current Job" value="1" />
                                  <Tab label="Pending Job" value="2" />
                                  <Tab label="Upcoming Job" value="3" />
                                </TabList>
                                
                              </Box>
                              <TabPanel value="1">
                                <AcitivityDetailTable
                                tableType={tableType}
                                setTableType={setTableType}
                                  filter={filter}
                                  renderTrigger={renderTrigger}
                                  setRenderTrigger={setRenderTrigger}
                                  setFilter={setFilter}
                                  activityDetails={currentActivityDetails}
                                  setActivityDetails={setCurrentActivityDetails}
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton} setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                                />
                              </TabPanel>
                              <TabPanel value="2">
                                <AcitivityDetailTable
                                  filter={filter}
                                  tableType={tableType}
                                setTableType={setTableType}
                                
                                  setRenderTrigger={setRenderTrigger}
                                  renderTrigger={renderTrigger}
                                  setFilter={setFilter}
                                  activityDetails={pendingActivityDetails}
                                  setActivityDetails={setPendingActivityDetails}
                                  jobDetails={jobData}
                                  isDisabled={isDisabledButton} setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                               
                                />
                              </TabPanel>
                              <TabPanel value="3">
                                <AcitivityDetailTable
                                tableType={tableType}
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
                                  isDisabled={isDisabledButton} setDisabled={setDisabledButton}
                                  uploadFileDisabled={uploadFileDisabled}
                                  setUploadFileDisabled={setUploadFileDisabled}
                               
                                />
                              </TabPanel>
                            </TabContext>
                          </Box>
                        ) : (
                          <Box>
                            <Grid>
                              <Typography>{selectedDate}</Typography>
                            </Grid>
                            <AcitivityDetailTable 
                            tableType={tableType}
                            setTableType={setTableType}
                            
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
      </Grid>
      }
      </div>
  );
};

export default JobPerformer;
