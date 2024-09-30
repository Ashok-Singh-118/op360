import {
  Alert,
  ButtonGroup,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  styled,
  tableCellClasses,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { fetchAllUsers, getAllUserGroupsData, getAssetAvailability, getPerformerAvailability } from "./JobAssignAPI";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import dayjs from "dayjs";
import LinearProgress from '@mui/material/LinearProgress';

import MuiAlert from '@mui/material/Alert';
import UsersDropdown from "../components/shared/UsersDropdown/UsersDropdown.component";
import {motion,AnimatePresence, stagger} from "framer-motion";
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import ApartmentIcon from '@mui/icons-material/Apartment';
import { Dropdown as PrimeReactDropdown } from "primereact/dropdown";
import HowToRegIcon from '@mui/icons-material/HowToReg';
import { createUserDropdown, fetchCurrentActivityList, formatDuration } from "./helper";
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PrivacyTipIcon from '@mui/icons-material/PrivacyTip';
import { PrivacyTip } from "@mui/icons-material";
import TimelapseIcon from '@mui/icons-material/Timelapse';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import WatchLaterIcon from '@mui/icons-material/WatchLater';





const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const handleSnackBarClose = (event, reason,setSnackbarOpen) => {
  if (reason === "clickaway") {
    return;
  }

  setSnackbarOpen(false);
};

const ActivityDetails = ({ task,currentActivityDetailsObject,setCurrentActivityDetailsObject,selectedOption,currentAssetForSelectedTask,userEditedActivityDetails,setUserEditedActivityDetails
  ,performerList, setPerformerList,approverList, setApproverList,fromdate,todate,toggleChecked,userGroupMap, allUsersData,setCopytoallperformer,copytoallperformer,validationForActivityDetails,
  setIsLoading,departmentMap,allGroupedUsersData
  ,severityText,
  setSeverityText,
  severityType,
  setSeverityType,
  snackbarOpen,
  setSnackbarOpen,
  weekdays,
  currentTotalActivityDuration
}) => {
  //const [openSnack, setOpenSnack] = useState(false);
  
// const [severityText,setSeverityText]=useState("")
// const [severityType,setSeverityType]=useState("info")
// const [snackbarOpen,setSnackbarOpen]=useState(false) 
const [allPerformersList,setAllperformersList]=useState([])
const [allDepartmentsList,setAllDepartmentsList]=useState([])

// const handleSnackBarClose = (event, reason) => {
//   if (reason === "clickaway") {
//     return;
//   }

//   setSnackbarOpen(false);
// };
  // const [performer, setPerformer] = useState("");
  // //const [performerList, setPerformerList] = useState([]);
  // const [asset, setAsset] = useState("");
  // const [assetList, setAssetList] = useState([]);
  // //const [approver, setApprover] = useState("");
  // //const [approverList, setApproverList] = useState([]);
  // const [checked, setChecked] = useState(true);
  //This is for creating activity JSON

//   function createActivity(taskId, taskName, jobId, activityId, activityName, sequence, logbook, duration, xPos, yPos, performer, approver, scheduledActivityStartTime, scheduledActivityEndTime, actualActivityStartTime, actualActivityEndTime, notBelongToPerformer, notBelongToApprover, actvityStatus, isActvityBtnDisableOnCompletion, isActvityBtnDisbleForActvtOrder, actAbrv, available, performerAvlReasons, assetAvailable, assetAvlReasons, actualActvtyStrt, actualActvtEnd, reviewerActivityStartTime, reviewerActivityStopTime, remarks, assetId, assetName, assetIDList, assetNameList, groupOrDept, groupOrDeptName, performerType, getGroupOrDeptWisePerformer, completedActivity, pendingActivity, rejectedActivity, date, actvtCount, actFile, buffer, delayDueToBuffer, enforce, selectedAssetList, selectedAssetIdsList,activityUserGroupList,
//     activityDepartment,filterSelection) {
//     return {
//         taskId: taskId,
//         taskName: taskName,
//         jobId: jobId,
//         activityId: activityId,
//         activityName: activityName,
//         sequence: sequence,
//         logbook: logbook,
//         duration: duration,
//         xPos: xPos,
//         yPos: yPos,
//         performer: performer,
//         approver: approver,
//         scheduledActivityStartTime: scheduledActivityStartTime,
//         scheduledActivityEndTime: scheduledActivityEndTime,
//         actualActivityStartTime: actualActivityStartTime,
//         actualActivityEndTime: actualActivityEndTime,
//         notBelongToPerformer: notBelongToPerformer,
//         notBelongToApprover: notBelongToApprover,
//         // actvityStatus: actvityStatus,
//         actvityStatus:'Not Started',
//         isActvityBtnDisableOnCompletion: isActvityBtnDisableOnCompletion,
//         isActvityBtnDisbleForActvtOrder: isActvityBtnDisbleForActvtOrder,
//         actAbrv: actAbrv,
//         available: available,
//         performerAvlReasons: performerAvlReasons,
//         assetAvailable: assetAvailable,
//         assetAvlReasons: assetAvlReasons,
//         actualActvtyStrt: actualActvtyStrt,
//         actualActvtEnd: actualActvtEnd,
//         reviewerActivityStartTime: reviewerActivityStartTime,
//         reviewerActivityStopTime: reviewerActivityStopTime,
//         remarks: remarks,
//         assetId: assetId,
//         assetName: assetName,
//         assetIDList: assetIDList,
//         assetNameList: assetNameList,
//         groupOrDept: groupOrDept,
//         groupOrDeptName: groupOrDeptName,
//         performerType: performerType,
//         getGroupOrDeptWisePerformer: getGroupOrDeptWisePerformer,
//         completedActivity: completedActivity,
//         pendingActivity: pendingActivity,
//         rejectedActivity: rejectedActivity,
//         date: date,
//         actvtCount: actvtCount,
//         actFile: actFile,
//         buffer: buffer,
//         delayDueToBuffer: delayDueToBuffer,
//         enforce: enforce,
//         selectedAssetList: selectedAssetList,
//         selectedAssetIdsList: selectedAssetIdsList,
//         activityUserGroupList:activityUserGroupList,
//         activityDepartment:activityDepartment,
//         filterSelection:filterSelection
        
//     };
// }

// function JobDetails(task,jobID, instrument, assigner, approver, scheduledJobStartTime, scheduledJobEndTime, actualJobStartTime, actualJobEndTime, priority) {
//   this.task=task||null
//   this.jobID = jobID || null;
//   this.instrument = instrument || null;
//   this.assigner = assigner || null;
//   this.approver = approver || null;
//   this.scheduledJobStartTime = scheduledJobStartTime || null;
//   this.scheduledJobEndTime = scheduledJobEndTime || null;
//   this.actualJobStartTime = actualJobStartTime || null;
//   this.actualJobEndTime = actualJobEndTime || null;
//   this.priority = priority || null;
// }

// function createTask(
//   creationTime,
//   taskName,
//   taskId,
//   status,
//   reviewer,
//   remarks,
//   description,
//   creator,
//   hourMinutes,
//   activityList
// ) {
//   return {
//       creationTime: creationTime || null,
//       taskName: taskName || null,
//       taskId: taskId || null,
//       status: status || null,
//       reviewer: reviewer || null,
//       remarks: remarks || null,
//       description: description || null,
//       creator: creator || null,
//       hourMinutes: hourMinutes || null,
//       activityList: activityList || [],
//   };
// }

  

  // async function getAllPerformerAndApprover() {
  //   console.log("getAllPerformerAndApprover()");
  //   console.log("Current All Users Data : ",allUsersData)
  //   let allUsers = await fetchAllUsers();
  //   let fetched_performerList = [];
  //   let fetched_approverList=[]
  //   allUsers.forEach((user) => {
  //     if (user.allotedPages.includes("Performer"))
  //     {
  //       fetched_performerList.push(user.userId);
  //     }
  //     if(user.allotedPages.includes("ActivityReviewer"))
  //     {
  //       fetched_approverList.push(user.userId);
  //     }
  //   });
  //   console.log('Fetched Performer List : ',fetched_performerList)
  //   console.log('Fetched Approver List : ',fetched_approverList)
  //   setPerformerList(fetched_performerList)
  //   setApproverList(fetched_approverList)
  // }


//   const fetchCurrentActivityList=(activityList,fromdate)=>
//   {
//     //let current_duration =0;
//     let current_starttime=dayjs(fromdate);

//     // let current_performerType=null;
//     // let current_groupOrDept=null;
//     // let boolean_current_groupOrDept=false;
//     // current_performerType=toggleChecked?'Performer':selectedOption.toLowerCase().trim()==='usergroup'?'Group':'Department'
//     // current_groupOrDept = current_performerType === 'Performer' ? null : (current_performerType === 'Group' || current_performerType === 'Department') ? task.split('=>')[0] : null;

//     // boolean_current_groupOrDept=current_performerType==='Performer'?false:true
    
//   //   const newList = activityList.map(obj => {
//   //     // Apply the function constructor to create a new Activity object
//   //     const startTime = current_starttime.format('YYYY-MM-DDTHH:mm:ss.SSSZ');
//   //     const endTIme = current_starttime.add(obj.duration,'minute').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
//   //     current_starttime=current_starttime.add(obj.duration,'minute');
//   //     //const duration = endTime.diff(startTime, 'millisecond');
//   //     return createActivity(
//   //       obj.taskId || null,
//   //       // obj.taskName || null,
//   //       null,
//   //       obj.jobId || null,
//   //       obj.activityId || null,
//   //       obj.activityName || null,
//   //       obj.sequence || null,
//   //       obj.logbook || null,
//   //       obj.duration || null,
//   //       obj.xPos || null,
//   //       obj.yPos || null,
//   //       obj.performer || "",
//   //       obj.approver || "",
//   //       // obj.scheduledActivityStartTime || null,
//   //       // obj.scheduledActivityEndTime || null,        
//   //       startTime,
//   //       endTIme,
//   //       obj.actualActivityStartTime || null,
//   //       obj.actualActivityEndTime || null,
//   //       obj.notBelongToPerformer || false,
//   //       obj.notBelongToApprover || false,
//   //        obj.actvityStatus || "Not Started",
//   //       // "Not Started",
//   //       obj.isActvityBtnDisableOnCompletion || false,
//   //       obj.isActvityBtnDisbleForActvtOrder || false,
//   //       obj.actAbrv || null,
//   //       obj.available || true,
//   //       obj.performerAvlReasons || [],
//   //       obj.assetAvailable || true,
//   //       obj.assetAvlReasons || [],
//   //       obj.actualActvtyStrt || null,
//   //       obj.actualActvtEnd || null,
//   //       obj.reviewerActivityStartTime || null,
//   //       obj.reviewerActivityStopTime || null,
//   //       obj.remarks || null,
//   //       obj.assetId || "",
//   //       obj.assetName || "",
//   //       obj.assetIDList || [],
//   //       obj.assetNameList || [],
//   //       obj.groupOrDept || false,
//   //       obj.groupOrDeptName || '',
//   //       obj.performerType || null,
//   //       // boolean_current_groupOrDept,
//   //       // current_groupOrDept,
//   //       // current_performerType,
//   //       obj.getGroupOrDeptWisePerformer || null,
//   //       obj.completedActivity || 0,
//   //       obj.pendingActivity || 0,
//   //       obj.rejectedActivity || 0,
//   //       obj.date || null,
//   //       obj.actvtCount || 0,
//   //       obj.actFile || null,
//   //       obj.buffer || 0,
//   //       obj.delayDueToBuffer || null,
//   //       obj.enforce || false,
//   //       obj.selectedAssetList || null,
//   //       obj.selectedAssetIdsList || null,
//   //       obj.activityUserGroupList||[],
//   //       obj.activityDepartment||'',
//   //       obj.filterSelection||'individuals'
//   //     );
//   // });
//   // Initialize objects to store start and end times for each sequence
// const sequenceStartTimes = {};
// const sequenceMaxEndTimes = {};

// const newList = activityList.map(obj => {
//     let startTime;
//     let endTime;

//     // If the sequence has already been processed, use its start and end times
//     if (sequenceStartTimes[obj.sequence]) {
//         startTime = sequenceStartTimes[obj.sequence];
//     } else {
//         // For the first activity of a sequence, set the start time
//         startTime = current_starttime.format('YYYY-MM-DDTHH:mm:ss.SSSZ');
//         sequenceStartTimes[obj.sequence] = startTime;
//     }

//     // Calculate the end time for the current activity
//     endTime = dayjs(startTime).add(obj.duration, 'minute').format('YYYY-MM-DDTHH:mm:ss.SSSZ').add(obj.buffer,'minute');

//     // Update the maximum end time for the sequence
//     if (!sequenceMaxEndTimes[obj.sequence] || dayjs(endTime).isAfter(sequenceMaxEndTimes[obj.sequence])) {
//         sequenceMaxEndTimes[obj.sequence] = dayjs(endTime)
//     }

//     // Update current_starttime to the highest end time of this sequence
//     current_starttime = dayjs(sequenceMaxEndTimes[obj.sequence]);

//     return createActivity(
//         obj.taskId || null,
//         null,
//         obj.jobId || null,
//         obj.activityId || null,
//         obj.activityName || null,
//         obj.sequence || null,
//         obj.logbook || null,
//         obj.duration || null,
//         obj.xPos || null,
//         obj.yPos || null,
//         obj.performer || "",
//         obj.approver || "",
//         startTime,
//         endTime,
//         obj.actualActivityStartTime || null,
//         obj.actualActivityEndTime || null,
//         obj.notBelongToPerformer || false,
//         obj.notBelongToApprover || false,
//         obj.actvityStatus || "Not Started",
//         obj.isActvityBtnDisableOnCompletion || false,
//         obj.isActvityBtnDisbleForActvtOrder || false,
//         obj.actAbrv || null,
//         obj.available || true,
//         obj.performerAvlReasons || [],
//         obj.assetAvailable || true,
//         obj.assetAvlReasons || [],
//         obj.actualActvtyStrt || null,
//         obj.actualActvtEnd || null,
//         obj.reviewerActivityStartTime || null,
//         obj.reviewerActivityStopTime || null,
//         obj.remarks || null,
//         obj.assetId || "",
//         obj.assetName || "",
//         obj.assetIDList || [],
//         obj.assetNameList || [],
//         obj.groupOrDept || false,
//         obj.groupOrDeptName || '',
//         obj.performerType || null,
//         obj.getGroupOrDeptWisePerformer || null,
//         obj.completedActivity || 0,
//         obj.pendingActivity || 0,
//         obj.rejectedActivity || 0,
//         obj.date || null,
//         obj.actvtCount || 0,
//         obj.actFile || null,
//         obj.buffer || 0,
//         obj.delayDueToBuffer || null,
//         obj.enforce || false,
//         obj.selectedAssetList || null,
//         obj.selectedAssetIdsList || null,
//         obj.activityUserGroupList || [],
//         obj.activityDepartment || '',
//         obj.filterSelection || 'individuals'
//     );
// });

//   return newList;
//   }

  // function createUserDropdown(userName, userValue) {
  //   return {
  //     userName: userName,
  //     userValue: userValue
  //   };
  // }
  

  const getAllPerformerAndApprover = () => {
    console.log("getAllPerformerAndApprover() called");
    console.group()
    console.log("All Users Data : ", allUsersData);
    console.log("userGroup Map : ", allGroupedUsersData);
    console.log("All Department map : ",departmentMap)
    console.groupEnd();


    // const fetched_performerList = [];
    // const fetched_approverList = [];

    //   allUsersData.forEach((user) => {
    //     if (
    //       user.allotedPages.some((page) => page.toLowerCase() === "performer")
    //     )
    //     {
    //       fetched_performerList.push(createUserDropdown('('+user.userName+')',user.userId));
          
  // }})


    // if (selectedOption.toLowerCase() === "usergroup") {
    //   console.log("The current check for performer will be of UserGroup");
    //   let fetched_performerList = [];
    //   let fetched_approverList = [];
    //   allUsersData.forEach((user) => {
    //     if (
    //       user.allotedPages.some((page) => page.toLowerCase() === "performer")
    //     )
    //     {
    //       // let userAvailable=false;
    //       for (const userId of user.group) {
    //         console.log("Current UserId Check of user.group List => ", userId);
    //         console.log(
    //           "Current Group Check => ",
    //           task.split("=>")[0].toLowerCase().trim()
    //         );
    //         console.log(
    //           "Key present in Map => ",
    //           userGroupMap.has(userId) &&
    //             userGroupMap.get(userId).toLowerCase().trim()
    //         );
    //         console.log(
    //           "Current Group : ",
    //           task.split("=>")[0].toLowerCase().trim()
    //         );
    //         if (
    //           userGroupMap.has(userId) &&
    //           userGroupMap.get(userId).toLowerCase().trim() ===
    //             task.split("=>")[0].toLowerCase().trim()
    //         ) {
    //           console.log("Performer => ", user, userId);
    //           fetched_performerList.push(createUserDropdown('('+user.userName+')',user.userId));
    //           // break;
    //         }
    //       }
          
    //     }
    //     if (user.allotedPages.includes("Activity Reviewer")) {
    //       fetched_approverList.push(createUserDropdown('('+user.userName+')',user.userId));
    //     }
    //   });
    //   console.log("Final Group Performer => ",fetched_performerList)
    //   console.log("Final Group Approver => ",fetched_approverList)
    //   setPerformerList(fetched_performerList)
    //   setApproverList(fetched_approverList)
    // } else if (selectedOption.toLowerCase() === "department") {
    //   console.log("The current check for performer will be of Department");
    //   let fetched_performerList = [];
    //   let fetched_approverList = [];
    //   allUsersData.forEach((user) => {
    //     if (
    //       user.allotedPages.some((page) => page.toLowerCase() === "performer")
    //     ) {
    //       console.log("User Department => ",user.department.toLowerCase().trim())
    //       if (user.department.toLowerCase().trim() === task.split("=>")[0].toLowerCase().trim()) {
    //         fetched_performerList.push(createUserDropdown('('+user.userName+')',user.userId));
    //       }
    //     }
    //     if (user.allotedPages.includes("Activity Reviewer")) {
    //       fetched_approverList.push(createUserDropdown('('+user.userName+')',user.userId));
    //     }
    //   });
    //   console.log("Department Performer List => ", fetched_performerList);
    //   setPerformerList(fetched_performerList)
    //   setApproverList(fetched_approverList)
    // }
    
  };
  useEffect(() => {
    console.log(
      "Selected Activity List : ",
      currentAssetForSelectedTask.activityList
    );
    console.log("Current User Group Map : ", userGroupMap);
    const fetched_performerList = [];
    const fetched_approverList = [];
    console.log("All Users Data : ",allUsersData)

      allUsersData.forEach((user) => {
        if (user.allotedPages.some((data)=>data.page.toLowerCase()==='performer'))
        {
          fetched_performerList.push(createUserDropdown('('+user.userName+')',user.userID));
          
  }
  if (user.allotedPages.some((data)=>data.page.toLowerCase()==='activity reviewer')){
          fetched_approverList.push(createUserDropdown('('+user.userName+')',user.userID));
        }

})

setAllperformersList(fetched_performerList)
setApproverList(fetched_approverList)
setAllDepartmentsList(departmentMap)
// setCurrentActivityDetailsObject(currentAssetForSelectedTask.activityList)

    if (
      currentAssetForSelectedTask &&
      currentAssetForSelectedTask.activityList
    ) {
      if (!userEditedActivityDetails) {
        // getAllPerformerAndApprover();
        console.log("Fetched Activity List : ", currentAssetForSelectedTask);
        let updatedActivityList = fetchCurrentActivityList(
          currentAssetForSelectedTask.activityList,fromdate,weekdays
        );
        console.log("Updated Activity List : ", updatedActivityList);
        JSON.stringify(updatedActivityList)
        setCurrentActivityDetailsObject(updatedActivityList);
      }
    }
    // if (toggleChecked || !toggleChecked) {
    //   let copyCurrentActivityDetails = [...currentActivityDetailsObject];
    //   console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);

    //   let resetPerformerList = copyCurrentActivityDetails.map((data) => {
    //       // Update the performer value to an empty string
    //       data.performer = '';
    //       return data;  // Return the modified data object
    //   });

    //   console.log("Reset Performer List: ", resetPerformerList);
    //   setCurrentActivityDetailsObject(resetPerformerList);
    // }
  }, []);

  const handlePerformerChange = async (event, row, index) => {
    setIsLoading(true)
    console.log("handlePerformerChange() called ");
    console.log("Current Selected StartDate : ", fromdate);
    console.log('Current row Details : ',row)
    console.log('Current Performer Selected : ',event.target.value)
    //console.log('Formatted DateAndTime : ',dayjs(fromdate).format('YYYY-MM-DD HH:mm:ss.SSS'))
    const updatedList = [...currentActivityDetailsObject];
    const updatedObject = { ...updatedList[index] };
    updatedObject.performer = event.target.value;
    
      // groupOrDeptName: newValue,
      // performerType: "Group",
      // groupOrDept: true,

      updatedObject.groupOrDeptName='';
      updatedObject.performerType='Performer'
      updatedObject.groupOrDept=false
   
    let start = dayjs(updatedObject.scheduledActivityStartTime).format(
      "YYYY-MM-DD HH:mm:ss.SSS"
    );
    let stop = dayjs(updatedObject.scheduledActivityEndTime).format(
      "YYYY-MM-DD HH:mm:ss.SSS"
    );
    console.log("Formatted Start: ", start, " Formatted Stop : ", stop);
    //The performer availability is based on its user id
    let currentPerformerUserId = event.target.value; //later on it will be changed dynamically
    let performerAvailabilityList = await getPerformerAvailability(
      start,
      stop,
      currentPerformerUserId
    ); //The performer availability for the given time is getting checked
    console.log("Fetched Performer List : ", performerAvailabilityList);
    if (performerAvailabilityList) {
      updatedObject.performerAvlReasons=performerAvailabilityList
      if (performerAvailabilityList.length > 0) {
        updatedObject.available = false;
      }
      else
      {
        updatedObject.available = true;
      }
    }
    else
    {
      updatedObject.available = false;
    }

    updatedList[index] = updatedObject;
    setCurrentActivityDetailsObject(updatedList);
    setUserEditedActivityDetails(true);
    setIsLoading(false)
  };

const handleApproverChange= (event, row, index) => {
  
  const updatedList = [...currentActivityDetailsObject];
  const updatedObject = { ...updatedList[index] };
  updatedObject.approver = event.target.value;
  updatedList[index] = updatedObject;
  setCurrentActivityDetailsObject(updatedList)
  setUserEditedActivityDetails(true)
};

const handleAssetChange = async(event, row, index) => {
  setIsLoading(true)
  const updatedList = [...currentActivityDetailsObject];
  const updatedObject = { ...updatedList[index] };
  const selectedAsset = event.target.value;
  updatedObject.assetName = selectedAsset;
  let assetId=null;
  if (updatedObject.assetNameList) {
      const findIndex = updatedObject.assetNameList.findIndex(asset => asset === selectedAsset);
      if (findIndex !== -1) {
          if (updatedObject.assetIDList) {
              updatedObject.assetId = updatedObject.assetIDList[findIndex];
              assetId=updatedObject.assetIDList[findIndex];
          }
      }
  }
  let start = dayjs(updatedObject.scheduledActivityStartTime).format(
    "YYYY-MM-DD HH:mm:ss.SSS"
  );
  let stop = dayjs(updatedObject.scheduledActivityEndTime).format(
    "YYYY-MM-DD HH:mm:ss.SSS"
  );
  console.log("Formatted Start: ", start, " Formatted Stop : ", stop);
  console.log('Current Asset Id : ',assetId)
  if (assetId) {
    const assetAvailableReasons = await getAssetAvailability(
      start,
      stop,
      assetId
    );

    console.log(
      "Fetched Asset Availability reasons List : ",
      assetAvailableReasons
    );
    if (assetAvailableReasons) {
      updatedObject.assetAvlReasons = assetAvailableReasons;
      if (assetAvailableReasons.length > 0) {
        updatedObject.assetAvailable = false;
      } else {
        updatedObject.assetAvailable = true;
      }
    }
    else
    {
      updatedObject.assetAvailable = false;
    }
  }
  updatedList[index] = updatedObject;
  setCurrentActivityDetailsObject(updatedList);
  console.log("Current updated List : ",updatedList)
  console.log("Current Asset name list : ",row.assetNameList)
  setUserEditedActivityDetails(true);
  setIsLoading(false)
};


const handleGroupChange=(event,row,index)=>
  {
    console.log('handleGroupChange() called')
  
    const updatedRow={...row}
    // updatedRow.filterSelection=radioValue;
   
    updatedRow.groupOrDeptName= event.target.value
    updatedRow.performerType= "Group"
    updatedRow.groupOrDept= true
   
    const updatedActivityList=[...currentActivityDetailsObject]
    updatedActivityList[index]=updatedRow;
    console.log('Updated Activity List : ',updatedActivityList)
    setCurrentActivityDetailsObject(updatedActivityList)
  }

  const handleDepartmentchange=(event,row,index)=>
    {
      console.log('handleDepartmentchange() called')
      const updatedRow={...row}
      // updatedRow.filterSelection=radioValue;
     
      updatedRow.groupOrDeptName= event.target.value
      updatedRow.performerType= "Department"
      updatedRow.groupOrDept= true
     
      const updatedActivityList=[...currentActivityDetailsObject]
      updatedActivityList[index]=updatedRow;
      console.log('Updated Activity List : ',updatedActivityList)
      setCurrentActivityDetailsObject(updatedActivityList)
    }


const handleCopyToAllPerformers=async()=>
{
  console.log("handleCopyToAllPerformers() called")
  setIsLoading(true)
  console.log("Current Activity Details ",currentActivityDetailsObject)
  console.log("Current Performer to copy : ",currentActivityDetailsObject[0].performer);
  // setCopytoallperformer(false)

  const isfirstRowGroup=currentActivityDetailsObject[0].filterSelection==='usergroup'
  const isfirstRowDepartment=currentActivityDetailsObject[0].filterSelection==='department'
  const isfirstRowIndividuals=currentActivityDetailsObject[0].filterSelection==='individuals'
  
  if(isfirstRowIndividuals)
  {
     console.log("The first row is of type Individuals")
    if(currentActivityDetailsObject[0].performer.length>0&&currentActivityDetailsObject[0].approver.length>0)
    {
      let currentperformer=currentActivityDetailsObject[0].performer;
      let currentapprover=currentActivityDetailsObject[0].approver;
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);
      let modifiedList=null;
      try{
       modifiedList = await Promise.all(copyCurrentActivityDetails.map(async(data) => {
        let start = dayjs(data.scheduledActivityStartTime).format("YYYY-MM-DD HH:mm:ss.SSS");
        let stop = dayjs(data.scheduledActivityEndTime).format("YYYY-MM-DD HH:mm:ss.SSS");
        console.log("Formatted Start: ", start, " Formatted Stop : ", stop);
        let currentPerformeruserId = currentActivityDetailsObject[0].performer; 
        let performerAvailabilityList = await getPerformerAvailability(start, stop, currentPerformeruserId); //The performer availability for the given time is getting checked
        console.log("Fetched Performer List : ", performerAvailabilityList);
        if (performerAvailabilityList) {
          data.performerAvlReasons = performerAvailabilityList;
          if (performerAvailabilityList.length > 0) {
            data.available = false;
          } else {
            data.available = true;
          }
        }
        else
        {
          data.available = false;
        }
        data.performer = currentperformer;
        data.filterSelection='individuals'
        data.approver = currentapprover;
        data.groupOrDeptName=''
        data.performerType= "Performer"
        data.groupOrDept= false
        return data;
    }));
  }
  catch(err)
  {
    console.log("Error in fetching performer availability: ", err);
    setSeverityText('Error Copying Activity ! ')
    setSeverityType('error')
    setSnackbarOpen(true)
    setIsLoading(false)
    return;
  }
    
    // console.log("Copy List:", modifiedList);
    
      
      console.log("Updated Activities List: ", modifiedList);
      setCurrentActivityDetailsObject(modifiedList);
      setCopytoallperformer(true);
    }
    else{
      setSeverityText('Please fill the first row ! ')
      setSeverityType('error')
      setSnackbarOpen(true)
      setIsLoading(false)
      return;
    }
  }
  else if(isfirstRowGroup||isfirstRowDepartment)
  {
    console.log("First Row Selection is group or Dept")
    if(currentActivityDetailsObject[0].approver.length>0 && currentActivityDetailsObject[0]?.groupOrDeptName?.length>0)
    {
      //let currentperformer=currentActivityDetailsObject[0].performer;
      let currentapprover=currentActivityDetailsObject[0].approver;
      const groupName=currentActivityDetailsObject[0].groupOrDeptName;
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);
      
      const updatedList = copyCurrentActivityDetails.map((data) => {
        if(isfirstRowGroup)
          {
            if(data.activityUserGroupList.includes(groupName)===false)
              return data; //!data will be returned with unmodified state
          }
          else if(isfirstRowDepartment)
          {
            if(data?.activityDepartment?.toLowerCase()!==groupName?.toLowerCase())
              return data;
          }
         
          //data.performer = currentperformer;
          data.approver=currentapprover;
          data.performer=''
          data.available=false
          data.filterSelection= isfirstRowGroup?"usergroup":"department"
          data.groupOrDeptName= groupName
          // data.performerType= "Group"
          data.performerType= isfirstRowGroup?"Group":"Department"
          data.groupOrDept= true
          return data; 
      })
      
      console.log("Updated List : ", updatedList);
      setCurrentActivityDetailsObject(updatedList);
      setCopytoallperformer(true);
    }
    else{
      setSeverityText('Please fill the first row ! ')
      setSeverityType('error')
      setSnackbarOpen(true)
      setIsLoading(false)
    }
  }
  // else{
  //    console.log("First Row Selection is group or Department")
  //   if(currentActivityDetailsObject[0].approver.length>0 && currentActivityDetailsObject[0]?.groupOrDeptName?.length>0)
  //   {
  //     //let currentperformer=currentActivityDetailsObject[0].performer;
  //     let currentapprover=currentActivityDetailsObject[0].approver;
  //     const groupName=currentActivityDetailsObject[0].groupOrDeptName;
  //     let copyCurrentActivityDetails = [...currentActivityDetailsObject];
  //     console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);
      
  //     const updatedList = copyCurrentActivityDetails.map((data) => {
         
  //         //data.performer = currentperformer;
  //         data.approver=currentapprover;
  //         data.groupOrDeptName= groupName
  //         data.performerType= isfirstRowGroup?"Group":"Department"

  //         data.groupOrDept= true
  //         return data; 
  //     })
      
  //     console.log("Updated List : ", updatedList);
  //     setCurrentActivityDetailsObject(updatedList);
  //     setCopytoallperformer(true);
  //   }
  //   else{
  //     setSeverityText('Please fill the first row ! ')
  //     setSeverityType('error')
  //     setSnackbarOpen(true)
  //   }

  // }
  setIsLoading(false)
}

