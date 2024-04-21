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
const rows = [];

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
const rows1=[]
function generateRow1(jobId) {
    return{
    "Job ID": "J20240412124055572",
    "Job Name": "Job1",
    "Logbook": "72053 Vivel BW Mint Cucumber",
    "Performer": "John Doe",
    "Schedule Start Time": "15/04/2024 12:58:00",
    "Schedule Stop Time": "15/04/2024 13:28:00",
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
  }
}// Add more rows as needed...


// Generate 30 more rows with unique IDs
for (let i = 0; i < 30; i++) {
  rows.push(generateRow(`J2024041212405557${i}`));
}
// Generate 30 more rows with unique IDs
for (let i = 0; i < 30; i++) {
  rows1.push(generateRow1(`J2024041212405557${i}`));
}

export default function ActivityReviewer(){
  return (
      <Grid container>
      <Grid container spacing={5}>
  <Grid item xs={12} mt={3}>
  <Container maxWidth="lg">
  <Paper elevation={4}sx={{ display: 'flex', justifyContent: 'center',height: "10vh",bgcolor:'black', alignItems: 'center'}}>

    <Typography variant="body1" fontWeight="bold" color="white">
        Activities To Review
    </Typography>
  </Paper>
  <Paper elevation={4}>
  
    <ActivityReviewTable rows={rows} />
       
    </Paper>
    </Container>
    </Grid>
    <Grid item xs={12} mt={3}>
    <Container maxWidth="lg">
    <Paper elevation={4}sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center',bgcolor:'black',height: "10vh"}}> 
    <Typography variant="body1" fontWeight="bold" color='white'>
                Self Jobs To Review
            </Typography>
          </Paper>
    <Paper elevation={4}>
        
        <SelfJobTable rows={rows1}/>
    </Paper>
    </Container>
    </Grid>
    </Grid>
  </Grid>
  );
}
