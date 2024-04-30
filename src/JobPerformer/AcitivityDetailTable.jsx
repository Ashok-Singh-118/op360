import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Rating } from "primereact/rating";
import { Tag } from "primereact/tag";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import { PrimeReactProvider } from "primereact/api";
// import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Link } from "react-router-dom";
import  axios  from 'axios'
// import { Toast } from "primereact/toast";
export default function ActivityDetailTable({ activityDetails, setActivityDetails, jobDetails}) {
  const [startedActivity, setStartedActivity] = useState(activityDetails.filter(activity=>(activity.activityActualstart!=='-'&&activity.activityActualend==='-')));
  const [fileContent,setFileContent]=useState(null)
  ////console.log("activityDetails=>"+JSON.stringify(activityDetails))  
  //useEffect(()=>{//////console.log("Tag=="+JSON.stringify(startedActivity))},[startedActivity])
  function parseDateTime(dateTimeString) {
    
    console.log("PArse date time::"+dateTimeString)
      let [datePart, timePart] = dateTimeString.split(", ");
      if(timePart===undefined)
      [datePart, timePart] = dateTimeString.split(" ");
    console.log(timePart+"***************"+datePart)
    //console.log(timePart)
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
      //console.log("Length mismatched:") 
    return false;
  }

  // Check if all property values match
  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) {
        //console.log("Key mismatched:"+key+"-------"+obj1[key] +"!=="+ obj2[key]) 
    
    return false;
    }
  }
  
  return true;
}

const handleFileUpload = (event,rowData) => {
    //console.log("Handle file upload")
  // Clear previous image URL when selecting a new file
  const file = event.target.files[event.target.files.length - 1];
  //rowData.actFile=(URL.createObjectURL(file)); 
  ////console.log("File name:"+rowData.actFile)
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
      //console.log("Byte Array:"+byteArray)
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
      //console.log("Starttime::"+startTime+"____"+stopTime)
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
    //console.log("File content=="+JSON.stringify(foundJob))
    setFileContent(null)
    if(submitToDb(foundJob)===false)
        return
      ////console.log(JSON.stringify(foundJob))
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
    let data1 = { 
        ...data,
        activityStatus: data.activityStatus==='Not Started'?'Started':'Sent For Approval',
        activityActualstart: startTime!==null?startTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-',
        activityActualend: stopTime!==null?stopTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-'
};
    const updatedActivity = activityDetails.map(activity => {
    if (compareObjects(activity,data)) {
        return {
            jobname: data1.jobname,
            jobid: data1.jobid,
            scheduledStartTime: data1.scheduledStartTime,
            scheduledEndTime: data1.scheduledEndTime,
            activityName: data1.activityName,
            activityId: data1.activityId,
            logbook: data1.logbook,
            activityStatus: data1.activityStatus,
            activityActualstart: data1.activityActualstart,
            activityActualend: data1.activityActualend,
        
        
        };
    } else {
        // Keep the object unchanged
        return activity;
    }
});
     
    setActivityDetails(updatedActivity);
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
         updateJobStatus(job.jobID)
          return true
        }
      }catch{
          return false
      }
      return false
  }

  return (
    <Box sx={{ padding: "1rem" }}>
      <h5>Job Details</h5>
      <DataTable value={activityDetails}  paginator rows={10} groupRowsBy="jobid" className="p-datatable-sm">
        <Column field="jobname" header="Job Name"  body={(rowData)=>(
          <Tooltip title={"Performer: " + rowData.performer}>
            <IconButton>
              <span>
                {rowData.jobname}
                </span>
              </IconButton>
          </Tooltip>
        )}></Column>
        <Column field="logbook" header="Logbook"></Column>
        <Column
          field="activityName"
          header="Activity Name"
          body={(rowData) => (
            
          rowData.activityStatus==='Started'?(
              <Link
                to={`/logbook`}
                
              >
                {rowData.activityName}
              </Link>
            ): (
              <span>
                {rowData.activityName}
              </span>
            )
          )}
        />

        
        <Column field="scheduledStartTime" header="Scheduled Start Time"></Column>
        <Column field="scheduledEndTime" header="Scheduled End Time"></Column>
                
        <Column field="activityStatus" header="Activity Status"></Column>
        <Column field="activityActualstart" header="Activity Start"></Column>
        <Column field="activityActualend" header="Activity End"></Column>
        <Column field="attachment" header="Attachment" body={(rowData) => (rowData.activityStatus==='Started'?(
              <Button component="label" variant="contained" color="primary">
              Upload File
              <input type="file" style={{ display: "none" }} 
               onChange={(e) => handleFileUpload(e, rowData)} /> 
            </Button>
            ): (
              <span>
                {rowData.actFile}
              </span>))}/>
        <Column field="Start" header="Start" body={(rowData) => {
            
          return(<Button
          variant="contained"
          onClick={() => handleStartButtonClick(rowData)}
          disabled={rowData.activityStatus==='Sent For Approval' || rowData.activityStatus==='Review Started' || rowData.activityStatus==='Approved' }
        >
          {rowData.activityStatus==='Started'?'Stop':'Start'}      

          {/* {startedActivity.some(activity =>{//console.log("Started"); compareObjects(activity, rowData)}) ? "Stop" : "Start"} */}
        </Button>
        )}} />
        
      </DataTable>
    </Box>
  );
}

