import React, { useEffect } from "react";
import { useState } from "react";
import { formatDate } from "@fullcalendar/core";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Modal,
  Snackbar,
  Step,
  StepLabel,
  Stepper,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { styled } from "@mui/material/styles";
// import JobDetailForm from "./JobDetailForm";
// import { Form, Formik, useField } from "formik";
// import { FORM_VALIDATION, INITIAL_FORM_STATE } from "./FormikMetaData";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import ActivityDetails from "./ActivityDetails";
import { CheckBox } from "@mui/icons-material";
import JobDetailForModal from "./JobDetailsForModal";
import RepeatJob from "./RepeatJob";
import dayjs from "dayjs";
import EngineeringIcon from "@mui/icons-material/Engineering";
import {
  geAllJobsByTenant,
  getAllCalendarAssignedEvents,
  // getAllDepartmentMap,
  getOnEventClickJob,
  getPerformerAvailability,
  sendEmail,
} from "./JobAssignAPI";
import LinearProgress from "@mui/material/LinearProgress";
import MuiAlert from "@mui/material/Alert";
import EventModal from "./EventModal";
import { MobileDatePicker } from "@mui/x-date-pickers/MobileDatePicker";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import ListSubheader from "@mui/material/ListSubheader";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import CircularProgress from "@mui/material/CircularProgress";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { Hourglass, RotatingLines  } from "react-loader-spinner";
import { updateJobAndActivity } from "../JobPerformer/JobPerformerAPI";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { motion, AnimatePresence, stagger } from "framer-motion";
import { duration } from "moment/moment";

import { fetchAllotedPagesByUserId } from "../CommonAPI";
import { useLocation, useNavigate } from "react-router-dom";
import EmailJobAssign from "../Email Template/EmailJobAssign";
import ReactDOMServer from "react-dom/server";
import {
  adjustForWeekdays,
  createJobDetails,
  createTask,
  createUserDropdown,
  fetchCurrentActivityList,
  formatDatetime,
  skipSundays,
  skipWeekends,
} from "./helper";
import {
  fetchAllUsers,
  getAllGroupDetails,
} from "../UserModuleUpdated/UsermoduleApi";

import DangerousIcon from "@mui/icons-material/Dangerous";

const steps = ["Job Details", "Activity Details", "Repeat Jobs"];

// function _handleSubmit(values, actions, activeStep, setActiveStep) {
//   if (activeStep === 2) {
//     actions.setSubmitting(false);
//     console.log("values1", values);
//     setActiveStep((prevActiveStep) => prevActiveStep + 1);
//   } else {
//     console.log("values2", values);
//     actions.setTouched({});
//     actions.setSubmitting(false);
//     setActiveStep((prevActiveStep) => prevActiveStep + 1);
//   }
// }

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  // width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  // p: 4,
  borderRadius: "10px",
};

