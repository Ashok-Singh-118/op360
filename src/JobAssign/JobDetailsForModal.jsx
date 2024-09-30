import React, { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Grid,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import { getSelectedOptionTask } from "../userhome/UserGroupAPI";
import {
  getAllAssetGroups,
  getAssetGroupsList,
} from "../Logbook Asset/LogbookAssetApi";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { fetchAllApprovers, getAllGroupId } from "./JobAssignAPI";
import { List } from "@mui/icons-material";
import ListSubheader from "@mui/material/ListSubheader";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Switch from "@mui/material/Switch";
import { Snackbar, Alert } from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import { memo } from "react";
import { useMemo } from "react";
import LinearProgress from "@mui/material/LinearProgress";
import { MobileDateTimePicker } from "@mui/x-date-pickers/MobileDateTimePicker";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import UsersDropdown from "../components/shared/UsersDropdown/UsersDropdown.component";
import { motion } from "framer-motion";
import { fetchAllUsers } from "../Admin/UserModuleAPi";
import { Dropdown as PrimeReactDropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { adjustForWeekdays, calculateTotalDuration, skipSundays, skipWeekends } from "./helper";
// assetGroup,
// assetGroupList,
// selectedOption,
// task,
// taskList,
// name,
// approver,
// approverList,
// weekdays,
// fromdate,
// todate,
// priority,
// priorityList,
// tag
const getGroupedDropdown_By_UserGroups = (
  assetGroup_data,
  allgroup_data,
  setUserGroupMap
) => {
  console.log(
    "inside getGroupedDropdown_By_UserGroups() called",
    assetGroup_data
  );
  console.log("All UserGroup Data : ", allgroup_data);
  let final_groupMap = new Map();
  let final_userGroups = new Set();
  if (!assetGroup_data) {
    console.error("assetData is null!");
    return;
  }
  assetGroup_data.map((element) =>
    element.userGroupsList
      .filter((item) => item.length > 0)
      .forEach((group) => final_userGroups.add(group))
  );
  allgroup_data.forEach((element) =>
    final_groupMap.set(element.groupId, element.groupName)
  );
  console.log("UserGroup Map : ", final_groupMap);
  console.log("UserGroup List : ", final_userGroups);
  let finalUserGroupList = [];
  for (const data of final_userGroups) {
    console.log("Current Data : ", data);
    let groupList = [];
    assetGroup_data.forEach((element) => {
      if (element.userGroupsList.includes(data)) {
        groupList.push(element.taskName);
      }
    });
    if (groupList.length > 0) {
      let current_groupList = {
        groupSubHeader: final_groupMap.get(data.trim()),
        groupList: groupList,
      };
      if (current_groupList.groupSubHeader) {
        finalUserGroupList.push(current_groupList);
      }
    }
  }
  console.log("Final UserGroup List : ", finalUserGroupList);
  setUserGroupMap(final_groupMap);
  return finalUserGroupList;
};

// const getGroupedDropdown_By_Department = (assetGroup_data) => {
//   console.log("inside getGroupedDropdown_By_Department() =>", assetGroup_data);
//   let departements = new Set();
//   assetGroup_data.map((element) =>
//     element.userDeptsList
//       .filter((item) => item.length > 0)
//       .forEach((dept) => departements.add(dept))
//   );
//   let finalDeptList = [];
//   for (const data of departements) {
//     //console.log(data)
//     let groupList = [];
//     assetGroup_data.forEach((element) => {
//       if (element.userDeptsList.includes(data)) {
//         groupList.push(element.taskName);
//       }
//     });
//     if (groupList.length > 0) {
//       let current_groupList = {
//         groupSubHeader: data,
//         groupList: groupList,
//       };
//       finalDeptList.push(current_groupList);
//     }
//   }
//   console.log("Final Department List : ", finalDeptList);
//   return finalDeptList;
// };

// function fetchSelectedAsset_FilterByTask(
//   selected_asset,
//   selected_filterBy,
//   setCurrentAssetData,
//   setUserGroupMap,
//   assetDataFromDb,
//   allGroupedUsersData
// ) {
//   console.log(
//     "fetchSelectedAsset_FilterByTask() : ",
//     selected_asset,
//     " Selected Type : ",
//     selected_filterBy
//   );
//   // let assetGroup_data=await  getSelectedOptionTask(selected_asset);
//   let assetGroup_data = assetDataFromDb;
//   console.log("Asset Group Data : ", assetGroup_data);
//   //Here i am getting the array which consists of all the data related to the selected Asset
//   if (assetGroup_data) {
//     setCurrentAssetData(assetGroup_data);
//   }

//   if (selected_filterBy === "UserGroup") {
//     // let allgroup_data= await getAllUserGroupsData();
//     // console.log("All User Group Data : ",allgroup_data);
//     let allgroup_data = allGroupedUsersData; //This is the grouped data of all the users
//     console.log("All User Group Data : ", allgroup_data);
//     //setUserGroupMap(allgroup_data)
//     const user_group_dropdown = getGroupedDropdown_By_UserGroups(
//       assetGroup_data,
//       allgroup_data,
//       setUserGroupMap
//     );
//     console.log("User Group Dropdown : ", user_group_dropdown);
//     return user_group_dropdown;
//   } else {
//     const department_dropdown =
//       getGroupedDropdown_By_Department(assetGroup_data);
//     console.log("Department Dropdown : ", department_dropdown);
//     return department_dropdown;
//   }
// }

const JobDetailForModal = ({
  assetGroup,
  assetGroupList,
  selectedOption,
  task,
  taskList,
  name,
  approver,
  approverList,
  weekdays,
  fromdate,
  todate,
  priority,
  priorityList,
  tag,
  setAssetGroup,
  setAssetGroupList,
  setSelectedOption,
  setTask,
  setTaskList,
  setName,
  setApprover,
  setApproverList,
  setWeekdays,
  setFromdate,
  setTodate,
  setPriority,
  setPriorityList,
  setTag,
  toggleChecked,
  settoggleChecked,
  currentAssetData,
  setCurrentAssetData,
  severityText,
  setSeverityText,
  severityType,
  setSeverityType,
  snackbarOpen,
  setSnackbarOpen,
  userGroupMap,
  setUserGroupMap,
  currentJobName,
  setCurrentJobName,
  currentTotalActivityDuration,
  setCurrentTotalActivityDuration,
  tagList,
  setTagList,
  setTaskDropdownList,
  taskDropdownList,
  currentAssetForSelectedTask,
  setCurrentAssetForSelectedTask,
  currentActivityDetailsObject,
  setCurrentActivityDetailsObject,
  assetDataFromDb,
  setAssetDataFromDb,
  allGroupedUsersData,
  setAllGroupedUsersData,
  setUserEditedActivityDetails,
  allUsersData,
  setAllUsersData,
  setCopytoallperformer,
  copytoallperformer,
  validationForJobDetailsForModal,
  setValidationForJobDetailsForModal,
  setIsLoading,
}) => {
  async function fetchDataForAssetGroup() {
    let assetGroupData = await getAllAssetGroups();
    console.log("Asset Group from API : ", assetGroupData);
    if (assetGroupData) {
      assetGroupData = assetGroupData.map((item, index) => {
        return item.groupName;
      });
    }

    if (assetGroupData) {
      assetGroupData.unshift("All");

      setAssetGroupList(assetGroupData);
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

  // const handleSelectedOption = (event, setSelectedOption) => {
  //   setIsLoading(true)
  //   console.log("handleSelectedOption() called => ", event.target.value);
  //   setSelectedOption(event.target.value);
  //   console.log("Current Asset Group: ", assetGroup);

  //   setCopytoallperformer(false);

  //   // try {
  //   const data = fetchSelectedAsset_FilterByTask(
  //     assetGroup,
  //     event.target.value,
  //     setCurrentAssetData,
  //     setUserGroupMap,
  //     assetDataFromDb,
  //     allGroupedUsersData
  //   );
  //   console.log("Current Dropdown data: ", data);
  //   setTaskDropdownList(data);
  //   setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities will change
  //   setUserEditedActivityDetails(false);
  //   setIsLoading(false)
  //   // } catch (error) {
  //   //   console.error("Error fetching data:", error);
  //   // }
  // };

  const getKeyByValue = (map, valueToFind) => {
    for (const [key, value] of map.entries()) {
      if (value === valueToFind) {
        return key;
      }
    }
    return null;
  };
  const handleTaskChange = (event) => {
    //event.stopPropagation();
    console.log("handleTaskChange : ", event);
    // if(!event?.value?.taskName)
    //   return;
    // console.log("Selected value:", event.target.value);
    console.log("Selected value:", event.value);
    const currentTask = event.value?.taskName;

    setIsLoading(true);

    setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities will change
    setUserEditedActivityDetails(false);
    setCopytoallperformer(false);
    console.log("Current Asset Data : ", assetDataFromDb);
    const currentAssetData = assetDataFromDb?.find(
      (assets) => assets?.taskName === currentTask
    );
    if (currentAssetData) {
      console.log("Current Asset Data : ", currentAssetData);
      setCurrentAssetForSelectedTask(currentAssetData);


      // const sequenceDurationMap = currentAssetData?.activityList?.reduce((acc, activity) => {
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
      // console.log("Task Total Duration : ", total_activity_duration);
      // // let total_activity_duration = 0;
      // // currentAssetData?.activityList?.forEach((item) => {
      // //   total_activity_duration += item.duration;
      // // });
      // console.log("Total Activity Duration : ", total_activity_duration);
      const total_activity_duration=calculateTotalDuration(currentAssetData.activityList);
      setCurrentTotalActivityDuration(total_activity_duration);
      setTask(event.target.value);
    } else {
      console.error("Task not Found !");
    }

    // console.log("Current Asset Group : ", currentAssetData);
    // console.log("Current User Group Map : ", userGroupMap);
    //The first step would be to capture the asset form currentAssetData List with respect to the group and the task name
    // let data = event.target.value.split("=>");
    // console.log("Splitted data : ", data);
    // const groupName = data[0];
    // const taskName = data[1];
    // console.log("Current Group Name : ", groupName);
    // console.log("Current Task Name : ", taskName);
    // console.log("Current Selected Option : ", selectedOption);
    // const currentGroupKey=getKeyByValue(userGroupMap,groupName)
    // console.log('Current Group Key : ',currentGroupKey)
    // if (selectedOption === "UserGroup") {
    //   const currentGroupKey = getKeyByValue(userGroupMap, groupName);
    //   console.log("Current Group Key : ", currentGroupKey);
    //   let finalAssetToCalculateActivityTime = currentAssetData.find(
    //     (element) => {
    //       return (
    //         element.userGroupsList.includes(currentGroupKey) &&
    //         element.taskName === taskName
    //       );
    //     }
    //   );
    //   console.log(
    //     "Final found object for duration count : ",
    //     finalAssetToCalculateActivityTime
    //   );
    //   if (finalAssetToCalculateActivityTime) {
    //     console.log(
    //       "Final Asset Activity List : ",
    //       finalAssetToCalculateActivityTime
    //     );
    //     setCurrentAssetForSelectedTask(finalAssetToCalculateActivityTime);
    //   }
    //   let total_activity_duration = 0;
    //   finalAssetToCalculateActivityTime.activityList.forEach((item) => {
    //     total_activity_duration += item.duration;
    //   });
    //   console.log("Total Activity Duration : ", total_activity_duration);
    //   setCurrentTotalActivityDuration(total_activity_duration);
    // } else if (selectedOption === "Department") {
    //   console.log("Current Activity Duration call for Department ");
    //   console.log(
    //     "Current Group : ",
    //     groupName,
    //     " Current TaskName : ",
    //     taskName,
    //     "Current Asset Data : ",
    //     currentAssetData
    //   );
    // let finalAssetToCalculateActivityTime = currentAssetData.find(
    //   (element) => {
    //     return (
    //       element.userDeptsList.includes(groupName) &&
    //       element.taskName === taskName
    //     );
    //   }
    // );
    // console.log(
    //   "Final found object for duration count : ",
    //   finalAssetToCalculateActivityTime
    // );
    //   let total_activity_duration = 0;
    //   if (finalAssetToCalculateActivityTime) {
    //     console.log(
    //       "Final Asset Activity List : ",
    //       finalAssetToCalculateActivityTime
    //     );
    //     setCurrentAssetForSelectedTask(finalAssetToCalculateActivityTime);
    //   }
    //   finalAssetToCalculateActivityTime.activityList.forEach((item) => {
    //     total_activity_duration += item.duration;
    //   });
    //   console.log("Total Activity Duration : ", total_activity_duration);
    //   setCurrentTotalActivityDuration(total_activity_duration);
    // }
    setIsLoading(false);
  };

  // const fetchAllUserData = async () => {
  //   let allgroup_data = await getAllUserGroupsData();
  //   console.log("All User Group Data : ", allgroup_data);
  //   setAllGroupedUsersData(allgroup_data);
  // };

  // const skipWeekends = (startDate, duration) => {
  //   let adjustedEndDate = dayjs(startDate);
  //   let daysAdded = 0;
  
  //   while (daysAdded < duration) {
  //     const dayOfWeek = adjustedEndDate.day();
  
  //     // If it's Saturday (6) or Sunday (0), skip to Monday
  //     if (dayOfWeek === 6) {
  //       adjustedEndDate = adjustedEndDate.add(2, "day"); // Skip to Monday
  //     } else if (dayOfWeek === 0) {
  //       adjustedEndDate = adjustedEndDate.add(1, "day"); // Skip to Monday
  //     } else {
  //       // Only add minutes on weekdays
  //       adjustedEndDate = adjustedEndDate.add(1, "minute");
  //       daysAdded++;
  //     }
  //   }
  
  //   return adjustedEndDate;
  // };
  

  // const skipSundays = (startDate, duration) => {
  //   let adjustedEndDate = dayjs(startDate);
  //   let minutesAdded = 0;
  
  //   while (minutesAdded < duration) {
  //     const dayOfWeek = adjustedEndDate.day();
  
  //     if (dayOfWeek === 0) {
  //       // If it's Sunday, skip to Monday
  //       adjustedEndDate = adjustedEndDate.add(1, "day");
  //     } else {
  //       // Only add minutes on non-Sunday days
  //       adjustedEndDate = adjustedEndDate.add(1, "minute");
  //       minutesAdded++;
  //     }
  //   }
  
  //   return adjustedEndDate;
  // };
  

  useEffect(() => {
    console.log("UseEffect() called for JobDetailForModal");
    fetchDataForAssetGroup();
    // getAllApprover();
    fetchTagList(setTagList);
    // setFromdate(new Date())
    // fetchAllUserData();
  }, []);

  useEffect(() => {
    console.log("useEffect() for currentTotalActivityDuration called ");
    console.log("Current Duration : ", currentTotalActivityDuration);
  
    // Calculate the initial newDateTime
    // const initialDateTime = dayjs(fromdate).add(currentTotalActivityDuration, "minute");
    // console.log("Current calculated toDate Time :", initialDateTime);
    // let adjustedDateTime=null;
    // if(weekdays==="5")
    // {
    //   adjustedDateTime=skipWeekends(fromdate,currentTotalActivityDuration)
    // }
    // else if(weekdays==="6")
    // {
    //   adjustedDateTime= skipSundays(fromdate,currentTotalActivityDuration)
    // }
    // else{
    //   adjustedDateTime=initialDateTime
    // }
  
    // Function to adjust date based on weekdays
    // const adjustForWeekdays = (date, weekdays) => {
    //   let adjustedDate = dayjs(date);
  
    //   // Skip weekends based on the value of weekdays
    //   switch (weekdays) {
    //     case "5": // Skip Saturday and Sunday
    //       while (adjustedDate.day() === 6 || adjustedDate.day() === 0) { // 6 = Saturday, 0 = Sunday
    //         adjustedDate = adjustedDate.add(1, "day");
    //       }
    //       break;
    //     case "6": // Skip only Sunday
    //       while (adjustedDate.day() === 0) { // 0 = Sunday
    //         adjustedDate = adjustedDate.add(1, "day");
    //       }
    //       break;
    //     default:
    //       break; // No adjustment for other values
    //   }
  
    //   return adjustedDate;
    // };
  
    // Adjust newDateTime based on weekdays
    // const adjustedDateTime = adjustForWeekdays(initialDateTime, weekdays);
    const adjustedDateTime=adjustForWeekdays(fromdate,currentTotalActivityDuration,weekdays)
    console.log("Adjusted toDate Time :", adjustedDateTime);
    console.log("Adjusted ToDate in 12 hr",adjustedDateTime?.format('D MMM YY h:mm A'))
  
    // Update state
    setTodate(new Date(adjustedDateTime));
    setCopytoallperformer(false);
    // performerAndAssetReset(); // Uncomment if needed
    // setCurrentActivityDetailsObject([]); // Uncomment if needed
    // setUserEditedActivityDetails(false); // Uncomment if needed
  }, [currentTotalActivityDuration, setTodate, fromdate, weekdays,setWeekdays]);
  
  

  const renderSelectGroup = useMemo(() => {
    return (listitem) => {
      const items = listitem.groupList.map((item, index) => ({
        id: listitem.groupSubHeader + "=>" + item,
        value: item,
        header: listitem.groupSubHeader,
      }));

      return [
        <ListSubheader key={listitem.groupSubHeader}>
          {listitem.groupSubHeader}
        </ListSubheader>,
        ...items.map((item, index) => (
          <MenuItem key={item.id} value={item.id}>
            {item.value}
          </MenuItem>
        )),
      ];
    };
  }, []);

  const handleAssetChange = async (event) => {
    console.log("handleAssetChange() called => ", event.target.value);
    setIsLoading(true);
    setAssetGroup("");

    const selected_asset = event.target.value;
    let allAssetGroup_data = await getSelectedOptionTask(event.target.value); //This particular API is returning all assets so need to filter
    console.log("Asset Data from DB :  ", allAssetGroup_data);

    if (event?.target?.value?.toLowerCase() === "all") {
      setAssetDataFromDb(allAssetGroup_data);
    } else {
      let selectedAssetData = null;
      if (allAssetGroup_data) {
        selectedAssetData = allAssetGroup_data.filter(
          (element) => element.assetGroup === selected_asset
        );
        console.log("Final Selected AssetGroup Data : ", selectedAssetData);
        // console.log("Asset Data from DB :  ",assetGroup_data)
      }
      if (selectedAssetData) {
        setAssetDataFromDb(selectedAssetData);
        if (selectedAssetData.length === 0) {
          setSeverityText("No Task found !");
          setSeverityType("error");
          setSnackbarOpen(true);
        }
      }
    }
    setAssetGroup(event.target.value);
    // setSelectedOption(""); // * user  is changing the main asset Group so we need to reset the resources
    setTask("");
    setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities will change
    setUserEditedActivityDetails(false);
    setCopytoallperformer(false);

    setIsLoading(false);

    // if(assetGroup===''||selectedOption==='')
    // return;

    // try {
    //   const data = await  fetchSelectedAsset_FilterByTask(event.target.value, selectedOption);
    //   console.log("Current Dropdown data: ", data);
    //   setTaskDropdownList(data);
    // } catch (error) {
    //   console.error("Error fetching data:", error);
    // }
  };

  const performerReset = () =>
    //When the user is toggling the performer is getting reset because at any given time if the group is selected then performer dropdown is diabled and i don't want to show previous setvalues in diabled state
    {
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      console.log(
        "Copy Current Activity Details: ",
        copyCurrentActivityDetails
      );

      let resetList = copyCurrentActivityDetails.map((data) => {
        // Update the performer value to an empty string
        data.performer = "";
        //  data.assetName=''
        // data.assetId=''
        // data.assetname
        return data; // Return the modified data object
      });

      console.log("Reset Performer List: ", resetList);
      setCurrentActivityDetailsObject(resetList);
    };

  const performerAndAssetReset = () =>
    // The asset need to be reset because whether that particular asset is available for that user or not need to be validated
    {
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      console.log(
        "Copy Current Activity Details: ",
        copyCurrentActivityDetails
      );

      let resetList = copyCurrentActivityDetails.map((data) => {
        // Update the performer value to an empty string
        data.performer = "";
        data.assetName = "";
        data.assetId = "";
        return data; // Return the modified data object
      });

      console.log("Reset Performer List: ", resetList);
      setCurrentActivityDetailsObject(resetList);
    };

  const handleChange = (event) => {
    settoggleChecked(event.target.checked);
    performerAndAssetReset(); // The asset need to be reset too because the user might toggle this  and if a performer is not selected yet
    //performerAndAssetReset();
    // let copyCurrentActivityDetails = [...currentActivityDetailsObject];
    //   console.log("Copy Current Activity Details: ", copyCurrentActivityDetails);

    //   let resetPerformerList = copyCurrentActivityDetails.map((data) => {
    //       // Update the performer value to an empty string
    //       data.performer = '';
    //       return data;  // Return the modified data object
    //   });

    //   console.log("Reset Performer List: ", resetPerformerList);
    //   setCurrentActivityDetailsObject(resetPerformerList);
    console.log("Current AssetGroup Data : ", currentAssetData);
  };

  const handleFromDateChange = (newValue, setFromDate) => {
    console.log("handleFromDateChange() called => ", newValue);
    setIsLoading(true);
    const currentTime = dayjs();
    const selectedTime = dayjs(newValue);

    const currentYear = currentTime.year();
    const currentMonth = currentTime.month() + 1; //index starts from 0 for month count
    const currentDay = currentTime.date();
    const currentHour = currentTime.hour();
    const currentMinute = currentTime.minute();

    const selectedYear = selectedTime.year();
    const selectedMonth = selectedTime.month() + 1;
    const selectedDay = selectedTime.date();
    const selectedHour = selectedTime.hour();
    const selectedMinute = selectedTime.minute();

    console.log("Current Date and Time:");
    console.log(
      `Year: ${currentYear}, Month: ${currentMonth}, Day: ${currentDay}, Hour: ${currentHour}, Minute: ${currentMinute}`
    );

    console.log("Selected Date and Time:");
    console.log(
      `Year: ${selectedYear}, Month: ${selectedMonth}, Day: ${selectedDay}, Hour: ${selectedHour}, Minute: ${selectedMinute}`
    );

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
    //   console.log("Past Time selected !");
    //   setSeverityText("Past time cannot be selected");
    //   setSeverityType("error");
    //   setSnackbarOpen(true);
    //   setFromDate(dayjs());
    //   return;
    // }
    setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities time will change
    setUserEditedActivityDetails(false);
    setFromDate(newValue);
    if (toggleChecked) {
      performerReset();
    }
    setIsLoading(false);
  };

  const handleSnackBarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setSnackbarOpen(false);
  };

  return (
    <>
      <Grid container spacing={2}>
        {/* <Grid item xs={12}>
        <Typography>Your details</Typography>
      </Grid> */}

        <Grid item xs={12}>
          {/* <FormControl required fullWidth>
            <InputLabel id="demo-simple-select-required-label">
              Asset Group
            </InputLabel>
            <Select
              labelId="demo-simple-select-required-label"
              id="demo-simple-select-required"
              label="Asset Group"
              value={assetGroup}
              // onChange={(event) => setAssetGroup(event.target.value)}
              onChange={handleAssetChange}
              title="Asset Group"
              //   disabled={elem.disabled}
              required={true}
              // error={true}
              error={validationForJobDetailsForModal && assetGroup === ""}
            > */}
          {/* <MenuItem key={"All"} value={"All"}>
                {"All"}
              </MenuItem> */}
          {/* {assetGroupList.map((itm, index) => (
                <MenuItem key={index} value={itm}
                component={motion.div}
                whileHover={{ scale: 1.1, originX: 0 }}
                transition={{ type: "spring", stiffness: 300 }}
                >
                  {itm}
                </MenuItem>
              ))}
            </Select>
          </FormControl> */}

          <PrimeReactDropdown
            className="w-full"
            value={assetGroup}
            onChange={(e) => handleAssetChange(e)}
            placeholder="Asset Group"
            filter
            options={assetGroupList}
            invalid={validationForJobDetailsForModal && assetGroup === ""}
          />
        </Grid>
        {/* 
        <Grid item xs={12}>
          <FormControl required disabled={assetGroup === ""}>
            <FormLabel id="demo-controlled-radio-buttons-group">
              Filter Task By
            </FormLabel>
            <RadioGroup
              row
              aria-labelledby="demo-controlled-radio-buttons-group"
              name="controlled-radio-buttons-group"
              value={selectedOption}
              onChange={(event) => {
                handleSelectedOption(event, setSelectedOption);
                setTask("");
                //  setFromdate(dayjs())
                setCurrentTotalActivityDuration(0); //Resetting if the parent Filter By changes
              }}
            > */}
        {/* <FormControlLabel
                value="UserGroup"
                control={<Radio />}
                label="User Group"
              />
              <FormControlLabel
                value="Department"
                control={<Radio />}
                label="Department"
              /> */}
        {/* <FormControlLabel
              value="Individuals"
              control={<Radio />}
              label="Individuals"
            /> */}
        {/* </RadioGroup>
          </FormControl>
        </Grid> */}

        <Grid item xs={12}>
          {/* <FormControl
            fullWidth
            disabled={assetGroup === ""}
            error={validationForJobDetailsForModal && task === ""}
          >
            <InputLabel htmlFor="taskSelect">Task</InputLabel>
            <Select
              fullWidth
              value={task}
              onChange={handleTaskChange}
              //defaultValue=""
              required={true}
              label="Task"
            > */}
          {/* {taskDropdownList.length > 0 &&
                taskDropdownList?.map((list) => renderSelectGroup(list))} */}
          {/* {assetDataFromDb?.map((assetgroup, index) => (
                <MenuItem key={index} value={assetgroup?.taskName}
                component={motion.div}
                whileHover={{ scale: 1.1, originX: 0 }}
                transition={{ type: "spring", stiffness: 300 }}
                >
                  {assetgroup?.taskName}
                </MenuItem>
              ))} */}
          {/* {assetDataFromDb?.length === 0 && <LinearProgress />} */}

          {/* </Select>
          </FormControl> */}

          <PrimeReactDropdown
            className="w-full"
            value={task}
            onChange={(e) => handleTaskChange(e)}
            optionLabel="taskName"
            placeholder="Select Task"
            filter
            options={assetDataFromDb}
            disabled={assetGroup === ""}
            invalid={validationForJobDetailsForModal && task === ""}
          />
        </Grid>

        {/* <Grid item xs={12}> */}
        {/* <TextField
          fullWidth
          label="Assigned To : "
          value={name}
          onChange={(event) => setName(event.target.value)}
          // onBlur={() => onCellValueChange(col)}
          required={true}
        /> */}

        {/* <Typography
            variant="caption"
            gutterBottom
            sx={{
              fontSize: "15px",
              paddingBottom: "30px",
              paddingRight: "30px",
            }}
          >
            Assigned To :
          </Typography> */}
        {/* <FormControl disabled={assetGroup === ""}>
            <div style={{ display: "flex" }}>
              <div>{selectedOption}</div>
              <Switch
                checked={toggleChecked}
                onChange={handleChange}
                inputProps={{ "aria-label": "controlled" }}
              />
              <div>Individuals</div>
            </div>
          </FormControl>
        </Grid> */}
        <Grid item xs={12}>
          <TextField
            id="outlined-basic"
            label="JobName"
            variant="outlined"
            fullWidth
            disabled={assetGroup === ""}
            value={currentJobName}
            onChange={(e) => {
              setCurrentJobName(e.target.value);
            }}
            error={validationForJobDetailsForModal && currentJobName === ""}
          />
        </Grid>
        {/* <Grid item xs={12}>
        <FormControl required fullWidth>
          <InputLabel id="demo-simple-select-required-label">
            Approver
          </InputLabel>
          <Select
            // labelId="demo-simple-select-required-label"
            // id="demo-simple-select-required"
            // label="Approver"
            // value={approver}
            // onChange={(event) => setApprover(event.target.value)}
            // title="Approver"
            // //   disabled={elem.disabled}
            // required={true}
          >
            {approverList.map((itm, index) => (
              <MenuItem key={index} value={itm}>
                {itm}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid> */}

        <Grid item xs={12}>
          {/* <FormControl fullWidth disabled={task===''}
   
  >
    <InputLabel>Approver</InputLabel>
    <Select 
      value={approver} 
      label={'Approver'} 
      onChange={(event) => setApprover(event.target.value)}
      error={validationForJobDetailsForModal&&approver===''}
    >
      {approverList && approverList.length>0 && approverList.map((item, index) => (
         <MenuItem key={index} value={item.userValue}>
         <span style={{ fontWeight: "bold" }}>
           {item.userName}
         </span>
         {" " + item.userValue}
       </MenuItem>
      ))}
       {approverList && approverList.length===0 &&<LinearProgress/>} 
    </Select>
  </FormControl> */}

          <UsersDropdown
            usersDropdownList={approverList}
            selectedOption={approver}
            dropdownLabel={"Approver"}
            handleDropdownChange={(event) => setApprover(event.target.value)}
            error={validationForJobDetailsForModal && approver === ""}
            fullWidth={true}
            disabled={assetGroup === ""}
            // currentRow={row}
          />
        </Grid>

        <Grid item xs={12}>
          <FormControl disabled={assetGroup === ""} error={ 
              (weekdays === "5" && (dayjs(fromdate).day() === 6 || dayjs(fromdate).day() === 0)) || 
              (weekdays === "6" && dayjs(fromdate).day() === 0)
            }>
              <Tooltip sx={{cursor:"pointer"}} title="Specifies the days when the job will be performed" placement="top-start">
            <FormLabel id="demo-controlled-radio-buttons-group">
              Weekdays
            </FormLabel>
            </Tooltip>
            <RadioGroup
              row
              aria-labelledby="demo-controlled-radio-buttons-group"
              name="controlled-radio-buttons-group"
              value={weekdays}
              onChange={(event) =>{ 
                console.log("Weekdays Value Changed")
                setWeekdays(event.target.value)}}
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
              //   defaultValue={dayjs(elem.date) || null}

              label="From Date"
              value={fromdate}
              onChange={(newValue) =>
                handleFromDateChange(newValue, setFromdate)
              }
              // renderInput={(params) => <TextField {...params} />}
              //   disabled={!elem.editable || elem.disabled}
              disabled={task === ""}
              format="DD-MM-YYYY HH:mm"
              sx={{ width: "100%" }}
              minDate={dayjs()}
            ></MobileDateTimePicker>
          </LocalizationProvider> */}
          <Typography sx={{ fontWeight: 500 }}>Start Time :</Typography>
          <Calendar
            showIcon
            id="calendar-12h"
            dateFormat="dd/mm/yy"
            value={fromdate}
            onChange={(e) => handleFromDateChange(e.value, setFromdate)}
            showTime
            hourFormat="12"
            disabled={task === ""}
            minDate={new Date()}
            invalid={ 
              (weekdays === "5" && (dayjs(fromdate).day() === 6 || dayjs(fromdate).day() === 0)) || 
              (weekdays === "6" && dayjs(fromdate).day() === 0)
            }
            disabledDays={
              weekdays === "5" ? [0, 6] : 
              weekdays === "6" ? [0] : 
              []
            }
            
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
              <MobileDateTimePicker
                disabled
                //   defaultValue={dayjs(elem.date) || null}

                label="To Date"
                value={todate}
                // onChange={(newValue) => setTodate(newValue)}
                // renderInput={(params) => <TextField {...params} />}
                //   disabled={!elem.editable || elem.disabled}
                //openTo="mon"
                format="DD-MM-YYYY HH:mm"
                sx={{ width: "100%" }}
                minDate={dayjs()}
                // minTime={dayjs()}
              />
            </LocalizationProvider> */}
            <Typography sx={{ fontWeight: 500 }}>End Time</Typography>
            <Calendar
              showIcon
              id="calendar-12h"
              dateFormat="dd/mm/yy"
              value={todate}
              disabled
              showTime
              hourFormat="12"
            />
          </>
        </Grid>

        <Grid item xs={12}>
          <FormControl
            fullWidth
            error={validationForJobDetailsForModal && priority === ""}
          >
            <InputLabel id="demo-simple-select-required-label">
              Priority
            </InputLabel>
            <Select
            sx={{ color: priority.toLowerCase() === "critical" ? "#B80000" : priority.toLowerCase()==="normal"?"#610C9F":"#1B3C73" ,fontWeight:"bold"}}
              labelId="demo-simple-select-required-label"
              id="demo-simple-select-required"
              label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              title="Priority"
            >
              {priorityList.map((itm, index) => (
                <MenuItem
                  key={index}
                  value={itm}
                  component={motion.div}
                  // whileHover={{ scale: 1.1, originX: 0 }}
                  // transition={{ type: "spring", stiffness: 300 }}
                  style={{ color: itm.toLowerCase() === "critical" ? "#B80000" : itm.toLowerCase()==="normal"?"#610C9F":"#1B3C73" ,fontWeight:"bold"}} 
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
            value={tag}
            onChange={(event, newValue) => {
              if (newValue) {
                setTag(newValue);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="TAG( Group Id )"
                // error={validationForJobDetailsForModal&&tag===''}
                value={tag}
                onChange={(event) => {
                  console.log(event.target.value);
                  setTag(event.target.value);
                }}
              />
            )}
          />
        </Grid>
        {/* {tag} */}
      </Grid>
      {/* <Snackbar
      open={snackbarOpen}
     autoHideDuration={6000}
     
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
    </>
  );
};

export default memo(JobDetailForModal);
