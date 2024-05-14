import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Rating } from "primereact/rating";
import { Tag } from "primereact/tag";
import { Box, Button, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { PrimeReactProvider } from "primereact/api";
import SearchIcon from '@mui/icons-material/Search';

// import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Link, useNavigate } from "react-router-dom";
import { Paper } from "@mui/material";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { Typography } from "@mui/material";
import { styled } from '@mui/material/styles';

import  axios  from 'axios'
// import { Toast } from "primereact/toast";
export default function ActivityDetailTable({ activityDetails,filter,setFilter, setActivityDetails, jobDetails}) {
  const [tableType,setTableType]=useState(null) 
  const [fileContent,setFileContent]=useState(null)
  const navigate=useNavigate()
  const filteredRows = activityDetails.filter((row) => {
    if (activityDetails && activityDetails.length > 0) {
      return Object.values(row).some((value) =>
        typeof value === 'string' && value.toLowerCase().includes(filter.toLowerCase())
      );
    }
    
  });
  console.log("activityDetails=>"+JSON.stringify(filteredRows)) 
  
    function parseDateTime(dateTimeString) {
    
    ////console.log("PArse date time::"+dateTimeString)
      let [datePart, timePart] = dateTimeString.split(", ");
      if(timePart===undefined)
      [datePart, timePart] = dateTimeString.split(" ");
    ////console.log(timePart+"***************"+datePart)
    //////console.log(timePart)
    // Split the date part into day, month, and year
    const [day, month, year] = datePart.split("-").map(Number);

    // Split the time part into hours, minutes, and seconds
    const [hours, minutes, seconds] = timePart.split(":").map(Number);

    // Create a new Date object
    return new Date(year, month - 1, day, hours, minutes, seconds);
}
    function compareObjects(obj1, obj2) {
  // Get the keys of both objects
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) {
      //////console.log("Length mismatched:") 
    return false;
  }

  // Check if all property values match
  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) {
        //////console.log("Key mismatched:"+key+"-------"+obj1[key] +"!=="+ obj2[key]) 
    
    return false;
    }
  }
  
  return true;
}
function handleLinkClick(row)  {
  console.log("handleClick Reviewer",{
    jobId: "row.jobID",
    activityId: "activity.activityId",
    userId: "info@greenwave.co.in",//Later on it will be changed dynamically
    formName: "activity.logbook",
    versionNumber: null,
    transactionData:null,//for the first time the transaction data is null
  })
  navigate("/LogbookForm",  {
    state:{
      jobId: row.jobId,
      activityId: row.activityId,
      userId: "info@greenwave.co.in",//Later on it will be changed dynamically
      formName: row.logbook,
      versionNumber: 1,
      transactionData:1,//for the first time the transaction data is null
    }

  });

  // navigate({pathname:"/LogbookForm", 
  //   state: "Hello"
  // });
}
const handleFilterChange=(event)=>{
  //console.log("Filter::"+event.target.value)
  setFilter(event.target.value)
  
}

