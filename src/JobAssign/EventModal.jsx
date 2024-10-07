import React, { useEffect, useState } from "react";

import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  styled,
  tableCellClasses,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import LinearProgress from "@mui/material/LinearProgress";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import {
  deleteJobDetails,
  getAllGroupId,
  getAssetAvailability,
  getPerformerAvailability,
} from "./JobAssignAPI";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import UpgradeIcon from "@mui/icons-material/Upgrade";
import Button from "@mui/material/Button";
import { IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { MobileDateTimePicker } from "@mui/x-date-pickers/MobileDateTimePicker";
import { Typography } from "@mui/material";
import CustomDialog from "../components/shared/confirmationDialog/dialog.component";
import { Hourglass, RotatingLines } from "react-loader-spinner";
import { updateJobAndActivity } from "../JobPerformer/JobPerformerAPI";
import { motion, AnimatePresence, stagger } from "framer-motion";
// import { fetchAllUsers } from "../Admin/UserModuleAPi";
import { Calendar } from "primereact/calendar";
import PublishedWithChangesIcon from "@mui/icons-material/PublishedWithChanges";
import { adjustForWeekdays, calculateTotalDuration, fetchCurrentActivityList, formatDuration, skipSundays, skipWeekends } from "./helper";
import { fetchAllUsers } from "../UserModuleUpdated/UsermoduleApi";
import TimelapseIcon from '@mui/icons-material/Timelapse';
import CloseIcon from "@mui/icons-material/Close";
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import DangerousIcon from '@mui/icons-material/Dangerous';
import InfoIcon from '@mui/icons-material/Info';
import EngineeringIcon from '@mui/icons-material/Engineering';
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";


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

export default function EventModal({
  eventJobDetails,
  setEventJobDetails,
  approverList,
  priorityList,
  tagList,
  setAllUsersData,
  setApproverList,
  setTagList,
  setEventModalClick,
  setSnackbarOpen,
  setSeverityText,
  setSeverityType,
  refreshData,
  setRefreshData,
  setIsSaveDisabled
  // weekdays,
  // setWeekdays
}) {
  //   const [totalActivityDuration,setTotalActivityDuration]=useState(0)

  //   const [severityText, setSeverityText] = useState("");
  // const [severityType, setSeverityType] = useState("info");
  // const [snackbarOpen, setSnackbarOpen] = useState(false);
  //   const handleSnackBarClose = (event, reason) => {
  //     if (reason === "clickaway") {
  //       return;
  //     }

  //     setSnackbarOpen(false);
  //   };

  const [isLoading, setIsLoading] = useState(false);
  const [eventFromDateChange, setEventFromDateChange] = useState(null);
  const [copyPrevEventJobDetails, setCopyPrevEventJobDetails] = useState({});

  const [confirmationDialog, setConfirmationDialog] = useState(false);

  const [totalEventActivityDuration,setTotalEventActvityDuration]=useState(0)


  // useEffect(()=>
  // {
  //   handleFromDateChange(eventFromDateChange,weekdays)
  // },[weekdays,eventFromDateChange])

  async function getAllApprover() {
    console.log("getAllApprover()");
    let userList = await fetchAllUsers();
    console.log("User List from API : ", userList);
    // if(userList)
    // {
    // setAllUsersData(userList)
    // }

    if (userList) {
      let approverList = [];
      userList.forEach((user) => {
        if (
          user.allotedPages.some(
            (data) => data.page.toLowerCase() === "job reviewer"
          )
        )
          approverList.push(user.userID);
      });

      setApproverList(approverList);
    }
  }
  async function fetchTagList() {
    console.log("fetchTagList() called");
    let groupList = await getAllGroupId();
    console.log(" GroupId from API : ", groupList);
    if (groupList) {
      setTagList(groupList);
    }
  }

  const handleEventUpdateClick = async () => {
    console.log("handleEventUpdateClick() called");
    console.log("Final Json to PUT : ", eventJobDetails);
    let copyEventJob = { ...eventJobDetails };

    if (
      eventJobDetails.weekdays === "5" &&
      (dayjs(copyEventJob.scheduledJobStartTime).day() === 6 || dayjs(copyEventJob.scheduledJobStartTime).day() === 0)
    ) {
      //i.e saturday or sunday selection need to be checked
      console.log(
        "User is selecting  exclude Saturday and Sunday and also selecting the from date on saturday or sunday "
      );
      setSeverityText("Weekdays and Start Time selection is not valid !");
      setSeverityType("error");
      setSnackbarOpen(true);
      return;
    } else if (eventJobDetails.weekdays === "6" && dayjs(copyEventJob.scheduledJobStartTime).day() === 0) {
      console.log("User is selecting Sunday and Fromdate is also Sunday !  ");
      setSeverityText("Weekdays and From Date selection is not valid !");
      setSeverityType("error");
      setSnackbarOpen(true);
      return;
    }


    console.log("Start Time Event : ", eventJobDetails.scheduledJobStartTime);
    copyEventJob.scheduledJobStartTime = dayjs(
      eventJobDetails.scheduledJobStartTime
    ).format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    copyEventJob.scheduledJobEndTime = dayjs(
      eventJobDetails.scheduledJobEndTime
    ).format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    console.log("Job Details sent for Update => ", copyEventJob);

    const newList=fetchCurrentActivityList(copyEventJob.task.activityList,copyEventJob.scheduledJobStartTime,copyEventJob.weekdays)
    copyEventJob.task.activityList=newList
    const success = await updateJobAndActivity(copyEventJob);
    if (success.status === 200) {
      setEventModalClick(false);
      setSeverityText("Data Updated successfully ! ");
      setSeverityType("success");
      setSnackbarOpen(true);
      setRefreshData(!refreshData);
    } else {
      setEventModalClick(false);
      setSeverityText("Data Updation Failed ! ");
      setSeverityType("error");
      setSnackbarOpen(true);
      setRefreshData(!refreshData);
    }
  };

  const handleEventDeleteClick = async () => {
    console.log("handleEventDeleteClick() called");
    console.log("Final Json to Delete : ", eventJobDetails);
    let copyEventJob = { ...eventJobDetails };
    console.log("Start Time Event : ", eventJobDetails.scheduledJobStartTime);
    copyEventJob.scheduledJobStartTime = dayjs(
      eventJobDetails.scheduledJobStartTime
    ).format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    copyEventJob.scheduledJobEndTime = dayjs(
      eventJobDetails.scheduledJobEndTime
    ).format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    console.log("Job Details sent for delete => ", copyEventJob);

    const success = await deleteJobDetails(eventJobDetails);
    if (success) {
      setEventModalClick(false);
      setSeverityText("Data deleted successfully ! ");
      setSeverityType("success");
      setSnackbarOpen(true);
      setRefreshData(!refreshData);
    } else {
      setEventModalClick(false);
      setSeverityText("Data Delete Failed ! ");
      setSeverityType("error");
      setSnackbarOpen(true);
      setRefreshData(!refreshData);
    }
  };

  function createActivity(
    taskId,
    taskName,
    jobId,
    activityId,
    activityName,
    sequence,
    logbook,
    duration,
    xPos,
    yPos,
    performer,
    approver,
    scheduledActivityStartTime,
    scheduledActivityEndTime,
    actualActivityStartTime,
    actualActivityEndTime,
    notBelongToPerformer,
    notBelongToApprover,
    actvityStatus,
    isActvityBtnDisableOnCompletion,
    isActvityBtnDisbleForActvtOrder,
    actAbrv,
    available,
    performerAvlReasons,
    assetAvailable,
    assetAvlReasons,
    actualActvtyStrt,
    actualActvtEnd,
    reviewerActivityStartTime,
    reviewerActivityStopTime,
    remarks,
    assetId,
    assetName,
    assetIDList,
    assetNameList,
    groupOrDept,
    groupOrDeptName,
    performerType,
    getGroupOrDeptWisePerformer,
    completedActivity,
    pendingActivity,
    rejectedActivity,
    date,
    actvtCount,
    actFile,
    buffer,
    delayDueToBuffer,
    enforce,
    selectedAssetList,
    selectedAssetIdsList,
    selectedOption
  ) {
    return {
      taskId: taskId,
      taskName: taskName,
      jobId: jobId,
      activityId: activityId,
      activityName: activityName,
      sequence: sequence,
      logbook: logbook,
      duration: duration,
      xPos: xPos,
      yPos: yPos,
      performer: performer,
      approver: approver,
      scheduledActivityStartTime: scheduledActivityStartTime,
      scheduledActivityEndTime: scheduledActivityEndTime,
      actualActivityStartTime: actualActivityStartTime,
      actualActivityEndTime: actualActivityEndTime,
      notBelongToPerformer: notBelongToPerformer,
      notBelongToApprover: notBelongToApprover,
      actvityStatus: "Not Started", //Initially while creating the activity it will be not started
      isActvityBtnDisableOnCompletion: isActvityBtnDisableOnCompletion,
      isActvityBtnDisbleForActvtOrder: isActvityBtnDisbleForActvtOrder,
      actAbrv: actAbrv,
      available: available,
      performerAvlReasons: performerAvlReasons,
      assetAvailable: assetAvailable,
      assetAvlReasons: assetAvlReasons,
      actualActvtyStrt: actualActvtyStrt,
      actualActvtEnd: actualActvtEnd,
      reviewerActivityStartTime: reviewerActivityStartTime,
      reviewerActivityStopTime: reviewerActivityStopTime,
      remarks: remarks,
      assetId: assetId,
      assetName: assetName,
      assetIDList: assetIDList,
      assetNameList: assetNameList,
      groupOrDept: groupOrDept,
      groupOrDeptName: groupOrDeptName,
      performerType: performerType,
      getGroupOrDeptWisePerformer: getGroupOrDeptWisePerformer,
      completedActivity: completedActivity,
      pendingActivity: pendingActivity,
      rejectedActivity: rejectedActivity,
      date: date,
      actvtCount: actvtCount,
      actFile: actFile,
      buffer: buffer,
      delayDueToBuffer: delayDueToBuffer,
      enforce: enforce,
      selectedAssetList: selectedAssetList,
      selectedAssetIdsList: selectedAssetIdsList,
    };
  }

  const handleFromDateChange = async (newvalue) => {
    console.log("handleFromDateChange() called ");
    console.log("The changed datetime() is : ", newvalue);

    // const currentTime = dayjs();
    const selectedTime = dayjs(newvalue);
    console.log("Selected Date", selectedTime.format('D MMM YY h:mm A'),"Total Duraion : ",totalEventActivityDuration)
    // let updatedToDate=selectedTime.add(totalEventActivityDuration,'minute')
    // console.log("After Adding duration : ",updatedToDate.format('D MMM YY h:mm A'))
    console.log("Selected Time DAy : ",selectedTime.day())
    // if(selectedTime.day()===6)
    // {
    //   console.log("Saturday was selected")
    //   updatedToDate= updatedToDate.add(1,"day")
    //   console.log("After adding 1 Day : ",updatedToDate)
    // }
    const finalToDate=adjustForWeekdays(selectedTime,totalEventActivityDuration,eventJobDetails.weekdays)
    console.log('Final To date : ',finalToDate.format('D MMM YY h:mm A'))
    setEventJobDetails({...eventJobDetails,scheduledJobStartTime:selectedTime,scheduledJobEndTime:finalToDate})
    setEventFromDateChange(selectedTime)

//     const currentYear = currentTime.year();
//     const currentMonth = currentTime.month() + 1; //index starts from 0 for month count
//     const currentDay = currentTime.date();
//     const currentHour = currentTime.hour();
//     const currentMinute = currentTime.minute();

//     const selectedYear = selectedTime.year();
//     const selectedMonth = selectedTime.month() + 1;
//     const selectedDay = selectedTime.date();
//     const selectedHour = selectedTime.hour();
//     const selectedMinute = selectedTime.minute();

//     if (
//       selectedYear < currentYear ||
//       (selectedYear === currentYear &&
//         (selectedMonth < currentMonth ||
//           (selectedMonth === currentMonth &&
//             (selectedDay < currentDay ||
//               (selectedDay === currentDay &&
//                 (selectedHour < currentHour ||
//                   (selectedHour === currentHour &&
//                     selectedMinute < currentMinute)))))))
//     ) {
//       console.log("Past Time selected !");
//       setSeverityText("Past time cannot be selected");
//       setSeverityType("error");
//       setSnackbarOpen(true);
//       const parsedEventJobDetails = JSON.parse(JSON.stringify(eventJobDetails));
//       //need to convert it to milisecond
//       parsedEventJobDetails.scheduledJobStartTime = dayjs(
//         parsedEventJobDetails.scheduledJobStartTime
//       )
//         .second(0)
//         .millisecond(0)
//         ?.toISOString();
//       parsedEventJobDetails.scheduledJobEndTime = dayjs(
//         parsedEventJobDetails.scheduledJobEndTime
//       )
//         .second(0)
//         .millisecond(0)
//         ?.toISOString();
//       console.log("Reset Object ", parsedEventJobDetails);
//       setEventJobDetails(parsedEventJobDetails);
//       setEventFromDateChange(
//         dayjs(parsedEventJobDetails.scheduledJobStartTime)
//           .second(0)
//           .millisecond(0)
//           .toISOString()
//       );
//       setIsLoading(false);
//       // setFromDate(dayjs());
//       return;
//     }

//     setIsLoading(true);
//     // const copyPrevEventJobDetails=JSON.parse(JSON.stringify(eventJobDetails))
//     let copyEventJob = { ...eventJobDetails };
//     let differenceInMinutes = dayjs(copyEventJob.scheduledJobEndTime).diff(
//       copyEventJob.scheduledJobStartTime,
//       "minute"
//     );
//     console.log("Minute Difference : ", differenceInMinutes);
//     console.log(
//       "Current Job Object Time : ",
//       dayjs(copyEventJob.scheduledJobStartTime).format("DD-MM-YYYY HH:mm:ss")
//     );
//     console.log("Event Job Details : ", eventJobDetails);

//     //* Check for the Asset or the Performer is available or not
//     // const performerAvailable = [];

//     let newStartDate = dayjs(newvalue);
//     copyEventJob.scheduledJobStartTime = newStartDate;
//     // copyEventJob.scheduledJobEndTime = newStartDate.add(
//     //   totalEventActivityDuration,
//     //   "minute"
//     // );
//     let adjustedDateTime=null;
//     if(weekdays==="5")
//       {
//         adjustedDateTime=skipWeekends(copyEventJob.scheduledJobStartTime,totalEventActivityDuration)
//       }
//       else if(weekdays==="6")
//       {
//         adjustedDateTime= skipSundays(copyEventJob.scheduledJobStartTime,totalEventActivityDuration)
//       }
//       else{
//         adjustedDateTime=newStartDate.add(
//             totalEventActivityDuration,
//             "minute"
//           );
//       }
//        copyEventJob.scheduledJobEndTime =adjustedDateTime


//     console.log("New Event Job : ", copyEventJob);
//     let newList = null;
//     try{
//       newList=fetchCurrentActivityList(copyEventJob.task.activityList,copyEventJob.scheduledJobStartTime,weekdays)
   
// //     const sequenceStartTimes = {};
// // const sequenceMaxEndTimes = {};

// // try {
// //   newList = await Promise.all(
// //     copyEventJob?.task?.activityList
// //       ?.sort((a, b) => a.sequence - b.sequence) // Sort by sequence
// //       .map(async (obj) => {
// //         let startTime;
// //         let endTime;

// //         // Check if the sequence has already been processed
// //         if (sequenceStartTimes[obj.sequence]) {
// //           startTime = sequenceStartTimes[obj.sequence];
// //         } else {
// //           // For the first activity in a sequence, set the start time based on newStartDate
// //           startTime = newStartDate.format("YYYY-MM-DDTHH:mm:ss.SSSZ");
// //           sequenceStartTimes[obj.sequence] = startTime;
// //         }

// //         // Calculate the end time for the current activity
// //         endTime = dayjs(startTime).add(obj.duration, "minute").format("YYYY-MM-DDTHH:mm:ss.SSSZ");
// //         endTime=adjustForWeekdays(endTime,weekdays)//! A new column need  to be added to update the weekdays 

// //         // Update the maximum end time for the sequence
// //         if (!sequenceMaxEndTimes[obj.sequence] || dayjs(endTime).isAfter(sequenceMaxEndTimes[obj.sequence])) {
// //           sequenceMaxEndTimes[obj.sequence] = endTime;
// //         }

// //         // Update newStartDate to the highest end time of the current sequence
// //         newStartDate = dayjs(sequenceMaxEndTimes[obj.sequence]);

// //         // Optional performer availability check
// //         // Uncomment and adjust this part if needed
// //         // const formattedStart = dayjs(startTime).format("YYYY-MM-DD HH:mm:ss.SSS");
// //         // const formattedStop = dayjs(endTime).format("YYYY-MM-DD HH:mm:ss.SSS");
// //         // const checkPerformerAvailability = await getPerformerAvailability(formattedStart, formattedStop, obj.performer);
// //         // console.log('checkPerformerAvailability() ? ', checkPerformerAvailability);

// //         // let assetAvailabilityList = [];
// //         // if (obj.assetId) {
// //         //   assetAvailabilityList = await getAssetAvailability(formattedStart, formattedStop, obj.assetId);
// //         // }

// //         // if (checkPerformerAvailability?.length > 0) performerAvailable.push(false);
// //         // if (obj.assetId && assetAvailabilityList?.length > 0) performerOrAssetAvailable.push(false);

// //         return createActivity(
// //           obj.taskId || null,
// //           null,
// //           obj.jobId || null,
// //           obj.activityId || null,
// //           obj.activityName || null,
// //           obj.sequence || null,
// //           obj.logbook || null,
// //           obj.duration || null,
// //           obj.xPos || null,
// //           obj.yPos || null,
// //           obj.performer || "",
// //           obj.approver || "",
// //           startTime,
// //           endTime,
// //           obj.actualActivityStartTime || null,
// //           obj.actualActivityEndTime || null,
// //           obj.notBelongToPerformer || false,
// //           obj.notBelongToApprover || false,
// //           obj.actvityStatus || "Not Started",
// //           obj.isActvityBtnDisableOnCompletion || false,
// //           obj.isActvityBtnDisbleForActvtOrder || false,
// //           obj.actAbrv || null,
// //           obj.available || true,
// //           obj.performerAvlReasons || [],
// //           obj.assetAvailable || true,
// //           obj.assetAvlReasons || [],
// //           obj.actualActvtyStrt || null,
// //           obj.actualActvtEnd || null,
// //           obj.reviewerActivityStartTime || null,
// //           obj.reviewerActivityStopTime || null,
// //           obj.remarks || null,
// //           obj.assetId || "",
// //           obj.assetName || "",
// //           obj.assetIDList || [],
// //           obj.assetNameList || [],
// //           obj.groupOrDept || false,
// //           obj.groupOrDeptName || null,
// //           obj.performerType || null,
// //           obj.getGroupOrDeptWisePerformer || null,
// //           obj.completedActivity || 0,
// //           obj.pendingActivity || 0,
// //           obj.rejectedActivity || 0,
// //           obj.date || null,
// //           obj.actvtCount || 0,
// //           obj.actFile || null,
// //           obj.buffer || 0,
// //           obj.delayDueToBuffer || null,
// //           obj.enforce || false,
// //           obj.selectedAssetList || null,
// //           obj.selectedAssetIdsList || null
// //         );
// //       })
// //   );
// }
//     catch (e) {
//       console.error("Error Occurred while checking availability : ", e);
//       setSeverityText("Error!");
//       setSeverityType("error");
//       setSnackbarOpen(true);
//       return;
//     }

//     // if (performerAvailable.includes(false)) {
//     //   console.log("Resetting ... Performer  unavailable");
//     //   setSeverityText("Performer unavailable !");
//     //   setSeverityType("error");
//     //   setSnackbarOpen(true);
//     //   console.log(
//     //     "Iso String ",
//     //     dayjs(copyPrevEventJobDetails.scheduledJobStartTime).toISOString()
//     //   );
//     //   // copyPrevEventJobDetails.scheduledJobStartTime='2024-06-21T09:57:02.000Z'//'2023-03-02T00:00:00.000Z' // 2024-06-21T09:57:02.000Z
//     //   const parsedEventJobDetails = JSON.parse(JSON.stringify(eventJobDetails));

//     //   parsedEventJobDetails.scheduledJobStartTime = dayjs(
//     //     parsedEventJobDetails.scheduledJobStartTime
//     //   )
//     //     .second(0)
//     //     .millisecond(0)
//     //     .toISOString();
//     //   parsedEventJobDetails.scheduledJobEndTime = dayjs(
//     //     parsedEventJobDetails.scheduledJobEndTime
//     //   )
//     //     .second(0)
//     //     .millisecond(0)
//     //     .toISOString();
//     //   console.log("Reset Object ", parsedEventJobDetails);
//     //   setEventJobDetails(parsedEventJobDetails);
//     //   setEventFromDateChange(
//     //     dayjs(parsedEventJobDetails.scheduledJobStartTime)
//     //       .second(0)
//     //       .millisecond(0)
//     //       .toISOString()
//     //   );
//     //   setIsLoading(false);

//     //   return;
//     // }
//     // setEventJobDetails()
//     console.log(" Performer or Asset available ,changing");
//     copyEventJob.task.activityList = newList;
//     console.log("Json after datetime change : ", copyEventJob);
//     setIsLoading(false);
//     // setEventJobDetails(copyEventJob);
//     copyEventJob.scheduledJobStartTime = dayjs(
//       copyEventJob.scheduledJobStartTime
//     )
//       .second(0)
//       .millisecond(0)
//       .toISOString();
//     copyEventJob.scheduledJobEndTime = dayjs(copyEventJob.scheduledJobEndTime)
//       .second(0)
//       .millisecond(0)
//       .toISOString();
//     console.log("New Job Object ", copyEventJob);


//     setEventJobDetails(copyEventJob);
//     setEventFromDateChange(
//       dayjs(copyEventJob.scheduledJobStartTime)
//         .second(0)
//         .millisecond(0)
//         ?.toISOString()
//     );
//     setIsLoading(false);
    // setEventFromDateChange(newvalue)
  };


  const handleWeekdaysChange=(event)=>
  {
    console.log('handleWeekdaysChange() called ! '+event.target.value)
    const updatedWeekdays=event.target.value
    // setWeekdays(updatedWeekdays)
    console.log("Current FromDate Value : ",dayjs(eventFromDateChange).format('D MMM YY h:mm A'))
   const updatedToDate=dayjs(eventFromDateChange).add(totalEventActivityDuration,'minute')
   console.log("After adding duration : ",updatedToDate.format('D MMM YY h:mm A'))
   console.log('Current Total Activity Duration : ',totalEventActivityDuration)
    const finalToDate=adjustForWeekdays(updatedToDate,updatedWeekdays)
    console.log("After adjusting todate with weekdays : ",finalToDate.format('D MMM YY h:mm A'))
    setEventJobDetails({...eventJobDetails,scheduledJobStartTime:eventFromDateChange,scheduledJobEndTime:finalToDate,weekdays:updatedWeekdays})
    // setEventFromDateChange(selectedTime)
    // let copyJob={...eventJobDetails,weekdays:updatedWeekdays}
    // let copyJob=JSON.parse(JSON.stringify(eventJobDetails))
    //     // setEventJobDetails(copyJob)
    // let current_starttime = dayjs(copyJob.scheduledJobStartTime);
    // const sequenceStartTimes = {};
    // const sequenceMaxEndTimes = {};
    // const newActivityList = await Promise.all(
    //   copyJob.task.activityList.map(async (data) => {
    //     let startTime;
    //     let endTime;
    
    //     // Check if the sequence has already been processed
    //     if (sequenceStartTimes[data.sequence]) {
    //       startTime = sequenceStartTimes[data.sequence];
    //     } else {
    //       // If it's the first activity in the sequence, set the start time based on current_starttime
    //       startTime = current_starttime.format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    //       sequenceStartTimes[data.sequence] = startTime;
    //     }
    
    //     // Calculate the end time for the current activity
    //     endTime = dayjs(startTime).add(data.duration, "minute").format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    //     endTime=adjustForWeekdays(endTime,weekdays)
    
    //     // Update the maximum end time for the sequence
    //     if (!sequenceMaxEndTimes[data.sequence] || dayjs(endTime).isAfter(sequenceMaxEndTimes[data.sequence])) {
    //       sequenceMaxEndTimes[data.sequence] = endTime;
    //     }
    
    //     // Update current_starttime to the highest end time of the current sequence
    //     current_starttime = dayjs(sequenceMaxEndTimes[data.sequence]);
    
    //     return {
    //       ...data,
    //       scheduledActivityStartTime: startTime,
    //       scheduledActivityEndTime: endTime,
    //     };
    //   })
    // );
    // copyJob.activityList= newActivityList
    // copyJob.weekdays=updatedWeekdays
    // setEventJobDetails(copyJob);

  }

  //   const handleFromDateChange = (newvalue) => {
  //     console.log('handleFromDateChange() called ');
  //     let copyEventJob = { ...eventJobDetails };
  //     let differenceInMinutes = dayjs(copyEventJob.scheduledJobEndTime).diff(copyEventJob.scheduledJobStartTime, 'minute');
  //     console.log("Minute Difference : ", differenceInMinutes);
  //     console.log("Current Job Object Time : ", dayjs(copyEventJob.scheduledJobStartTime).format("DD-MM-YYYY HH:mm:ss"));
  //     console.log("Event Job Details : ", eventJobDetails);

  //     let newStartDate = dayjs(newvalue);
  //     copyEventJob.scheduledJobStartTime = newStartDate;
  //     copyEventJob.scheduledJobEndTime = newStartDate.add(differenceInMinutes, 'minute');

  //     console.log("New Event Job : ", copyEventJob);
  //   //   const newList = copyEventJob.task.activityList.map(obj => {
  //   //     // Apply the function constructor to create a new Activity object
  //   //     const startTime = newStartDate.format('YYYY-MM-DDTHH:mm:ss.SSSZ');
  //   //     const endTime = newStartDate.add(obj.duration,'minute').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
  //   //     newStartDate=newStartDate.add(obj.duration,'minute');
  //   //     //const duration = endTime.diff(startTime, 'millisecond');
  //   //     return createActivity(
  //   //       obj.taskId || null,
  //   //       obj.taskName || null,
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
  //   //       endTime,
  //   //       obj.actualActivityStartTime || null,
  //   //       obj.actualActivityEndTime || null,
  //   //       obj.notBelongToPerformer || false,
  //   //       obj.notBelongToApprover || false,
  //   //       obj.actvityStatus || "Not Started",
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
  //   //       obj.groupOrDeptName || null,
  //   //       obj.performerType || null,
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
  //   //       obj.selectedAssetIdsList || null
  //   //     );
  //   // });

  //   // copyEventJob.task.activityList=newList
  //   console.log("Json after datetime change : ",copyEventJob)
  //   copyEventJob.scheduledJobStartTime=dayjs()
  //   setEventJobDetails(copyEventJob);
  //   copyEventJob.scheduledJobStartTime=dayjs('2023-03-02T00:00:00.000Z')
  //     setEventJobDetails(copyEventJob);
  // }

  useEffect(() => {
    console.log("UseEffect() called for EventModal");
    // fetchDataForAssetGroup();
    getAllApprover();
    fetchTagList();
    const parsedEventJobDetails = JSON.parse(JSON.stringify(eventJobDetails));
    // setCopyPrevEventJobDetails(parsedEventJobDetails)
    setEventFromDateChange(parsedEventJobDetails.scheduledJobStartTime);


    // const sequenceDurationMap = parsedEventJobDetails?.task.activityList?.reduce((acc, activity) => {
    //   const { sequence, duration } = activity;
    //   if (!acc[sequence] || acc[sequence] < duration) {
    //     acc[sequence] = duration;
    //   }
    //   return acc;
    // }, {});

    // const total_activity_duration = Object.values(sequenceDurationMap).reduce(
    //   (sum, duration) => sum + duration,
    //   0
    // );
    // const totalDuration=dayjs(parsedEventJobDetails.scheduledJobEndTime).diff(parsedEventJobDetails.scheduledJobStartTime,'minute');
    const total_activity_duration=calculateTotalDuration(parsedEventJobDetails?.task.activityList)
    console.log('duration :', total_activity_duration)
    setTotalEventActvityDuration(total_activity_duration)
    // fetchAllUserData();
  }, []);

    const handleEventDialogClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setEventModalClick(false);
      setIsSaveDisabled(false);
      // handleReset()
    }
  };

  return (
    <>
<div
  style={{
    position: "fixed",
    top:10,
    left: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between", // Ensures space between Job Details and buttons
    zIndex: 2,
    backgroundColor: "white", // Optional: background color for better visibility
    borderRadius: "8px", // Optional: rounded corners for a better look
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Optional: subtle shadow for better visibility
    padding: "0.5rem", // Optional: padding for better spacing
    width: "98%", // Adjust width based on your needs or parent container
  }}
>
<div
  style={{
    display: "flex",
    alignItems: "center", // Ensures both elements are vertically aligned
    flex: 1,
    // justifyContent: "space-between", // Makes sure Job Details is on the left, and the status chip is on the right
    marginRight: "1rem", // Space between Job Details and the buttons
  }}
>
  {/* <div>
    Job Details
  </div> */}
    <div style={{display:"flex"}}>
                    <EngineeringIcon fontSize="small"/>
                    <div style={{fontSize:".7rem",fontWeight:"bold"}}>
                    Job Details
                    </div>
                    </div>
  

  <div>
    {eventJobDetails.jobStatus &&
      eventJobDetails.jobStatus.toLowerCase() === "started" ? (
        <div style={{ marginLeft: "1rem" }}> {/* Add margin for spacing */}
          <Chip
            variant="contained"
            color="success"
            label="Job Started"
            // {
            //   <div style={{ display: 'flex', alignItems: 'center' }}>
            //      <span style={{ marginLeft: '0.5rem',paddingRight:'.2rem' }}>Job has started</span>
            //     <CircularProgress 
            //       color="inherit" 
            //       size={12} // Adjusts size to make it look like a small dot
            //       thickness={8} // Increases thickness to make it more like a dot
            //     />
               
            //   </div>
            // }
            icon={<PlayCircleOutlineIcon/>}
          />
        </div>
      ):(<div style={{ marginLeft: "1rem" }}> {/* Add margin for spacing */}
        <Chip
          variant="contained"
          color={eventJobDetails.jobStatus.toLowerCase()==="rejected"?"error":eventJobDetails.jobStatus.toLowerCase()==="completed"?"success":"info"}
          label={eventJobDetails.jobStatus}
          icon={eventJobDetails.jobStatus.toLowerCase()==="rejected"?<DangerousIcon/>:eventJobDetails.jobStatus.toLowerCase()==="completed"?<CheckCircleIcon/>:<InfoIcon/>}
        />
      </div>)}
  </div>
</div>


  <div
    style={{
      display: "flex",
      alignItems: "center",
      columnGap: "1rem",
      marginLeft:"20px"
    }}
  >
    {isLoading && (
      <RotatingLines
        visible={true}
        height="20"
        width="20"
        strokeWidth="5"
      />
    )}

    {/* <motion.div
      whileHover={{
        scale: 1.1,
        boxShadow: "0px 0px 8px rgb(255, 255, 255)",
      }}
    > */}
      <Button
        variant="contained"
        onClick={handleEventUpdateClick}
        disabled={
          isLoading ||
          eventJobDetails.jobStatus === null ||
          (eventJobDetails.jobStatus &&
            eventJobDetails.jobStatus.toLowerCase() !== "not started") ||
          (eventJobDetails.weekdays === "5" &&
            (dayjs(eventJobDetails.scheduledJobStartTime).day() === 6 ||
              dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)) ||
          (eventJobDetails.weekdays === "6" &&
            dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)
        }
        startIcon={<PublishedWithChangesIcon />}
      >
        Update
      </Button>
    {/* </motion.div> */}

    {/* <motion.div
      whileHover={{
        scale: 1.1,
        boxShadow: "0px 0px 8px rgb(255, 255, 255)",
      }}
    > */}
      <Button
        onClick={() => {
          setConfirmationDialog(true);
        }}
        variant="contained"
        sx={{
          background: "red",
          "&:hover": {
            background: "darkred", // Change to the desired hover color
          },
        }}
        disabled={
          isLoading ||
          eventJobDetails.jobStatus === null ||
          (eventJobDetails.jobStatus &&
            eventJobDetails.jobStatus.toLowerCase() !== "not started") ||
          (eventJobDetails.weekdays === "5" &&
            (dayjs(eventJobDetails.scheduledJobStartTime).day() === 6 ||
              dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)) ||
          (eventJobDetails.weekdays === "6" &&
            dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)
        }
        startIcon={<DeleteIcon />}
      >
        Delete
      </Button>
    {/* </motion.div> */}
  </div>

  <div
    // style={{
    //   position: "absolute",
    //   right: 8,
    //   top: 8,
    // }}
  >
    <Tooltip title="Close">
    <IconButton
    size="small"
      aria-label="close"
      onClick={(event, reason) => handleEventDialogClose(event, reason)}
      sx={{
        color:"red"
      }}
    >
      <CloseIcon  />
     
    </IconButton>
    </Tooltip>
  </div>
</div>



      <motion.div
        key="modal"
        // initial={{ y: -250, opacity: 0 }}
        // transition={{ type: "spring", stiffness: 500 }}
        // animate={{ fontSize: "22px", x: 20, y: -10, opacity: 1 }}
        // exit={{
        //   opacity: 0,
        //   y: "-100vh",
        //   transition: { ease: "easeInOut", delay: 1 },
        // }}
        // style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}
      >
        <div>
          <CustomDialog
            open={confirmationDialog}
            setOpen={setConfirmationDialog}
            proceedButtonText={"Delete"}
            cancelButtonText={"Cancel"}
            proceedButtonClick={handleEventDeleteClick}
          />
          {/* {eventJobDetails.jobStatus &&
            eventJobDetails.jobStatus.toLowerCase() === "started" && (
              // <Typography style={{ fontWeight: 'bold', color: 'red', top: 20, right: 100, paddingBottom: '10px' }}>
              //   Job has started !
              // </Typography>
              <div style={{ margin: "1rem 0 0 0" }}>
                <Chip
                  variant="contained"
                  color="success"
                  label="Job has started !"
                ></Chip>
              </div>
            )} */}

          {/* for job that is sentforApproval or some other status */}

          {/* {eventJobDetails.jobStatus && eventJobDetails.jobStatus.toLowerCase() !== 'completed' && eventJobDetails.jobStatus.toLowerCase() !== 'started'&& eventJobDetails.jobStatus.toLowerCase() !== 'started'&&(
            // <Typography style={{ fontWeight: 'bold', color: 'red', top: 20, right: 100, paddingBottom: '10px' }}>
            //   Job has completed !
            // </Typography>
            <div style={{paddingBottom :'1rem'}}>
            <Chip   variant="contained" label='Job is busy !' color='error'></Chip>
            </div>
            )} 
          */}

          <Grid container spacing={2} sx={{ padding: 0 }} maxWidth="xl">
            {/* <Grid item xs={12}>
              <Typography>Your details</Typography>
            </Grid> 
            */}

            <Grid item xs={12} sx={{ marginTop: "1.4rem" }}>
              <FormControl required disabled fullWidth>
                <InputLabel id="demo-simple-select-required-label">
                  Asset Group
                </InputLabel>
                <Select
                  id="asset-event-modal"
                  label="Asset Group"
                  value={eventJobDetails && eventJobDetails.task.assetGroup}
                >
                  <MenuItem
                    key={eventJobDetails && eventJobDetails.task.assetGroup}
                    value={eventJobDetails && eventJobDetails.task.assetGroup}
                  >
                    {eventJobDetails && eventJobDetails.task.assetGroup}
                  </MenuItem>
                  {/* Since this will be in disabled state the MenuItem list need not have to be iterated */}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth disabled>
                <InputLabel htmlFor="taskSelect">Task</InputLabel>
                <Select
                  fullWidth
                  label="Task"
                  value={eventJobDetails && eventJobDetails.task.taskName}
                  // this is the taskname inside the task object
                >
                  <MenuItem
                    key={eventJobDetails && eventJobDetails.task.taskName}
                    value={eventJobDetails && eventJobDetails.task.taskName}
                  >
                    {eventJobDetails && eventJobDetails.task.taskName}
                    {/* This will be jobname later i.e eventJobDetails.jobName */}
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                id="outlined-basic"
                label="JobName"
                variant="outlined"
                fullWidth
                disabled
                defaultValue={eventJobDetails && eventJobDetails.jobName} //This will be later converted to Jobname
                //onChange={(e)=>{setCurrentJobName(e.target.value)}}
                //error={validationForJobDetailsForModal&&currentJobName===''}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Approver</InputLabel>
                <Select
                  value={
                    approverList.length > 0
                      ? eventJobDetails && eventJobDetails.approver
                      : ""
                  }
                  label={"Approver"}
                  //onChange={(event) => setApprover(event.target.value)}
                  disabled={
                    eventJobDetails.jobStatus === null ||
                    (eventJobDetails.jobStatus &&
                      eventJobDetails.jobStatus.toLowerCase() !== "not started")
                  }
                  onChange={(event) => {
                    setEventJobDetails({
                      ...eventJobDetails,
                      approver: event.target.value,
                    });
                  }}
                >
                  {approverList &&
                    approverList.length > 0 &&
                    approverList.map((item, index) => (
                      <MenuItem
                        key={index}
                        value={item}
                        component={motion.div}
                        whileHover={{ scale: 1.1, originX: 0 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {item}
                      </MenuItem>
                    ))}
                  {approverList && approverList.length === 0 && (
                    <LinearProgress />
                  )}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              {/* <div>
            {dayjs(eventJobDetails.scheduledJobStartTime).format('D MMM YY h:mm A')+"weekdays"+eventJobDetails.weekdays}
            </div> */}
              <FormControl
                error={
                  (eventJobDetails.weekdays === "5" &&
                    (dayjs(eventJobDetails.scheduledJobStartTime).day() === 6 ||
                      dayjs(eventJobDetails.scheduledJobStartTime).day() ===
                        0)) ||
                  (eventJobDetails.weekdays === "6" &&
                    dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)
                }
              >
                <FormLabel id="demo-controlled-radio-buttons-group">
                  Weekdays
                </FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="demo-controlled-radio-buttons-group"
                  name="controlled-radio-buttons-group"
                  value={eventJobDetails.weekdays.toString()}
                  onChange={(event) => {
                    // const updatedWeekdays=event.target.value
                    // setWeekdays(updatedWeekdays)

                    // setEventJobDetails({...eventJobDetails,weekdays:updatedWeekdays})
                    handleWeekdaysChange(event);
                  }}
                >
                  <FormControlLabel
                    value="5"
                    control={<Radio />}
                    label="Exclude Sat-Sun"
                  />
                  <FormControlLabel
                    value="6"
                    control={<Radio />}
                    label="Exclude Sunday"
                  />
                  <FormControlLabel value="7" control={<Radio />} label="All" />
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid
              item
              xs={6}
              sx={{
                display: "flex",
                alignItems: "center",
                columnGap: "1rem",
                justifyContent: "flex-start",
              }}
            >
              {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
          <MobileDateTimePicker  
          // disabled={eventJobDetails.jobStatus &&(
          //     (eventJobDetails.jobStatus.toLowerCase() === 'started' ||
          //      eventJobDetails.jobStatus.toLowerCase() === 'completed'))
          // }
          disabled={
            eventJobDetails.jobStatus === null ||
            (eventJobDetails.jobStatus &&
            eventJobDetails.jobStatus.toLowerCase() !== 'not started')
          }
          
          
            //   defaultValue={dayjs(elem.date) || null}
            label="From Date"
            value={dayjs(eventFromDateChange)}
            onChange={(newValue)=>setEventFromDateChange(newValue)}
             onClose={() => handleFromDateChange(eventFromDateChange)}
            // renderInput={(params) => <TextField {...params} />}
            //   disabled={!elem.editable || elem.disabled}
            
            format="DD-MM-YYYY HH:mm"
            sx={{ width: "100%" }}
           // minDate={dayjs()}
          />
        </LocalizationProvider> */}
              {/* <div>{eventJobDetails.scheduledJobStartTime}</div> */}
              <Typography sx={{ fontWeight: 500 }}>Start Time :</Typography>
              <Calendar
                showIcon
                id="calendar-12h"
                dateFormat="dd/mm/yy"
                value={new Date(dayjs(eventFromDateChange))}
                onChange={(e) => {
                  setEventFromDateChange(e.value);
                  handleFromDateChange(e.value);
                }}
                disabled={
                  eventJobDetails.jobStatus === null ||
                  (eventJobDetails.jobStatus &&
                    eventJobDetails.jobStatus.toLowerCase() !== "not started")
                }
                showTime
                hourFormat="12"
                minDate={new Date()}
                invalid={
                  (eventJobDetails.weekdays === "5" &&
                    (dayjs(eventJobDetails.scheduledJobStartTime).day() === 6 ||
                      dayjs(eventJobDetails.scheduledJobStartTime).day() ===
                        0)) ||
                  (eventJobDetails.weekdays === "6" &&
                    dayjs(eventJobDetails.scheduledJobStartTime).day() === 0)
                }
                disabledDays={
                  eventJobDetails.weekdays === "5" ? [0, 6] : 
                  eventJobDetails.weekdays === "6" ? [0] : 
                  []}
              />
            </Grid>

            <Grid
              item
              xs={6}
              sx={{
                display: "flex",
                alignItems: "center",
                columnGap: "1rem",
                justifyContent: "flex-end",
              }}
            >
              <>
                {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
            <MobileDateTimePicker disabled
              //   defaultValue={dayjs(elem.date) || null}
              label="To Date"
              value={dayjs(eventJobDetails.scheduledJobEndTime)}
              //Everytime update the object to reflect in toDate 
             // onChange={(newValue) => setTodate(newValue)}
              // renderInput={(params) => <TextField {...params} />}
              //   disabled={!elem.editable || elem.disabled}
              //openTo="mon"
              format="DD-MM-YYYY HH:mm"
              sx={{ width: "100%" }}
              // minDate={dayjs()}
             // minTime={dayjs()}
            />
          </LocalizationProvider> */}
                <Typography sx={{ fontWeight: 500 }}>End Time</Typography>
                <Calendar
                  showIcon
                  id="calendar-12h"
                  dateFormat="dd/mm/yy"
                  value={new Date(dayjs(eventJobDetails.scheduledJobEndTime))}
                  showTime
                  hourFormat="12"
                  disabled
                />
              </>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="demo-simple-select-required-label">
                  Priority
                </InputLabel>
                <Select
                  labelId="demo-simple-select-required-label"
                  id="demo-simple-select-required"
                  label="Priority"
                  value={eventJobDetails.priority}
                  disabled={
                    eventJobDetails.jobStatus === null ||
                    (eventJobDetails.jobStatus &&
                      eventJobDetails.jobStatus.toLowerCase() !== "not started")
                  }
                  //defaultValue={priority || "Critical"}
                  // onChange={(event) => setPriority(event.target.value)}
                  onChange={(event) => {
                    setEventJobDetails({
                      ...eventJobDetails,
                      priority: event.target.value,
                    });
                  }}
                  title="Asset Group"
                  //   disabled={elem.disabled}
                >
                  {priorityList.map((itm, index) => (
                    <MenuItem
                      key={index}
                      value={itm}
                      component={motion.div}
                      whileHover={{ scale: 1.1, originX: 0 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      {itm}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Autocomplete
                id="job-Tag"
                freeSolo
                options={tagList.map((option) => option)}
                clearIcon={false}
                disabled={
                  eventJobDetails.jobStatus === null ||
                  (eventJobDetails.jobStatus &&
                    eventJobDetails.jobStatus.toLowerCase() !== "not started")
                }
                value={eventJobDetails.groupId ? eventJobDetails.groupId : ""}
                onChange={(event, newValue) => {
                  setEventJobDetails({
                    ...eventJobDetails,
                    groupId: newValue, //check
                  });
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="TAG ( Group Id )"
                    value={
                      eventJobDetails.groupId ? eventJobDetails.groupId : ""
                    }
                    onChange={(event) => {
                      setEventJobDetails({
                        ...eventJobDetails,
                        groupId: event.target.value, //check
                      });
                    }}
                  />
                )}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginTop: "10px",
                }}
              >
                <Chip
                  sx={{ fontWeight: "bold" }}
                  color="info"
                  icon={<TimelapseIcon />}
                  label={`Task Duration: ${formatDuration(
                    totalEventActivityDuration
                  )}`}
                ></Chip>
              </div>
            </Grid>

            {/* <Grid item xs={12}>
              <TextField
                fullWidth
                disabled={
                  eventJobDetails.jobStatus === null ||
                  (eventJobDetails.jobStatus &&
                    eventJobDetails.jobStatus.toLowerCase() !== "not started")
                }
                value={
                  eventJobDetails.instrument ? eventJobDetails.instrument : ""
                }
                label="Instrument"
                variant="outlined"
                onChange={(event) => {
                  setEventJobDetails({
                    ...eventJobDetails,
                    instrument: event.target.value,
                  });
                }}
              ></TextField>
            </Grid> */}
            <Grid item xs={12}>
              <TableContainer
                className="dataTableStyle"
                component={Paper}
                sx={{ mt: 1 }}
              >
                <Table aria-label="customized table">
                  <TableHead>
                    <TableRow>
                      {/* <StyledTableCell align="center">Sequence</StyledTableCell> */}
                      <StyledTableCell align="center">
                        Sequence
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        Activity Name
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        User Available
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        Performer
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        Apporover
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        Asset Available
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        Select Asset
                      </StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {eventJobDetails.task.activityList.map((row, index) => (
                      <StyledTableRow key={index + 1}>
                        {/* <StyledTableCell
                          align="center"
                          component="th"
                          scope="row"
                        >
                          {index + 1}
                        </StyledTableCell> */}
                         <StyledTableCell align="center">
                         <div style={{fontWeight:"bold"}}>
                            {row.sequence}
                            </div>
                         </StyledTableCell>
                        <StyledTableCell align="center">
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              columnGap: "0.5rem",
                            }}
                          >
                            <div style={{display:'flex',placeItems:'flex-start',alignItems:'center'}}>
                             
                            <div>
                            {row.actvityStatus.toLowerCase()==='started'&&  <div style={{marginTop:"0.3rem",marginRight: "0.2rem",}}>
                            <Tooltip title="Started">
                              <div>
                            <Hourglass
                              visible={true}
                              height="12"
                              width="12"
                              colors={["green", "lightgreen"]}
                            />
                            </div>
                            </Tooltip>
                            </div>}

                            {row.actvityStatus.toLowerCase() ===
                          "rejected" && (
                          <Tooltip title="Rejected">
                            <DangerousIcon
                              fontSize="small"
                              color="error"
                              sx={{
                                width: "0.9rem",
                                height: "0.9rem",
                                marginRight: "0.2rem",
                                marginTop:"0.3rem",
                              }}
                            />
                          </Tooltip>
                        )}
                        {row.actvityStatus.toLowerCase().toLowerCase() ===
                          "completed" && (
                          <Tooltip title="Completed">
                            <CheckCircleRoundedIcon
                              fontSize="small"
                              color="success"
                              sx={{
                                width: "0.9rem",
                                height: "0.9rem",
                                marginTop:"0.3rem",
                                marginRight: "0.2rem",
                              }}
                            />
                          </Tooltip>
                        )}
                      </div>
                      
                      </div>
                            
                            <Chip color="primary" label={row.activityName} />
                          </div>
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <CheckCircleIcon />
                        </StyledTableCell>

                        <StyledTableCell align="center">
                          {row.groupOrDept === false && (
                            <FormControl required fullWidth disabled>
                              <InputLabel id="demo-simple-select-required-label">
                                Select Performer
                              </InputLabel>
                              <Select
                                size="small"
                                labelId="demo-simple-select-required-label"
                                id="demo-simple-select-required"
                                label="Select performer"
                                value={row.performer}
                                // onChange={(event) => {
                                //   handlePerformerChange(event, row, index);
                                // }}
                                title="Select performer"
                                //   disabled={elem.disabled}
                                required={true}
                                fullWidth
                                // error={
                                //   toggleChecked &&
                                //   validationForActivityDetails &&
                                //   row.performer === ""
                                // }
                              >
                                {/* {performerList.map((itm, index) => (
                        <MenuItem key={index} value={itm.userValue}>
                          <span style={{ fontWeight: "bold" }}>
                            {itm.userName}
                          </span>
                          {" " + itm.userValue}
                        </MenuItem>
                      ))}
                      {performerList.length === 0 && <LinearProgress />} */}
                                <MenuItem
                                  key={row.performer}
                                  value={row.performer}
                                >
                                  {row.performer}
                                </MenuItem>
                              </Select>
                            </FormControl>
                          )}

                          {row.groupOrDept === true && (
                            <FormControl required fullWidth disabled>
                              <InputLabel id="demo-simple-select-required-label">
                                {row.performerType?.toLowerCase() === "group"
                                  ? "Select Group"
                                  : "Select Department"}
                              </InputLabel>
                              <Select
                                size="small"
                                // labelId="demo-simple-select-required-label"
                                // id="demo-simple-select-required"
                                label={
                                  row.performerType?.toLowerCase() === "group"
                                    ? "Select Group"
                                    : "Select Department"
                                }
                                value={row.groupOrDeptName}
                                // onChange={(event) => {
                                //   handlePerformerChange(event, row, index);
                                // }}
                                title={
                                  row.performerType?.toLowerCase() === "group"
                                    ? "Select Group"
                                    : "Select Department"
                                }
                                //   disabled={elem.disabled}
                                required={true}
                                fullWidth
                                // error={
                                //   toggleChecked &&
                                //   validationForActivityDetails &&
                                //   row.performer === ""
                                // }
                              >
                                {/* {performerList.map((itm, index) => (
                        <MenuItem key={index} value={itm.userValue}>
                          <span style={{ fontWeight: "bold" }}>
                            {itm.userName}
                          </span>
                          {" " + itm.userValue}
                        </MenuItem>
                      ))}
                      {performerList.length === 0 && <LinearProgress />} */}
                                <MenuItem
                                  key={row.groupOrDeptName}
                                  value={row.groupOrDeptName}
                                >
                                  {row.groupOrDeptName}
                                </MenuItem>
                              </Select>
                            </FormControl>
                          )}
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <FormControl required fullWidth>
                            <InputLabel id="demo-simple-select-required-label">
                              Select Approver
                            </InputLabel>
                            <Select
                              size="small"
                              labelId="demo-simple-select-required-label"
                              id="demo-simple-select-required"
                              label="Select Approver"
                              value={row.approver}
                              // onChange={(event) => {
                              //   handleApproverChange(event, row, index);
                              // }}
                              title="Select Approver"
                              //   disabled={elem.disabled}
                              required={true}
                              fullWidth
                              disabled
                              //inputProps={{ readOnly: true }}
                              // error={
                              //   validationForActivityDetails && row.approver === ""
                              // }
                            >
                              {/* {approverList.length > 0 &&
                        approverList.map((itm, index) => (
                          <MenuItem key={index} value={itm.userValue}>
                            <span style={{ fontWeight: "bold" }}>
                              {itm.userName}
                            </span>
                            {" " + itm.userValue}
                          </MenuItem>
                        ))}
                      {approverList.length === 0 && <LinearProgress />} */}
                              <MenuItem key={row.approver} value={row.approver}>
                                {row.approver}
                              </MenuItem>
                            </Select>
                          </FormControl>
                        </StyledTableCell>

                        <StyledTableCell align="center">
                          {/* {(row.assetAvailable && (
                    <CheckCircleIcon sx={{ color: "#4477CE" }} />
                  )) || <CancelIcon sx={{ color: "red" }} />} */}
                          <CheckCircleIcon />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <FormControl
                            fullWidth
                            disabled
                            // error={validationForActivityDetails && row.assetName === ""}
                          >
                            <InputLabel id="demo-simple-select-required-label">
                              Select Asset
                            </InputLabel>
                            <Select
                              id="asset-table"
                              size="small"
                              label="Select Asset"
                              value={row.assetName}
                              // onChange={(event) => handleAssetChange(event, row, index)}
                              title="Select Asset"
                              //   disabled={elem.disabled}
                              // disabled={
                              //   (row.performer === "" && toggleChecked) ||
                              //   row.approver === ""
                              // }
                              disabled
                              fullWidth
                            >
                              <MenuItem
                                key={row.assetName}
                                value={row.assetName}
                              >
                                {row.assetName}
                              </MenuItem>
                            </Select>
                          </FormControl>
                        </StyledTableCell>
                      </StyledTableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            {/* {tag} */}
          </Grid>
          {/* <Snackbar
      open={snackbarOpen}
    //  autoHideDuration={6000}
     
     onClose={handleSnackBarClose}
     anchorOrigin={{ vertical: "top", horizontal: "right" }}
   >
      <MuiAlert
        elevation={6}
        variant="filled"
        onClose={handleSnackBarClose}
        severity={severityType} // You can adjust severity based on your requirement
        sx={{ width: '100%' }}
      >
        {severityText}
        
      </MuiAlert>
   </Snackbar> */}
        </div>
      </motion.div>
    </>
  );
}
