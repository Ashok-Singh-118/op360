import {
  FormControl,
  FormControlLabel,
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
  useMediaQuery,
  useTheme
} from "@mui/material";
import React, { useEffect } from "react";

import Autocomplete from "@mui/material/Autocomplete";
import ListSubheader from "@mui/material/ListSubheader";
import dayjs from "dayjs";
import { motion } from "framer-motion";
import { Calendar } from "primereact/calendar";
import { Dropdown, Dropdown as PrimeReactDropdown } from "primereact/dropdown";
import { memo, useMemo } from "react";
import UsersDropdown from "../components/shared/UsersDropdown/UsersDropdown.component";
import {
  getAllAssetGroups
} from "../Logbook Asset/LogbookAssetApi";
import { getSelectedOptionTask } from "../userhome/UserGroupAPI";
import { adjustForWeekdays, calculateTotalDuration } from "./helper";
import { getAllGroupId } from "./JobAssignAPI";
import UserValueTemplate from "./UserValueTemplate";




//*The function  which will be finally returned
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
  // currentAssetData,
  // setCurrentAssetData,
  // severityText,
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
  // setTaskDropdownList,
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
  
  // Getting the theme object for styling from Material-UI
  const theme = useTheme();
  // Checking if the screen size is mobile based on theme breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

/**
 * Fetches the asset groups from the API and sets the assetGroupList state
 * to the fetched data. The data is first mapped to only include the groupName
 * property of each object. The "All" option is also added to the beginning of
 * the array.
 */
  async function fetchDataForAssetGroup() {
    let assetGroupData = await getAllAssetGroups();//* get all asset groups data
// console.log("Asset Group from API : ", assetGroupData);
    if (assetGroupData) {
      assetGroupData = assetGroupData.map((item, index) => {
        return item.groupName;
      });
    }

    if (assetGroupData) {
      assetGroupData.unshift("All");//* Adding 'All' indicates all task related to all AssetGroups

      setAssetGroupList(assetGroupData);
    }
  }

/**
 * Fetches a list of group IDs from the API and sets the tagList state 
 * with the fetched data. 
 */
  async function fetchTagList() {
// console.log("fetchTagList() called");
    let groupList = await getAllGroupId();
// console.log(" GroupId from API : ", groupList);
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

 
  /**
   * Handles the change event of the task dropdown in the job assign modal. Sets the currentActivityDetailsObject state
   * to an empty array, sets the userEditedActivityDetails state to false, sets the copytoallperformer state to false, and
   * sets the task state to the selected value. If the selected value does not match any task in the assetDataFromDb list,
   * logs an error message to the console. If the selected value matches a task in the assetDataFromDb list, sets the currentAssetForSelectedTask
   * state to the matching object, calculates the total activity duration of the activityList in the matching object using the
   * calculateTotalDuration helper function, and sets the currentTotalActivityDuration state to the calculated total activity duration.
   */
  const handleTaskChange = (event) => {
    //event.stopPropagation();
// console.log("handleTaskChange : ", event);
    // if(!event?.value?.taskName)
    //   return;
    // console.log("Selected value:", event.target.value);
// console.log("Selected value:", event.value);
    const currentTask = event.target.value?.taskName;

    // console.log('Current TaskName  event.value: ',event.value)
    // console.log('Current TaskName  event.target.value: ',event.target.value)

    setIsLoading(true);

    setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities will change
    setUserEditedActivityDetails(false);// indicates the user has edited or altered the activity Details step, to keep track of changes
    setCopytoallperformer(false); //resetting the copytoallperformer


// console.log("Current Asset Data : ", assetDataFromDb);
    const foundTask = assetDataFromDb?.find(//* finds the task with the currentTask name
      (assets) => assets?.taskName === currentTask
    );
    if (foundTask) {
// console.log("Current Asset Data : ", currentAssetData);
      setCurrentAssetForSelectedTask(foundTask);//* this indicates the selected Task related to an AssetGroup and if there is no AssetGroup then select 'All' to get Task having no assetGroups 

      const total_activity_duration=calculateTotalDuration(foundTask.activityList);//* calculate the totalActivity Duration for the given task
      setCurrentTotalActivityDuration(total_activity_duration);
// console.log("Current Task  : ",event.target.value );
       //* setting the task object
      setTask(event.target.value);
    } else {
      console.error("Task not Found !");
    }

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
// console.log("UseEffect() called for JobDetailForModal");
    fetchDataForAssetGroup();
    // getAllApprover();
    fetchTagList(setTagList);
    // setFromdate(new Date())
    // fetchAllUserData();
  }, []);

  useEffect(() => {
    const adjustedDateTime=adjustForWeekdays(fromdate,currentTotalActivityDuration,weekdays)
  
    // Update state
    setTodate(new Date(adjustedDateTime));
    setCopytoallperformer(false);
    // performerAndAssetReset(); // Uncomment if needed
    // setCurrentActivityDetailsObject([]); // Uncomment if needed
    // setUserEditedActivityDetails(false); // Uncomment if needed
  }, [currentTotalActivityDuration, setTodate, fromdate, weekdays,setWeekdays]);
  
  