const JobAssign = () => {
  const env_userId = process.env.REACT_APP_USERID;
  // const theme = useTheme();
  // const colors = tokens(theme.palette.mode);

  //const [openSnack, setOpenSnack] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [calendarEv, setCalendarEv] = useState(null);
  const [allAssetGroupData, setAllAssetGroupData] = useState([]);
  const [assetGroup, setAssetGroup] = useState("");
  const [assetGroupList, setAssetGroupList] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [task, setTask] = useState("");
  const [taskList, setTaskList] = useState([]);
  const [name, setName] = useState("");
  const [approver, setApprover] = useState("");
  const [approverList, setApproverList] = useState([]);
  const [weekdays, setWeekdays] = useState("7");
  const [fromdate, setFromdate] = useState(dayjs());
  const [todate, setTodate] = useState(dayjs());
  const [priority, setPriority] = useState("");
  const [priorityList, setPriorityList] = useState([
    "Critical",
    "Normal",
    "Low",
  ]);
  const [tag, setTag] = useState("");
  const [finalJob, setFinalJob] = useState({});

  //Modified

  const [taskDropdownList, setTaskDropdownList] = useState([]);
  const [toggleChecked, settoggleChecked] = React.useState(false);
  const [currentAssetData, setCurrentAssetData] = useState([]);
  const [severityText, setSeverityText] = useState("");
  const [severityType, setSeverityType] = useState("info");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [userGroupMap, setUserGroupMap] = useState({});
  const [currentJobName, setCurrentJobName] = useState("");
  const [currentTotalActivityDuration, setCurrentTotalActivityDuration] =
    useState(0);
  const [tagList, setTagList] = useState([]);
  const [currentAssetForSelectedTask, setCurrentAssetForSelectedTask] =
    useState({});
  const [copytoallperformer, setCopytoallperformer] = useState(false);
  const [assetDataFromDb, setAssetDataFromDb] = useState([]);
  const [allGroupedUsersData, setAllGroupedUsersData] = useState([]);
  const [allUsersData, setAllUsersData] = useState([]);

  //For Activity Details  UseStates in the Activity Details Dialog
  const [currentActivityDetailsObject, setCurrentActivityDetailsObject] =
    useState([]);
  const [userEditedActivityDetails, setUserEditedActivityDetails] =
    useState(false);
  const [activityApproverList, setActivityApproverList] = useState([]);
  const [performerList, setPerformerList] = useState([]);
  const [departmentMap, setDepartementMap] = useState();

  //For Repeat Jobs
  const [repeatJobDate, setRepeatJobDate] = useState(dayjs());
  const [repeatInterval, setRepeatInterval] = useState(0);
  const [repeatHour, setRepeatHour] = useState(0);
  const [repeatMinute, setRepeatMinute] = useState(0);
  const [isRepeatChecked, setIsRepeatChecked] = useState(false);

  //For Validation Checks

  const [validationForJobDetailsForModal, setValidationForJobDetailsForModal] =
    useState(false);
  const [validationForActivityDetails, setValidationForActivityDetails] =
    useState(false);

  // const [validationsForRepeatJob,setValidationsForRepeatJob]=useState(false);

  //For event Modal Click
  const [eventModalClick, setEventModalClick] = useState(false);
  const [eventJobDetails, setEventJobDetails] = useState({});

  //for refreshed data
  const [refreshData, setRefreshData] = useState(false);

  //For Events List
  const [currentEvents, setCurrentEvents] = useState([]);
  const [filteredEventsList, setfilteredEventsList] = useState([]);

  //for disabling save button
  const [isSaveDisabled, setIsSaveDisabled] = useState(false);

  //for showing something is getting processed
  const [isLoading, setIsLoading] = useState(false);

  const [allJobs, setAllJobs] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const handleReset = () => {
    setActiveStep(0);
    setAssetGroup("");
    setAssetGroupList([]);
    setSelectedOption("");
    setTask("");
    setTaskList([]);
    setApprover("");
    setName("");
    setTag("");
    setFinalJob({});
    setTaskDropdownList([]);
    settoggleChecked(false);
    setCurrentAssetData([]);
    setUserGroupMap({});
    setCurrentJobName("");
    setCurrentTotalActivityDuration(0);
    setTagList([]);
    setCurrentAssetForSelectedTask({});
    setCopytoallperformer(false);
    setAssetDataFromDb();
    // setAllGroupedUsersData([]);
    // setAllUsersData([]);
    setPriority("");
    setWeekdays("7");

    setCurrentActivityDetailsObject([]);
    setUserEditedActivityDetails(false);
    setActivityApproverList([]);
    setPerformerList([]);
    setDepartementMap();

    //For Repeat Jobs
    // setRepeatJobDate(dayjs());
    setRepeatInterval(0);
    setRepeatHour(0);
    setRepeatMinute(0);
    setIsRepeatChecked(false);
    setIsLoading(false);

    setValidationForJobDetailsForModal(false);
    setValidationForActivityDetails(false);
    // setValidationsForRepeatJob(false);
    setIsSaveDisabled(false);
  };

  const fetchAllCalendarEvents = async () => {
    console.log("fetchAllCalendarEvents() called");
    // let userId='info@greenwave.co.in'
    let userId = sessionStorage.getItem(env_userId);
    userId = decryptTokenId(sessionStorage.getItem(env_userId));
    console.log("Current Session UserId : ", userId);
    let eventsList = await getAllCalendarAssignedEvents(userId);
    console.log("eventsList", eventsList);
    //Currently all jobs are showing
    if (eventsList) {
      const calendarEvents = eventsList.map((event) => {
        console.log("event.jobId : ", event.jobId);

        // Format the start and end dates
        const start = dayjs(event.scheduleStart).format("YYYY-MM-DDTHH:mm:ss");
        const end = dayjs(event.scheduleStop).format("YYYY-MM-DDTHH:mm:ss");

        return {
          id: event.jobId,
          title: event.jobname,
          start: start,
          end: end,
          jobId:event.jobId,
          eventStatus: event.status,
          eventEndTime: end,
          priority: event.priority,
          description: `Priority: ${event.priority} Job ID: ${event.jobId} JobName: ${event.jobname}`,
        };
      });
      console.log("Current Set Events : ", calendarEvents);
      setCurrentEvents(calendarEvents);
      // const filteredEvents =handleFilterEvents(dayjs())
      // setCurrentEvents(filteredEvents)
      // console.log("Filtered Events : ",filteredEvents)
      // setfilteredEventsList(filteredEvents)
      let filteredEvents = [];
      let selectedTime = dayjs();
      console.log("Month: ", selectedTime.month()); //while fetching the month the index starts from 0
      console.log("Year: ", selectedTime.year());
      console.log("Date: ", selectedTime.date());

      calendarEvents.forEach((data) => {
        console.log("Data: ", data);
        let currentDate = dayjs(data.start);
        console.log(
          "Current Date: ",
          currentDate.format("YYYY-MM-DDTHH:mm:ss")
        );
        console.log("Current Month using dayjs() : ", currentDate.month()); // Note : Month count starts from 0
        if (
          currentDate.date() === selectedTime.date() &&
          currentDate.month() === selectedTime.month() &&
          currentDate.year() === selectedTime.year()
        ) {
          console.log("Data found: ", data);
          filteredEvents.push(data);
        }
      });
      console.log("Filtered Events : ", filteredEvents);
      setfilteredEventsList(filteredEvents);
    }
  };
  // function createUserDropdown(userName, userValue) {
  //   return {
  //     userName: userName,
  //     userValue: userValue,
  //   };
  // }
  const getAllApprover = async () => {
    console.log("getAllApprover()");
    const userList = await fetchAllUsers();
    console.log("User List from API : ", userList);
    if (userList) {
      const activeUsers = userList.filter((user) => user.active);
      setAllUsersData(activeUsers);
    }

    if (userList) {
      let approverList = [];
      userList
        .filter((user) => user.active)
        .forEach((user) => {
          if (
            user.allotedPages.some(
              (data) => data?.page?.toLowerCase() === "job reviewer"
            )
          )
            approverList.push(
              createUserDropdown("(" + user.userName + ")", user.userID)
            );
        });
      console.log("Final Approver List : ", approverList);

      setApproverList(approverList);
    }
  };
  const fetchAllUserGroupData = async () => {
    let allgroup_data = await getAllGroupDetails();
    if (allgroup_data) {
      allgroup_data = allgroup_data.filter((group) => group.active);
      console.log("All User Group Details Data : ", allgroup_data);
      setAllGroupedUsersData(allgroup_data);
    }
  };

  const fetchAllJobs = async () => {
    const jobs = await geAllJobsByTenant();
    if (jobs) {
      setAllJobs(jobs);
    }
  };
  const userHasPageAccess = async () => {
    console.log("userHasPageAccess() called ");
    const allotedPages = await fetchAllotedPagesByUserId();
    if (allotedPages) {
      const current_path = location.pathname;
      const index = allotedPages.findIndex(
        (data) => data.toLowerCase() === current_path
      );
      if (index === -1) {
        navigate("/restricted");
      }
    }
  };

  useEffect(() => {
    console.log("UseEffect Main JobAssign Page");
    extendTokenExpiration();
    userHasPageAccess();
    // fetchDepartmentMapDetails();
    fetchAllUserGroupData();
    fetchAllCalendarEvents();
    fetchAllJobs();
    getAllApprover();
  }, []);

  useEffect(() => {
    console.log("UseEffect for refreshData called");
    //fetchDepartmentMapDetails();
    fetchAllCalendarEvents();
    fetchAllJobs();
  }, [refreshData]);

  // const fetchDepartmentMapDetails = async () => {
  //   console.log("fetchDepartmentMapDetails() called");
  //   const deptMap = await getAllDepartmentMap();
  //   console.log("Departments Map : ", deptMap);
  //   setDepartementMap(deptMap);
  // };

  const handleDateClick = (
    dateselected,
    setSnackbarOpen,
    setSeverityText,
    setSeverityType
  ) => {
    // const title = prompt("Please enter a new title for your event");
    // const dateString = formatDate(selected.start, {
    //   year: "numeric",
    //   month: "long",
    //   day: "numeric",
    // });
    // console.log("Date Selected in Calendar : ", dateselected);
    // const currentDate = new Date().toLocaleDateString();
    // const isSelectedDateInPast =
    //   dateselected.start.toLocaleDateString() < currentDate;
    // const calendarApi = dateselected.view.calendar;
    // console.log('Current Date : ',currentDate)
    // console.log('Current Date String : ',dateselected.start.toLocaleDateString())
    // setCalendarEv(dateselected);
    //     const selectedDate = dateselected.start;
    // const selectedDay = selectedDate.getDate();
    // const selectedMonth = selectedDate.getMonth() + 1; // Adding 1 to get 1-indexed months
    // const selectedYear = selectedDate.getFullYear();
    // console.log('Selected Day : ',selectedDay)

    console.log("Date Selected in Calendar : ", dateselected);
    // const currentDate = new Date();
    // console.log('Current Date : ',currentDate)
    const selectedDate = dateselected.start;
    const selectedDay = selectedDate.getDate();
    const selectedMonth = selectedDate.getMonth() + 1; // Adding 1 to get 1-indexed months
    const selectedYear = selectedDate.getFullYear();
    console.log(
      "Selected Day : ",
      selectedDay,
      "Compared with : ",
      dayjs().date()
    );
    console.log(
      "Selected Month : ",
      selectedMonth,
      "Compared with : ",
      dayjs().month() + 1
    );
    console.log(
      "Selected Year : ",
      selectedYear,
      "Compared with : ",
      dayjs().year()
    );
    const today = dayjs();
    const currentSelectionDate = dayjs(
      `${selectedYear}-${selectedMonth}-${selectedDay}`
    );

    const isSelectedDateInPast = currentSelectionDate.isBefore(today, "day");

    const calendarApi = dateselected.view.calendar;
    setCalendarEv(dateselected);
    console.log("Current isSelectedDateInPast : ", isSelectedDateInPast);

    calendarApi.unselect();

    // if (title) {
    if (isSelectedDateInPast) {
      //setOpenSnack(true);//This is for Job can't be assigned in past
      setSeverityText("Job can't be assigned in past !");
      setSeverityType("error");
      setSnackbarOpen(true);
    } else {
      setOpenDialog(true);
      setWeekdays("7");
      // if (dateselected.start.toLocaleDateString() === currentDate) {
      //   setFromdate(dayjs());
      //   setSnackbarOpen(false)
      // } else {
      //   setFromdate(dayjs(dateselected.start));
      //   setSnackbarOpen(false)
      // }
      setFromdate(new Date(dayjs(dateselected.startStr)));
      // if(dateselected.startStr===dayjs().)
      console.log(
        "Is Current Date ? ",
        dayjs().format("YYYY-MM-DD") === dateselected.startStr
      );
      if (dayjs().format("YYYY-MM-DD") === dateselected.startStr)
        setFromdate(new Date(dayjs().add(2, "minute")));
      // calendarApi.addEvent({
      //   id: `${selected.dateStr}-${title}`,
      //   title,
      //   start: selected.startStr,
      //   end: selected.endStr,
      //   allDay: selected.allDay,
      // });
    }
    // }
    // handleClick();
  };

  const handleEventClick = async (info) => {
    console.log("handleEventClick() called");
    console.log("Event Selected => ", info);
    console.log("Event Id : ",info.event.extendedProps.jobId)
    console.log(" Event Title : ", info.event.title); //remember this is the taskname which will be used to get data from the database
    console.log(" Event Start : ", info.event.start);
    console.log(" Event Stop : ", info.event.extendedProps.eventEndTime);
    let eventStart = dayjs(info.event.start).format("YYYY-MM-DD HH:mm:ss.SSS");
    let eventStop = dayjs(info.event.extendedProps.eventEndTime).format(
      "YYYY-MM-DD HH:mm:ss.SSS"
    );
    console.log(
      "Formatted Start : ",
      eventStart,
      "  Formatted Stop : ",
      eventStop
    );

    const currentEventStart = parseInt(
      dayjs(info.event.start).format("YYYYMMDDHHmm")
    );
    const dateTimeNow = parseInt(dayjs().format("YYYYMMDDHHmm"));

    console.log("Event Start Time in Number ", currentEventStart);
    console.log("Current Datetime in Number ", dateTimeNow);

    const currentYear = dayjs().year();
    const currentMonth = dayjs().month() + 1; //index starts from 0 for month count
    const currentDay = dayjs().date();
    const currentHour = dayjs().hour();
    const currentMinute = dayjs().minute();

    const selectedYear = dayjs(info.event.start).year();
    const selectedMonth = dayjs(info.event.start).month() + 1;
    const selectedDay = dayjs(info.event.start).date();
    const selectedHour = dayjs(info.event.start).hour();
    const selectedMinute = dayjs(info.event.start).minute();
    const eventJobId=info.event.extendedProps.jobId;

    console.log("Current Date and Time:");
    console.log(
      `Year: ${currentYear}, Month: ${currentMonth}, Day: ${currentDay}, Hour: ${currentHour}, Minute: ${currentMinute}`
    );

    console.log("Selected Date and Time:");
    console.log(
      `Year: ${selectedYear}, Month: ${selectedMonth}, Day: ${selectedDay}, Hour: ${selectedHour}, Minute: ${selectedMinute}`
    );

    //If eventStart is less than the current date then the job should not be allowed to update/delete
    // if (
    //   selectedYear < currentYear ||
    //   (selectedYear === currentYear &&
    //     (selectedMonth < currentMonth ||
    //       (selectedMonth === currentMonth &&
    //         (selectedDay < currentDay ||
    //           (selectedDay === currentDay &&
    //             (selectedHour < currentHour ||
    //               (selectedHour === currentHour &&
    //                 selectedMinute < currentMinute)))))))
    // )
    // if (currentEventStart < dateTimeNow) {
    //   console.log("Previous date was selected !");
    //   setSeverityText(`Past Job cannot be modified ! `);
    //   setSeverityType("error");
    //   setSnackbarOpen(true);
    //   return;
    // }

    let fetchedEventJob = await getOnEventClickJob(
      eventStart,
      eventStop,
      info.event.title,
      eventJobId,

    );
    if (fetchedEventJob?.jobID) {
      console.log("Fetched Event Jobs : ", fetchedEventJob);
      // console.log("Stringified Job", JSON.stringify(fetchedEventJob));

      setEventJobDetails(fetchedEventJob);
      setEventModalClick(true);
    } else {
      console.error("Error fetching details of the event !");
      setSeverityText(`Error! `);
      setSeverityType("error");
      setSnackbarOpen(true);
      return;
    }
  };

  const handleSnackBarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setSnackbarOpen(false);
  };

  // const handleClick = () => {
  //   setOpenSnack(true);
  // };

  // const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  //   "& .MuiDialogContent-root": {
  //     padding: theme.spacing(2),
  //   },
  //   "& .MuiDialogActions-root": {
  //     padding: theme.spacing(1),
  //   },
  // }));

  const handleDialogClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setOpenDialog(false);
      handleReset();
    }
  };

  // const handleEventDialogClose = (event, reason) => {
  //   if (reason !== "backdropClick") {
  //     setEventModalClick(false);
  //     setIsSaveDisabled(false);
  //     // handleReset()
  //   }
  // };

  // const isStepOptional = (step) => {
  //   return step === 1;
  // };

  // function createJobDetails(
  //   task,
  //   jobName,
  //   jobID,
  //   instrument,
  //   assigner,
  //   approver,
  //   scheduledJobStartTime,
  //   scheduledJobEndTime,
  //   actualJobStartTime,
  //   actualJobEndTime,
  //   priority,
  //   groupId,
  //   weekdays,
  //   jobStatus
  // ) {
  //   return {
  //     task: task || null,
  //     jobName: jobName || null, //This will be populated with the JobName
  //     jobID: jobID || null,
  //     instrument: instrument || null,
  //     assigner: assigner || null,
  //     approver: approver || null,
  //     scheduledJobStartTime: scheduledJobStartTime || null,
  //     scheduledJobEndTime: scheduledJobEndTime || null,
  //     actualJobStartTime: actualJobStartTime || null,
  //     actualJobEndTime: actualJobEndTime || null,
  //     priority: priority || null,
  //     groupId: groupId || null,
  //     weekdays: weekdays || null, //remember in the pojo itself the weekdays is set to 5
  //     jobStatus: "Not Started", //By default every new job create will have a default status of Not Started
  //   };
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
  //     creationTime: creationTime || null,
  //     taskName: taskName || null,
  //     taskId: taskId || null,
  //     status: status || null,
  //     reviewer: reviewer || null,
  //     remarks: remarks || null,
  //     description: description || null,
  //     creator: creator || null,
  //     hourMinutes: hourMinutes || null,
  //     activityList: activityList || [],
  //   };
  // }

  // const isStepSkipped = (step) => {
  //   return skipped.has(step);
  // };

  const getKeyByValue = (map, valueToFind) => {
    for (const [key, value] of map.entries()) {
      if (value === valueToFind) {
        return key;
      }
    }
    return null;
  };

  const createFinalJsonForPost = () => {
    console.log("createFinalJsonForPost() called");
    console.log("Current Activity List ", currentActivityDetailsObject);
    // console.log("Current Asset Group Details ", currentAssetForSelectedTask);
    // let groupOrDeptTaskObj = null;
    // if (!toggleChecked) {
    //   //i.e Individuals selected
    //   let tempObj = [...currentActivityDetailsObject];
    //   if (selectedOption.toLowerCase().trim() === "usergroup") {
    //     console.log("Selected Option : ", "UserGroup");
    //     let currentgroup = task.split("=>")[0];
    //     if (currentgroup) {
    //       let performerId = getKeyByValue(userGroupMap, currentgroup);
    //       if (performerId) {
    //         groupOrDeptTaskObj = tempObj.map((item) => {
    //           return {
    //             ...item,
    //             performer: performerId,
    //           };
    //         });
    //       }
    //     }
    //   } else if (selectedOption.toLowerCase().trim() === "department") {
    //     console.log("Department Map : ", departmentMap);
    //     if (departmentMap) {
    //       let foundDeptObj = departmentMap.find(
    //         (dept) =>
    //           dept.groupOrDepartmentName.toLowerCase().trim() ===
    //           task.split("=>")[0].toLowerCase().trim()
    //       );
    //       if (foundDeptObj) {
    //         const current_dept = task.split("=>")[0].trim().toLowerCase();
    //         const performerDeptId = foundDeptObj.groupOrDepartmentId;

    //         console.log(
    //           "Dept to Find: ",
    //           current_dept,
    //           "Found Dept ID: ",
    //           performerDeptId
    //         );

    //         if (performerDeptId) {
    //           groupOrDeptTaskObj = tempObj.map((item) => ({
    //             ...item,
    //             performer: performerDeptId,
    //           }));
    //         }
    //       }
    //     } else {
    //       console.log("Departement Map was undefined ! ");
    //       return null;
    //     }

    //     //   let current_dept = task.split("=>")[0].toLowerCase();
    //     //   console.log("Current Department : ", current_dept);
    //     //   if (current_dept) {
    //     //     let foundDeptId = departmentMap[current_dept];
    //     //     console.log("Found Department ID : ", foundDeptId);
    //     //     if (foundDeptId) {
    //     //       groupOrDeptTaskObj = tempObj.map((item) => {
    //     //         return {
    //     //           ...item,
    //     //           performer: foundDeptId,
    //     //         };
    //     //       });
    //     //     }
    //     //   }
    //     // }
    //   }
    // }

    // console.log(
    //   "Final Modified JSON for Group or Department: ",
    //   groupOrDeptTaskObj
    // );
    //let selectedActivityList=toggleChecked?currentActivityDetailsObject:groupOrDeptTaskObj;

    const currentCopyActivityDetailsObject = JSON.parse(
      JSON.stringify(currentActivityDetailsObject)
    );
    const updatedCopyActivityDetailsObject =
      currentCopyActivityDetailsObject.map((item) => {
        const {
          filterSelection,
          groupWiseList,
          departmentWiseList,
          // performerAvlReasons,
          ...rest
        } = item;
        return rest;
      }); //! this is necessary to remove the property which was used in the ActivityDetails  page

    let currentTaskObj = createTask(
      null,
      //currentAssetForSelectedTask.taskName,
      // currentJobName,
      null,
      currentAssetForSelectedTask.taskId,
      null,
      null,
      null,
      null,
      null,
      null,
      // toggleChecked ? currentActivityDetailsObject : groupOrDeptTaskObj
      updatedCopyActivityDetailsObject
    );

    let finalJob = createJobDetails(
      currentTaskObj,
      currentJobName,
      "J" + dayjs().format("YYYYMMDDTHHmmssSSS"),
      null,
      // "info@greenwave.co.in", //This wiil further be changed dynamically
      decryptTokenId(sessionStorage.getItem(env_userId)),
      approver,
      dayjs(fromdate).format("YYYY-MM-DDTHH:mm:ss.SSSZ"),
      dayjs(todate).format("YYYY-MM-DDTHH:mm:ss.SSSZ"),
      null,
      null,
      priority,
      tag,
      weekdays
    );
    console.log("Final JSON for post : ", finalJob);
    return finalJob;
  };

  const checkForValidationsJobDetailsModal = () => {
    if (
      assetGroup === "" ||
      // task === "" ||
      currentJobName === "" ||
      approver === "" ||
      priority === ""
    ) {
      setValidationForJobDetailsForModal(true);
      return false;
    }
    return true;
  };

  const handleNext = async () => {
    // let newSkipped = skipped;
    // if (isStepSkipped(activeStep)) {
    //   newSkipped = new Set(newSkipped.values());
    //   newSkipped.delete(activeStep);
    // }
    // console.log("Current UserGroup Map : ", userGroupMap);
    setValidationForJobDetailsForModal(false);
    setValidationForActivityDetails(false);
    console.log("Current Weekday Selected : ", weekdays);
    console.log("Current Fromdate Day ", dayjs(fromdate).day());
    if (activeStep === 0) {
      console.log("Previous Page was Job Details");
      if (dayjs().isAfter(fromdate)) {
        console.log("Current From Date : ", fromdate);
        console.error("From Date should be greater than current datetime ! ");
        console.log("From Date  should not be in past ! ");
        setSeverityText(
          "Job can't be assigned in past ! Selected Time : " +
            dayjs(fromdate).format("YYYY-MM-DD HH:mm")
        );
        setSeverityType("error");
        setSnackbarOpen(true);
        setIsSaveDisabled(false);
        setFromdate(new Date(dayjs()));
        return;
      }

      //Saturday-Sunday Check
      //Sat-Sunday  check
      if (
        weekdays === "5" &&
        (dayjs(fromdate).day() === 6 || dayjs(fromdate).day() === 0)
      ) {
        //i.e saturday or sunday selection need to be checked
        console.log(
          "User is selecting  exclude Saturday and Sunday and also selecting the from date on saturday or sunday "
        );
        setSeverityText("Weekdays and Start Time selection is not valid !");
        setSeverityType("error");
        setSnackbarOpen(true);
        return;
      } else if (weekdays === "6" && dayjs(fromdate).day() === 0) {
        console.log("User is selecting Sunday and Fromdate is also Sunday !  ");
        setSeverityText("Weekdays and From Date selection is not valid !");
        setSeverityType("error");
        setSnackbarOpen(true);
        return;
      }

      //Check for validations

      const validFields = checkForValidationsJobDetailsModal();
      if (!validFields) {
        setSeverityText("Fill the required data ! ");
        setSeverityType("error");
        setSnackbarOpen(true);
        return;
      } else {
        const foundJobName = allJobs.some(
          (data) =>
            data?.jobName?.trim()?.toLowerCase() ===
            currentJobName?.toLowerCase()?.trim()
        );
        if (foundJobName) {
          setValidationForJobDetailsForModal(true);
          setSeverityText("Job Name already exists ! ");
          setSeverityType("error");
          setSnackbarOpen(true);
          return;
        }
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      }
    }
    if (activeStep === 1) {
      console.log("Previous Page was Activity Details");
      //the current page is not navigated if it fails in validations
      //This is the moment i want to create the final Json ready for Post
      //Note if the repeatable  jobs is checked then create the next JSON once again
      // if (toggleChecked) {
      //   console.log(
      //     "Toggle is checked, the validations for performer will now be active "
      //   );
      // const blankperformer = currentActivityDetailsObject.find(
      //   (data) => data.performer === ""
      // );
      const blankapprover = currentActivityDetailsObject.find(
        (data) => data.approver === ""
      );
      const blankasset = currentActivityDetailsObject.find(
        (data) => data.assetName === "" && data.assetIDList.length > 0
      );
      // const assetunAvailable = currentActivityDetailsObject.find(
      //   (data) => data.assetAvailable === false
      // );//* Wheteher the asset is available or not it should be involved
      // const performerunAvailable = currentActivityDetailsObject.find(
      //   (data) => data.available === false
      // );

      const isBlankPerformerAvailable = currentActivityDetailsObject.find(
        (data) => data?.groupOrDept === false && data.performer === ""
      );
      const isBlankGroupOrDept = currentActivityDetailsObject.find(
        (data) => data?.groupOrDept === true && data.groupOrDeptName === ""
      );
      // const isBlankDepartment=currentActivityDetailsObject.find(data=>data?.filterSelection?.toLowerCase()==='department'&&data.groupOrDeptName==='')

      console.log("isBlankPerformerAvailable ? ", isBlankPerformerAvailable);
      console.log("isBlankGroupOrDept ? ", isBlankGroupOrDept);
      // console.log('isBlankDepartment ? ',isBlankDepartment)
      //* Even if the performer is unavailable it will be allowed oto perform | usecase when the performer is associated with multiple projects
      if (
        isBlankPerformerAvailable ||
        isBlankGroupOrDept ||
        blankapprover ||
        blankasset
      ) {
        setValidationForActivityDetails(true);
        // setValidationForActivityDetails(true); //The asset check is done but if and only if list of assets are there or not
        setSeverityType("error");
        setSeverityText("Fill the required fields!");
        setSnackbarOpen(true);
        return;
      }
      // else if (assetunAvailable || (isBlankPerformerAvailable&& performerunAvailable) ){
      // else if (isBlankPerformerAvailable && performerunAvailable) {
      //   setSeverityType("error");
      //   // setSeverityText("Asset or Performer Not Available !");
      //   setSeverityText(" Performer Not Available !");

      //   setSnackbarOpen(true);
      //   return;
      // } else if (blankasset) {
      //   setValidationForActivityDetails(true); //The asset check is done but if and only if list of assets are there or not
      //   setSeverityType("error");
      //   setSeverityText("Asset should be selected!");
      //   setSnackbarOpen(true);
      //   return;
      // }
      // } else {
      //   console.log(
      //     "Toggle is unchecked, the validations for performer will now not be active "
      //   );
      // let blankapprover = currentActivityDetailsObject.find(
      //   (data) => data.approver === ""
      // );
      // let blankasset=currentActivityDetailsObject.find((data)=>data.assetName==='')
      // let assetAvailable = currentActivityDetailsObject.find(
      //   (data) => data.assetAvailable === false
      // );
      // let assetAvailable=currentActivityDetailsObject.find((data)=>data.assetName==='')

      //if(blankapprover||blankasset)
      // if (blankapprover) {
      //   setValidationForActivityDetails(true);
      //   return;
      // } else if (assetAvailable) {
      //   setSeverityText("Asset Not Available !");
      //   setSeverityType("error");
      //   setSnackbarOpen(true);
      //   return;
      // } else {
      let finalJobObj = createFinalJsonForPost();
      console.log("Current Final Job : ", finalJobObj);
      if (finalJobObj) {
        setFinalJob(finalJobObj);
      } else {
        setSeverityText("Error !");
        setSeverityType("error");
        setSnackbarOpen(true);
        return;
      }
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
      // }
    }

    let finalJobObj = createFinalJsonForPost();
    console.log("Current Final Job : ", finalJobObj);
    if (finalJobObj) {
      setFinalJob(finalJobObj);
    } else {
      setSeverityText("Error !");
      setSeverityType("error");
      setSnackbarOpen(true);
      return;
    }
    // return finalJobObj
    // }
    // setActiveStep((prevActiveStep) => prevActiveStep + 1);
    // setSkipped(newSkipped);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  // const handleSkip = () => {
  //   if (!isStepOptional(activeStep)) {
  //     // You probably want to guard against something like this,
  //     // it should never occur unless someone's actively trying to break something.
  //     throw new Error("You can't skip a step that isn't optional.");
  //   }

  //   setActiveStep((prevActiveStep) => prevActiveStep + 1);
  //   setSkipped((prevSkipped) => {
  //     const newSkipped = new Set(prevSkipped.values());
  //     newSkipped.add(activeStep);
  //     return newSkipped;
  //   });
  // };

  const postMultipleJobs = async (lastStartTime, lastStopTime) => {
    console.log("postMultipleJobs() => Repeat was checked !");
    const repeatInterval_value = repeatInterval;
    const repeatHour_value = repeatHour;
    const repeatMinute_value = repeatMinute;
    const repeatTill_value = dayjs(repeatJobDate).add(1, "day"); //to include the day including the day it was selected
    console.log("WeekDay Selected : ", weekdays);
    console.log("Last Scheduled formatted Start Time : ", lastStartTime);
    console.log("Last Scheduled formatted Stop Time : ", lastStopTime);
    console.log(
      "Repeat Interval Day : ",
      repeatInterval_value,
      " Repeat Hour : ",
      repeatHour_value,
      "Repeat Minute : ",
      repeatMinute_value,
      " Repeat Till : ",
      repeatTill_value
    );
    const JobScheduledDateTimeList = [];
    //  if(repeatInterval_value===0)//special case the job should start after current scheduledEndTime gets completed
    //  {

    //  }
    //  else
    //  {
    //console.log("Repeat Interval was greater than 0")
    let futureJobStartTime = dayjs(lastStartTime); //because i am adding the repeat Interval here
    //change this if considering the start from last immediate stop
    console.log(
      "JobStarttime to enter while loop => ",
      futureJobStartTime.format("YYYY-MM-DDTHH:mm")
    );

    let finalRepeatableJobsArray = [];
    let jobcount = 0;
    while (futureJobStartTime.isBefore(repeatTill_value)) {
      console.log(
        "Previous futureJobStartTime : ",
        futureJobStartTime.format("YYYY-MM-DDTHH:mm")
      );
      futureJobStartTime = futureJobStartTime.add(repeatInterval_value, "day");
      futureJobStartTime = futureJobStartTime.add(repeatHour_value, "hour");
      futureJobStartTime = futureJobStartTime.add(repeatMinute_value, "minute");
      console.log(
        "Current Activity Total Duration : ",
        currentTotalActivityDuration
      );
      console.log("futureJobStartTime.day() : ", futureJobStartTime.day());
      console.log(
        "Current futureJobStartTime : ",
        futureJobStartTime.format("YYYY-MM-DDTHH:mm")
      );
      // This is the event where i want to skip saturday or sunday
      if (weekdays === "5") {
        // Skip Saturday and Sunday
        console.log("Weekdays 5 Check entered");
        if (futureJobStartTime.day() === 6) {
          // Saturday
          console.log(
            "Current Day to skip =>  ",
            "Saturday",
            "WeekDay check =>",
            weekdays
          );
          futureJobStartTime = futureJobStartTime.add(2, "day"); // Skip Saturday and Sunday
        } else if (futureJobStartTime.day() === 0) {
          // Sunday
          console.log(
            "Current Day to skip =>  ",
            "Sunday",
            "WeekDay check =>",
            weekdays
          );
          futureJobStartTime = futureJobStartTime.add(1, "day"); // Skip Sunday
        }
      } else if (weekdays === "6") {
        // Skip Sunday
        console.log("Weekdays 6 Check entered");
        if (futureJobStartTime.day() === 0) {
          // Sunday
          console.log(
            "Current Day to skip =>  ",
            "Sunday",
            "WeekDay check =>",
            weekdays
          );
          futureJobStartTime = futureJobStartTime.add(1, "day"); // Skip Sunday
        }
      }

      let futureJobStopTime = futureJobStartTime
        .clone()
        .add(currentTotalActivityDuration, "minute");
      console.log(
        "Future Job Stop Time : ",
        futureJobStopTime.format("YYYY-MM-DDTHH:mm")
      );
      JobScheduledDateTimeList.push(
        futureJobStartTime.format("YYYY-MM-DDTHH:mm")
      );
      JobScheduledDateTimeList.push(
        futureJobStopTime.format("YYYY-MM-DDTHH:mm")
      );

      console.log("Next iteration futureJobStartTime : ", futureJobStartTime);
      // if(futureJobStartTime.isBefore(repeatTill_value)&&futureJobStopTime.isBefore(repeatTill_value))
      if (futureJobStartTime.isBefore(repeatTill_value)) {
        jobcount = jobcount + 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
        console.log("Current Final Job :", finalJob);
        let currentnewJob = await createNewJob(
          futureJobStartTime,
          futureJobStopTime
          // jobcount
        );
        console.log("Current new Job : ", currentnewJob);
        finalRepeatableJobsArray.push(currentnewJob);
      }
      //futureJobStartTime=futureJobStopTime.clone()

      //}
    }

    finalRepeatableJobsArray = finalRepeatableJobsArray.map((job, index) => {
      // Clone the job object to avoid mutation
      const copyJob = { ...job };
      // copyJob.jobName=copyJob.jobName+"_"+(index+1)+"/"+finalRepeatableJobsArray.length

      // Convert scheduledJobEndTime to a Day.js object if it is not already
      // const jobStop = dayjs(copyJob.scheduledJobEndTime);

      // let adjustedDateTime;
      // if (weekdays === "5") {
      //   // Adjust for weekends (Saturday and Sunday)
      //   adjustedDateTime = skipWeekends(jobStop, currentTotalActivityDuration);
      // } else if (weekdays === "6") {
      //   // Adjust for Sundays only
      //   adjustedDateTime = skipSundays(jobStop, currentTotalActivityDuration);
      // } else {
      //   // No adjustment needed
      //   adjustedDateTime = jobStop;
      // }
      const adjustedDateTime = adjustForWeekdays(
        copyJob.scheduledJobStartTime,
        currentTotalActivityDuration,
        weekdays
      );
      // Update the job with the new end time
      copyJob.scheduledJobEndTime = dayjs(adjustedDateTime).format(
        "YYYY-MM-DDTHH:mm:ss.SSSZ"
      ); // Ensure it’s in the correct format

      console.log(
        "Current CopyJob Start Time : ",
        copyJob.scheduledJobStartTime
      );

      // Update the activity list
      const newList = fetchCurrentActivityList(
        copyJob.task.activityList,
        copyJob.scheduledJobStartTime,
        weekdays
      );
      copyJob.task.activityList = newList;

      return copyJob;
    });

    // console.log('finalRepeatableJobsArray : ',finalRepeatableJobsArray)
    // if(finalRepeatableJobsArray.includes(null))
    // {
    //   console.error("Job cannot be assigned because some of the performers are not available")
    //   return false;
    // }
    finalRepeatableJobsArray.unshift(finalJob);
    finalRepeatableJobsArray = finalRepeatableJobsArray.map((job, index) => {
      const copyJob = { ...job };
      copyJob.jobName =
        copyJob.jobName +
        "_" +
        (index + 1) +
        "/" +
        finalRepeatableJobsArray.length;
      return copyJob;
    });
    //ask what happens if the user selects a repeat till that doesn't meet the target date to feed all the activities
    //whether i would create until that last activity of the job
    //whether i would discard that job
    // whether i ask the user to provide more repeat till
    // console.log('Repeatable Jobs Time array => ',JobScheduledDateTimeList)
    console.log("Final Jobs for Push : ", finalRepeatableJobsArray);
    // let count = 0;
    // let pushedData = null;
    // try {
    //   pushedData = await Promise.all(
    //     finalRepeatableJobsArray.map(async (data) => {
    //       try {
    //         const success = await updateJobAndActivity(data);
    //         if (success?.status === 200) {
    //           console.log("Job Saved Successfully");
    //           return data;
    //         }
    //       } catch (error) {
    //         console.error("Error saving job:", error);
    //         return null;
    //         // throw error;
    //       }
    //     })
    //   );
    // } catch (e) {
    //   console.log("Error in pushing jobs to the database," + e);
    // }
    let pushedData = null;
    try {
      pushedData = await Promise.all(
        finalRepeatableJobsArray.map(async (data) => {
          try {
            const success = await updateJobAndActivity(data);
            if (success?.status === 200) {
              console.log("Job Saved Successfully");
              return data;
            } else {
              throw new Error(`Job failed to save: ${JSON.stringify(data)}`);
            }
          } catch (error) {
            console.error("Error saving job:", error);
            throw error; // Rethrow the error to be caught in the outer catch block
          }
        })
      );
    } catch (e) {
      console.error("Error in pushing jobs to the database:", e);
      // throw new Error("One or more jobs failed to push to the database.");
      console.error("One or more jobs failed to push to the database.");
      return false;
    }

    console.log("All jobs pushed successfully:", pushedData);

    console.log(pushedData.length, finalRepeatableJobsArray?.length);
    if (pushedData.length === finalRepeatableJobsArray.length) {
      //Now a mail will be send to inform the performers of the assigned jobs
      // const toMailList = new Set();
      // finalRepeatableJobsArray.forEach((job) => {
      //   job.task.activityList.forEach((activity) => {
      //     if (activity.performerType.toLowerCase() === "group") {
      //       console.log("Group ! ");
      //       const performers = allUsersData
      //         .filter((user) =>
      //           user.group.some(
      //             (group) => group.groupName === activity.groupOrDeptName
      //           )
      //         )
      //         .map((user) => user.userId);

      //       performers.forEach((userId) => toMailList.add(userId));
      //     } else if (activity.performerType.toLowerCase() === "department") {
      //       console.log("Department ! ");
      //       const performers = allUsersData
      //         .find((user) =>
      //           user.department.some(
      //             (dept) => dept.deptName === activity.groupOrDeptName
      //           )
      //         )
      //         .map((user) => user.userId);

      //       performers.forEach((userId) => toMailList.add(userId));
      //     } else {
      //       toMailList.add(activity.performer);
      //     }
      //   });
      // });
      const toMailList = generateToMailUsers(finalRepeatableJobsArray);
      const emailSuccess = await sendEmailNotificationsForAssignedJobs(
        finalRepeatableJobsArray,
        [...toMailList]
      );
      if (emailSuccess) {
        console.log("All Emails have been processed successfully ! ");
      } else {
        console.error("Error in sending mails");
      }
      return true;
    }
    return false;
  };

  const generateToMailUsers = (finalRepeatableJobsArray) => {
    const toMailList = new Set();
    finalRepeatableJobsArray.forEach((job) => {
      job.task.activityList.forEach((activity) => {
        if (activity.performerType.toLowerCase() === "group") {
          console.log("Group ! ");
          const performers = allUsersData
            .filter((user) =>
              user.group.some(
                (group) => group.groupName === activity.groupOrDeptName
              )
            )
            .map((user) => user.userID);

          performers.forEach((user) => toMailList.add(user));
        } else if (activity.performerType.toLowerCase() === "department") {
          console.log("Department ! ");
          const performers = allUsersData
            .find((user) =>
              user.department.some(
                (dept) => dept.deptName === activity.groupOrDeptName
              )
            )
            .map((user) => user.userID);

          performers.forEach((user) => toMailList.add(user));
        } else {
          toMailList.add(activity.performer);
        }
      });
    });
    return toMailList;
  };

  const sendEmailNotificationsForAssignedJobs = async (
    finalRepeatableJobsArray,
    toMailList
  ) => {
    console.log("sendEmailNotificationsForAssignedJobs() called ");
    console.log(
      "toMailList in sendEmailNotificationsForAssignedJobs",
      toMailList
    );
    const homePage = process.env.REACT_APP_HOME;

    // toMailList.push("Suraj.Shaw@greenwave.co.in")

    try {
      const emailNotifications = await Promise.all(
        finalRepeatableJobsArray.map(async (data) => {
          try {
            let finalMailHtml = createHtmlString(data, homePage);
            finalMailHtml = finalMailHtml
              .replace(/^<div>/, "")
              .replace(/<\/div>$/, "");
            console.log("HTML : ", finalMailHtml);
            const mailObject = {
              toMailIds: toMailList,
              messageSubject: "Job",
              htmlPage: finalMailHtml,
            };
            const success = await sendEmail(mailObject);
            if (success?.status === 200) {
              console.log("Email Send Successfully");
              return data;
            } else {
              throw new Error(`Email Error: ${JSON.stringify(data)}`);
            }
          } catch (error) {
            console.error("Error sending mail:", error);
            throw error; // Rethrow the error to be caught in the outer catch block
          }
        })
      );
      if (emailNotifications.length > 0) return true;
    } catch (e) {
      console.error("Error in sending  mails :", e);
      // throw new Error("One or more jobs failed to push to the database.");
      // console.error("One or more jobs failed to push to the database.");
      return false;
    }
  };
  const createHtmlString = (data, forwardLink) => {
    console.log("forwardLink in createHtml", forwardLink);
    const updatedData = { ...data, forwardLink: forwardLink };
    const htmlData = ReactDOMServer.renderToString(
      <EmailJobAssign data={updatedData} />
    );
    return htmlData;
  };

  const createNewJob = async (
    futureJobStartTime,
    futureJobStopTime
    // jobcount
  ) => {
    console.log("Current Final Job in createNewJob", finalJob);
    console.log(
      "CreateNewJob() : ",
      futureJobStartTime.format("YYYY-MM-DDTHH:mm"),
      " ",
      futureJobStopTime.format("YYYY-MM-DDTHH:mm")
    );
    let copyJob = JSON.parse(JSON.stringify(finalJob));
    let current_starttime = dayjs(futureJobStartTime);
    copyJob.scheduledJobEndTime = futureJobStopTime.format(
      "YYYY-MM-DDTHH:mm:ss.SSSZ"
    );
    copyJob.scheduledJobStartTime = futureJobStartTime.format(
      "YYYY-MM-DDTHH:mm:ss.SSSZ"
    );
    copyJob.jobID = "J" + dayjs().format("YYYYMMDDTHHmmssSSS");
    // copyJob.jobName = copyJob.jobName + "_" + jobcount; //*since  the jobname should be unique
    console.log(
      "copyJob after just changing the main start and stop : ",
      copyJob
    );
    //     const performersAvailabilityCheck=[]
    //     let newActivityList = copyJob.task.activityList.map(async(data) => {
    //       const startTime = current_starttime.format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    //       const endTime = current_starttime
    //         .add(data.duration, "minute")
    //         .format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    //       current_starttime = current_starttime.add(data.duration, "minute");
    //       const isCurrentActivityGroupOrDept=data.groupOrDept
    //       if(!isCurrentActivityGroupOrDept)//i.e the  currentActivity is not group or dept
    //       {
    //         const checkPerformerAvailability=await getPerformerAvailability(startTime,endTime,data.performer)
    //         console.log('checkPerformerAvailability() ? ',checkPerformerAvailability)
    //         if(!checkPerformerAvailability  || checkPerformerAvailability.length>0)
    //         {

    //           performersAvailabilityCheck.push(false)
    //         }
    //       }

    //       return {
    //         ...data,
    //         scheduledActivityStartTime: startTime,
    //         scheduledActivityEndTime: endTime,
    //       };
    //     });

    //     console.log("newActivityList: ", newActivityList);
    //     copyJob.task.activityList = newActivityList;
    //  // The question is the jobs get automatically assigned to the performer who is free or will discard the entire job....
    //  console.log('performersAvailabilityCheck : ',performersAvailabilityCheck,performersAvailabilityCheck.length,performersAvailabilityCheck.includes(false))
    //  if(performersAvailabilityCheck.includes(false))
    //   {
    //     console.log("performersAvailabilityCheck includes false",performersAvailabilityCheck)
    //     return null;
    //   }
    // const performersAvailabilityCheck = [];
    //     const sequenceEndTimes = {};

    // const newActivityList = await Promise.all(
    //   copyJob.task.activityList.map(async (data) => {
    //     let startTime;

    //     // Determine the start time based on the highest end time of the previous sequence
    //     if (sequenceEndTimes[data.sequence]) {
    //       startTime = sequenceEndTimes[data.sequence];
    //     } else {
    //       startTime = current_starttime.format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    //     }

    //     // Calculate the end time for the current activity
    //     const endTime = dayjs(startTime).add(data.duration, "minute").format("YYYY-MM-DDTHH:mm:ss.SSSZ");

    //     // Update the highest end time for the sequence
    //     sequenceEndTimes[data.sequence] = endTime;

    //     // Set the current_starttime for the next sequence
    //     current_starttime = dayjs(sequenceEndTimes[data.sequence]);

    //     // Optional performer availability check
    //     // Uncomment and adjust this part if needed
    //     // if (!data.groupOrDept) {
    //     //   const formattedStart = dayjs(startTime).format("YYYY-MM-DD HH:mm:ss.SSS");
    //     //   const formattedStop = dayjs(endTime).format("YYYY-MM-DD HH:mm:ss.SSS");
    //     //   const checkPerformerAvailability = await getPerformerAvailability(formattedStart, formattedStop, data.performer);
    //     //   console.log('checkPerformerAvailability() ? ', checkPerformerAvailability);

    //     //   if (!checkPerformerAvailability || checkPerformerAvailability.length > 0) {
    //     //     performersAvailabilityCheck.push(false);
    //     //   }
    //     // }

    //     return {
    //       ...data,
    //       scheduledActivityStartTime: startTime,
    //       scheduledActivityEndTime: endTime,
    //     };
    //   })
    // );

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

    const newActivityList = fetchCurrentActivityList(
      copyJob.task.activityList,
      copyJob.scheduledJobStartTime,
      weekdays
    );
    console.log("newActivityList:", newActivityList);
    copyJob.task.activityList = newActivityList;

    // console.log('performersAvailabilityCheck:', performersAvailabilityCheck, performersAvailabilityCheck.length, performersAvailabilityCheck.includes(false));
    // if (performersAvailabilityCheck.includes(false)) {
    //     console.log("performersAvailabilityCheck includes false", performersAvailabilityCheck);
    //     return null;
    // }

    return copyJob;
  };

  const handleSave = async () => {
    console.log("handleSave() called");
    setIsSaveDisabled(true);
    // setValidationsForRepeatJob(false)
    console.log("Current Repeat Till Date ", repeatJobDate);

    if (dayjs().isAfter(fromdate)) {
      // console.log("From Date always  current datetime ! ");
      console.log("From Date  should not be in past ! ");
      setSeverityText(
        "Job can't be assigned in past ! Selected Time : " +
          dayjs(fromdate).format("YYYY-MM-DD HH:mm")
      );
      setSeverityType("error");
      setSnackbarOpen(true);
      setIsSaveDisabled(false);
      return;
    }

    if (dayjs().isAfter(repeatJobDate) && isRepeatChecked) {
      console.log("Repeat Till is current datetime ! ");
      console.log("Repeat till can't be assigned in past ! ");
      setSeverityText(
        "Repeat till can't be assigned in past ! Repeat Till Time : " +
          repeatJobDate.format("YYYY-MM-DD HH:mm")
      );
      setSeverityType("error");
      setSnackbarOpen(true);
      setIsSaveDisabled(false);
      return;
    }

    if (isRepeatChecked === true) {
      if (repeatHour === 0 && repeatInterval === 0 && repeatMinute === 0) {
        setSeverityText("Please select repeat interval");
        setSeverityType("error");
        setSnackbarOpen(true);
        // setValidationsForRepeatJob(true)
        setIsSaveDisabled(false);
        return;
      }
      const success = await postMultipleJobs(
        finalJob.scheduledJobStartTime,
        finalJob.scheduledJobEndTime
      ); //snackbar info is already grtting invoked in the above method

      if (success) {
        setSeverityText("Jobs saved successfully");
        setSeverityType("success");
        setSnackbarOpen(true);
        setIsSaveDisabled(false);
        setRefreshData(!refreshData);
        setOpenDialog(false);
        handleReset();
      } else {
        setSeverityText("Error !");
        setSeverityType("error");
        setSnackbarOpen(true);
        setIsSaveDisabled(false);
      }
      return;
    }
    // const calendarApi = calendarEv.view.calendar;
    // calendarApi.addEvent({
    //   id: `${calendarEv.dateStr}-${task}`,
    //   title: task,
    //   start: calendarEv.startStr,
    //   end: calendarEv.endStr,
    //   allDay: calendarEv.allDay,
    // });
    console.log("Single Post Final Job => ", finalJob);
    // const success = await saveJobDetails(finalJob);
    const success = await updateJobAndActivity(finalJob);

    //const success=true
    //! MAIL SERVICE
    if (success?.status === 200) {
      //process mail
      const finalRepeatableJobsArray = [];
      finalRepeatableJobsArray.push(finalJob);
      const toMailList = generateToMailUsers(finalRepeatableJobsArray);
      // const emailSuccess = await sendEmailNotificationsForAssignedJobs(
      //   finalRepeatableJobsArray,
      //   [...toMailList]
      // );
      console.error("Mail Service is deactivated");
      const emailSuccess = true;
      if (emailSuccess) {
        console.log("Single Mail have been processed successfully ! ");
      } else {
        console.error("Error in sending mails");
      }
      console.log("Data has been posted successfully !");
      setSeverityText("Data saved successfully ! ");
      setSeverityType("success");
      setIsSaveDisabled(false);
      setSnackbarOpen(true);
      setOpenDialog(false);
      handleReset();
      setRefreshData(!refreshData);
    } else {
      console.log("Error !!! Data has not been posted successfully !");
      setSeverityText("Error !");
      setSeverityType("error");
      setIsSaveDisabled(false);
      setSnackbarOpen(true);
    }
  };

  const handleFilterEvents = (newValue) => {
    console.log("handleFilterEvents() called");
    console.log("Current New Value: ", newValue);
    let filteredEvents = [];
    let selectedTime = dayjs(newValue);
    console.log("Month: ", selectedTime.month());
    console.log("Year: ", selectedTime.year());
    console.log("Date: ", selectedTime.date());

    currentEvents.forEach((data) => {
      console.log("Data: ", data);
      let currentDate = dayjs(data.start);
      if (
        currentDate.date() === selectedTime.date() &&
        currentDate.month() === selectedTime.month() &&
        currentDate.year() === selectedTime.year()
      ) {
        console.log("Data found: ", data);
        filteredEvents.push(data);
      }
    });

    console.log("Current Filtered Events: ", filteredEvents);

    setfilteredEventsList(filteredEvents);
    return filteredEvents;
  };

  const handleListItemClick = async (data) => {
    console.log("handleListItemClick() called");
    console.log("Event Selected => ", data);
    console.log(" Event Title : ", data.title); //remember this is the taskname which will be used to get data from the database
    console.log(" Event Start : ", data.start);
    console.log(" Event Stop : ", data.eventEndTime);
    let eventStart = dayjs(data.start).format("YYYY-MM-DD HH:mm:ss.SSS");
    let eventStop = dayjs(data.eventEndTime).format("YYYY-MM-DD HH:mm:ss.SSS");
    console.log(
      "Formatted Start : ",
      eventStart,
      "  Formatted Stop : ",
      eventStop
    );

    const currentYear = dayjs().year();
    const currentMonth = dayjs().month() + 1; //index starts from 0 for month count
    const currentDay = dayjs().date();
    const currentHour = dayjs().hour();
    const currentMinute = dayjs().minute();

    const selectedYear = dayjs(data.start).year();
    const selectedMonth = dayjs(data.start).month() + 1;
    const selectedDay = dayjs(data.start).date();
    const selectedHour = dayjs(data.start).hour();
    const selectedMinute = dayjs(data.start).minute();

    console.log("Current Date and Time:");
    console.log(
      `Year: ${currentYear}, Month: ${currentMonth}, Day: ${currentDay}, Hour: ${currentHour}, Minute: ${currentMinute}`
    );

    console.log("Selected Date and Time:");
    console.log(
      `Year: ${selectedYear}, Month: ${selectedMonth}, Day: ${selectedDay}, Hour: ${selectedHour}, Minute: ${selectedMinute}`
    );

    //If eventStart is less than the current date then the job should not be allowed to update/delete
    // if (
    //   selectedYear < currentYear ||
    //   (selectedYear === currentYear &&
    //     (selectedMonth < currentMonth ||
    //       (selectedMonth === currentMonth &&
    //         (selectedDay < currentDay ||
    //           (selectedDay === currentDay &&
    //             (selectedHour < currentHour ||
    //               (selectedHour === currentHour &&
    //                 selectedMinute < currentMinute)))))))
    // ) {
    //   // const isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
    //   // dayjs.extend(isSameOrBefore);

    //   // if (dayjs().isSameOrBefore(dayjs(data.start))) {
    //   console.log("Previous date was selected !");
    //   setSeverityText(`Past Job cannot be modified ! `);
    //   setSeverityType("error");
    //   setSnackbarOpen(true);
    //   return;
    // }
    let fetchedEventJob = await getOnEventClickJob(
      eventStart,
      eventStop,
      data.title
    );
    if (fetchedEventJob.jobID) {
      console.log("Fetched Event Jobs : ", fetchedEventJob);
      setEventJobDetails(fetchedEventJob);
    } else {
      console.log("The selected evebt job has no jobID !");
      setSeverityText("Error ! ");
      setSeverityType("error");
      setSnackbarOpen(true);
    }

    setEventModalClick(true);
  };

  const variants = {
    initial: { x: "100vw" },
    animate: { x: 0 },
    exit: { x: "-100vw", transition: { ease: "easeInOut" } },
  };

  const fadeInOutAnimation = {
    hidden: { opacity: 0, x: -100 },
    show: {
      opacity: 1,
      x: 0,
      transition: {
        ease: "easeInOut",
        duration: 1,
        staggerChildren: 0.6,
      },
    },
  };

  return (
    <Container
      maxWidth="lg"
      sx={{
        padding: "0 !important",
        background: "white",
        boxShadow: "1px 1px 2px #9fa3a7bf",
        borderRadiusadius: "0.3rem",
      }}
    >
      <>
        <Snackbar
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
        </Snackbar>

        <Box
          component={motion.div}
          key={"eventsList"}
          variants={fadeInOutAnimation}
          initial="hidden"
          animate="show"
        >
          <Box display="flex" justifyContent="space-between">
            {/* CALENDAR SIDEBAR */}
            <Box
              flex="1 1 20%"
              backgroundColor="#1F2A40" //{colors.primary[400]}
              //p="15px"
              borderRadius="4px"
              maxHeight={"95vh"}
              overflow={"auto"}
              component={motion.div}
              variants={fadeInOutAnimation}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "15px",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    background: "#4fc3f7",
                    color: "#282828",
                    padding: "3px 15px",
                    borderRadius: "1rem",
                    fontSize: "0.8rem",
                  }}
                >
                  Events
                </Typography>
                <div>
                  <Tooltip title="Critical priority">
                    <FiberManualRecordIcon
                      fontSize="small"
                      sx={{
                        color: "red",
                        marginRight: "4px",
                        fontSize: ".7rem",
                        cursor: "pointer",
                      }}
                    />
                  </Tooltip>

                  <Tooltip title="Normal priority">
                    <FiberManualRecordIcon
                      fontSize="small"
                      sx={{
                        color: "orange",
                        marginRight: "4px",
                        fontSize: ".7rem",
                      }}
                    />
                  </Tooltip>

                  <Tooltip title="Low priority">
                    <FiberManualRecordIcon
                      fontSize="small"
                      sx={{
                        color: "blue",
                        marginRight: "4px",
                        fontSize: ".7rem",
                      }}
                    />
                  </Tooltip>
                </div>
              </div>
              <Divider sx={{ borderColor: "#606e77" }} />
              <div style={{ padding: "7px 15px 15px 15px" }}>
                <Typography
                  variant="caption"
                  display="block"
                  gutterBottom
                  sx={{ color: "white", fontSize: "0.8rem" }}
                >
                  Date :
                </Typography>
                <LocalizationProvider dateAdapter={AdapterDayjs} >
                  <DesktopDatePicker
                    sx={{ background: "white", color: "black",borderRadius:2 }}
                    defaultValue={dayjs()}
                    format="DD-MM-YYYY"
                    onChange={(newValue) => handleFilterEvents(newValue)}
                  />
                </LocalizationProvider>
                <List>
                  <ListSubheader
                    sx={{
                      borderRadius: 2,
                      color: "black",
                      fontWeight: "bold",
                      fontSize: "14px",
                    }}
                    component="div"
                    id="nested-list-subheader"
                  >
                    List of Events :
                  </ListSubheader>
                  {filteredEventsList.map((data) => (
                    <ListItem
                      key={data.id}
                      sx={{
                        backgroundColor: "#4fc3f7", //colors.greenAccent[500],
                        margin: "10px 0",
                        borderRadius: 2,
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        handleListItemClick(data);
                      }}
                    >
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "grid",
                              alignItems: "center",
                              whiteSpace: "nowrap",
                              
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                marginRight: "0.3rem",
                                fontSize: "0.7rem",
                               // fontWeight: "bold",
                               //color:"black"
                              }}
                            >
                              Job Name:
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ fontSize: "0.7rem",whiteSpace:"pre-wrap",fontWeight: "bold" }}
                            >
                              {data.title}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: "grid", alignItems: "center" }}>
                            <Typography
                              variant="caption"
                              sx={{
                                marginRight: "0.3rem",
                                fontSize: "0.7rem",
                                //fontWeight: "bold",
                                // color:"black"
                              }}
                            >
                              Start:
                            </Typography>
                            <Chip
                              label={formatDatetime(dayjs(data.start))}
                              size="small"
                              sx={{
                                fontSize: "0.7rem",
                                height: "18px", // Adjusted height for smaller chip
                                padding: "10px 5px", // Tighter padding
                                backgroundColor: "#e0e0e0",
                                color: "#333",
                              }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </div>
            </Box>

            {/* CALENDAR */}
            <Box
              flex="1 1 100%"
              m="15px"
              //mr="15px"
              component={motion.div}
              variants={fadeInOutAnimation}
            >
              <FullCalendar
                themeSystem="bootstrap5"
                height="85vh"
                plugins={[
                  dayGridPlugin,
                  timeGridPlugin,
                  interactionPlugin,
                  listPlugin,
                ]}
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth",
                }}
                initialView="dayGridMonth"
                // editable={true}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={2}
                select={(dateselected) => {
                  handleDateClick(
                    dateselected,
                    setSnackbarOpen,
                    setSeverityText,
                    setSeverityType
                  );
                }}
                eventClick={(e) => handleEventClick(e)}
                //eventsSet={(events) => setCurrentEvents(events)}
                events={currentEvents}
                eventContent={(arg) => {
                  return (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        padding: "2px 6px", // Smaller padding
                        backgroundColor:
                          arg.event.extendedProps.priority.toLowerCase() ===
                          "critical"
                            ? "#ffebee"
                            : arg.event.extendedProps.priority.toLowerCase() ===
                              "low"
                            ? "#e3f2fd"
                            : "#fff3e0",
                        borderRadius: "6px", // Slight rounding for a clean look
                        fontSize: "0.7rem", // Smaller text for concise appearance
                        // maxWidth: '1.5rem', // Limit width to prevent long overflow
                        // overflow: 'hidden', // Ensures no overflow
                        // textOverflow: 'ellipsis', // Add ellipsis for overflow
                        // whiteSpace: 'nowrap', // Keep everything on one line
                        cursor: "pointer",
                      }}
                    >
                      {/* {
                      arg.event.extendedProps.eventStatus.toLowerCase()==="started"?
                      (
                      <div style={{width:".5rem"}}>
                        <LinearProgress/>
                      </div>
                      ):(<div>
                         <FiberManualRecordIcon 
                        fontSize="small" 
                        sx={{ color:arg.event.extendedProps.eventStatus.toLowerCase()==="rejected"?"red":arg.event.extendedProps.eventStatus.toLowerCase()==="completed"?"green":"#1976d2"
                          
                          , marginRight: '4px',fontSize:'.7rem'}} 
                      />
                      </div>)
                     } */}
                      <div>
                        <FiberManualRecordIcon
                          fontSize="small"
                          sx={{
                            color:
                              arg.event.extendedProps.priority.toLowerCase() ===
                              "critical"
                                ? "red"
                                : arg.event.extendedProps.priority.toLowerCase() ===
                                  "low"
                                ? "blue"
                                : "orange",

                            marginRight: "4px",
                            fontSize: ".7rem",
                          }}
                        />
                        {/* {arg.event.extendedProps.eventStatus.toLowerCase()} */}
                      </div>

                      {/* {JSON.stringify(arg)+'hello'} */}

                      <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <strong
                          style={{
                            color: "#333",
                            fontWeight: 700,
                            paddingLeft: ".4rem",
                            paddingRight: ".4rem",
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {arg.event.title}
                        </strong>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        {arg.event.extendedProps.eventStatus.toLowerCase() ===
                          "rejected" && (
                          <Tooltip title="Job Rejected">
                            <DangerousIcon
                              fontSize="small"
                              color="error"
                              sx={{
                                width: "0.9rem",
                                height: "0.9rem",
                                marginRight: "0.2rem",
                              }}
                            />
                          </Tooltip>
                        )}
                        {arg.event.extendedProps.eventStatus.toLowerCase() ===
                          "completed" && (
                          <Tooltip title="Job Completed">
                            <CheckCircleRoundedIcon
                              fontSize="small"
                              color="success"
                              sx={{
                                width: "0.9rem",
                                height: "0.9rem",
                                marginRight: "0.2rem",
                              }}
                            />
                          </Tooltip>
                        )}
                        {arg.event.extendedProps.eventStatus.toLowerCase() ===
                          "started" && (
                          <Tooltip title="Job Started">
                            {/* <LinearProgress
                              sx={{
                                width: "0.5rem",
                                height: "0.5rem",
                                marginRight: "0.2rem",
                              }}
                            /> */}
                            <div>
                            <Hourglass
                              visible={true}
                              height="12"
                              width="12"
                              colors={["green", "lightgreen"]}
                            />
                            </div>
                          </Tooltip>
                        )}
                      </Box>
                    </Box>
                  );
                }}

                // droppable={false}
                // initialEvents={[
                //   {
                //     id: "12315",
                //     title: "All-day event",
                //     date: "2023-11-10",
                //     event: "hello",
                //   },
                //   {
                //     id: "5123",
                //     title: "Timed event",
                //     date: "2023-11-12",
                //   },
                // ]}
              />
            </Box>
          </Box>
        </Box>
        {/* <Snackbar
        open={openSnack}
        autoHideDuration={6000}
        onClose={handleSnackBarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackBarClose}
          severity="error"
          variant="filled"
          sx={{ width: "100%", alignItems: "center" }}
        >
          <Typography variant="h6">Invalid Date Selection</Typography>
          <Typography variant="body1">
            Job can't be assigned in past.
          </Typography>
        </Alert>
      </Snackbar> */}
        <Modal
          sx={{ zIndex: 500 }}
          open={openDialog}
          onClose={(event, reason) => handleDialogClose(event, reason)}
          aria-labelledby="modal-title"
          aria-describedby="modal-description"
          disableEscapeKeyDown
          disableScrollLock
         // fullWidth={fullWidth}
        >
          {/* <AnimatePresence mode="wait"> */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: "-100vh" }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{
              opacity: 0,
              y: "-100vh",
              transition: { ease: "easeInOut" },
            }}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "100vh",
            }}
          >
            <Box sx={style}>
              <Box
                maxWidth="xl"
                sx={{
                  //   display: "flex",
                  //   justifyContent: "space-between",
                  maxHeight: "500px",
                  width: "1100px",
                  overflow: "auto",
                  p: 0,
                  // background: "red",
                }}
              >
                <IconButton
                  aria-label="close"
                  onClick={(event, reason) => handleDialogClose(event, reason)}
                  sx={{
                    position: "absolute",
                    right: 8,
                    top: 8,
                    color: (theme) => theme.palette.grey[500],
                  }}
                >
                  <CloseIcon />
                </IconButton>
                
                
                <DialogTitle sx={{ m: 0 }} id="customized-dialog-title">
                  <motion.div
                  // initial={{ y: -250, opacity: 0 }}
                  // transition={{ type: "spring", stiffness: 200 }}
                  // animate={{ fontSize: "16px", x: 20, y: 0, opacity: 1 }}
                  >
                    <div style={{ display: "flex" }}>
                      <EngineeringIcon fontSize="small" />
                      <div style={{ fontSize: ".7rem", fontWeight: "bold" }}>
                        Job Information
                      </div>
                    </div>
                  </motion.div>
                </DialogTitle>
                <DialogContent dividers>
                  <Box sx={{ width: "100%" }}>
                    <div
                      style={{ display: "flex", justifyContent: "flex-end" }}
                    >
                      {isLoading && (
                        <RotatingLines
                          visible={true}
                          height="20"
                          width="20"
                          strokeWidth="5"
                        />
                      )}
                    </div>
                    <motion.div
                      initial={{ x: -250, opacity: 0 }}
                      transition={{
                        delay: 0.5,
                        duration: 1,
                        type: "spring",
                        stiffness: 200,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <Stepper activeStep={activeStep}>
                        {steps.map((label, index) => {
                          const labelProps = {};
                          return (
                            <Step sx={{ mb: 2 }} key={label}>
                              <StepLabel {...labelProps}>{label}</StepLabel>
                              {/* <div>
                            {activeStep > index && (
                              <CheckCircleRoundedIcon
                                fontSize="medium"
                                sx={{ color: "#1A5D1A" }}
                              />
                            )}
                          </div> */}
                            </Step>
                          );
                        })}
                      </Stepper>
                    </motion.div>
                    <AnimatePresence mode="wait">
                      {activeStep === 0 && (
                        <motion.div
                          // key={activeStep}
                          // initial={{ x: '100vw' }}
                          // animate={{ x: 0 }}
                          // exit={{ x: '-100vw', transition: { ease: 'easeInOut' } }}
                          variants={variants}
                          key={activeStep}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        >
                          <React.Fragment>
                            <Grid container>
                              <Grid item xs={12}>
                                <Container maxWidth="md">
                                  <JobDetailForModal
                                    assetGroup={assetGroup}
                                    assetGroupList={assetGroupList}
                                    selectedOption={selectedOption}
                                    task={task}
                                    taskList={taskList}
                                    name={name}
                                    approver={approver}
                                    approverList={approverList}
                                    weekdays={weekdays}
                                    fromdate={fromdate}
                                    todate={todate}
                                    priority={priority}
                                    setPriority={setPriority}
                                    priorityList={priorityList}
                                    tag={tag}
                                    setAssetGroup={setAssetGroup}
                                    setAssetGroupList={setAssetGroupList}
                                    setSelectedOption={setSelectedOption}
                                    setTask={setTask}
                                    setTaskList={setTaskList}
                                    setName={setName}
                                    setApprover={setApprover}
                                    setApproverList={setApproverList}
                                    setWeekdays={setWeekdays}
                                    setFromdate={setFromdate}
                                    setTodate={setTodate}
                                    setPriorityList={setPriorityList}
                                    setTag={setTag}
                                    taskDropdownList={taskDropdownList}
                                    setTaskDropdownList={setTaskDropdownList}
                                    toggleChecked={toggleChecked}
                                    settoggleChecked={settoggleChecked}
                                    currentAssetData={currentAssetData}
                                    setCurrentAssetData={setCurrentAssetData}
                                    severityText={severityText}
                                    setSeverityText={setSeverityText}
                                    severityType={severityType}
                                    setSeverityType={setSeverityType}
                                    snackbarOpen={snackbarOpen}
                                    setSnackbarOpen={setSnackbarOpen}
                                    userGroupMap={userGroupMap}
                                    setUserGroupMap={setUserGroupMap}
                                    currentJobName={currentJobName}
                                    setCurrentJobName={setCurrentJobName}
                                    currentTotalActivityDuration={
                                      currentTotalActivityDuration
                                    }
                                    setCurrentTotalActivityDuration={
                                      setCurrentTotalActivityDuration
                                    }
                                    tagList={tagList}
                                    setTagList={setTagList}
                                    currentAssetForSelectedTask={
                                      currentAssetForSelectedTask
                                    }
                                    setCurrentAssetForSelectedTask={
                                      setCurrentAssetForSelectedTask
                                    }
                                    currentActivityDetailsObject={
                                      currentActivityDetailsObject
                                    }
                                    setCurrentActivityDetailsObject={
                                      setCurrentActivityDetailsObject
                                    }
                                    assetDataFromDb={assetDataFromDb}
                                    setAssetDataFromDb={setAssetDataFromDb}
                                    allGroupedUsersData={allGroupedUsersData}
                                    setAllGroupedUsersData={
                                      setAllGroupedUsersData
                                    }
                                    setUserEditedActivityDetails={
                                      setUserEditedActivityDetails
                                    }
                                    allUsersData={allUsersData}
                                    setAllUsersData={setAllUsersData}
                                    copytoallperformer={copytoallperformer}
                                    setCopytoallperformer={
                                      setCopytoallperformer
                                    }
                                    validationForJobDetailsForModal={
                                      validationForJobDetailsForModal
                                    }
                                    setValidationForJobDetailsForModal={
                                      setValidationForJobDetailsForModal
                                    }
                                    allAssetGroupData={allAssetGroupData}
                                    setAllAssetGroupData={setAllAssetGroupData}
                                    setIsLoading={setIsLoading}
                                  />
                                </Container>
                              </Grid>
                            </Grid>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "row",
                                pt: 2,
                              }}
                            >
                              {/* <Button
                        color="inherit"
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ mr: 1 }}
                      >
                        Back
                      </Button> */}
                              <Box sx={{ flex: "1 1 auto" }} />
                              <motion.div
                                whileHover={{
                                  scale: 1.1,
                                  boxShadow: "0px 0px 8px rgb(255,255,255)",
                                }}
                              >
                                <Button
                                  type="submit"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleNext}
                                >
                                  {activeStep === steps.length - 1
                                    ? "Finish"
                                    : "Next"}
                                </Button>
                              </motion.div>
                            </Box>
                          </React.Fragment>
                        </motion.div>
                      )}
                      {activeStep === 1 && (
                        <motion.div
                          // key={activeStep}
                          // initial={{ x: '100vw' }}
                          // animate={{ x: 0 }}
                          // exit={{ x: '-100vw', transition: { ease: 'easeInOut' } }}
                          variants={variants}
                          key={activeStep}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        >
                          <React.Fragment>
                            <ActivityDetails
                              currentActivityDetailsObject={
                                currentActivityDetailsObject
                              } //This is the list of actitvity details object that will be finally used to save that job with the activities to the database
                              task={task}
                              setCurrentActivityDetailsObject={
                                setCurrentActivityDetailsObject
                              }
                              selectedOption={selectedOption}
                              currentAssetForSelectedTask={
                                currentAssetForSelectedTask
                              }
                              userEditedActivityDetails={
                                userEditedActivityDetails
                              }
                              setUserEditedActivityDetails={
                                setUserEditedActivityDetails
                              }
                              approverList={activityApproverList}
                              setApproverList={setActivityApproverList}
                              performerList={performerList}
                              setPerformerList={setPerformerList}
                              fromdate={fromdate}
                              todate={todate}
                              toggleChecked={toggleChecked}
                              userGroupMap={userGroupMap}
                              allUsersData={allUsersData}
                              copytoallperformer={copytoallperformer}
                              setCopytoallperformer={setCopytoallperformer}
                              validationForActivityDetails={
                                validationForActivityDetails
                              }
                              setSeverityText={setSeverityText}
                              setSeverityType={setSeverityType}
                              setSnackbarOpen={setSnackbarOpen}
                              severityText={severityText}
                              severityType={severityType}
                              snackbarOpen={snackbarOpen}
                              setIsLoading={setIsLoading}
                              departmentMap={departmentMap}
                              allGroupedUsersData={allGroupedUsersData}
                              weekdays={weekdays}
                              currentTotalActivityDuration={
                                currentTotalActivityDuration
                              }
                            />
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "row",
                                pt: 2,
                              }}
                            >
                              <Button
                                color="info"
                                disabled={activeStep === 0}
                                onClick={handleBack}
                                sx={{ mr: 1 }}
                              >
                                Back
                              </Button>
                              <Box sx={{ flex: "1 1 auto" }} />
                              <Button
                                variant="contained"
                                color="primary"
                                onClick={handleNext}
                              >
                                {activeStep === steps.length - 1
                                  ? "Finish"
                                  : "Next"}
                              </Button>
                            </Box>
                          </React.Fragment>
                        </motion.div>
                      )}
                      {activeStep === 2 && (
                        <React.Fragment>
                          <Grid container>
                            <Grid item xs={12}>
                              <Container maxWidth="md">
                                <Grid item xs={12}>
                                  <Typography sx={{ mt: 2, mb: 1 }}>
                                    Repeat?
                                  </Typography>
                                  <Checkbox
                                    title="Repeat ?"
                                    value={isRepeatChecked}
                                    checked={isRepeatChecked}
                                    onChange={(e) => {
                                      setIsRepeatChecked(!isRepeatChecked);
                                      // if(isRepeatChecked)
                                      // {
                                      //   setIsSaveDisabled(false)
                                      // }
                                    }}
                                  />
                                </Grid>
                                {isRepeatChecked && (
                                  <RepeatJob
                                    fromdate={fromdate}
                                    repeatJobDate={repeatJobDate}
                                    setRepeatJobDate={setRepeatJobDate}
                                    repeatInterval={repeatInterval}
                                    setRepeatInterval={setRepeatInterval}
                                    repeatHour={repeatHour}
                                    setRepeatHour={setRepeatHour}
                                    repeatMinute={repeatMinute}
                                    setRepeatMinute={setRepeatMinute}
                                    currentTotalActivityDuration={
                                      currentTotalActivityDuration
                                    }
                                    weekdays={weekdays}
                                    // validationsForRepeatJob={validationsForRepeatJob}
                                  />
                                )}
                              </Container>
                            </Grid>
                          </Grid>
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              pt: 2,
                            }}
                          >
                            <Button
                              color="info"
                              disabled={activeStep === 0}
                              onClick={handleBack}
                              sx={{ mr: 1 }}
                            >
                              Back
                            </Button>
                            <Box sx={{ flex: "1 1 auto" }} />
                            <Button
                              variant="contained"
                              color="success"
                              onClick={handleSave}
                              disabled={
                                isSaveDisabled ||
                                (isRepeatChecked &&
                                  Number(repeatInterval) === 0 &&
                                  Number(repeatMinute) === 0 &&
                                  Number(repeatHour) === 0)
                              }
                            >
                              Save
                            </Button>
                            {/* {isSaveDisabled && <CircularProgress />} */}
                            {isSaveDisabled && (
                              <RotatingLines
                                visible={true}
                                height="25"
                                width="25"
                                strokeWidth="5"
                              />
                            )}
                          </Box>
                        </React.Fragment>
                      )}
                    </AnimatePresence>
                  </Box>
                </DialogContent>
              </Box>
            </Box>
          </motion.div>
          {/* </AnimatePresence> */}
        </Modal>
        <Modal
          open={eventModalClick}
          // onClose={(event, reason) => handleEventDialogClose(event, reason)}
          aria-labelledby="modal-title"
          aria-describedby="modal-description"
          disableEscapeKeyDown
          disableScrollLock
          sx={{ zIndex: 500 }}
        >
          <Box sx={style}>
            <Box
              maxWidth="xl"
              sx={{
                //   display: "flex",
                //   justifyContent: "space-between",
                maxHeight: "500px",
                width: "60rem",
                overflow: "auto",
                p: 0,
                marginTop: "80px",
              }}
            >
              {/* <DialogTitle
                sx={{
                  margin: "0.2rem 0 0 0",
                  p: 2,
                  fontSize: "1.2rem",
                  position: "sticky",
                }}
                id="customized-dialog-title"
              >
                <Typography>Job Details</Typography>
                <IconButton
                  aria-label="close"
                  onClick={(event, reason) =>
                    handleEventDialogClose(event, reason)
                  }
                  sx={{
                    position: "absolute",
                    right: 8,
                    top: 8,
                    color: (theme) => theme.palette.grey[500],
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </DialogTitle> */}
              <DialogContent sx={{ padding: 0 }} dividers>
                <Box sx={{ width: "100%" }}>
                  <React.Fragment>
                    <Grid container>
                      <Grid item xs={12}>
                        <Container maxWidth="md">
                          <EventModal
                            eventJobDetails={eventJobDetails}
                            setEventJobDetails={setEventJobDetails}
                            approverList={activityApproverList}
                            setApproverList={setActivityApproverList}
                            tagList={tagList}
                            setTagList={setTagList}
                            priorityList={priorityList}
                            allUsersData={allUsersData}
                            setAllUsersData={setAllUsersData}
                            setEventModalClick={setEventModalClick}
                            setSnackbarOpen={setSnackbarOpen}
                            setSeverityText={setSeverityText}
                            setSeverityType={setSeverityType}
                            refreshData={refreshData}
                            setRefreshData={setRefreshData}
                            weekdays={weekdays}
                            setWeekdays={setWeekdays}
                            setIsSaveDisabled={setIsSaveDisabled}
                          />
                        </Container>
                      </Grid>
                    </Grid>
                  </React.Fragment>
                </Box>
              </DialogContent>
            </Box>
          </Box>
        </Modal>
      </>
    </Container>
  );
};

export default JobAssign;
