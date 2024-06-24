import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Rating } from "primereact/rating";
import { Tag } from "primereact/tag";
import { Box, Button, IconButton, InputAdornment, Modal, TextField, Tooltip } from "@mui/material";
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
// import { isDisabled } from "@testing-library/user-event/dist/cjs/utils/index.js";
// import { Toast } from "primereact/toast";
export default function ActivityDetailTable({ tenantId,activityDetails,filter,setFilter, setActivityDetails, jobDetails, isDisabled,setDisabled,uploadFileDisabled,setUploadFileDisabled}) {
  const [tableType,setTableType]=useState(null) 
  const [fileContent,setFileContent]=useState(null)
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [openModal, setOpenModal] = useState(false);


  const navigate=useNavigate()
  const filteredRows = activityDetails.filter((row) => {
    if (activityDetails && activityDetails.length > 0) {
      return Object.values(row).some((value) =>
        typeof value === 'string' && value.toLowerCase().includes(filter.toLowerCase())
      );
    }
    
  });
  
    function parseDateTime(dateTimeString) {
    
      let [datePart, timePart] = dateTimeString.split(", ");
      if(timePart===undefined)
      [datePart, timePart] = dateTimeString.split(" ");
    const [day, month, year] = datePart.split("-").map(Number);
const [hours, minutes, seconds] = timePart.split(":").map(Number);

    return new Date(year, month - 1, day, hours, minutes, seconds);
}
    function compareObjects(obj1, obj2) {
  // Get the keys of both objects
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) {
    return false;
  }

  // Check if all property values match
  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) {
    return false;
    }
  }
  
  return true;
}

function handleLinkClick(row)  {
    
  navigate("/workflow/LogbookForm",  {
    state:{
      jobId: row.jobId,
      activityId: row.activityId,
      userId: sessionStorage.getItem("username"),//Later on it will be changed dynamically
      formName: row.logbook,
      versionNumber: 1,
      transactionData:null,//for the first time the transaction data is null
    }

  });

  // navigate({pathname:"/LogbookForm", 
  //   state: "Hello"
  // });
}
const handleFilterChange=(event)=>{
  setFilter(event.target.value)
  }