const handleCopyFirstRowPerformer=async()=>
{

  console.log("handleCopyFirstRowPerformer() called")
  setIsLoading(true)
  console.log("Current Activity Details ",currentActivityDetailsObject)
  console.log("Current Performer to copy : ",currentActivityDetailsObject[0].performer);



  const isfirstRowGroup=currentActivityDetailsObject[0].filterSelection==='usergroup'
  // const isfirstRowDepartment=currentActivityDetailsObject[0].filterSelection==='department'
  const isfirstRowIndividuals=currentActivityDetailsObject[0].filterSelection==='individuals'

  if(isfirstRowIndividuals)
    {
       console.log("The first row is of type Individuals")
      // if(currentActivityDetailsObject[0].performer.length>0&&currentActivityDetailsObject[0].approver.length>0)
      // {
        let currentperformer=currentActivityDetailsObject[0].performer;
        // let currentapprover=currentActivityDetailsObject[0].approver;
        let copyCurrentActivityDetails = [...currentActivityDetailsObject];
        console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);
        let modifiedList=null;
        try{
         modifiedList = await Promise.all(copyCurrentActivityDetails.map(async(data) => {
          let start = dayjs(data.scheduledActivityStartTime).format("YYYY-MM-DD HH:mm:ss.SSS");
          let stop = dayjs(data.scheduledActivityEndTime).format("YYYY-MM-DD HH:mm:ss.SSS");
          console.log("Formatted Start: ", start, " Formatted Stop : ", stop);
          let currentPerformeruserId = currentActivityDetailsObject[0].performer; 
          let performerAvailabilityList = await getPerformerAvailability(start, stop, currentPerformeruserId); //The performer availability for the given time is getting checked
          console.log("Fetched Performer List : ", performerAvailabilityList);
          if (performerAvailabilityList) {
            data.performerAvlReasons = performerAvailabilityList;
            if (performerAvailabilityList.length > 0) {
              data.available = false;
            } else {
              data.available = true;
            }
          }
          else
          {
            data.available = false;
          }
          data.performer = currentperformer;
          data.filterSelection='individuals'
          // data.approver = currentapprover;
          data.groupOrDeptName=''
          data.performerType= "Performer"
          data.groupOrDept= false
          return data;
      }));
    }
    catch(err)
    {
      console.log("Error in fetching performer availability: ", err);
      setSeverityText('Error Copying Activity ! ')
      setSeverityType('error')
      setSnackbarOpen(true)
      setIsLoading(false)
      return;
    }
      
      // console.log("Copy List:", modifiedList);
      
        
        console.log("Updated Activities List: ", modifiedList);
        setCurrentActivityDetailsObject(modifiedList);
        // setCopytoallperformer(true);
      // }
      // else{
      //   setSeverityText('Please fill the first row ! ')
      //   setSeverityType('error')
      //   setSnackbarOpen(true)
      //   setIsLoading(false)
      //   return;
      // }
    }
    else if(isfirstRowGroup)
    {
      console.log("First Row Selection is group")
      // if(currentActivityDetailsObject[0].approver.length>0 && currentActivityDetailsObject[0]?.groupOrDeptName?.length>0)
      // {
        //let currentperformer=currentActivityDetailsObject[0].performer;
        // let currentapprover=currentActivityDetailsObject[0].approver;
        const groupName=currentActivityDetailsObject[0].groupOrDeptName;
        let copyCurrentActivityDetails = [...currentActivityDetailsObject];
        console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);
        
        const updatedList = copyCurrentActivityDetails.map((data) => {
          if(isfirstRowGroup)
            {
              if(data.activityUserGroupList.includes(groupName)===false)
                return data; //!data will be returned with unmodified state
            }
            // else if(isfirstRowDepartment)
            // {
            //   if(data?.activityDepartment?.toLowerCase()!==groupName?.toLowerCase())
            //     return data;
            // }
           
            //data.performer = currentperformer;
            // data.approver=currentapprover;
            data.performer=''
            data.available=false
            data.filterSelection= isfirstRowGroup?"usergroup":"department"
            data.groupOrDeptName= groupName
            // data.performerType= "Group"
            data.performerType= isfirstRowGroup?"Group":"Department"
            data.groupOrDept= true
            return data; 
        })
        
        console.log("Updated List : ", updatedList);
        setCurrentActivityDetailsObject(updatedList);
        setCopytoallperformer(true);
      // }
      // else{
      //   setSeverityText('Please fill the first row ! ')
      //   setSeverityType('error')
      //   setSnackbarOpen(true)
      //   setIsLoading(false)
      // }
    }
    
    setIsLoading(false)
  

}


