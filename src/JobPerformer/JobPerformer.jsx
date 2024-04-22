import {
  Avatar,
  Box,
  Button,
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
import HorizontalGraph from './HorizontalGraph'
import axios from "axios";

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
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start', // Align items at the top
    height: '100%', // Ensure container takes full height of Paper
    width:'100%'
  },
};
const JobPerformer = () => {
  const [showCalendar, setshowCalendar] = useState(true);
  const [tabvalue, setTabvalue] = useState("1");
  const [currentActivityDetails,setCurrentActivityDetails]=useState([])
  const [pendingActivityDetails,setPendingActivityDetails]=useState([])
  const [upcomingActivityDetails,setUpcomingActivityDetails]=useState([])
  const [upcomingActivityCount,setUpcomingActivityCount]=useState(0)
  const [approvedActivityCount,setApprovedActivityCount]=useState(0)
  const [rejectedActivityCount,setRejectedActivityCount]=useState(0)
  const [criticalCount,setCriticalCount]=useState(0)
  const [normalCount,setNormalCount]=useState(0)
  const [minorCount,setMinorCount]=useState(0)
  const [jobData,setJobData]=useState(null)
  const[calenderData,setCalenderData]=useState([])
  const performer='ashok.singh@greenwave.co.in'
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
  const fetchData=async()=>{
    try {
      
      const username = 'user123';
      const password = 'pass123';

      // Encode the username and password in base64
      const credentials = btoa(`${username}:${password}`);
      
        const response = await axios.get(`http://localhost:8099/jobperform/joblistperformer/${performer}`, {
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/json"
          }
        });
        
        const data = response.data;
        console.log("Data===="+JSON.stringify(data))
        setJobData(data)
        function getFormattedDateTime(currentDate) {
          var options = {
            timeZone: 'Asia/Kolkata',
            hour12: false, // Use 24-hour format
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          };
          return currentDate.toLocaleString('en-IN', options).replace(/\//g, '-');
        }
        

        function getFormattedDate(currentDate) {
          var options = {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: '2-digit',  
            year: 'numeric',
          };
          let date=currentDate.toLocaleString('en-IN', options).replace(/\//g, '-');
          console.log("Current date========>")
          console.log(date)
          return date 
          //currentDate.toLocaleString('en-IN', options).split('T')[0].replace(/\//g, '-');
        }


        data.forEach(item => {
          const jobname = item.task.taskName;
          //console.log("Data===>"+JSON.stringify(item))
          const jobid=item.jobID
          //console.log("Job:"+jobid)
          // Loop through each activity in the activityList
          item.task.activityList.forEach(activity => {
            const activityName = activity.activityName;
            const logbook=activity.logbook;
            const scheduledStartTime =(activity.scheduledActivityStartTime);
            const scheduledEndTime = (activity.scheduledActivityEndTime);
        
            const activityActualstart=activity.actualActvtyStrt;
            const activityActualend=activity.actualActvtEnd;
            const activityId=activity.activityId
            //console.log("Activity: "+activityActualstart+"    ----   "+activityActualend)
            const activityStatus=activity.actvityStatus;
            const priority=item.priority
            const jobDetail={jobname:jobname,jobid:jobid,scheduledStartTime:getFormattedDateTime(new Date(scheduledStartTime)),scheduledEndTime:getFormattedDateTime(new Date(scheduledEndTime))
              ,activityName:activityName,activityId:activityId,
              logbook:logbook,activityStatus:activityStatus
              ,activityActualstart:activityActualstart!=='-'?getFormattedDateTime(new Date(activityActualstart)):'-',activityActualend:activityActualend!=='-'?getFormattedDateTime(new Date(activityActualend)):'-'
            }
              if(new Date(scheduledStartTime).getDate()===new Date().getDate())
                setCurrentActivityDetails(prev=>([...prev,jobDetail]))
              if(new Date(scheduledStartTime).getDate()<new Date().getDate()&& activityActualstart!=='-'&& activityActualend!=='-')
                setPendingActivityDetails(prev=>([...prev,jobDetail]))
              if(new Date(scheduledStartTime).getDate()>new Date().getDate()){
                setUpcomingActivityDetails(prev=>([...prev,jobDetail]))
                //console.log("Scheduled date: "+new Date(scheduledStartTime)+" Current Date: "+new Date())
                const sevenDaysDate = new Date().getTime() + (7 * 24 * 60 * 60 * 1000); 
                //console.log("Seven day date:"+sevenDaysDate)
                 if(new Date(scheduledStartTime).getTime()<=sevenDaysDate){
                   setUpcomingActivityCount((prev)=>(prev+1))
                   }
              }
              setCalenderData(prev=>[...prev,{title:activityName,date:getFormattedDate(activity.scheduledActivityStartTime).toString()}])
                 
              if(activityStatus==='Completed')
                setApprovedActivityCount(prev=>(prev+1))
                if(activityStatus==='Rejected')
                setApprovedActivityCount(prev=>(prev+1))
              console.log("Activity priority===>"+priority)
            
                if(priority==='Critical')
                setCriticalCount(prev=>(prev+1))
                if(priority==='Major')
                setNormalCount(prev=>(prev+1))
                if(priority==='Minor')
                setMinorCount(prev=>(prev+1))



            // Print the extracted information for each activity
             //console.log(`Job Name: ${jobname}, Job ID: ${jobid}, Scheduled Start Time: ${scheduledStartTime}, Scheduled End Time: ${scheduledEndTime}, Activity Name: ${activityName}
             //Logbook:${logbook}, activitystart: ${activityActualstart}, activityend: ${activityActualend}, activityStatus:${activityStatus}`);
          });
        });
        //console.log("Module data=========>", JSON.stringify(data));
       
      } catch (error) {
      console.error('Error fetching data:', error);
    }
    }
    useEffect(()=>{
     fetchData()
      },[])
  
      // useEffect(()=>{
      //   console.log(calenderData)
      //    },[calenderData])
     
  
      useEffect(()=>{
     const interval = setInterval(() => {
         fetchData()
      setInitialStates();
    }, 10000);

    return () => clearInterval(interval);
  
  },[jobData])
 
  //setInterval(()=>{
   // setInitialStates()
  //},10000)
  
  return (
    <>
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
                              onChange={(event) =>
                                setshowCalendar(event.target.checked)
                              }
                              inputProps={{ "aria-label": "controlled" }}
                            />
                            
                    </BootstrapTooltip>
                    {showCalendar ? (
                      <Box>
                          <Typography>
                           Calendar View 
                           </Typography>
                            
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
                          />
                          </Box>
                        ):(
                          <Box>
                            <Typography>
                            Tabular View
                          </Typography>
                    <TabContext value={tabvalue}>
                      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                        <TabList
                          onChange={(event, newValue) => setTabvalue(newValue)}
                          aria-label="lab API tabs example"
                        >
                          <Tab label="Current Job" value="1" />
                          <Tab label="Pending Job" value="2" />
                          <Tab label="Upcoming Job" value="3" />
                        </TabList>
                      </Box>
                      <TabPanel value="1">
                        
                        <AcitivityDetailTable activityDetails={currentActivityDetails} setActivityDetails={setCurrentActivityDetails} jobDetails={jobData}/>
                      
                      </TabPanel>
                      <TabPanel value="2">
                        
                          
                        <AcitivityDetailTable activityDetails={pendingActivityDetails} setActivityDetails={setPendingActivityDetails}  jobDetails={jobData}/>
                        
                      </TabPanel>
                      <TabPanel value="3">
                         
                        
                        <AcitivityDetailTable activityDetails={upcomingActivityDetails} setActivityDetails={setUpcomingActivityDetails}  jobDetails={jobData}/>
                        
                      </TabPanel>
                    </TabContext>
                    </Box>
                        )}
                  </Box>
                </PaddedPaper>
              </Grid>
            </Grid>
          </Container>
        </Grid>
      </Grid>
    </>
  );
};

export default JobPerformer;