/**
 * Asynchronously handles the change event of the asset dropdown in the job assign modal. 
 * Sets the isLoading state to true, resets the assetGroup and task states, fetches data for the selected asset, 
 * filters the asset data based on the selected asset, updates the assetDataFromDb state accordingly, and 
 * resets other relevant states. Displays an error message if no task is found for the selected asset. 
 * Finally, sets the assetGroup state to the selected asset and performs necessary state updates.
 */
  const handleAssetChange = async (event) => {
// console.log("handleAssetChange() called => ", event.target.value);
//* the main assetGroup is getting changed hence the task will reset too
    setIsLoading(true);//indication that data is getting fetched from db

    setAssetGroup("");
    setTask({});
    setCurrentTotalActivityDuration(0)


   

    const selected_asset = event.target.value;
    let allAssetGroup_data = await getSelectedOptionTask(event.target.value); //*This particular API is returning all assets so need to filter
// console.log("Asset Data from DB :  ", allAssetGroup_data);

    if (event?.target?.value?.toLowerCase() === "all") {//* if all is selected then all the assets will be shown
      setAssetDataFromDb(allAssetGroup_data);
    } else {
      let selectedAssetData = null;
      if (allAssetGroup_data) {//* all the Task belonging to the same assetGroup is getting filtered here
        selectedAssetData = allAssetGroup_data.filter(
          (element) => element.assetGroup === selected_asset
        );
// console.log("Final Selected AssetGroup Data : ", selectedAssetData);
        // console.log("Asset Data from DB :  ",assetGroup_data)
      }
      if (selectedAssetData) {
        setAssetDataFromDb(selectedAssetData);
        if (selectedAssetData.length === 0) {//* if for a selected asset Group no Task is found then an error is shown showing No Task found for the selected AssetGroup
          setSeverityText("No Task found !");
          setSeverityType("error");
          setSnackbarOpen(true);
        }
      }
    }
    
    setAssetGroup(event.target.value);//*set the current selected Asset
    
    setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities will change
    setUserEditedActivityDetails(false); //indicates the user is now going to give a new set of data
    // setCopytoallperformer(false); //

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

/**
 * Resets the performer information in the current activity details.
 * This function is typically invoked when the user toggles an option that
 * disables the performer dropdown, ensuring that no previous values are retained
 * in the disabled state. It updates each activity detail object by setting the
 * performer field to an empty string, and then updates the state with the modified list.
 */

  const performerReset = () =>
    //When the user is toggling the performer is getting reset because at any given time if the group is selected then performer dropdown is diabled and i don't want to show previous setvalues in diabled state
    {
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      // console.log(
      //   "Copy Current Activity Details: ",
      //   copyCurrentActivityDetails
      // );

      let resetList = copyCurrentActivityDetails.map((data) => {//* resetting all the performers to all the activities to ""
        // Update the performer value to an empty string
        data.performer = "";
        //  data.assetName=''
        // data.assetId=''
        // data.assetname
        return data; // Return the modified data object
      });

// console.log("Reset Performer List: ", resetList);
      setCurrentActivityDetailsObject(resetList);
    };

/**
 * Resets both the performer and asset information in the current activity details.
 * This function is typically invoked to ensure that any previously set performer 
 * and asset values are cleared, which is necessary when validating asset availability
 * for the user. It updates each activity detail object by setting the performer, 
 * assetName, and assetId fields to empty strings, and then updates the state with 
 * the modified list.
 */
  const performerAndAssetReset = () =>
    // The asset need to be reset because whether that particular asset is available for that user or not need to be validated
    {
      let copyCurrentActivityDetails = [...currentActivityDetailsObject];
      // console.log(
      //   "Copy Current Activity Details: ",
      //   copyCurrentActivityDetails
      // );

      let resetList = copyCurrentActivityDetails.map((data) => {//resetting both performer and asset
        // Update the performer value to an empty string
        data.performer = "";
        data.assetName = "";
        data.assetId = "";
        return data; // Return the modified data object
      });

// console.log("Reset Performer List: ", resetList);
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
// console.log("Current AssetGroup Data : ", currentAssetData);
  };

/**
 * Handles the change event of the from date in the job assign modal. Sets the isLoading state to true,
 * validates if the selected time is in the past, and if so, displays an error message and resets the from date
 * to the current datetime. Finally, sets the from date state to the selected value, resets the activity details
 * if the user has previously selected a task, and sets the userEditedActivityDetails state to false.
 * @param {Date} newValue The newly selected date and time
 * @param {function} setFromDate The function to set the from date state
 */
  const handleFromDateChange = (newValue, setFromDate) => {
// console.log("handleFromDateChange() called => ", newValue);
    setIsLoading(true);
    // const currentTime = dayjs();
    // const selectedTime = dayjs(newValue);

    // const currentYear = currentTime.year();
    // const currentMonth = currentTime.month() + 1; //index starts from 0 for month count
    // const currentDay = currentTime.date();
    // const currentHour = currentTime.hour();
    // const currentMinute = currentTime.minute();

    // const selectedYear = selectedTime.year();
    // const selectedMonth = selectedTime.month() + 1;
    // const selectedDay = selectedTime.date();
    // const selectedHour = selectedTime.hour();
    // const selectedMinute = selectedTime.minute();

// console.log("Current Date and Time:");
//     console.log(
//       `Year: ${currentYear}, Month: ${currentMonth}, Day: ${currentDay}, Hour: ${currentHour}, Minute: ${currentMinute}`
//     );

// // console.log("Selected Date and Time:");
//     console.log(
//       `Year: ${selectedYear}, Month: ${selectedMonth}, Day: ${selectedDay}, Hour: ${selectedHour}, Minute: ${selectedMinute}`
//     );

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
    // setCurrentActivityDetailsObject([]); // If the user is changing the task then related activities time will change
    // setUserEditedActivityDetails(false);
    setFromDate(newValue);
    // if (toggleChecked) {
    //   performerReset();
    // }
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

        <Grid item xs={12} >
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


{/* Selection of Asset Group */}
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
        {/* Selection of Task */}
          <PrimeReactDropdown
            className="w-full"
            value={task}
            onChange={(e) => handleTaskChange(e)}
            optionLabel="taskName"
            placeholder="Select Task"
            filter
            options={assetDataFromDb}
            disabled={assetGroup === ""}
            invalid={validationForJobDetailsForModal && Object.keys(task).length===0}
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

        {/* Job Name field */}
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


{/* The list of Job Approvers */}
          {/* <UsersDropdown
            usersDropdownList={approverList}
            selectedOption={approver}
            dropdownLabel={"Approver"}
            handleDropdownChange={(event) => setApprover(event.target.value)}
            error={validationForJobDetailsForModal && approver === ""}
            fullWidth={true}
            disabled={assetGroup === ""}
            // currentRow={row}
          /> */}

<Dropdown
                  options={approverList}
                  value={approver}
                  onChange={(event) => setApprover(event.target.value)
                  }
                  optionValue='userID'
                  placeholder="Select Approver"
                  // invalid={validationForActivityDetails && row.approver === ""}
                  disabled={assetGroup === ""}
                   className="w-full"
                   invalid={validationForJobDetailsForModal && approver === ""}
                  // style={{
                  //   // height: "30px",
                  //   width: isMobile ? "6rem" : "10rem",
                  // }}
                  // disabled={booleanSelfApproved}
                  itemTemplate={(option) => (
                    <div>
                      <span style={{ fontWeight: "bold" }}>
                        {option.userName}
                      </span>
                      {isMobile?"":<span>
                      {"( " + option.userID + " )"}
                      </span>}
                    </div>
                  )}
                  valueTemplate={(option) =>
                    // option ? (
                    //   <div className="flex align-items-center">
                    //     <span style={{ fontWeight: "bold" }}>
                    //       {option.userName}
                    //     </span>
                    //     {isMobile?"":<span>
                    //   {"( " + option.userID + " )"}
                    //   </span>}
                    //   </div>
                    // ) : (
                    //   <span>Select Approver</span> // Display when no option is selected
                    <UserValueTemplate
                    option={option}
                    defaultValue={"Approver"}
                    statusVisible={false}
                    />
                  }
                  optionLabel="userName"
                  filter
                  // optionLabel={"userName"}
                  clearIcon
                  />

        </Grid>
{/* Weekday Selection */}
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
// console.log("Weekdays Value Changed")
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
          xs={12} sm={12}
          md={6} lg={6}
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
          <Typography sx={{ fontWeight: 500 }}>Start Time</Typography>
          {/* From Date Selection */}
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
          xs={12} sm={12}
          md={6} lg={6}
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
            {/* To Date Selection */}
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
            {/* Priority Selection */}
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
          {/* Tag selection i.e GroupId selection optional field */}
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
// console.log(event.target.value);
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
