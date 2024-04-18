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
  Typography,
} from "@mui/material";
import { getAssetGroupsList } from "../Logbook Asset/LogbookAssetApi";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { fetchAllApprovers, fetchAllUsers, getAllAssetGroups, getAllGroupId, getAllUserGroupsData, getSelectedOptionTask } from "./JobAssignAPI";
import { List } from "@mui/icons-material";
import ListSubheader from '@mui/material/ListSubheader';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import {Snackbar,Alert}  from "@mui/material";
import MuiAlert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import { memo } from "react";
import { useMemo } from "react";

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
const getGroupedDropdown_By_UserGroups=(assetGroup_data,allgroup_data,setUserGroupMap)=>
{
  console.log('inside getGroupedDropdown_By_UserGroups() called',assetGroup_data)
  console.log('All UserGroup Data : ',allgroup_data)
  let final_groupMap=new Map();
  let final_userGroups=new Set();
  assetGroup_data.map((element)=>element.userGroupsList.filter(item=>item.length>0).forEach((group)=>final_userGroups.add(group)))
  allgroup_data.forEach((element)=>final_groupMap.set(element.groupId,element.groupName))
  console.log("UserGroup Map : ",final_groupMap)
  console.log("UserGroup List : ",final_userGroups)
  let finalUserGroupList = [];
  for (const data of final_userGroups) {
    //console.log(data)
    let groupList = [];
    assetGroup_data.forEach((element) => {
      if (element.userGroupsList.includes(data)) {
        groupList.push(element.taskName);
      }
    });
    if(groupList.length>0)
    {
    let current_groupList = {
      groupSubHeader: final_groupMap.get(data),
      groupList: groupList,
    };
    finalUserGroupList.push(current_groupList);
  }
  }
  console.log("Final UserGroup List : ",finalUserGroupList)
  setUserGroupMap(final_groupMap)
  return finalUserGroupList;

  
}



const getGroupedDropdown_By_Department=(assetGroup_data)=>
{
console.log('inside getGroupedDropdown_By_Department() =>',assetGroup_data)
let departements=new Set();
assetGroup_data.map((element)=>element.userDeptsList.filter(item=>item.length>0).forEach((dept)=>departements.add(dept)))
let finalDeptList = [];
for (const data of departements) {
  //console.log(data)
  let groupList = [];
  assetGroup_data.forEach((element) => {
    if (element.userDeptsList.includes(data)) {
      groupList.push(element.taskName);
    }
  });
  if(groupList.length>0)
  {
  let current_groupList = {
    groupSubHeader: data,
    groupList: groupList,
  };
  finalDeptList.push(current_groupList);
}
}
console.log("Final Department List : ",finalDeptList)
  return finalDeptList;
}

