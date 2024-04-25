import * as React from 'react';
import {useState} from 'react'
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import {
  Grid,Container
} from "@mui/material";
import ActivityReviewTable from './ActivityReviewTable'
import SelfJobTable from './SelfJobTable'
import axios from 'axios';


/*
Row.propTypes = {
  row: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
    history: PropTypes.arrayOf(
      PropTypes.shape({
        amount: PropTypes.number.isRequired,
        customerId: PropTypes.string.isRequired,
        date: PropTypes.string.isRequired,
      }),
    ).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
  }).isRequired,
};
*/
const rows = [
  {
    "activityWaitingTime": -2809,
    "activitylists": "",
    "adhoc": false,
    "approver": "avrajit.roy@greenwave.co.in",
    "completedJob": 0,
    "currentActivityName": "2nd Activity",
    "jobCount": 0,
    "jobID": "J20231127113157968",
    "jobRemainingTime": 0,
    "jobStatus": "Not Started",
    "pendingJob": 0,
    "performerLists": "",
    "priority": "Normal",
    "rejectedjob": 0,
    "reviewerIntimationTime": "1899-12-31T18:30:00.000+00:00",
    "scheduledJobEndTime": "2023-11-27T06:40:00.000+00:00",
    "scheduledJobStartTime": "2023-11-27T06:30:00.000+00:00",
    "task": {
      "activityList": [
        {
          "activityId": "A202311271125472547",
          "activityName": "2nd Activity",
          "actualActivityEndTime": "1899-12-31T18:30:00.000+00:00",
          "actualActivityStartTime": "1899-12-31T18:30:00.000+00:00",
          "actvityBtnDisableOnCompletion": false,
          "actvityBtnDisbleForActvtOrder": false,
          "actvityStatus": "Not Started",
          "actvtCount": 0,
          "assetAvailable": true,
          "assetAvlReasons": [],
          "assetName": "Asset 1",
          "available": true,
          "booleanForActivityStatus": false,
          "buffer": 0,
          "completedActivity": 0,
          "disable": false,
          "disableForAction": false,
          "duration": 5,
          "enforce": false,
          "groupOrDept": false,
          "logbook": "Fiama L&J Smooth Skin SG Bulk",
          "notBelongToApprover": false,
          "notBelongToPerformer": false,
          "pendingActivity": 0,
          "performerAvlReasons": [],
          "rejectedActivity": 0,
          "scheduledActivityEndTime": "2023-11-27T06:40:00.000+00:00",
          "scheduledActivityStartTime": "2023-11-27T06:35:00.000+00:00",
          "sequence": 2,
          "taskId": "T202311271124482448"
        }
      ],
      "noOfActivites": 0,
      "statusTransition": 0,
      "taskId": "T202311271124482448",
      "taskName": "Nimyle and GBB",
      "userDeptsList": [],
      "userGroupsList": []
    },
    "weekdays": 5
  },
  {
    "activityWaitingTime": 153,
    "activitylists": "",
    "adhoc": false,
    "approver": "avrajit.roy@greenwave.co.in",
    "completedJob": 0,
    "currentActivityName": "1st Activity",
    "jobCount": 0,
    "jobID": "J20240422134440474",
    "jobRemainingTime": 0,
    "jobStatus": "Not Started",
    "pendingJob": 0,
    "performerLists": "",
    "priority": "Critical",
    "rejectedjob": 0,
    "reviewerIntimationTime": "1899-12-31T18:30:00.000+00:00",
    "scheduledJobEndTime": "2024-04-22T08:30:00.000+00:00",
    "scheduledJobStartTime": "2024-04-22T08:20:00.000+00:00",
    "task": {
      "activityList": [
        {
          "activityId": "A202311271125332533",
          "activityName": "1st Activity",
          "actualActivityEndTime": "1899-12-31T18:30:00.000+00:00",
          "actualActivityStartTime": "1899-12-31T18:30:00.000+00:00",
          "actvityBtnDisableOnCompletion": false,
          "actvityBtnDisbleForActvtOrder": false,
          "actvityStatus": "Not Started",
          "actvtCount": 0,
          "assetAvailable": true,
          "assetAvlReasons": [],
          "assetName": "Asset 1",
          "available": true,
          "booleanForActivityStatus": false,
          "buffer": 0,
          "completedActivity": 0,
          "disable": false,
          "disableForAction": false,
          "duration": 5,
          "enforce": false,
          "groupOrDept": false,
          "logbook": "Nimyle FC Pine Bulk",
          "notBelongToApprover": false,
          "notBelongToPerformer": false,
          "pendingActivity": 0,
          "performerAvlReasons": [],
          "rejectedActivity": 0,
          "scheduledActivityEndTime": "2024-04-22T08:25:00.000+00:00",
          "scheduledActivityStartTime": "2024-04-22T08:20:00.000+00:00",
          "sequence": 1,
          "taskId": "T202311271124482448"
        },
        {
          "activityId": "A202311271125472547",
          "activityName": "2nd Activity",
          "actualActivityEndTime": "1899-12-31T18:30:00.000+00:00",
          "actualActivityStartTime": "1899-12-31T18:30:00.000+00:00",
          "actvityBtnDisableOnCompletion": false,
          "actvityBtnDisbleForActvtOrder": false,
          "actvityStatus": "Not Started",
          "actvtCount": 0,
          "assetAvailable": true,
          "assetAvlReasons": [],
          "assetName": "Asset 1",
          "available": true,
          "booleanForActivityStatus": false,
          "buffer": 0,
          "completedActivity": 0,
          "disable": false,
          "disableForAction": false,
          "duration": 5,
          "enforce": false,
          "groupOrDept": false,
          "logbook": "Fiama L&J Smooth Skin SG Bulk",
          "notBelongToApprover": false,
          "notBelongToPerformer": false,
          "pendingActivity": 0,
          "performerAvlReasons": [],
          "rejectedActivity": 0,
          "scheduledActivityEndTime": "2024-04-22T08:30:00.000+00:00",
          "scheduledActivityStartTime": "2024-04-22T08:25:00.000+00:00",
          "sequence": 2,
          "taskId": "T202311271124482448"
        }
      ],
      "noOfActivites": 0,
      "statusTransition": 0,
      "taskId": "T202311271124482448",
      "taskName": "Nimyle and GBB",
      "userDeptsList": [],
      "userGroupsList": []
    },
    "weekdays": 5
  }
]

