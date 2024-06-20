import React, { useEffect, useState } from 'react';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {Button, InputAdornment, TextField, Tooltip } from "@mui/material";
import Collapse from '@mui/material/Collapse';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import  axios  from 'axios'
import SearchIcon from '@mui/icons-material/Search';

import { Link, json, useNavigate } from 'react-router-dom';
import ConfirmationDialog from './ConfirmationDialog';
import Timeline from './Timeline';
import CustomTimeline from './Timeline';

const styles = {
  typography: {
    fontSize: '0.9rem',
    color: 'white',
    fontWeight: 400,
  },
  jobHead: {
    backgroundColor: '#263238',
  },
  activityHead: {
    backgroundColor: '#546e7a',
  },
};

export default function ApproveTable({ rows ,filter, setFilter,isDisabled,setDisabled}) {
  ////console.log("ROWS:::"+JSON.stringify(rows))
  const [openRows, setOpenRows] = useState(Array(rows.length).fill(false));
  const [remarks,setRemarks]=useState(null)
  const [openDialog,setOpenDialog]=useState(false)
  const [jobHandleConfirm,setJobHandleConfirm]=useState(null)
  const [valueHandleConfirm,setValueHandleConfirm]=useState(null)
  const [timelineEvent,setTimelineEvent]=useState([])
  const navigate=useNavigate()

  const filteredRows = rows.filter((row) => {
    if (rows && rows.length > 0) {
      return Object.values(row).some((value) =>
        typeof value === 'string' && value.toLowerCase().includes(filter.toLowerCase())
      );
    }
    
  });
  
  
  const convertToDate=(date)=>{
    console.log("Convert to date:",date)
    const dateParts = date.split(/[T\-:]/);
          let formattedDate = dateParts[0]+"-"+dateParts[1]+"-"+dateParts[2]+","+dateParts[3]+":"+dateParts[4]
            
          console.log("Formatted Date",formattedDate)
          return formattedDate;
  }

  function handleLinkClick(row,activity) {
    // console.log("handleClick Reviewer",{
    //   jobId: "row.jobID",
    //   activityId: "activity.activityId",
    //   userId: "info@greenwave.co.in",//Later on it will be changed dynamically
    //   formName: "activity.logbook",
    //   versionNumber: null,
    //   transactionData:null,//for the first time the transaction data is null
    // })
    navigate("/workflow/LogbookForm",  {
      state:{
        jobId: row.jobID,
        activityId: activity.activityId,
        userId: sessionStorage.getItem("username"),//Later on it will be changed dynamically
        formName: activity.logbook,
        versionNumber: 1,
        transactionData:null,//for the first time the transaction data is null
      }
  
    });
  
    // navigate({pathname:"/LogbookForm", 
    //   state: "Hello"
    // });
  }
const handleFilterChange=(event)=>{
  ////console.log("Filter::"+event.target.value)
  setFilter(event.target.value)
  
}
// const handleLinkClick = (row,activity) => {
//   console.log("handleClick",{
//     jobId: row.jobID,
//     activityId: activity.activityId,
//     userId: "info@greenwave.co.in",//Later on it will be changed dynamically
//     formName: activity.logbook,
//     versionNumber: null,
//     transactionData:null,//for the first time the transaction data is null
//   })
//   navigate("/LogbookForm",  {
//     state:{
//       jobId: 1,
//       activityId: activity.activityId,
//       userId: "info@greenwave.co.in",//Later on it will be changed dynamically
//       formName: activity.logbook,
//       versionNumber: 1,
//       transactionData:1,//for the first time the transaction data is null
//     }

//   });

//   // navigate({pathname:"/LogbookForm", 
//   //   state: "Hello"
//   // });
// }
   const handleConfirm=()=>{
    setOpenDialog(false)
    
    handleApproveReject(jobHandleConfirm,valueHandleConfirm)
  }
  const handleDialogOpen=(job,approveOrRejectValue)=>{
    setDisabled([...isDisabled,job])
    setOpenDialog(true)
    setJobHandleConfirm(job)
    setValueHandleConfirm(approveOrRejectValue)
  }

  

  // const handleRowClick = (index) => {
  //   const newOpenRows = [...openRows];
  //   newOpenRows[index] = !newOpenRows[index];
  //   setOpenRows(newOpenRows);
  //   setTimelineEvent(rows.index)
    
  // };
  const handleRowClick = (index) => {
    ////console.log("Handle row click");
    const newRows = Array(rows.length).fill(false);
    let newOpenRows = null;
    newOpenRows = openRows.length === 0 ? newRows : openRows;
    newOpenRows = newOpenRows.map((row, i) => (i === index ? !row : false));
    let timeline = [];
    console.log(rows[index].task.activityList)
    rows[index].task.activityList.forEach(item => {
        const sequence = item.sequence; // Extracting sequence from activityId
        const activityStatus = item.activityStatus;
        // Check if a sequence object already exists
        const sequenceObject = timeline.find(obj => obj.sequence === sequence);
        if (sequenceObject) {
            // If sequence object exists, push activity to its activity array
            sequenceObject.activity.push({ activityName: item.activityName,activityStatus: item.actvityStatus });
        } else {
            // If sequence object does not exist, create a new sequence object
            console.log("Activitystatus:"+activityStatus)
            timeline.push({
                sequence,
                activity: [{ activityName: item.activityName, activityStatus:item.actvityStatus }],
                
            });
        }
    });
    console.log("Event:::"+JSON.stringify(timeline))
    setTimelineEvent(timeline);
    setOpenRows(newOpenRows);
};

  const handleReview=(job)=>{
    setDisabled([...isDisabled,job])
    const updatedJob = {
      ...job,
      reviewerIntimationTime:new Date(),
      jobStatus:'Review Started'
    };
    submitToDb(updatedJob)
  }

  const handleApproveReject=(job,approveOrRejectValue)=>{
    const updatedJob = {
      ...job,
      
      jobStatus:approveOrRejectValue
    };
    
    submitToDb(updatedJob)
  }

  const submitToDb=async(job)=>{
    try{
      const response = await axios.put(`http://localhost:8084/tasks/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
          "Content-Type": "application/json"
        },
            
        
      });
      if(response.ok)
          return true
    }catch{
        return false
    }
    return false
}
  return (
    <Box>
      <Box sx={{display:'flex',flexDirection:'column', alignItems:'center'}}>
        <TextField
          id="search1"
          label="Search"
           value={filter}
          onChange={handleFilterChange}
           InputProps={{
             endAdornment: (
               <InputAdornment position="end">
                 <IconButton>
                   <SearchIcon />
                 </IconButton>
               </InputAdornment>
             ),
           }}
        />
        </Box>
    <TableContainer component={Paper} sx={{ maxHeight: 1000 }}>
      <Table aria-label="collapsible table" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell align="left" sx={styles.jobHead}></TableCell>
            
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Job Name</Typography>
            </TableCell>
            <TableCell align="left" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Tag Name</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Start Time</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Stop Time</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Priority</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Status</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Start Review</Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredRows.map((row, index) => (
            <React.Fragment key={index}>
              <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell>
                  <IconButton
                    aria-label="expand row"
                    size="small"
                    onClick={() => handleRowClick(index)}
                  >
                    {openRows[index] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  </IconButton>
                </TableCell>
                <TableCell align="right">
                  <Tooltip title={row.jobID}><Typography>{row.task.taskName}</Typography></Tooltip>
                </TableCell>
                <TableCell align="left">{row.groupId}</TableCell>
                
                <TableCell align="right">{convertToDate(row.scheduledJobStartTime)}</TableCell>
                <TableCell align="right">{convertToDate(row.scheduledJobEndTime)}</TableCell>
                <TableCell align="right">{row.priority}</TableCell>
                <TableCell align="right">{row.jobStatus}</TableCell>
                <TableCell align="right">
                    {row.reviewStarted && row.jobStatus!=='Review Started' &&
                    row.jobStatus!=='Completed' && row.jobStatus!=='Rejected' &&
                    (
                      <Button
                        variant="contained"
                        onClick={() => handleReview(row)}
                        disabled={isDisabled.includes(row)}
                        >Start Review
                      </Button>
                    )}
                    {row.jobStatus==='Review Started' &&
                    (
                      <Box sx={{display:'flex',flexDirection:'row'}}>
                      <Button
                        variant="contained" color="success"
                        onClick={() => handleDialogOpen(row,"Completed")}
                        disabled={isDisabled.includes(row)}
                        >Approve
                      </Button>&nbsp;&nbsp;
                      <Button
                      variant="contained" color="error"
                      onClick={() => handleDialogOpen(row,"Rejected")}
                        disabled={isDisabled.includes(row)}
                      >Reject
                    </Button>
                    </Box>
                    )}
                    
                  </TableCell>


              </TableRow>
              <TableRow>
                <TableCell sx={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
                  <Collapse in={openRows[index]} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1 }}>
                      <CustomTimeline events={timelineEvent}/>
                      <Table size="small" aria-label="purchases">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Order</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Activity Name</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Log book</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Schedule Start Time</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Schedule Stop Time</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Actual Start Time</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Actual Stop Time</TableCell>
                            <TableCell sx={{ ...styles.activityHead, ...styles.typography }}>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {row.task.activityList.map((activity, activityIndex) => (
                            <TableRow key={activityIndex}>
                              <TableCell>{activity.sequence}</TableCell>
                              <TableCell>{activity.activityName}</TableCell>
                              <TableCell>
            
          {activity.activityStatus!=='Not Started'||activity.activityStatus!=='Rejected'?(
              <Button
                // to={`/logbook`}
                // to={`/LogbookForm`, 
                // state: {
                //   jobId: row.jobID,
                //   activityId: activity.activityId,
                //   userId: "info@greenwave.co.in",//Later on it will be changed dynamically
                //   formName: activity.logbook,
                //   versionNumber: null,
                //   transactionData:null,//for the first time the transaction data is null
                // },
                //  }
                onClick={()=>{handleLinkClick(row,activity)}}
              >
                {activity.logbook}
              </Button>
            ): (
              <span>
                {activity.logbook}
              </span>
            )}</TableCell>
                              <TableCell>{convertToDate(activity.scheduledActivityStartTime)}</TableCell>
                              <TableCell>{convertToDate(activity.scheduledActivityEndTime)}</TableCell>
                              <TableCell>{activity.actualActivityStartTime===null?'-':convertToDate(activity.actualActivityStartTime)}</TableCell>
                              <TableCell>{activity.actualActivityEndTime===null?'-':convertToDate(activity.actualActivityEndTime)}</TableCell>
                              <TableCell>{activity.actvityStatus}</TableCell>
                              
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
      <ConfirmationDialog setOpen={setOpenDialog} open={openDialog} handleConfirm={handleConfirm}/>
    </TableContainer>
    </Box>
  );
}