const handleCopyFirstRowApprover=()=>
  {
    console.log('handleCopyFirstRowApprover() called')
    const currentApprover=currentActivityDetailsObject[0].approver;
    let copyCurrentActivityDetails = [...currentActivityDetailsObject];

    const updatedList = copyCurrentActivityDetails.map((data) => {
      
        // else if(isfirstRowDepartment)
        // {
        //   if(data?.activityDepartment?.toLowerCase()!==groupName?.toLowerCase())
        //     return data;
        // }
       
        //data.performer = currentperformer;
        data.approver=currentApprover;
        // data.performer=''
        // data.available=false
        // data.filterSelection= isfirstRowGroup?"usergroup":"department"
        // data.groupOrDeptName= groupName
        // // data.performerType= "Group"
        // data.performerType= isfirstRowGroup?"Group":"Department"
        // data.groupOrDept= true
        return data; 
    })
    
    console.log("Updated List : ", updatedList);
    setCurrentActivityDetailsObject(updatedList);
    // setCopytoallperformer(true);
  }

const handleFilterChange=(row,index,radioValue)=>
  {
    console.group()
    console.log('handleFilterChange() called')
    console.log('Current Row : ',row)
    console.log('Current Row Value : ',radioValue)
    console.log('Current User Group Map : ',allGroupedUsersData)
    console.groupEnd()
  const updatedRow={...row}

  if(radioValue==='department')//deprecated
    {
      updatedRow.groupOrDeptName= row.activityDepartment
      updatedRow.performerType= "Department"
      updatedRow.groupOrDept= true
      updatedRow.filterSelection=radioValue;//! only in case of department there is one value 
      updatedRow.performer=''

      

    // updatedRow.groupOrDeptName=row.activityDepartment
    // updatedRow.performer=true
    }
    else if(radioValue==='usergroup')
    {
      if(updatedRow.activityUserGroupList.length>0)
      {
      updatedRow.groupOrDeptName= updatedRow.activityUserGroupList[0]
      updatedRow.performerType= "Group"
      updatedRow.groupOrDept= true
       updatedRow.performer=''
       updatedRow.filterSelection='usergroup'
      //  const foundGroupMembers=allGroupedUsersData.filter(data=>data.groupName.toLowerCase()
      //                                                     ===updatedRow.activityUserGroupList[0].toLowerCase()).map(group=>
      //                                                     {
      //                                                       return group.groupId
      //                                                     }
      //                                                     )
      //  console.log('GroupDetails', foundGroupMembers)
      //   updatedRow.performer=foundGroupMembers?foundGroupMembers:''
      }
      
    }
    else{ 
    console.log('User has selected individuals ! ')
    updatedRow.filterSelection=radioValue;
    updatedRow.groupOrDeptName=''
    updatedRow.performer=''
    updatedRow.groupOrDept= false
    updatedRow.performerType= ""
    }
    // updatedRow.available=false

    const updatedActivityList=[...currentActivityDetailsObject]
    updatedActivityList[index]=updatedRow;
    console.log('Updated Activity List : ',updatedActivityList)
    setCurrentActivityDetailsObject(updatedActivityList)
    // console.log('Current Updated row value : ',row)
    // if()
    // row.filterGroupOrDepartementList=
  }


  return (
    <>
      {/* <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={(event, reason) => handleSnackBarClose(event, reason)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          onClose={handleSnackBarClose}
          severity={severityType} // You can adjust severity based on your requirement
          sx={{ width: "100%" }}
        >
          {severityText}
        </MuiAlert>
      </Snackbar> */}

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          marginTop: "10px",
        }}
      >
        {/* <div>
          Current {selectedOption} :
          <span style={{ fontWeight: "bold", color: "#0E2954" }}>
            &nbsp;{task.split("=>")[0]}
          </span>
        </div> */}
        <div>
          <Chip  sx={{fontWeight:"bold"}} color="info" icon={<TimelapseIcon/>} label={`Task Duration: ${formatDuration(currentTotalActivityDuration)}`}></Chip>
        </div>
        {/* <div> */}
          {/* Copy to All Performer
          <Checkbox
            checked={copytoallperformer}
            // onChange={(event) => {
            //   setCopytoallperformer(event.target.checked);
            // }}
            //value={copytoallperformer}
            onChange={(event) => handleCopyToAllPerformers(event)}
            inputProps={{ "aria-label": "controlled" }}
          /> */}
          {/* <Tooltip title="First row data will be copied to all activities"  placement="top-start">
          <Chip label="Copy to All Performer" color="primary" variant="outlined" onClick={handleCopyToAllPerformers} icon={<ContentCopyIcon/>} />
          </Tooltip>
        </div> */}
      </div>

      <TableContainer component={Paper} className="dataTableStyle" sx={{ mt: 2 }}>
        <Table sx={{ minWidth: 700 }} aria-label="customized table">
          <TableHead>
            <TableRow>
              <StyledTableCell align="center">Sequence</StyledTableCell>
              <StyledTableCell align="center">Activity Name</StyledTableCell>
              <StyledTableCell align="center">User Available</StyledTableCell>
              <StyledTableCell align="center">Performer Type</StyledTableCell>
              <StyledTableCell align="center">Performer</StyledTableCell>
              <StyledTableCell align="center">Apporover</StyledTableCell>
              {/* {selectedOption === "UserGroup" ? (
                <StyledTableCell align="center">User Group</StyledTableCell>
              ) : null}
              {selectedOption === "Department" ? (
                <StyledTableCell align="center">Department</StyledTableCell>
              ) : null} */}
              <StyledTableCell align="center">Asset Available</StyledTableCell>
              <StyledTableCell align="center">Select Asset</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentActivityDetailsObject.map((row, index) => (
              <StyledTableRow
                key={index + 1}
                //   {row.cellId}
              >
              <StyledTableCell align="center" component="th" scope="row">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
  <span style={{ fontWeight: "bold" }}>{row.sequence}</span> {/* Bold sequence */}
  
  <Tooltip 
    title={
      `Duration (minutes) : ${row.duration}` + 
      (row.buffer === 0 ? "" : ` | Buffer (minutes) : ${row.buffer}`)
    } 
    placement="top-start"
  >
    <Chip 
      size="small"
      color="info"
      icon={<WatchLaterIcon />}
      label={row.duration}
    />
  </Tooltip>
</div>

  
</StyledTableCell>


                <StyledTableCell align="center">
                  {row.activityName}
                </StyledTableCell>
                <StyledTableCell align="center">
                  {row.filterSelection === "individuals" &&
                  row.available &&
                  row.performer.length > 0 ? (
                    <CheckCircleIcon sx={{ color: "#10aa1d" }} />
                  ) : row.performer?.length === 0 ? (
                    <div>-</div>
                  ) : (<div style={{width:"10%", cursor:"pointer"}}>
                    <Tooltip
   title={
    <>
      {row.performerAvlReasons.map((reason, index) => (
        
        <div key={index}>
          <Chip color="error" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={"Performer busy 🡇"} />
          <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Job ID: ${reason.jobId || ''}`} />
          <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Activity ID: ${reason.actId || ''}`} />
          {reason.assetId && (
            <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Asset ID: ${reason.assetId || ''}`} />
          )}
          <Chip
            color="info"
            sx={{ fontWeight: "bold", fontSize: ".7rem" }}
            label={`Start: ${dayjs(reason.scheduleStart).format('D MMM YY h:mm A') || ''}`}
          />
          <Chip
            color="info"
            sx={{ fontWeight: "bold", fontSize: ".7rem" }}
            label={`Stop: ${dayjs(reason.scheduleStop || '').format('D MMM YY h:mm A')}`}
          />
        </div>
      ))}
    </>
  }
>
                      <CancelIcon sx={{ color: "red" }} />
                    </Tooltip>
                  </div>
                  
                  )}

                  {/* {
                      row.filterSelection!=='individuals'&&row.groupOrDeptName?.length>0&& (
                        <CheckCircleIcon sx={{ color: "#4477CE" }} />
                      )
                  } */}
                </StyledTableCell>
                <StyledTableCell align="center">
                  
                <ButtonGroup
      // value={
      //   row.filterSelection === null
      //     ? ""
      //     : row.filterSelection === undefined
      //     ? ""
      //     : row.filterSelection
      // }
      
      // onChange={(e,value) =>
      //   handleFilterChange(row, index,value)
      // }
    >
      <Tooltip title="Individuals">
    <IconButton size="small"  onClick={() =>
        handleFilterChange(row, index,'individuals')
      }
      color={row.filterSelection === 'individuals' ? 'primary' : 'default'}
      >
      <PersonIcon />
    </IconButton>
  </Tooltip>

{row.activityUserGroupList.length>0 &&
  <Tooltip title="Group"  >
    <IconButton 
    size="small" 
    onClick={() =>
      handleFilterChange(row, index,'usergroup')
    }
    color={row.filterSelection === 'usergroup' ? 'primary' : 'default'}
    >
      <GroupIcon />
    </IconButton>
  </Tooltip>}


  {/* <Tooltip title="Department">
    <IconButton onClick={() =>
        handleFilterChange(row, index,'department')
      }
      color={row.filterSelection === 'department' ? 'primary' : 'default'}
      
      >
      <ApartmentIcon />
    </IconButton>
  </Tooltip> */}
    </ButtonGroup>

                </StyledTableCell>

                <StyledTableCell align="center">
                  {/* <FormControl required fullWidth disabled={!toggleChecked}>
                    <InputLabel id="demo-simple-select-required-label">
                      Select Performer
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-required-label"
                      id="demo-simple-select-required"
                      label="Select performer"
                      value={row.performer}
                      onChange={(event) => {
                        handlePerformerChange(event, row, index);
                      }}
                      title="Select performer"
                      //   disabled={elem.disabled}
                      required={true}
                      fullWidth
                      error={
                        toggleChecked &&
                        validationForActivityDetails &&
                        row.performer === ""
                      }
                    >
                      {performerList.map((itm, index) => (
                        <MenuItem key={index} value={itm.userValue}>
                          <span style={{ fontWeight: "bold" }}>
                            {itm.userName}
                          </span>
                          {" " + itm.userValue}
                        </MenuItem>
                      ))}
                      {performerList.length === 0 && <LinearProgress />}
                    </Select>
                  </FormControl> */}
                  
                  {/* This was modified */}

                  {/* <FormControl> */} 
                    {/* <FormLabel>Filter By</FormLabel> */}
                    {/* {row.filterSelection+'hello'} */}
                    {/* <RadioGroup
                      row
                      onChange={(e) =>
                        handleFilterChange(row, index, e.target.value)
                      } */}
                      {/* // aria-labelledby="demo-row-radio-buttons-group-label"
                      // name="radio Filter By" */}
                      {/* value={
                        row.filterSelection === null
                          ? ""
                          : row.filterSelection === undefined
                          ? ""
                          : row.filterSelection
                      }
                    > */}
                      {/* <FormControlLabel
                        value="usergroup"
                        control={<Radio />}
                        label="UserGroup"
                      />
                      <FormControlLabel
                        value="department"
                        control={<Radio />}
                        label="Department"
                      />
                      <FormControlLabel
                        value="individuals"
                        control={<Radio />}
                        label="Individuals"
                      />
                    </RadioGroup>
                  </FormControl> */}
<div style={{display:"flex"}}>


                  {row?.filterSelection === "individuals" && (
                    <UsersDropdown
                      usersDropdownList={allPerformersList}
                      selectedOption={row.performer}
                      dropdownLabel={"Select performer"}
                      handleDropdownChange={(event) => {
                        // row.groupOrDeptName = null;
                        // row.performerType = "Performer";
                        // row.groupOrDept = false;
                        handlePerformerChange(event, row, index);
                      }}
                      error={
                        validationForActivityDetails &&
                        row.performer === "" &&
                        row?.filterSelection === "individuals"
                      }
                      currentRow={row}
                      style={{ minWidth: "400px" }}
                      // disabled={!toggleChecked}
                    />
                  )}

                  {row?.filterSelection?.toLowerCase() === "department" && (
                    <FormControl
                      style={{ minWidth: "400px" }}
                      error={
                        validationForActivityDetails &&
                        row?.filterSelection?.toLowerCase() === "department" &&
                        row.groupOrDeptName === ""
                      }
                    >
                      <InputLabel>Select Departments</InputLabel>
                      <Select
                        // labelId="demo-simple-select-label"
                        // id="demo-simple-select"
                        value={row.groupOrDeptName}
                        label="Departments"
                        // onChange={(event) => {
                        //  handleDepartmentchange(event,row,index)
                        // }}
                      >
                        {
                          row?.activityDepartment && (
                            // departmentMap.map((itm, index) =>
                            <MenuItem
                              key={index}
                              value={row?.groupOrDeptName}
                              component={motion.div}
                              whileHover={{ scale: 1.1, originX: 0 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              {row?.groupOrDeptName}
                            </MenuItem>
                          )
                          // )
                        }
                      </Select>
                    </FormControl>
                  )}

                  {row?.filterSelection?.toLowerCase() === "usergroup" && (
                    <FormControl
                      style={{ minWidth: "400px" }}
                      error={
                        validationForActivityDetails &&
                        row?.filterSelection?.toLowerCase() === "usergroup" &&
                        row.groupOrDeptName === ""
                      }
                    >
                      <InputLabel>Select Groups</InputLabel>
                      <Select
                        // labelId="demo-simple-select-label"
                        // id="demo-simple-select"
                        value={row.groupOrDeptName}
                        label="UserGroups"
                        open={false}
                        // onChange={(event) => {
                        //   handleGroupChange(event, row, index);
                        // }}
                      >
                        {/* {row.activityUserGroupList?.length > 0 &&
                          row?.activityUserGroupList?.map((itm, index) => (
                            <MenuItem key={index} value={itm}
                            component={motion.div}
                            whileHover={{ scale: 1.1, originX: 0 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            >
                              {itm}
                            </MenuItem>
                          ))} */}
                        {row.activityUserGroupList?.length > 0 && (
                          <MenuItem
                            key={0}
                            value={row.activityUserGroupList[0]}
                            // component={motion.div}
                            // whileHover={{ scale: 1.1, originX: 0 }}
                            // transition={{ type: "spring", stiffness: 300 }}
                          >
                            {row.activityUserGroupList[0]}
                          </MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  )}
                  {index===0 && (currentActivityDetailsObject[0].performer.length>0 || currentActivityDetailsObject[0].groupOrDeptName.length>0) && (<div>


                    <Tooltip title="Copy to all Performers"  placement="top-start">
          <IconButton color="primary" variant="outlined" onClick={handleCopyFirstRowPerformer}  ><ContentCopyIcon/></IconButton>
          </Tooltip>
                  </div>)}
</div>
                </StyledTableCell>
                <StyledTableCell align="center">
                  {/* <FormControl required fullWidth>
                    <InputLabel id="demo-simple-select-required-label">
                      Select Approver
                    </InputLabel>
                    <Select
                      label="Select Approver"
                      value={row.approver}
                      onChange={(event) => {
                        handleApproverChange(event, row, index);
                      }}
                      title="Select Approver"
                      //   disabled={elem.disabled}
                      required={true}
                      fullWidth
                      error={
                        validationForActivityDetails && row.approver === ""
                      }
                    >
                      {approverList.length > 0 &&
                        approverList.map((itm, index) => (
                          <MenuItem key={index} value={itm.userValue}>
                            <span style={{ fontWeight: "bold" }}>
                              {itm.userName}
                            </span>
                            {" " + itm.userValue}
                          </MenuItem>
                        ))}
                      {approverList.length === 0 && <LinearProgress />}
                    </Select>
                  </FormControl> */}
                  {/* <div  style={{marginTop:"40px"}}> */}
                  <div style={{display:"flex"}} >
                    {/* <IconButton>
                      <HowToRegIcon/>
                    </IconButton> */}
                  <UsersDropdown
                    usersDropdownList={approverList}
                    selectedOption={row.approver}
                    dropdownLabel={"Select Approver"}
                    handleDropdownChange={(event) => {
                      handleApproverChange(event, row, index);
                    }}
                    error={validationForActivityDetails && row.approver === ""}
                    currentRow={row}
                    style={{ minWidth: "400px"}}
                  />
                  {/* </div> */}

                  {index===0 && currentActivityDetailsObject[0].approver.length>0 && (<div>


<Tooltip title="Copy to all Approvers"  placement="top-start">
<IconButton color="primary" variant="outlined" onClick={handleCopyFirstRowApprover}  ><ContentCopyIcon/></IconButton>
</Tooltip>
</div>)}
                  </div>
                </StyledTableCell>

                {/* {selectedOption === "UserGroup" ? (
                <StyledTableCell align="center">
                  <Switch
                    checked={checked}
                    onChange={(event) => setChecked(event.target.checked)}
                    inputProps={{ "aria-label": "controlled" }}
                  />
                </StyledTableCell>
              ) : null} */}
                {/* {selectedOption === "Department" ? (
                <StyledTableCell align="center">
                  <Switch
                    checked={checked}
                    onChange={(event) => setChecked(event.target.checked)}
                    inputProps={{ "aria-label": "controlled" }}
                  />
                </StyledTableCell>
              ) : null} */}
                <StyledTableCell align="center">
                  {/* {(row.assetAvailable && (
                    <CheckCircleIcon sx={{ color: "#4477CE" }} />
                  )) || <CancelIcon sx={{ color: "red" }} />} */}
                  {row.assetAvailable &&
                  row.assetName &&
                  row.assetName.length > 0 ? (
                    <CheckCircleIcon sx={{ color: "#4477CE" }} />
                  ) : row.assetName.length === 0 ? (
                    <div>-</div>
                  ) : (
                    <Tooltip
                    title={
                     <>
                       {row?.assetAvlReasons?.map((reason, index) => (
                         
                         <div key={index}>
                           <Chip color="error" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={"Performer busy 🡇"} />
                           <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Job ID: ${reason?.jobId || ''}`} />
                           <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Activity ID: ${reason?.actId || ''}`} />
                           {reason.assetId && (
                             <Chip color="info" sx={{ fontWeight: "bold", fontSize: ".7rem" }} label={`Asset ID: ${reason?.assetId || ''}`} />
                           )}
                           <Chip
                             color="info"
                             sx={{ fontWeight: "bold", fontSize: ".7rem" }}
                             label={`Start: ${dayjs(reason?.scheduleStart).format('D MMM YY h:mm A') || ''}`}
                           />
                           <Chip
                             color="info"
                             sx={{ fontWeight: "bold", fontSize: ".7rem" }}
                             label={`Stop: ${dayjs(reason?.scheduleStop || '').format('D MMM YY h:mm A')}`}
                           />
                         </div>
                       ))}
                     </>
                   }
                 >
                    <CancelIcon sx={{ color: "red" }} />
                    </Tooltip>
                  )}
                </StyledTableCell>
                <StyledTableCell align="center">
                  {/* <FormControl
                    fullWidth
                    error={validationForActivityDetails && row.assetName === ""&&row.assetIDList.length>0}
                  >
                    <InputLabel id="demo-simple-select-required-label">
                      Select Asset
                    </InputLabel>
                    <Select
                      id="asset-table"
                      label="Select Asset"
                      value={row.assetName}
                      onChange={(event) => handleAssetChange(event, row, index)}
                      title="Select Asset"
                      //   disabled={elem.disabled}
                      disabled={
                        (row.performer === "" && toggleChecked) ||
                        row.approver === ""
                      }
                      fullWidth
                    > */}
                      {/* <MenuItem key={"Select One"} value={""}>
                        {"Select One"}
                      </MenuItem> */}
                      {/* {row.assetNameList &&
                        row.assetNameList.length > 0 &&
                        row.assetNameList.map((itm, index) => (
                          <MenuItem key={index} value={itm}>
                            {itm}
                          </MenuItem>
                        ))} */}
                      {/* {row.assetNameList.length === 0 && <LinearProgress />} */}
                    {/* </Select>
                  </FormControl> */}
                  <PrimeReactDropdown
          className="w-full"  value={row.assetName}  onChange={(event) => handleAssetChange(event, row, index)}
            placeholder="Select Asset" filter options={row.assetNameList} 
            invalid={validationForActivityDetails && row.assetName === ""&&row.assetIDList.length>0}
            disabled={row.assetIDList.length===0}
          />
                </StyledTableCell>
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default ActivityDetails;