// Create a function to generate a new row with a given job ID
function generateRow(jobId) {
  return {
    "Job ID": jobId,
    "Job Name":"Job1",
    "Status": "Manufacturing",
    "Critical": "5 Days 23 Hours 22 Minutes overdue",
    "Schedule Start Time": "15/04/2024 12:58:00",
    "Schedule Stop Time": "15/04/2024 13:28:00",
    "Priority": "Critical",
    "Status": "NotStarted",
    "Order": [
      {
        "Activity Name": "Dispensing",
        "Log book": "72053 Vivel BW Mint Cucumber",
        "Schedule Start Time": "13/04/2024 12:38:00",
        "Schedule Stop Time": "15/04/2024 12:58:00",
        "Actual Start Time": "12/04/2024 14:17:04",
        "Actual Stop Time": "-",
        "Status": "Started",
        "Attachment": "",
        "Action": ""
      },
      {
        "Activity Name": "Manufacturing",
        "Log book": "Vivel Mint Cucumber BW Wonder B",
        "Schedule Start Time": "15/04/2024 12:58:00",
        "Schedule Stop Time": "15/04/2024 13:28:00",
        "Actual Start Time": "-",
        "Actual Stop Time": "-",
        "Status": "Not Started",
        "Attachment": "",
        "Action": ""
      },
      {
        "Activity Name": "Packing",
        "Log book": "Nimyle FC Pine Bulk",
        "Schedule Start Time": "15/04/2024 13:28:00",
        "Schedule Stop Time": "15/04/2024 14:03:00",
        "Actual Start Time": "18/04/2024 17:23:44",
        "Actual Stop Time": "-",
        "Status": "Not Started",
        "Attachment": "",
        "Action": ""
      }
    ]
  };
}
export default function ActivityReviewer(){
  const [jobs,setJobs]=useState([])
  const reviewer='info@greenwave.co.in'
  const fetchData=async()=>{
    try {
      
      const username = 'user123';
      const password = 'pass123';

      // Encode the username and password in base64
      const credentials = btoa(`${username}:${password}`);
      
        const response = await axios.get(`http://localhost:8099/jobs/jobreview/${reviewer}`, {
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/json"
          }
        });
        const data = response.data;
        console.log("Data===="+JSON.stringify(data))
        setJobs(data)
        
      }catch{

      }
    }

    React.useEffect(()=>{
      fetchData()
    },[])
    React.useEffect(()=>{
      const interval = setInterval(() => {
          fetchData()
       console.log("Interval called")
     }, 10000);
     return () => clearInterval(interval);
   
   },[])
  return (
      <Grid container>
      <Grid container spacing={5}>
  <Grid item xs={12} mt={3}>
  <Container maxWidth="lg">
  <Paper elevation={4}sx={{ display: 'flex', justifyContent: 'center',height: "10vh", alignItems: 'center'}}>

  <Typography variant="body1" fontWeight='bold' sx={{ fontFamily: 'Arial, sans-serif' }}>
   Activities To Review
</Typography>

  </Paper>
  <Paper elevation={4}>
  
    <ActivityReviewTable rows={jobs} />
       
    </Paper>
    </Container>
    </Grid>
    <Grid item xs={12} mt={3}>
    <Container maxWidth="lg">
    <Paper elevation={4}sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center',height: "10vh"}}> 
    <Typography variant="body1" fontWeight='bold' sx={{ fontFamily: 'Arial, sans-serif' }}>
  Self Jobs To Review
            </Typography>
          </Paper>
    <Paper elevation={4}>
        
        <SelfJobTable rows={jobs}/>
    </Paper>
    </Container>
    </Grid>
    </Grid>
  </Grid>
  );
}