async function fetchSelectedAsset_FilterByTask(selected_asset,selected_filterBy,setCurrentAssetData,setUserGroupMap)
{
  console.log("fetchSelectedAsset_FilterByTask() : ",selected_asset," Selected Type : ",selected_filterBy)
let assetGroup_data=await  getSelectedOptionTask(selected_asset);
console.log("Asset Group Data : ",assetGroup_data)
//Here i am getting the array which consists of all the data related to the selected Asset 
if(assetGroup_data)
{
setCurrentAssetData(assetGroup_data)
}


if(selected_filterBy==='UserGroup')
{
let allgroup_data= await getAllUserGroupsData();
console.log("All User Group Data : ",allgroup_data);
//setUserGroupMap(allgroup_data)
const user_group_dropdown= getGroupedDropdown_By_UserGroups(assetGroup_data,allgroup_data,setUserGroupMap);
console.log("User Group Dropdown : ",user_group_dropdown)
return user_group_dropdown;
}

else{
  const department_dropdown= getGroupedDropdown_By_Department(assetGroup_data);
  console.log("Department Dropdown : ",department_dropdown)
  return department_dropdown;
}
}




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
  setCurrentAssetForSelectedTask
}) => {
  // const [assetGroup, setAssetGroup] = useState("");
  // // const [assetGroupList, setAssetGroupList] = useState(["a", "b", "c"]);
  // const [assetGroupList, setAssetGroupList] = useState([]);
  // const [selectedOption, setSelectedOption] = useState("");
  // const [task, setTask] = useState("");
  // const [taskList, setTaskList] = useState(["a", "b", "c"]);
  // const [name, setName] = useState("");
  // const [approver, setApprover] = useState("");
  // const [approverList, setApproverList] = useState(["a", "b", "c"]);
  // const [weekdays, setWeekdays] = useState("6");
  // const [fromdate, setFromdate] = useState(dayjs("2024-04-17T15:30"));
  // const [todate, setTodate] = useState(dayjs("2024-04-19T15:30"));
  // const [priority, setPriority] = useState("");
  // const [priorityList, setPriorityList] = useState([
  //   "Critical",
  //   "Normal",
  //   "Low",
  // ]);
  // const [tag, setTag] = useState("");

  // const handleReset = () => {
  //   setAssetGroup("");
  //   setAssetGroupList(["a", "b", "c"]);
  //   setSelectedOption("");
  //   setTask("");
  //   setTaskList(["a", "b", "c"]);
  //   setName("");
  //   setApprover("");
  //   setApproverList(["a", "b", "c"]);
  //   setWeekdays("6");
  //   setFromdate(dayjs("2024-04-17T15:30"));
  //   setTodate(dayjs("2024-04-19T15:30"));
  //   setPriority("");
  //   setPriorityList("");
  //   setTag("");
  // };

  /******************************************* Declaration ******************************************/
  // const [taskDropdownList,setTaskDropdownList]=useState([])
  // const [toggleChecked, settoggleChecked] = React.useState(false);
  // const [currentAssetData,setCurrentAssetData]=useState([])
  // const [severityText,setSeverityText]=useState("")
  // const [severityType,setSeverityType]=useState("info")
  // const [snackbarOpen,setSnackbarOpen]=useState(false)
  // const [userGroupMap,setUserGroupMap]=useState({})
  // const [currentJobName,setCurrentJobName]=useState('')
  // const [currentTotalActivityDuration,setCurrentTotalActivityDuration]=useState(0);
  // const [tagList,setTagList]=useState([])


  async function fetchDataForAssetGroup() {
    let assetGroupData = await getAllAssetGroups();
    console.log("Asset Group from API : ", assetGroupData);
    if (assetGroupData) {
      assetGroupData = assetGroupData.map((item, index) => {
        return item.groupName;
      });
    }

    if (assetGroupData) {
      setAssetGroupList(assetGroupData);
    }
  }

  async function fetchTagList()
  {
    console.log('fetchTagList() called')
    let groupList = await getAllGroupId();
    console.log(" GroupId from API : ", groupList);
    if(groupList)
    {
       setTagList(groupList)
    }

  }

  async function getAllApprover() {
    console.log('getAllApprover()')
    let userList = await fetchAllUsers();
    console.log("User List from API : ", userList);
  
   
    if (userList) {
      let approverList=[];
      userList.forEach(user=>{if(
        user.allotedPages.includes("JobReviewer"))
        approverList.push(user.userId
          )})
     
      setApproverList(approverList);
    }
  }


  const handleSelectedOption = async (event, setSelectedOption) => {
    console.log('handleSelectedOption() called => ', event.target.value);
    setSelectedOption(event.target.value);
    console.log("Current Asset Group: ", assetGroup);
  
    try {
      const data = await fetchSelectedAsset_FilterByTask(assetGroup, event.target.value,setCurrentAssetData,setUserGroupMap);
      console.log("Current Dropdown data: ", data);
      setTaskDropdownList(data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const getKeyByValue=((map, valueToFind)=> {
    for (const [key, value] of map.entries()) {
      if (value === valueToFind) {
        return key;
      }
    }
    return null;
})
  const handleTaskChange = (event) => {
    //event.stopPropagation();
    console.log('handleTaskChange : ',event)
    console.log('Selected value:', event.target.value);
    setTask(event.target.value);

    console.log("Current Asset Group : ",currentAssetData)
    console.log("Current User Group Map : ",userGroupMap)
    //The first step would be to capture the asset form currentAssetData List with respect to the group and the task name 
    let data=event.target.value.split("=>");
    console.log("Splitted data : ",data)
    const groupName=data[0]
    const taskName=data[1]
    console.log('Current Group Name : ',groupName)
    console.log('Current Task Name : ',taskName)
    console.log('Current Selected Option : ',selectedOption)
    // const currentGroupKey=getKeyByValue(userGroupMap,groupName)
    // console.log('Current Group Key : ',currentGroupKey)
    if(selectedOption==='UserGroup')
    {
      const currentGroupKey=getKeyByValue(userGroupMap,groupName)
      console.log('Current Group Key : ',currentGroupKey)
    let finalAssetToCalculateActivityTime=currentAssetData.find((element)=>
  {
     return element.userGroupsList.includes(currentGroupKey)&& element.taskName===taskName
     
  })
  console.log("Final found object for duration count : ",finalAssetToCalculateActivityTime)
  if(finalAssetToCalculateActivityTime)
  {
    console.log('Final Asset Activity List : ',finalAssetToCalculateActivityTime)
    setCurrentAssetForSelectedTask(finalAssetToCalculateActivityTime)
  }
  let total_activity_duration=0;
  finalAssetToCalculateActivityTime.activityList.forEach((item)=>
{
  total_activity_duration+=item.duration;

})
console.log("Total Activity Duration : ",total_activity_duration)
setCurrentTotalActivityDuration(total_activity_duration)
}
else if(selectedOption==='Department')
{
  console.log('Current Activity Duration call for Department ')
  let finalAssetToCalculateActivityTime=currentAssetData.find((element)=>
  {
     return element.userDeptsList.includes(groupName)&& element.taskName===taskName
     
  })
  console.log("Final found object for duration count : ",finalAssetToCalculateActivityTime)
  let total_activity_duration=0;
  if(finalAssetToCalculateActivityTime)
  {
    console.log('Final Asset Activity List : ',finalAssetToCalculateActivityTime)
    setCurrentAssetForSelectedTask(finalAssetToCalculateActivityTime)
  }
  finalAssetToCalculateActivityTime.activityList.forEach((item)=>
{
  total_activity_duration+=item.duration;

})
console.log("Total Activity Duration : ",total_activity_duration)
setCurrentTotalActivityDuration(total_activity_duration)

}

    //let currentAssetActivityData=currentAssetData.find(())




  };
  
  
  useEffect(() => {
    console.log("UseEffect() called for JobDetailForModal");
    fetchDataForAssetGroup();
    getAllApprover();
    fetchTagList(setTagList);
  }, []);

  useEffect(()=>
{
  console.log('useEffect() for currentTotalActivityDuration called ')
  console.log('Current Duration : ',currentTotalActivityDuration)
  const newDateTime = dayjs(fromdate).add(currentTotalActivityDuration, 'minute')
  console.log('Current calculated toDate Time :',newDateTime)
  setTodate(newDateTime)

},[currentTotalActivityDuration,setTodate,fromdate,setFromdate])
  

const renderSelectGroup = useMemo(() => {
  return listitem => {
    const items = listitem.groupList.map((item, index) => ({
      id: listitem.groupSubHeader + "=>" + item,
      value: item,
      header: listitem.groupSubHeader
    }));

    return [
      <ListSubheader key={listitem.groupSubHeader}>{listitem.groupSubHeader}</ListSubheader>,
      ...items.map((item, index) => (
        <MenuItem key={item.id} value={item.id}>
          {item.value}
        </MenuItem>
      ))
    ];
  };
}, []);

  const handleAssetChange=async(event)=>
  {
    console.log('handleAssetChange() called => ',event.target.value)
    setAssetGroup(event.target.value)
    setSelectedOption('')//user  is changing the main asset Group so we need to reset the resources
    setTask('')
    if(assetGroup===''||selectedOption==='')
    return;
   
    // try {
    //   const data = await  fetchSelectedAsset_FilterByTask(event.target.value, selectedOption);
    //   console.log("Current Dropdown data: ", data);
    //   setTaskDropdownList(data);
    // } catch (error) {
    //   console.error("Error fetching data:", error);
    // }
  }

 

  const handleChange = (event) => {
    settoggleChecked(event.target.checked);
    console.log('Current AssetGroup Data : ',currentAssetData)
  };

  const handleFromDateChange = (newValue, setFromDate) => {
    console.log("handleFromDateChange() called => ", newValue);
    const currentTime = dayjs();
    const selectedTime = dayjs(newValue);
  
    const currentYear = currentTime.year();
    const currentMonth = currentTime.month();
    const currentDay = currentTime.date();
    const currentHour = currentTime.hour();
    const currentMinute = currentTime.minute();
  
    const selectedYear = selectedTime.year();
    const selectedMonth = selectedTime.month();
    const selectedDay = selectedTime.date();
    const selectedHour = selectedTime.hour();
    const selectedMinute = selectedTime.minute();
  
    if (
      selectedYear < currentYear ||
      (selectedYear === currentYear &&
        (selectedMonth < currentMonth ||
          (selectedMonth === currentMonth &&
            (selectedDay < currentDay ||
              (selectedDay === currentDay &&
                (selectedHour < currentHour ||
                  (selectedHour === currentHour && selectedMinute < currentMinute)))))))
    ) {
      console.log("Past Time selected !");
      setSeverityText('Past time cannot be selected');
      setSeverityType('error');
      setSnackbarOpen(true);
      setFromDate(dayjs());
      return;
    }
  
    setFromDate(newValue);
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
      <Grid item xs={12}>
        <Typography>Your details</Typography>
      </Grid>

      <Grid item xs={12}>
        <FormControl required fullWidth>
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
          >
            {assetGroupList.map((itm, index) => (
              <MenuItem key={index} value={itm}>
                {itm}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <FormControl required disabled={assetGroup === ""}>
          <FormLabel id="demo-controlled-radio-buttons-group">
            Filter By
          </FormLabel>
          <RadioGroup
            row
            aria-labelledby="demo-controlled-radio-buttons-group"
            name="controlled-radio-buttons-group"
            value={selectedOption}
            onChange={(event) =>{
               handleSelectedOption(event, setSelectedOption)
               setTask('')
              //  setFromdate(dayjs())
               setCurrentTotalActivityDuration(0)//Resetting if the parent Filter By changes

              }
            }
          >
            <FormControlLabel
              value="UserGroup"
              control={<Radio />}
              label="User Group"
            />
            <FormControlLabel
              value="Department"
              control={<Radio />}
              label="Department"
            />
            {/* <FormControlLabel
              value="Individuals"
              control={<Radio />}
              label="Individuals"
            /> */}
          </RadioGroup>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        {/* <FormControl required fullWidth>
          <InputLabel id="demo-simple-select-required-label">Task</InputLabel>
          <Select
            labelId="demo-simple-select-required-label"
            id="demo-simple-select-required"
            label="Task"
            value={task}
            onChange={(event) => setTask(event.target.value)}
            title="Task"
            //   disabled={elem.disabled}
            required={true}
          >
            {taskList.map((itm, index) => (
              <MenuItem key={index} value={itm}>
                {itm}
              </MenuItem>
            ))}
          </Select>
        </FormControl> */}

        {/* <FormControl sx={{ m: 1, minWidth: 120, flex: 1 }}>
          <div>
            <Select
              id="grouped-select"
              label="Task"
              value={task}
              onChange={handleTaskChange}
            >
              {taskDropdownList &&
                taskDropdownList.map((item, index) => (
                  <div key={index}>
                    {item.groupSubHeader && (
                      <ListSubheader>{item.groupSubHeader}</ListSubheader>
                    )}
                    {item.groupSubHeader &&
                      item.groupList.map((listitem) => (
                        <MenuItem
                          key={listitem + item.groupSubHeader}
                          value={listitem}
                        >
                          {listitem}
                        </MenuItem>
                      ))}
                  </div>
                ))}
            </Select>
          </div>
        </FormControl> */}


<FormControl fullWidth disabled={selectedOption === ""}>
        <InputLabel htmlFor="taskSelect">Task</InputLabel>
        <Select
          fullWidth
          value={task}
              onChange={handleTaskChange}
          //defaultValue=""
          required={true}
          label="Task"
        >
          {taskDropdownList?.map(list => renderSelectGroup(list))}
        </Select>
      </FormControl>
      </Grid>

      <Grid item xs={12} >
        {/* <TextField
          fullWidth
          label="Assigned To : "
          value={name}
          onChange={(event) => setName(event.target.value)}
          // onBlur={() => onCellValueChange(col)}
          required={true}
        /> */}
      
         <Typography  variant="caption" gutterBottom sx={{fontSize:'15px',paddingBottom:'30px',paddingRight:'30px'}}>
         Assigned To : 
      </Typography>
      <FormControl disabled={task === ""}>
        <div style={{display:'flex'}}>
        <div>{selectedOption}</div>
         <Switch
         
      checked={toggleChecked}
      onChange={handleChange}
      inputProps={{ 'aria-label': 'controlled' }}
    />
    <div>Individuals</div>
    </div>
    
    </FormControl>

      </Grid>
<Grid item xs={12} >
<TextField id="outlined-basic" label="JobName" variant="outlined" fullWidth disabled={task===''}
value={currentJobName}
onChange={(e)=>{setCurrentJobName(e.target.value)}}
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
  <FormControl fullWidth disabled={task===''}>
    <InputLabel>Approver</InputLabel>
    <Select 
      value={approver} 
      label={'Approver'} 
      onChange={(event) => setApprover(event.target.value)}
    >
      {approverList && approverList.map((item, index) => (
        <MenuItem key={index} value={item}>
          {item}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Grid>


      <Grid item xs={12}>
        <FormControl disabled={task===''}>
          <FormLabel id="demo-controlled-radio-buttons-group">
            Weekdays
          </FormLabel>
          <RadioGroup
            row
            aria-labelledby="demo-controlled-radio-buttons-group"
            name="controlled-radio-buttons-group"
            value={weekdays}
            onChange={(event) => setWeekdays(event.target.value)}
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

      <Grid item xs={6}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateTimePicker
            //   defaultValue={dayjs(elem.date) || null}
            label="From Date"
            value={fromdate}
            onChange={(newValue) => handleFromDateChange(newValue,setFromdate)}
            // renderInput={(params) => <TextField {...params} />}
            //   disabled={!elem.editable || elem.disabled}
            disabled={task===''}
            
            format="DD-MM-YYYY HH:mm"
            sx={{ width: "100%" }}
            minDate={dayjs()}
          />
        </LocalizationProvider>
      </Grid>

      <Grid item xs={6}>
        <>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker disabled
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
          </LocalizationProvider>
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
            value={priority}
            //defaultValue={priority || "Critical"}
            onChange={(event) => setPriority(event.target.value)}
            title="Asset Group"
            //   disabled={elem.disabled}
          >
            {priorityList.map((itm, index) => (
              <MenuItem key={index} value={itm}>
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
        renderInput={(params) => <TextField {...params} label="TAG" value={tag}
        onChange={(event) => {
          console.log(event.target.value)
          setTag(event.target.value)}} />}
      />
      </Grid>
      {/* {tag} */}
    </Grid>
     <Snackbar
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
   </Snackbar>
   </>
  );
};

export default memo(JobDetailForModal);