const handleFileUpload = (event,rowData) => {
  setUploadFileDisabled([...uploadFileDisabled,rowData])
    const file = event.target.files[event.target.files.length - 1];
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
      setFileContent(byteArray);
    };
    reader.readAsDataURL(file);
  }
  console.log("Row data,",rowData)
  const data=rowData
  let foundJob=null
      jobDetails.forEach(job => {
         
        if (job.jobID === data.jobid) {
            // Filter the activity list to keep only the activity with the matching ID
            const matchingActivity = job.task.activityList.map(activity => {
                if (activity.activityId === data.activityId) {
                    return { 
                        ...activity, 
                        activityFileData:fileContent!=null?Array.from(fileContent):activity.activityFileData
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
      })
      submitToDb(foundJob)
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
    setDisabled([...isDisabled,data])
      let startTime=data.activityActualstart!=='-'&&data.activityActualstart!==null?parseDateTime(data.activityActualstart):null
      let stopTime=data.activityActualend!=='-'&&data.activityActualend!==null?parseDateTime(data.activityActualend):null
      //if(startedActivity.some((activity)=>(compareObjects(data,activity)))){
      if(data.activityStatus==='Started')
      stopTime=(new Date());
     
    else
        
      startTime=new Date();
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
                        actvityStatus: data.activityStatus==='Not Started'?'Started':data.performer===data.approver?'Completed':'Sent For Approval',
                        activityFileData:fileContent!=null?Array.from(fileContent):activity.activityFileData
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
    setFileContent(null)
    submitToDb(foundJob)
  };
  const updateJobStatus=async(jobid)=>{
    try{
      const response = await axios.put(`http://localhost:8084/tasks/${tenantId}/updateJobStatus/${jobid}`,
        {
           Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
        }
      );
      console.log("Updated job status:",response)
        if(response.ok)
            return true
      }catch{
          return false
      }
      return false
  }
  const submitToDb=async(job)=>{
      try{
        console.log("Submit to db called")
      const response = await axios.put(`http://localhost:8084/tasks/${tenantId}/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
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
  const PaddedPaper = styled(Paper)(({ theme }) => ({
    
    padding: theme.spacing(2),
    ...theme.typography.body2,
    textAlign: 'center',
  }));
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    fontWeight: 'bold',
  }));

  /*
  Mime type signature:
  */
  const handleDownloadFileClick = (file) => {
    console.log("Download File method invoked",file);
    if(file===undefined)
      return
     // Decode the Base64 string
     const byteCharacters = atob(file);
 
     // Convert to byte array
     const byteNumbers = new Array(byteCharacters.length);
     for (let i = 0; i < byteCharacters.length; i++) {
         byteNumbers[i] = byteCharacters.charCodeAt(i);
     }
     const byteArray = new Uint8Array(byteNumbers);
     // Check for Excel (XLS, XLSX) signature bytess
     if (checkSignature(byteArray, [0x50, 0x4B, 0x03, 0x04])) {
      downloadFile(byteArray, 'archive.zip', 'application/zip');
  }
     // Check for PNG signature bytes
     else if (checkSignature(byteArray, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) {
         downloadFile(byteArray, 'image.png', 'image/png');
     }
     // Check for JPEG signature bytes
     else if (checkSignature(byteArray, [0xFF, 0xD8, 0xFF])) {
         downloadFile(byteArray, 'image.jpg', 'image/jpeg');
     }
     // Check for PDF signature bytes
     else if (checkSignature(byteArray, [0x25, 0x50, 0x44, 0x46])) {
         downloadFile(byteArray, 'document.pdf', 'application/pdf');
     }
     else if (checkSignature(byteArray, [0x50, 0x4B, 0x03, 0x04])) {
       downloadFile(byteArray, 'spreadsheet.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
   }
     // Check for Word (DOC, DOCX) signature bytes
     else if (checkSignature(byteArray, [0x50, 0x4B, 0x03, 0x04])) {
         downloadFile(byteArray, 'document.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
     }
     
     else {
         downloadFile(byteArray, 'file', 'application/octet-stream');
     }
};

const checkSignature = (byteArray, signature) => {
    for (let i = 0; i < signature.length; i++) {
        if (byteArray[i] !== signature[i]) {
            return false;
        }
    }
    return true;
};

const downloadFile = (byteArray, fileName, mimeType) => {
  const blob = new Blob([byteArray], { type: mimeType });

  // Create URL for the Blob
  const url = URL.createObjectURL(blob);

  // Create a link element
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName); // Set the download attribute with the desired file name

  // Append the link to the body
  document.body.appendChild(link);

  // Programmatically click the link to trigger the download
  link.click();

  // Clean up
  URL.revokeObjectURL(url);
  document.body.removeChild(link);
};
const handleCloseModal = () => {
  setOpenModal(false);
  setFileUrl(null);
  setFileType(null);
};
  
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
              
              <BoldTableCell>Action</BoldTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Performer' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip>
                </TableCell>
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.logbook}</Button> :
                  
                  <Typography>{row.logbook}</Typography>
                }</TableCell>
                <TableCell>{row.activityName}</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell style={{display:'flex', flexDirection:'column'}}>{row.activityStatus === 'Started' &&
                  <Button component="label" variant="contained" color="primary" disabled={uploadFileDisabled.includes(row)}>
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> 
                }&nbsp;&nbsp;
                {row.attachmentData && 
                <Button
                component="label"
                variant="contained"
                color="primary"
                onClick={() => handleDownloadFileClick(row.attachmentData)}
              >
                Download File
              </Button>
              }
                </TableCell>
                
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={isDisabled.includes(row)||row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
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
              
              <BoldTableCell>Action</BoldTableCell>
              
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Group' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip></TableCell>
                
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.logbook}</Button> :
                  
                  <Typography>{row.logbook}</Typography>
                }</TableCell>
                <TableCell>{row.activityName}</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell style={{display:'flex', flexDirection:'column'}}>{row.activityStatus === 'Started' &&
                  <Button component="label" variant="contained" color="primary"  disabled={uploadFileDisabled.includes(row)}>
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> 
                }&nbsp;&nbsp;
                {row.attachmentData && 
                <Button
                component="label"
                variant="contained"
                color="primary"
                onClick={() => handleDownloadFileClick(row.attachmentData)}
              >
                Download File
              </Button>
              }
                </TableCell>
                <TableCell>
                {console.log(isDisabled)}
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={isDisabled.includes(row)||row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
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
              
              <BoldTableCell>Action</BoldTableCell>
              
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((row,index) => (row.performerType==='Department' &&
              <TableRow key={index}>
                <TableCell><Tooltip title={row.jobid}><Typography>{row.jobname}</Typography></Tooltip></TableCell>
                
                <TableCell>{row.activityStatus === 'Started' ?
                  <Button onClick={()=>{handleLinkClick(row)}}>{row.logbook}</Button> :
                  
                  <Typography>{row.logbook}</Typography>
                }</TableCell>
                <TableCell>{row.activityName}</TableCell>
                <TableCell>{row.scheduledStartTime}</TableCell>
                <TableCell>{row.scheduledEndTime}</TableCell>
                <TableCell>{row.activityStatus}</TableCell>
                <TableCell>{row.activityActualstart}</TableCell>
                <TableCell>{row.activityActualend}</TableCell>
                <TableCell style={{display:'flex', flexDirection:'column'}}>{row.activityStatus === 'Started' &&
                  <Button component="label" variant="contained" color="primary"  disabled={uploadFileDisabled.includes(row)}>
                    Upload File
                    <input type="file" style={{ display: "none" }}
                      onChange={(e) => handleFileUpload(e, row)} />
                  </Button> 
                }&nbsp;&nbsp;
                {row.attachmentData && 
                <Button
                component="label"
                variant="contained"
                color="primary"
                onClick={() => handleDownloadFileClick(row.attachmentData)}
              >
                Download File
              </Button>
              }
                </TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => handleStartButtonClick(row)}
                    disabled={isDisabled.includes(row)||row.activityStatus === 'Sent For Approval' || row.activityStatus === 'Review Started' || row.activityStatus === 'Completed'}>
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
    <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box
          sx={{
             position: 'absolute',
              top: '50%',
              left: '50%',
               width:'50%',
               height:'50%',
             transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 4,
              
          }}
        >
          {fileUrl && (
            <iframe src={fileUrl} title="File Preview" width="100%" height="100%" />
          )}
        </Box>
      </Modal>
    </Box>
  );
}

