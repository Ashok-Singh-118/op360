import React, { useState } from 'react';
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
import Collapse from '@mui/material/Collapse';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import {Button, TextField } from "@mui/material";

import  axios  from 'axios'


export default function SelfJobTable({ rows }) {
  const [remarks,setRemarks]=useState(null)
  
  const styles = {
    typography: {
      fontSize: '0.9rem',
      color: 'white',
      fontWeight: 'bold', // Changed from 400 to 'bold'
    },
    jobHead: {
      backgroundColor: '#263238',
    },
    activityHead: {
      backgroundColor: '#546e7a',
    },
  };

  const [openRows, setOpenRows] = useState(Array(rows.length).fill(false));

  const handleRowClick = (index) => {
    const newOpenRows = [...openRows];
    newOpenRows[index] = !newOpenRows[index];
    setOpenRows(newOpenRows);
  };
  const handleRemarksChange=(event)=>{
    event.preventDefault()
    setRemarks(event.target.value)
    console.log("Remarks:"+event.target.value)

  }
  const handleReview=(job,activity)=>{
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
        const currentDate=new Date().toLocaleString('en-IN', options).replace(/\//g, '-')
    let updatedActivity={
      ...activity,
      reviewerActivityStartTime:new Date(),
      actvityStatus:'Review Started'
      //reviewerActivityStopTime:currentDate
    }
    const updatedJob = {
      ...job,
      task: {
        ...job.task,
        activityList: [{...updatedActivity}]
      }
    };//console.log("Job====>"+JSON.stringify(updatedJob))
    //console.log("Date==="+new Date())
    submitToDb(updatedJob)
    setRemarks(null)
  }

  const handleApproveReject=(job,activity,approveOrRejectValue)=>{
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
        const currentDate=new Date().toLocaleString('en-IN', options).replace(/\//g, '-')
    let updatedActivity={
      ...activity,
      //reviewerActivityStartTime:currentDate,
      reviewerActivityStopTime:new Date(),
      actvityStatus:approveOrRejectValue,
      remarks:remarks!=null?remarks:activity.remarks,
      actualActivityStartTime:approveOrRejectValue==='Rejected'?null:activity.actualActivityStartTime,
      actualActivityEndTime:approveOrRejectValue==='Rejected'?null:activity.actualActivityEndTime
    }
    const updatedJob = {
      ...job,
      task: {
        ...job.task,
        activityList: [{...updatedActivity}]
      }
    };
    const isSaved=submitToDb(updatedJob)
    if(isSaved===false)
      return
    
  }

  const submitToDb=async(job)=>{
    try{
      console.log("Submit to db===>"+JSON.stringify(job))
    const response = await axios.put(`http://localhost:8084/tasks/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
        headers: {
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
    <TableContainer component={Paper} sx={{ maxHeight: 340 }}>
      <Table aria-label="collapsible table" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell align="left" sx={styles.jobHead}></TableCell>
            <TableCell align="left" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Job ID</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Job Name</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Logbook</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Performer</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Start Time</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Stop Time</Typography>
            </TableCell>
                         
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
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
                <TableCell align="left">{row.jobID}</TableCell>
                <TableCell align="right">{row.task.taskName}</TableCell>
                <TableCell align="right">{row.task.activityList[0].logbook}</TableCell>
                <TableCell align="right">{row.approver}</TableCell>
                <TableCell align="right">{row.scheduledJobStartTime}</TableCell>
                <TableCell align="right">{row.scheduledJobEndTime}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
                  <Collapse in={openRows[index]} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1 }}>
                      <Table size="small" aria-label="purchases">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Order</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Activity Name</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Logbook</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Schedule Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Schedule Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Actual Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Actual Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Status</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Attachment</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Remarks</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Action</Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {row.task.activityList.map((activity, activityIndex) => (
                            <TableRow key={activityIndex}>
                              <TableCell>{activity.sequence}</TableCell>
                              <TableCell>{activity.activityName}</TableCell>
                              <TableCell>{activity.logbook}</TableCell>
                              <TableCell>{activity.scheduledActivityStartTime}</TableCell>
                              <TableCell>{activity.scheduledActivityEndTime}</TableCell>
                              <TableCell>{activity.actualActivityStartTime.getFullYear<1900?'-':activity.actualActivityStartTime}</TableCell>
                              <TableCell>{activity.actualActivityEndTime.getFullYear<1900?'-':activity.actualActivityEndTime}</TableCell>
                              <TableCell>{activity.actvityStatus}</TableCell>
                              <TableCell>{activity.attachment}</TableCell>
                              {/* Assuming "Attachment" and "Action" are properties of activity */}
                              <TableCell>
                              {(activity.actvityStatus==='Review Started')?
                              (<TextField id="remarks" label="Remarks" sx={{width:'100px'}} variant="outlined" onChange={handleRemarksChange}></TextField>):
                              (<Typography>{activity.remarks}</Typography>)}</TableCell>
                              <TableCell>
                              {(activity.actvityStatus==='Sent For Approval')&&
                                <Button
                                  variant="contained"
                                  onClick={() => handleReview(row,activity)}
                                  //disabled={!(activity.actvityStatus==='Sent For Approval')}
                                >Start Review
                                </Button>
                                }
                                {(activity.actvityStatus==='Review Started')&&
                                <Box sx={{display:'flex',flexDirection:'row'}}>
                                <Button
                                  variant="contained"
                                  onClick={() => handleApproveReject(row,activity,'Approved')}
                                //disabled={!(activity.actvityStatus==='Sent For Approval')}
                                >Approve
                                </Button>&nbsp;&nbsp;
                                <Button
                                variant="contained"
                                onClick={() => handleApproveReject(row,activity,'Rejected')}
                                //disabled={!(activity.actvityStatus==='Sent For Approval')}
                              >Reject
                              </Button></Box>
                                }
                              </TableCell>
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
    </TableContainer>
  );
}