const handleFileUpload = (event,rowData) => {
    //////console.log("Handle file upload")
  // Clear previous image URL when selecting a new file
  const file = event.target.files[event.target.files.length - 1];
  //rowData.actFile=(URL.createObjectURL(file)); 
  ////////console.log("File name:"+rowData.actFile)
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {

      const dataUrl = reader.result;
      const base64String = dataUrl.split(",")[1];
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      //////console.log("Byte Array:"+byteArray)
      setFileContent(byteArray);
    };
    reader.readAsDataURL(file);
  }
  
  }

  const convertToDate=(date)=>{
    const scheduledDateParts = date.split(/[T\-:]/);
          const scheduledDate = new Date(
            scheduledDateParts[0], // Year
            scheduledDateParts[1]-1 , // Month (months are zero-based in JavaScript)
            scheduledDateParts[2], // Day
            scheduledDateParts[3], // Hour
            scheduledDateParts[4], // Minute
            scheduledDateParts[5].split('.')[0], // Second (remove milliseconds)
          );
          return scheduledDate;
  }
  const handleStartButtonClick = (data) => {
      let startTime=data.activityActualstart!=='-'&&data.activityActualstart!==null?parseDateTime(data.activityActualstart):null
      let stopTime=data.activityActualend!=='-'&&data.activityActualend!==null?parseDateTime(data.activityActualend):null
      //if(startedActivity.some((activity)=>(compareObjects(data,activity)))){
      if(data.activityStatus==='Started')
      stopTime=(new Date());
     
    else
        
      startTime=new Date();
      //////console.log("Starttime::"+startTime+"____"+stopTime)
    let foundJob=null
      jobDetails.forEach(job => {
         
        if (job.jobID === data.jobid) {
            // Filter the activity list to keep only the activity with the matching ID
            const matchingActivity = job.task.activityList.map(activity => {
                if (activity.activityId === data.activityId) {
                    return { 
                        ...activity, 
                        actualActivityStartTime: (startTime), 
                        actualActivityEndTime: (stopTime),
                        actvityStatus: data.activityStatus==='Not Started'?'Started':'Sent For Approval',
                        activityFileData:fileContent!=null?Array.from(fileContent):null
                    };
                }else return null
                
            }).filter(activity=>(activity!==null));
            // If a matching activity is found, update the job object with the filtered activity list
            if (matchingActivity.length > 0) {
                job.task.activityList = matchingActivity;
                job.jobStatus=job.jobStatus==='Not Started'?'Started':job.jobStatus
                foundJob = job;
            }
        }
    });
    //////console.log("File content=="+JSON.stringify(foundJob))
    setFileContent(null)
    submitToDb(foundJob)
//     if(submitToDb(foundJob)===false)
//         return
//       ////////console.log(JSON.stringify(foundJob))
//     var options = {
//             timeZone: 'Asia/Kolkata',
//             hour12: false, // Use 24-hour format
//             day: '2-digit',
//             month: '2-digit',
//             year: 'numeric',
//             hour: '2-digit',
//             minute: '2-digit',
//             second: '2-digit',
//           };
//     let data1 = { 
//         ...data,
//         activityStatus: data.activityStatus==='Not Started'||data.activityStatus==='Rejected'?'Started':'Sent For Approval',
//         activityActualstart: startTime!==null?startTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-',
//         activityActualend: stopTime!==null?stopTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-'
// };
//     const updatedActivity = activityDetails.map(activity => {
//     if (compareObjects(activity,data)) {
//         return {
//             jobname: data1.jobname,
//             jobid: data1.jobid,
//             scheduledStartTime: data1.scheduledStartTime,
//             scheduledEndTime: data1.scheduledEndTime,
//             activityName: data1.activityName,
//             activityId: data1.activityId,
//             logbook: data1.logbook,
//             activityStatus: data1.activityStatus,
//             activityActualstart: data1.activityActualstart,
//             activityActualend: data1.activityActualend,
        
        
//         };
//     } else {
//         // Keep the object unchanged
//         return activity;
//     }
// });
     
//     setActivityDetails(updatedActivity);
  };
  const updateJobStatus=async(jobid)=>{
    try{
      const response = await axios.put(`http://localhost:8084/tasks/updateJobStatus/${jobid}`);
        if(response.ok)
            return true
      }catch{
          return false
      }
      return false
  }
  const submitToDb=async(job)=>{
      try{
      const response = await axios.put(`http://localhost:8084/tasks/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
          headers: {
            "Content-Type": "application/json"
          },
              
          
        });
        if(response.ok){
          console.log("Response.ok")
         updateJobStatus(job.jobID)
          return true
        }
      }catch{
          return false
      }
      return false
  }
  const PaddedPaper = styled(Paper)(({ theme }) => ({
    
    padding: theme.spacing(2),
    ...theme.typography.body2,
    textAlign: 'center',
  }));
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    fontWeight: 'bold',
  }));
  
  return (
    <Box sx={{ padding: "1rem" }}>
      
      <Box sx={{display:'flex',flexDirection:'row',alignItems:'center'}}>
      <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Individual')}}>
        Individual
      </Button>&nbsp;&nbsp;
      <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Group')}}>
        Group
      </Button>&nbsp;&nbsp;
      <Button component="label" variant="contained" color="primary" onClick={()=>{setTableType('Department')}}>
        Department
      </Button>
      </Box>
      &nbsp;&nbsp;&nbsp;

        
      {tableType==='Individual' &&
      <Box >
      <PaddedPaper elevation={12} sx={{backgroundColor:'black'}}>
        <Typography sx={{color:'white'}}>Individual</Typography></PaddedPaper>
        &nbsp;&nbsp;&nbsp;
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
      <TableContainer sx={{ maxHeight: 300 }}  component={Paper}>
      
        <Table stickyHeader  >
          <TableHead>
            <TableRow>
            <BoldTableCell>Job Name</BoldTableCell>
              <BoldTableCell>Logbook</BoldTableCell>
              <BoldTableCell>Activity Name</BoldTableCell>
              <BoldTableCell>Scheduled Start Time</BoldTableCell>
              <BoldTableCell>Scheduled End Time</BoldTableCell>
              <BoldTableCell>Activity Status</BoldTableCell>
              <BoldTableCell>Activity Start</BoldTableCell>
              <BoldTableCell>Activity End</BoldTableCell>
              <BoldTableCell>Attachment</BoldTableCell>
              <BoldTableCell>Start</BoldTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Performer' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip>
                </TableCell>
                <TableCell>{row.logbook}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.activityName}</Button> :
                  <Typography>{row.activityName}</Typography>
                }</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button component="label" variant="contained" color="primary">
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> :
                  <Typography>{row.actFile}</Typography>
                }</TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
                    {row.activityStatus === 'Started' ? 'Stop' : 'Start'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
    }
     {tableType==='Group' &&
      <Box>
        <PaddedPaper elevation={12} sx={{backgroundColor:'black'}}><Typography sx={{color:'white'}}>Group</Typography></PaddedPaper>
        &nbsp;&nbsp;&nbsp;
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
                   <SearchIcon  />
                 </IconButton>
               </InputAdornment>
             ),
           }}
        />
        </Box>
      
      <TableContainer sx={{ maxHeight: 300 }}  component={Paper}>
      
        <Table stickyHeader  >
          <TableHead>
            <TableRow>
            <BoldTableCell>Job Name</BoldTableCell>
              <BoldTableCell>Logbook</BoldTableCell>
              <BoldTableCell>Activity Name</BoldTableCell>
              <BoldTableCell>Scheduled Start Time</BoldTableCell>
              <BoldTableCell>Scheduled End Time</BoldTableCell>
              <BoldTableCell>Activity Status</BoldTableCell>
              <BoldTableCell>Activity Start</BoldTableCell>
              <BoldTableCell>Activity End</BoldTableCell>
              <BoldTableCell>Attachment</BoldTableCell>
              <BoldTableCell>Start</BoldTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Group' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip></TableCell>
                
                <TableCell>{row.logbook}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.activityName}</Button> :
                  
                  <Typography>{row.activityName}</Typography>
                }</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button component="label" variant="contained" color="primary">
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> :
                  <Typography>{row.actFile}</Typography>
                }</TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
                    {row.activityStatus === 'Started' ? 'Stop' : 'Start'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
      }
      {tableType==='Department' &&
      <Box>
        <PaddedPaper elevation={12} sx={{backgroundColor:'black'}}><Typography sx={{color:'white'}}>Department</Typography></PaddedPaper>
        &nbsp;&nbsp;&nbsp;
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
                   <SearchIcon  />
                 </IconButton>
               </InputAdornment>
             ),
           }}
        />
        </Box>
      <TableContainer  sx={{ maxHeight: 300 }} component={Paper}>
      
        <Table stickyHeader  >
          <TableHead>
            <TableRow>
            <BoldTableCell>Job Name</BoldTableCell>
              <BoldTableCell>Logbook</BoldTableCell>
              <BoldTableCell>Activity Name</BoldTableCell>
              <BoldTableCell>Scheduled Start Time</BoldTableCell>
              <BoldTableCell>Scheduled End Time</BoldTableCell>
              <BoldTableCell>Activity Status</BoldTableCell>
              <BoldTableCell>Activity Start</BoldTableCell>
              <BoldTableCell>Activity End</BoldTableCell>
              <BoldTableCell>Attachment</BoldTableCell>
              <BoldTableCell>Start</BoldTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Department' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip></TableCell>
                
                <TableCell>{row.logbook}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.activityName}</Button> :
                  
                  <Typography>{row.activityName}</Typography>
                }</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button component="label" variant="contained" color="primary">
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> :
                  <Typography>{row.actFile}</Typography>
                }</TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
                    {row.activityStatus === 'Started' ? 'Stop' : 'Start'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
    }
    </Box>
  );
}

