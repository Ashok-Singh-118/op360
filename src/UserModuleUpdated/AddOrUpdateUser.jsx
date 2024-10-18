import * as React from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { ToggleButton } from "primereact/togglebutton";
import {
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  Icon,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Button as PrimeReactButton } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { ListBox } from "primereact/listbox";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelIcon from "@mui/icons-material/Cancel";
import { useEffect } from "react";
import DeleteIcon from '@mui/icons-material/Delete';
import { getAllDepartments } from "../Logbook Asset/LogbookAssetApi";
import dayjs from "dayjs";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { useLocation, useNavigate } from "react-router-dom";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import MergeIcon from "@mui/icons-material/Merge";
import SaveIcon from "@mui/icons-material/Save";
import HomeIcon from "@mui/icons-material/Home";
import ReplayIcon from "@mui/icons-material/Replay";
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import CustomDialog from "../components/shared/confirmationDialog/dialog.component";
import { ProgressBar } from "primereact/progressbar";
import { createDepartment, createGroup, createUser } from "./helper";
import {
  checkDepartmentAssociation,
  checkGroupAssociation,
  deleteDepartmentById,
  deleteGroupById,
  fetchAllPageDetailsMap,
  fetchAllUsers,
  getAllDepartmentDetails,
  getAllGroupDetails,
  getUserDetailsByUserID,
  saveMergedGroups,
  saveNewDepartment,
  saveNewGroup,
  saveUser,
  updateDepartmentDetails,
  updateGroupDetails,
} from "./UsermoduleApi";
import PermContactCalendarIcon from '@mui/icons-material/PermContactCalendar';
import SecurityIcon from '@mui/icons-material/Security';

import ContactPageIcon from '@mui/icons-material/ContactPage';
import Home from "@mui/icons-material/Home";
import VerifiedIcon from '@mui/icons-material/Verified'; 
// import IconButton from '@mui/material/IconButton';

export default function AddOrUpdateUser() {
  const [tabValue, setTabValue] = React.useState("1");
  // const [allGroups,setAllGroups]=useState([])
  const [allDepartments, setAllDepartments] = useState([]);
  const [allGroupMap, setAllGroupMap] = useState([]);
  //  const [allDepartmentMap,setAllDepartmentMap]=useState([])
  const [newGroup, setNewGroup] = useState(createGroup());
  const [newDepartment, setNewDepartment] = useState(createDepartment());
  //this is used while updatimg group or department
  // const [updateGroupValue,setUpdateGroupValue]=useState('')
  // const [updateDepartmentValue,setUpdateDepartmentValue]=useState('')
  const [allUsers, setAllUsers] = useState([]);
  const [tabValidations, setTabValidations] = useState(false);

  const [editMode, setEditMode] = useState(true);

  const [selectedGroups, setSelectedGroups] = useState([]);
  const [isMergeGroupActive, setIsMergeGroupActive] = useState(false);

  //** For Merge Dialog */
  const [mergeGroupDialogActive, setMergeGroupDialogActive] = useState(false);
  const [mergeGroupDetails, setMergeGroupDetails] = useState(
    createGroup("", "", "", "", true, "")
  );
  const [selectedGroupUsersList, setSelectedGroupUsersList] = useState([]);
  const [selectedUsersToMerge, setSelectedUsersToMerge] = useState([]);

  const [confirmDialog, setConfirmDialog] = useState(false);

  const [dataAlreadyExists, setDataAlreadyExists] = useState({
    userID: false,
    group: false,
    department: false,
  });

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("");

  const [isGroupOrDepartmentEdit, setIsGroupOrDepartmentEdit] = useState(0); //1 means group ,2 means department
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const location = useLocation();
  const env_userId = process.env.REACT_APP_USERID;
  const env_tenantId = process.env.REACT_APP_TENANTID;
  const user = sessionStorage.getItem(env_userId);
  const current_Admin = decryptTokenId(user);
  const currentDate = dayjs().format("YYYY-MM-DD HH:mm:ss.SSS");
  // const passwordExpiryDate = dayjs().add(90, 'day').format('YYYY-MM-DD HH:mm:ss.SSS');
  const encryptedTenant = sessionStorage.getItem(env_tenantId);
  const tenant = decryptTokenId(encryptedTenant);
  const navigate = useNavigate();

  const [globalFilter, setGlobalFilter] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const init = async () => {
    console.log("Current Admin : ", current_Admin);
    console.log("Current Tenant : ", tenant);
    console.log("Current Date : ", currentDate);
    // console.log('Password Expiry Date : ',passwordExpiryDate)
    await extendTokenExpiration();

    // Initialize a default user object
    let current_user = createUser({
      userID: "",
      userName: "",
      password: "user_123",
      phone: "",
      g360HomePage: "",
      workFlowHomePage: "",
      g360Admin: false,
      active: true,
      createdOn: currentDate,
      modifiedOn: null, // This is set when a new user is created
      createdBy: current_Admin,
      modifiedBy: null,
      department: "",
      firstLoginRequired: true,
      passwordExpiryDuration: 90,
      passwordExpiryDate: null,
      lastLogIn: null,
      tenantId: tenant,
      group: [],
      allotedPages: [],
      g360AllottedPageList: [],
      workflowAllottedPageList: [],
      allG360PageList: new Set(),
      allWorkflowPageList: new Set(),
    });

    console.log("Current User", current_user);

    // If user data is passed through location state, use it
    if (location.state) {
      const data = location.state; // On row click, the user data will be populated, else default state
      console.log("Data from State : ", location.state);
      let updatedUser = { ...data };
      delete updatedUser.avatarBgColor;
      current_user = updatedUser;
    }

    const groupDetails = await getAllGroupDetails();
    const departmentDetails = await getAllDepartmentDetails();
    console.log("Department Details : ", departmentDetails);
    console.log("Group Details : ", groupDetails);
    const copyUserDetails = { ...current_user };

    // Process department details
    if (departmentDetails) {
      // const allDepartments = [];
      // setAllDepartmentMap(departmentDetails);

      // departmentDetails.forEach((data) => {
      //   allDepartments.push(data.deptName);
      // });
      // setAllDepartments(allDepartments);

      const foundDepartment = departmentDetails.find(
        (dept) => dept?.deptID?.trim() === copyUserDetails.department
      );
      if (foundDepartment) {
        copyUserDetails.department = foundDepartment;
      }
      setAllDepartments(departmentDetails);
    }

    // Process group details
    if (groupDetails) {
      // const allGroupNames = [];
      // groupDetails.forEach((data) => allGroupNames.push(data.groupName));

      // setAllGroups(allGroupNames);
      // const activeGroups=groupDetails.filter(group=>group.active)
      setAllGroupMap(groupDetails);

      // const currentUserGroupList = [];
      // copyUserDetails.group.forEach((data) => {
      //   const foundGrp = groupDetails.find(
      //     (group) => group?.groupID?.trim() === data?.trim()
      //   );
      //   if (foundGrp?.groupName) {
      //     currentUserGroupList.push(foundGrp.groupName);
      //   }
      // });

      // copyUserDetails.group = currentUserGroupList;
    }

    // Fetch all page details and update user object
    const allPages = await fetchAllPageDetailsMap();
    if (allPages) {
      copyUserDetails.allWorkflowPageList = Array.from(allPages.Op360 || []);
      copyUserDetails.allG360PageList = Array.from(allPages.G360 || []);
    }
    console.log("Final UserDetails before Edit : ", copyUserDetails);
    if (!location.state) {
      copyUserDetails.department = new createDepartment("", "", tenant);
    }
    copyUserDetails.department =
      copyUserDetails.department ?? createDepartment("", "", tenant);

    // Finalize and set the user details
    // console.log("Final User Details : ",copyUserDetails)
    setUserDetails(copyUserDetails);
  };

  // const getAllCurrentDepartments=async()=>
  // {
  //   console.log('getAllCurrentDepartments() called')
  //   const departments=await getAllDepartments();
  //   console.log('Current Departments : ',departments)
  //   if(departments)
  //     {
  //       setAllDepartments(departments)

  //     }
  // }

  const getUserByUserId = async () => {
    console.log("getUserByUserId() called");
    //!currently assuming the user to be abhishek
    const allUsers = await fetchAllUsers();
    const currentUser = allUsers.find(
      (data) => data.userID === "abhishek.bhowmick@greenwave.co.in"
    );
    console.log(currentUser);
    setUserDetails(currentUser);
    return currentUser;
  };

  const getAllUsers = async () => {
    console.log("getAllUsers()");
    const userList = await fetchAllUsers();
    console.log("User List from API : ", userList);
    if (userList) {
      setAllUsers(userList);
    }
  };

  useEffect(() => {
    init();
    getAllUsers();
    // getAllCurrentDepartments();
  }, []);

  const checkTabVablidationsforFirstTab = () => {
    console.log("checkTabVablidationsforFirstTab() called");
    console.log("Current User Details : ", userDetails);
    console.log("Current Group : ", userDetails?.department?.length);

    if (
      userDetails.userID.length === 0 ||
      userDetails.userName.length === 0 ||
      (userDetails.phone.toString().length > 0 &&
        userDetails.phone.toString().length !== 10) || //if the phone number is given then it must contain 10 digits or no digit at all
      !userDetails.department ||
      !userDetails.group ||
      userDetails.group.length === 0 ||
      userDetails.department.length === 0 ||
      !validateEmail(userDetails.userID)
    ) {
      return false;
    }
    return true;
  };
  const handleChange = async (event, newValue) => {
    setTabValidations(false);

    const currentTab = parseInt(tabValue);
    // if(validTab1)
    // {
    const nextTab = currentTab + 1;

    if (
      currentTab === 1 &&
      userDetails.userID.length !== 0 &&
      !location.state?.userID
    ) {
      console.log("Entered for User Check ! ");
      // const allUsers = await fetchAllUsers();
      const userExists = allUsers.find(
        (data) => data.userID.toLowerCase() === userDetails.userID.toLowerCase()
      );
      if (userExists) {
        const dataFound = { ...dataAlreadyExists, userID: true };
        setDataAlreadyExists(dataFound);
        setSnackbarSeverity("error");
        setSnackbarMessage("User ID already exists !");
        setSnackbarOpen(true);
        return;
      }
    }

    //otherwise reset

    const dataFound = { ...dataAlreadyExists, userID: false };
    setDataAlreadyExists(dataFound);
    const hasDataExistsTrueProperty = Object.values(dataFound).some(
      (value) => value === true
    );

    const validTab1 = checkTabVablidationsforFirstTab();
    console.log("Tab 1 was valid ? ", validTab1);
    console.log("Current User Details : ", userDetails);

    if (
      currentTab === 4 &&
      userDetails.workFlowHomePage === "" &&
      userDetails.allotedPages.length > 0
    ) {
      setSnackbarSeverity("error");
      setSnackbarMessage("Select a Homepage !");
      setSnackbarOpen(true);
      return;
    }

    if (validTab1 && !hasDataExistsTrueProperty) {
      setTabValue(nextTab.toString());
    } else {
      setTabValidations(true);
      setSnackbarSeverity("error");
      setSnackbarMessage("Fill the required data !");
      setSnackbarOpen(true);
      return;
    }

    // if(currentTab===1 && validTab1)
    // {
    //   setTabValidations(true)
    // console.log("Current Tab : ",currentTab)
    // if(currentTab===3)
    // {
    //   const foundWorkflowPage=userDetails.allWorkflowPageList.find(data=>data.page===userDetails.workFlowHomePage)
    //   console.log("Found WorkflowHomePage : ",foundWorkflowPage)
    //   if(!foundWorkflowPage)
    //   {
    //     setUserDetails({...userDetails,workFlowHomePage:""});
    //   }
    //   const foundG360Page=userDetails.allG360PageList.find(data=>data.page===userDetails.g360HomePage)
    //   if(!foundG360Page)
    //     {
    //       setUserDetails({...userDetails,g360HomePage:""});
    //     }
    // }
    console.log("Previous Tab : ", currentTab);
    setTabValue(nextTab.toString());
    // return;
    // }
    // }
  };

  // function createUser(
  //     userID,
  //     userName,
  //     password,
  //     phone,
  //     g360HomePage,
  //     workFlowHomePage,
  //     g360Admin,
  //     active,
  //     createdOn,
  //     modifiedOn,
  //     createdBy,
  //     modifiedBy,
  //     department,
  //     firstLoginRequired,
  //     passwordExpiryDuration,
  //     passwordExpiryDate,
  //     lastLogIn,
  //     tenantId,
  //     aliasName,
  //     source,
  //     group ,
  //     allotedPages,
  //     g360AllottedPageList,
  //     workflowAllottedPageList ,
  //     allG360PageList ,
  //     allWorkflowPageList
  // ) {
  //     return {
  //         userID: userID,
  //         userName: userName,
  //         password: password,
  //         phone: phone,
  //         g360HomePage: g360HomePage,
  //         workFlowHomePage: workFlowHomePage,
  //         g360Admin: g360Admin,
  //         active: active,
  //         createdOn: createdOn,
  //         modifiedOn: modifiedOn,
  //         createdBy: createdBy,
  //         modifiedBy: modifiedBy,
  //         department: department,
  //         firstLoginRequired: firstLoginRequired,
  //         passwordExpiryDuration: passwordExpiryDuration,
  //         passwordExpiryDate: passwordExpiryDate,
  //         lastLogIn: lastLogIn,
  //         tenantId: tenantId,
  //         aliasName: aliasName,
  //         source: source,
  //         group: group,
  //         allotedPages: allotedPages,
  //         g360AllottedPageList: g360AllottedPageList,
  //         workflowAllottedPageList: workflowAllottedPageList,
  //         allG360PageList: allG360PageList,
  //         allWorkflowPageList:allWorkflowPageList
  //     };
  // }

  // function createUser({
  //   userID,
  //   userName,
  //   password,
  //   phone,
  //   g360HomePage,
  //   workFlowHomePage,
  //   g360Admin,
  //   active,
  //   createdOn,
  //   modifiedOn,
  //   createdBy,
  //   modifiedBy,
  //   department,
  //   firstLoginRequired,
  //   passwordExpiryDuration,
  //   passwordExpiryDate,
  //   lastLogIn,
  //   tenantId,
  //   group,
  //   allotedPages,
  //   g360AllottedPageList,
  //   workflowAllottedPageList,
  //   allG360PageList,
  //   allWorkflowPageList,
  // }) {
  //   return {
  //     userID: userID || "",
  //     userName: userName || "",
  //     password: password || "user_123",
  //     phone: phone || "",
  //     g360HomePage: g360HomePage || "",
  //     workFlowHomePage: workFlowHomePage || "",
  //     g360Admin: g360Admin || false,
  //     active: active || true,
  //     createdOn: createdOn,
  //     modifiedOn: modifiedOn,
  //     createdBy: createdBy || "",
  //     modifiedBy: modifiedBy || "",
  //     department: department || "",
  //     firstLoginRequired: firstLoginRequired || true,
  //     passwordExpiryDuration: passwordExpiryDuration,
  //     passwordExpiryDate: passwordExpiryDate,
  //     lastLogIn: lastLogIn || null,
  //     tenantId: tenantId || "",
  //     group: group || [],
  //     allotedPages: allotedPages || [],
  //     g360AllottedPageList: g360AllottedPageList || [],
  //     workflowAllottedPageList: workflowAllottedPageList || [],
  //     allG360PageList: allG360PageList || new Set(),
  //     allWorkflowPageList: allWorkflowPageList || new Set(),
  //   };
  // }

  // function createGroup(
  //   groupID,
  //   groupName,
  //   phoneNumber,
  //   homePage,
  //   active,
  //   tenantId
  // ) {
  //   return {
  //     groupID: groupID || "",
  //     groupName: groupName || "",
  //     phoneNumber: phoneNumber || "",
  //     homePage: homePage || "",
  //     active: active || false, // Set a default boolean value for 'active'
  //     tenantId: tenantId || "",
  //   };
  // }

  // function createDepartment(deptID, deptName, tenantId) {
  //   return {
  //     deptID: deptID || "",
  //     deptName: deptName || "",
  //     tenantId: tenantId || "",
  //   };
  // }

  // console.log(user);

  //!remember only one department is associated with a user

  const [userDetails, setUserDetails] = useState(
    createUser(
      "",
      "",
      "user_123",
      "",
      "",
      "",
      false,
      true,
      currentDate,
      currentDate, //! this is done when a new user is created
      current_Admin,
      null,
      "",
      true,
      90,
      null,
      null,
      tenant,
      [],
      [],
      [],
      [],
      [],
      []
    )
  );

  const handleInputChange = (e) => {
    const { value } = e.target;
    setUserDetails((prevState) => ({
      ...prevState,
      userID: value,
    }));
  };

  const handleBack = () => {
    if (parseInt(tabValue) > 1) {
      setTabValue((parseInt(tabValue) - 1).toString());
    }
  };
  const validateEmail = (email) => {
    // Regular expression for basic email validation
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleSaveOrUpdateUser = async () => {
    console.log("handleSaveOrUpdateUser() called");
    const currentUser = { ...userDetails }; //will take care of department later on
    currentUser.userID = currentUser.userID.trim();
    currentUser.userName = currentUser.userName.trim();
    // const groupIdArray=[]
    // currentUser.group.forEach(data=>
    // {
    //   const foundGroupId=allGroupMap.find(group=>group.groupName===data)
    //   if(foundGroupId)
    //   {
    //     groupIdArray.push(foundGroupId.groupID)
    //   }
    // }
    // )
    // console.log('Current Group ID Array : ',groupIdArray)
    // currentUser.group=groupIdArray
    // currentUser.department=currentUser.department.deptID
    currentUser.passwordExpiryDate = dayjs()
      .add(currentUser.passwordExpiryDuration, "day")
      .format("YYYY-MM-DD"); //!adding the
    if (location.state) {
      //!i.e existing user is getting updated
      currentUser.modifiedOn = dayjs().format("YYYY-MM-DD HH:mm:ss.SSS");
      currentUser.modifiedBy = current_Admin;
      if (currentUser?.modifiedOn)
        currentUser.passwordExpiryDate = dayjs(currentUser?.modifiedOn)
          .add(currentUser.passwordExpiryDuration, "day")
          .format("YYYY-MM-DD HH:mm:ss.SSS");
    }

    currentUser.department =
      currentUser.department ?? createDepartment("", "", tenant);

    console.log("Final User : ", currentUser);
    const success = await saveUser(currentUser);
    console.log("JSON String :", JSON.stringify(currentUser));

    if (success) {
      console.log("User has been updated successfully !");
      setSnackbarSeverity("success");
      setSnackbarMessage("Data has been saved successfully !");
      setSnackbarOpen(true);
      await delay(400);
      navigate("/workflow/admin");
    } else {
      console.log("Error updating user");
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const handleGroupDialogOpen = () => {
    console.log("handleDialogOpen() called");

    const new_grp = new createGroup("", "", "", "", true, tenant);
    // setUpdateGroupValue(createGroup("", "", "", "", "", ""));
    // setUpdateDepartmentValue(createDepartment('','',''))
    setNewGroup(new_grp);
    setIsGroupOrDepartmentEdit(1);
    setIsDialogOpen(true);
  };

  const handleDepartmentDialogOpen = () => {
    console.log("handleDepartmentDialogOpen() called");

    const newDepartment = new createDepartment("", "", tenant);
    setNewDepartment(newDepartment);
    setIsGroupOrDepartmentEdit(2);
    setIsDialogOpen(true);
  };

  const handleGroupSave = async () => {
    console.log("handleGroupSave() called");
    const trimmedGroup = {
      ...newGroup,
      groupID:
        typeof newGroup.groupID === "string"
          ? newGroup.groupID.trim()
          : newGroup.groupID,
      groupName:
        typeof newGroup.groupName === "string"
          ? newGroup.groupName.trim()
          : newGroup.groupName,
    };
    console.log("The new Group Object ", trimmedGroup);

    //check for group already exists or not
    const groupExists = allGroupMap.some(
      (data) =>
        data.groupID.toLowerCase() === trimmedGroup.groupID.toLowerCase() ||
        data.groupName.toLowerCase() === trimmedGroup.groupName.toLowerCase()
    );

    if (groupExists) {
      console.log("Group already exists");
      const dataFound = { ...dataAlreadyExists, group: true };
      setDataAlreadyExists(dataFound);
      setSnackbarSeverity("error");
      setSnackbarMessage("Group ID or Name already exists !");
      setSnackbarOpen(true);
      return;
    }

    const isGroupInvolved = await checkGroupAssociation(
      trimmedGroup.groupID.toLowerCase()
    );
    //Lets say the group is already associated with any configuration, manipulating it will disturb the configuration of other modules
    if (isGroupInvolved) {
      console.log("Group already exists");
      const dataFound = { ...dataAlreadyExists, group: true };
      setDataAlreadyExists(dataFound);
      setSnackbarSeverity("error");
      setSnackbarMessage("Group ID or Name already associated !");
      setSnackbarOpen(true);
      return;
    }
    const dataFound = { ...dataAlreadyExists, group: false };
    setDataAlreadyExists(dataFound);
    const success = await saveNewGroup(trimmedGroup);

    if (success) {
      console.log("Group has been saved successfully !");
      // const allGroupNames = [];
      const groupDetails = await getAllGroupDetails();
      if (groupDetails) {
        // groupDetails.forEach((data) => allGroupNames.push(data.groupName));
        // console.log('Updated Group List : ',allGroupNames)

        // setAllGroups(allGroupNames);
        setAllGroupMap(groupDetails);

        setSnackbarSeverity("success");
        setSnackbarMessage("Group has been saved successfully !");
        setSnackbarOpen(true);
        resetGrouporDepartment();
      }
      // setAllGroupMap(groupDetails);
      // setIsDialogOpen(false)
    } else {
      console.error("Error Saving Group");
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const handleDepartmentSave = async () => {
    console.log("handleDepartmentSave() called");
    const trimmedDepartment = {
      ...newDepartment,
      deptID:
        typeof newDepartment.deptID === "string"
          ? newDepartment.deptID.trim()
          : newDepartment.deptID,
      deptName:
        typeof newDepartment.deptName === "string"
          ? newDepartment.deptName.trim()
          : newDepartment.deptName,
    };

    console.log("The new Department Object ", trimmedDepartment);
    //Check for Department already exists or not
    const deptExists = allDepartments.some(
      (data) =>
        data.deptID.toLowerCase() === trimmedDepartment.deptID.toLowerCase() ||
        data.deptName.toLowerCase() === trimmedDepartment.deptName.toLowerCase()
    );
    console.log("Found Department : ", deptExists);

    if (deptExists) {
      console.log("Department already exists");
      const dataFound = { ...dataAlreadyExists, department: true };
      setDataAlreadyExists(dataFound);

      setSnackbarSeverity("error");
      setSnackbarMessage("Department ID or Name already exists !");
      setSnackbarOpen(true);
      return;
    }

    // const isDepartmentInvolved = await checkDepartmentAssociation(
    //   trimmedDepartment.deptID.toLowerCase()
    // );
    // if (isDepartmentInvolved) {
    //   console.log("Department already exists");
    //   const dataFound = { ...dataAlreadyExists, department: true };
    //   setDataAlreadyExists(dataFound);
    //   setSnackbarSeverity("error");
    //   setSnackbarMessage("Department ID or Name already exists !");
    //   setSnackbarOpen(true);
    //   return;
    // }

    const dataFound = { ...dataAlreadyExists, department: false };
    setDataAlreadyExists(dataFound);

    const success = await saveNewDepartment(trimmedDepartment);

    if (success) {
      console.log("Department has been saved successfully !");
      const departmentDetails = await getAllDepartmentDetails();
      if (departmentDetails) {
        setAllDepartments(departmentDetails);
        setSnackbarSeverity("success");
        setSnackbarMessage("Department has been saved successfully !");
        setSnackbarOpen(true);
        resetGrouporDepartment();
        // setEditMode(true)
      }
      // setIsDialogOpen(false)
    } else {
      console.error("Error Saving Department");
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const updateGroupRow = async () => {
    console.log("updateGroupRow() called", newGroup);
    const trimmedGroup = {
      ...newGroup,
      groupID:
        typeof newGroup.groupID === "string"
          ? newGroup.groupID.trim()
          : newGroup.groupID,
      groupName:
        typeof newGroup.groupName === "string"
          ? newGroup.groupName.trim()
          : newGroup.groupName,
    };
    const success = await updateGroupDetails(trimmedGroup);
    if (success) {
      console.log("Group has been saved successfully !");
      // const allGroupNames = [];
      const groupDetails = await getAllGroupDetails();
      setNewGroup(createGroup("", "", "", true, tenant));
      console.log("Update Group : ", groupDetails);
      setAllGroupMap(groupDetails);
      setSnackbarSeverity("success");
      setSnackbarMessage("Group has been saved successfully !");
      setSnackbarOpen(true);
      resetGrouporDepartment();
    } else {
      console.error("Error updating group");
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const handleDepartmentRowUpdate = async () => {
    console.log("handleDepartmentRowUpdate() called");
    const trimmedDepartment = {
      ...newDepartment,
      deptID:
        typeof newDepartment.deptID === "string"
          ? newDepartment.deptID.trim()
          : newDepartment.deptID,
      deptName:
        typeof newDepartment.deptName === "string"
          ? newDepartment.deptName.trim()
          : newDepartment.deptName,
    };
    const success = await updateDepartmentDetails(trimmedDepartment);
    if (success) {
      console.log("Department has been updated successfully !");
      const departmentDetails = await getAllDepartmentDetails();
      if (departmentDetails) {
        setAllDepartments(departmentDetails);
        setSnackbarSeverity("success");
        setSnackbarMessage("Department has been saved successfully !");
        setSnackbarOpen(true);
        resetGrouporDepartment();
      } else {
        console.error("Error getting department details");
        setSnackbarSeverity("error");
        setSnackbarMessage("Error !");
        setSnackbarOpen(true);
      }
    } else {
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const resetGrouporDepartment = () => {
    console.log("Reset Group or Department called ");
    setNewGroup(createGroup("", "", "", "", true, tenant));
    setNewDepartment(createDepartment("", "", tenant));
    setEditMode(true);
  };

  const deleteGroupRow = async () => {
    console.log("deleteGroupRow() called");
    let groupExists = false;
    groupExists = await checkGroupAssociation(newGroup.groupID);
    if (groupExists) {
      setSnackbarSeverity("error");
      setSnackbarMessage("Group already associated !");
      setSnackbarOpen(true);
      return;
    } else {
      console.log("Group Exists", groupExists);
      if (groupExists ?? true) {
        setSnackbarSeverity("error");
        setSnackbarMessage("Error!");
        setSnackbarOpen(true);
        return;
      }
      console.log("Group is free and can be deleted");
      const success = await deleteGroupById(newGroup);
      if (success) {
        const newGroupList = allGroupMap.filter(
          (group) => group.groupID !== newGroup.groupID
        );
        setAllGroupMap(newGroupList);
        setSnackbarSeverity("success");
        setSnackbarMessage("Group Deleted syccessfully");
        setSnackbarOpen(true);
        resetGrouporDepartment();
      } else {
        setSnackbarSeverity("error");
        setSnackbarMessage("Error !");
        setSnackbarOpen(true);
      }
    }
  };

  const deleteDepartmentRow = async () => {
    console.log("deleteDepartmentRow() called");

    let deptExists = false;
    deptExists = await checkDepartmentAssociation(newDepartment.deptID);
    if (deptExists) {
      setSnackbarSeverity("error");
      setSnackbarMessage("Department already associated !");
      setSnackbarOpen(true);
      return;
    } else {
      if (deptExists ?? true) {
        setSnackbarSeverity("error");
        setSnackbarMessage("Error!");
        setSnackbarOpen(true);
        return;
      }
      console.log("Department is free and can be deleted");
      const success = await deleteDepartmentById(newDepartment);
      if (success) {
        const newDeptList = allDepartments.filter(
          (dept) => dept.deptID !== newDepartment.deptID
        );
        setAllDepartments(newDeptList);
        setSnackbarSeverity("success");
        setSnackbarMessage("Department deleted successfully");
        setSnackbarOpen(true);
        resetGrouporDepartment();
      } else {
        setSnackbarSeverity("error");
        setSnackbarMessage("Error !");
        setSnackbarOpen(true);
      }
    }
  };

  const handleMergeGroups = () =>
    //****** This is when the dialog is open ****/
    {
      console.log("handleMergeGroups() called");
      setSelectedGroups([]);
      setEditMode(true);
      setNewGroup(createGroup("", "", "", "", true, tenant));
      setIsMergeGroupActive(true);
    };

  const handleFinalMergeUsersWithGroup = async () => {
    console.log("handleFinalMergeUsersWithGroup() called");
    console.group();
    console.log("New Group Details to Merge : ", mergeGroupDetails);
    console.log("Selected Groups to Merge : ", selectedGroups);
    console.log("Selected Users to Merge : ", selectedUsersToMerge);
    console.groupEnd();

    //** First the group name or Id need to be checked then  */
    const trimmedGroup = {
      ...mergeGroupDetails,
      groupID:
        typeof mergeGroupDetails.groupID === "string"
          ? mergeGroupDetails.groupID.trim()
          : newGroup.groupID,
      groupName:
        typeof mergeGroupDetails.groupName === "string"
          ? mergeGroupDetails.groupName.trim()
          : newGroup.groupName,
    };
    console.log("The new Group Object ", trimmedGroup);

    //check for group already exists or not
    const groupExists = allGroupMap.some(
      (data) =>
        data.groupID.toLowerCase() === trimmedGroup.groupID.toLowerCase() ||
        data.groupName.toLowerCase() === trimmedGroup.groupName.toLowerCase()
    );

    if (groupExists) {
      console.log("Group already exists");
      // const dataFound={...dataAlreadyExists,group:true}
      // setDataAlreadyExists(dataFound)
      setSnackbarSeverity("error");
      setSnackbarMessage("Group ID or Name already exists !");
      setSnackbarOpen(true);
      return;
    }

    const isGroupInvolved = await checkGroupAssociation(
      trimmedGroup.groupID.toLowerCase()
    );
    if (isGroupInvolved) {
      console.log("Group already exists");
      setSnackbarSeverity("error");
      setSnackbarMessage("Group ID or Name already exists !");
      setSnackbarOpen(true);
      return;
    }

    const success = await saveNewGroup(trimmedGroup);

    if (success) {
      console.log("Group has been saved successfully !");
      // const allGroupNames = [];
      const groupDetails = await getAllGroupDetails();
      if (groupDetails) {
        // groupDetails.forEach((data) => allGroupNames.push(data.groupName));
        // console.log('Updated Group List : ',allGroupNames)

        // setAllGroups(allGroupNames);
        setAllGroupMap(groupDetails);
        //* Once the group has been saved then only the api for merging the groups would be called
        const selectedUserIds = selectedUsersToMerge.map((user) => {
          return user.userID;
        });
        const mergeSuccess = await saveMergedGroups(
          trimmedGroup.groupID,
          selectedUserIds
        );
        if (mergeSuccess) {
          setSnackbarSeverity("success");
          setSnackbarMessage("Group have been merged successfully !");
          setSnackbarOpen(true);
          setSelectedGroupUsersList([]);
          setSelectedUsersToMerge([]);
          setMergeGroupDialogActive(false);
          setIsMergeGroupActive(false);
          if (location?.state?.userID) {
            const updatedUser = await getUserDetailsByUserID(
              location?.state?.userID
            );
            if (updatedUser) {
              setUserDetails(updatedUser);
            } else {
              console.error("Error updating user Details");
              setSnackbarSeverity("error");
              setSnackbarMessage("Error !");
              setSnackbarOpen(true);
              return;
            }
          }
        } else {
          console.error("Error in merging group");
          setSnackbarSeverity("error");
          setSnackbarMessage("Error !");
          setSnackbarOpen(true);
        }

        // setSnackbarSeverity('success')
        // setSnackbarMessage('Group has been saved successfully !')
        // setSnackbarOpen(true)
        // resetGrouporDepartment();
      }
      // setAllGroupMap(groupDetails);
      // setIsDialogOpen(false)
    } else {
      console.error("Error Saving Group");
      setSnackbarSeverity("error");
      setSnackbarMessage("Error !");
      setSnackbarOpen(true);
    }
  };

  const renderHeader = () => {
    return (
      <div
        className="table-header"
        style={{
          display: isMobile ? "grid" : "flex ",
          justifyContent: "space-between",
        }}
      >
        {/* <h5 className="mx-0 my-1">Groups</h5> */}

        <div>
          {!isMergeGroupActive && isGroupOrDepartmentEdit === 1 && (
            <Button
              variant="contained"
              color="success"
              endIcon={<MergeIcon />}
              onClick={handleMergeGroups}
            >
              Merge Groups
            </Button>
          )}
          {isMergeGroupActive && (
            <div style={{ marginLeft: "20rem" }}>
              {
                <IconButton
                  //  variant="contained"
                  color="success"
                  onClick={() => {
                    console.log("Clicked Merged Button");
                    //* This is the moment a new Dialog will pop up where a new Group will be added and merged API will be called
                    if (selectedGroups.length < 2) {
                      console.log("At least 2 groups to merge");
                      setSnackbarSeverity("error");
                      setSnackbarMessage(
                        "Please select at least 2 groups to merge"
                      );
                      setSnackbarOpen(true);
                      return;
                    }

                    //
                    setMergeGroupDetails(
                      createGroup("", "", "", "", true, tenant)
                    );
                    const selectedGroupsUsersList = [];
                    const allGroupIds = selectedGroups.map((group) => {
                      return group.groupID;
                    });
                    console.log("Group Id List ", allGroupIds);
                    console.log("All Users : ", allUsers);
                    allUsers.forEach((user) => {
                      const found = user.group.some((group) =>
                        allGroupIds.includes(group.groupID)
                      );
                      console.log("Found?", found);
                      if (found) {
                        selectedGroupsUsersList.push(user);
                      }
                    });

                    console.log(
                      "Final User List for Selected Groups : ",
                      selectedGroupsUsersList
                    );
                    setSelectedGroupUsersList(selectedGroupsUsersList);
                    setSelectedUsersToMerge(selectedGroupsUsersList);
                    setMergeGroupDialogActive(true);
                    console.log("Selected Groups to merge : ", selectedGroups);
                  }}
                >
                  <MergeIcon />
                </IconButton>
              }
              {
                <IconButton
                  // variant="contained"
                  color="error"
                  // endIcon={<CancelIcon />}
                  onClick={() => {
                    setIsMergeGroupActive(false);
                    setSelectedGroups([]);
                  }}
                >
                  <CancelIcon />
                </IconButton>
              }
            </div>
          )}
        </div>
        <span className="p-input-icon-right">
          <i className="pi pi-search" />
          <InputText
            type="search"
            className="p-inputtext-sm"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search.."
          />
        </span>
      </div>
    );
  };
  const header = renderHeader();

  // const inactiveStyle = !userDetails.active
  // ? { backgroundColor: 'red', borderColor: 'red', color: 'white' }
  // : {};
  return (
    <Container maxWidth="lg" sx={{ padding: "0 !important" }}>
      <div
        style={{
          background: "white",

          borderRadius: "1rem",
          boxShadow:
            "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
        }}
      >
        <TabContext value={tabValue}>
          <div
            style={{ display: "flex", alignItems: "center", padding: "0.5rem" }}
          >
            <Chip
              icon={
                <HomeIcon
                  sx={{ cursor: "pointer" }}
                  onClick={() => {
                    navigate("/workflow/admin");
                  }}
                />
              }
              label={
                <Typography fontWeight="bold" sx={{ fontSize: "0.85rem" }}>
                  User Details
                </Typography>
              }
              variant="filled"
              color="info"
            />
          </div>
          <Divider />
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            {userDetails?.userID?.length === 0 && location?.state && (
              <ProgressBar
                mode="indeterminate"
                style={{ height: "6px" }}
              ></ProgressBar>
            )}
            <TabList>
              <Tab label={<div style={{display:"flex",justifyContent:'center',alignItems:'center'}}><PermContactCalendarIcon fontSize="small"/><div style={{paddingLeft:'.3rem'}}>User Information</div></div>} value="1" />
              <Tab  label={<div style={{display:"flex",justifyContent:'center',alignItems:'center'}}><SecurityIcon fontSize="small"/><div style={{paddingLeft:'.3rem'}}>Authentication</div></div>} value="2" />
              <Tab label={<div style={{display:"flex",justifyContent:'center',alignItems:'center'}}><ContactPageIcon fontSize="small"/><div style={{paddingLeft:'.3rem'}}>Page Allocation</div></div>} value="3" />
              <Tab label={<div style={{display:"flex",justifyContent:'center',alignItems:'center'}}><HomeIcon fontSize="small"/><div style={{paddingLeft:'.3rem'}}>HomePage</div></div>}  value="4" />
              <Tab label={<div style={{display:"flex",justifyContent:'center',alignItems:'center'}}><VerifiedIcon fontSize="small"/><div style={{paddingLeft:'.3rem'}}>Review & Confirm</div></div>}  value="5" />
            </TabList>
          </Box>

          <TabPanel value="1">
            <Container maxWidth="sm" style={{ marginTop: "1.8rem" }}>
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                  <Typography>Email Id </Typography>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={6} xl={6}>
                  <FloatLabel>
                    <InputText
                      id="userID"
                      value={userDetails.userID}
                      onChange={handleInputChange}
                      invalid={
                        !validateEmail(userDetails.userID) ||
                        (tabValidations && userDetails.userID.length === 0) ||
                        dataAlreadyExists.userID
                      }
                      disabled={location.state?.userID ? true : false}
                    />
                    {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                    {/* {!validateEmail(userDetails.userID)||(tabValidations && userDetails.userID.length===0 )} */}
                    {/* <label for="Email Id">Email Id</label> */}
                  </FloatLabel>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={2} xl={2}>
                  {!validateEmail(userDetails.userID) && tabValidations && (
                    <small className="p-error">
                      Please enter a valid email address
                    </small>
                  )}
                </Grid>
              </Grid>

              <br />
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                  <Typography>User Name </Typography>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={8} xl={8}>
                  <FloatLabel>
                    <InputText
                      id="phone"
                      value={userDetails.userName}
                      onChange={(event) => {
                        setUserDetails((prevState) => ({
                          ...prevState,
                          userName: event.target.value,
                        }));
                      }}
                      invalid={
                        tabValidations && userDetails.userName.length === 0
                      }
                    />
                    {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}

                    {/* <label for="UserName">UserName</label> */}
                  </FloatLabel>
                </Grid>
              </Grid>

              {/* { 'Hello'+(userDetails.phone.length > 0 && userDetails.phone.length !== 10)+userDetails.phone.toString().length}+{typeof(userDetails.phone)} */}

              <br />
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                  <Typography>Phone Number </Typography>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={6} xl={6}>
                  <FloatLabel>
                    <InputText
                      id="phone"
                      type="text"
                      value={userDetails.phone}
                      invalid={
                        tabValidations &&
                        userDetails.phone.toString().length > 0 &&
                        userDetails.phone.toString().length !== 10
                      }
                      onChange={(event) => {
                        const inputValue = event.target.value;
                        const numericValue = inputValue.replace(/\D/g, ""); // Remove non-numeric characters
                        const formattedValue = numericValue.slice(0, 10); // Limit to 10 digits
                        setUserDetails((prevState) => ({
                          ...prevState,
                          phone: formattedValue,
                        }));
                      }}
                    />

                    {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                    {/* <label for="phone">Phone Number</label> */}
                  </FloatLabel>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={2} xl={2}>
                  {tabValidations &&
                    userDetails.phone.toString().length > 0 &&
                    userDetails.phone.toString().length !== 10 && (
                      <small className="p-error">10 digits are allowed</small>
                    )}
                </Grid>
              </Grid>

              <br />
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                  <Typography>User Groups </Typography>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={6} xl={6}>
                  {" "}
                  <MultiSelect
                    // style={{
                    //    maxWidth: '250px',
                    //   whiteSpace: "nowrap",
                    //   overflow: "hidden",
                    //   textOverflow: "ellipsis",
                    // }}
                    className="w-full md:w-16rem"
                    value={userDetails.group}
                    options={allGroupMap.filter((group) => group.active)}
                    onChange={(e) => {
                      setUserDetails((prevState) => ({
                        ...prevState,
                        group: e.value,
                      }));
                    }}
                    placeholder="Select Groups"
                    filter={true}
                    display="chip"
                    invalid={tabValidations && userDetails.group.length === 0}
                    optionLabel="groupName"
                  />
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  lg={2}
                  xl={2}
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    margin: isMobile ? "0.5rem" : "",
                  }}
                >
                  <Tooltip title="Add Group" placement="right">
                    <PrimeReactButton
                      icon="pi pi-plus"
                      rounded
                      text
                      raised
                      label={isMobile ? "Add Group" : ""}
                      severity="info"
                      onClick={handleGroupDialogOpen}
                      aria-label="Notification"
                    />
                  </Tooltip>
                </Grid>
              </Grid>

              <br />
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                  <Typography>User Department </Typography>
                </Grid>
                <Grid xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Dropdown
                    className="w-full md:w-16rem"
                    showClear
                    // value={allDepartments.find(
                    //   (data) => data.deptID === userDetails?.department
                    // )}
                    value={allDepartments.find(
                      (data) => data.deptID === userDetails?.department?.deptID
                    )}
                    // value={userDetails.department}
                    onChange={(e) => {
                      setUserDetails((prevState) => ({
                        ...prevState,
                        department: e.value,
                      }));
                      // console.log("Current UserDetails : ", userDetails);
                    }}
                    filter
                    options={allDepartments}
                    placeholder="Select a department"
                    optionLabel="deptName"
                    invalid={
                      (tabValidations &&
                        userDetails?.department?.deptID?.length === 0) ||
                      (tabValidations && !userDetails?.department)
                    }
                  />
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  lg={2}
                  xl={2}
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    margin: isMobile ? "0.5rem" : "",
                  }}
                >
                  {" "}
                  <Tooltip title="Add Departmant" placement="right">
                    <PrimeReactButton
                      icon="pi pi-plus"
                      rounded
                      text
                      raised
                      label={isMobile ? "Add Departmant" : ""}
                      severity="info"
                      onClick={handleDepartmentDialogOpen}
                      aria-label="Notification"
                    />
                  </Tooltip>
                </Grid>
              </Grid>

              <br />
              <Grid container spacing={2}>
                <Grid xs={6} sm={6} md={6} lg={4} xl={4}>
                  <Typography>G360 Admin </Typography>
                </Grid>
                <Grid xs={6} sm={6} md={6} lg={8} xl={8}>
                  <ToggleButton
                    className={`custom-toggle-button ${
                      userDetails.g360Admin
                        ? "toggle-button-active"
                        : "toggle-button-inactive"
                    }`}
                    onLabel="Yes"
                    offLabel="No"
                    onIcon="pi pi-check"
                    offIcon="pi pi-times"
                    checked={userDetails.g360Admin}
                    onChange={(e) => {
                      setUserDetails((prevState) => ({
                        ...prevState,
                        g360Admin: e.value,
                      }));
                    }}
                  />
                </Grid>
              </Grid>
              <br />
              <Grid container spacing={2}>
                <Grid xs={6} sm={6} md={6} lg={4} xl={4}>
                  <Typography>Status </Typography>
                </Grid>
                <Grid xs={6} sm={6} md={6} lg={8} xl={8}>
                  <ToggleButton
                    className={`custom-toggle-button ${
                      userDetails.active
                        ? "toggle-button-active"
                        : "toggle-button-inactive"
                    }`}
                    // style={!userDetails.active?{}:{ backgroundColor: 'red', borderColor: 'red', color: 'white' }}
                    // style={{background:'red !important'}}
                    // style={inactiveStyle}
                    onLabel="Active"
                    offLabel="Inactive"
                    onIcon="pi pi-check"
                    size="small"
                    offIcon="pi pi-times"
                    checked={userDetails.active}
                    onChange={(e) => {
                      setUserDetails((prevState) => ({
                        ...prevState,
                        active: e.value,
                      }));
                    }}
                  />
                </Grid>
              </Grid>

              <br />

              {/********  This is Merge Group Dialog *********/}
              <Dialog
                header="Merge Group"
                visible={mergeGroupDialogActive}
                style={{ width: "40vw" }}
                onHide={() => {
                  setMergeGroupDialogActive(false);
                  setMergeGroupDetails(
                    createGroup("", "", "", "", true, tenant)
                  ); //** resetting  */
                  setSelectedGroupUsersList([]);
                  setSelectedUsersToMerge([]);
                }}
              >
                <div className="p-grid p-fluid">
                  <div id="merge-groupdetails-dialog">
                    <br />

                    <FloatLabel>
                      <InputText
                        id="groupID"
                        // type="number"
                        value={mergeGroupDetails.groupID}
                        onChange={(event) => {
                          // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                          setMergeGroupDetails((prevState) => ({
                            ...prevState,
                            groupID: event.target.value,
                          }));
                        }}
                        // invalid={dataAlreadyExists.group}

                        //   invalid={true}
                      />
                      {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                      <label for="groupID">Group Id</label>
                    </FloatLabel>
                    <br />
                    <br />
                    <FloatLabel>
                      <InputText
                        id="groupName"
                        // type="number"
                        value={mergeGroupDetails.groupName}
                        onChange={(event) => {
                          // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                          setMergeGroupDetails((prevState) => ({
                            ...prevState,
                            groupName: event.target.value,
                          }));
                        }}

                        //   invalid={true}
                      />
                      {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                      <label for="groupName">Group Name</label>
                    </FloatLabel>
                    <br />
                    <br />
                    <FloatLabel>
                      <InputText
                        id="homePage"
                        // type="number"
                        value={mergeGroupDetails.homePage}
                        onChange={(event) => {
                          // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                          setMergeGroupDetails((prevState) => ({
                            ...prevState,
                            homePage: event.target.value,
                          }));
                        }}

                        //   invalid={true}
                      />
                      {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                      <label for="homePage">HomePage</label>
                    </FloatLabel>
                    <br />
                    <br />
                    <FloatLabel>
                      <InputText
                        id="phoneNumber"
                        type="text"
                        value={mergeGroupDetails.phone}
                        onChange={(event) => {
                          const inputValue = event.target.value;
                          const numericValue = inputValue.replace(/\D/g, ""); // Remove non-numeric characters
                          const formattedValue = numericValue.slice(0, 10); // Limit to 10 digits

                          setMergeGroupDetails((prevState) => ({
                            ...prevState,
                            phone: formattedValue,
                          }));
                        }}

                        //   invalid={true}
                      />
                      {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                      <label for="phoneNumber">Phone Number</label>
                    </FloatLabel>
                    <br />
                    <div
                      style={{
                        margin: 0,
                        paddingBottom: "5px",
                        fontSize: ".9rem",
                      }}
                    >
                      Status
                    </div>
                    <ToggleButton
                      // style={!userDetails.active?{}:{ backgroundColor: 'red', borderColor: 'red', color: 'white' }}
                      // style={{background:'red !important'}}
                      // style={inactiveStyle}
                      onLabel="Active"
                      offLabel="Inactive"
                      onIcon="pi pi-check"
                      offIcon="pi pi-times"
                      checked={mergeGroupDetails.active}
                      onChange={(e) => {
                        setMergeGroupDetails((prevState) => ({
                          ...prevState,
                          active: e.value,
                        }));
                      }}
                    />
                    <br />
                    <br />
                    <FloatLabel className="w-full md:w-20rem">
                      <MultiSelect
                        value={selectedUsersToMerge}
                        onChange={(e) => setSelectedUsersToMerge(e.value)}
                        options={selectedGroupUsersList}
                        optionLabel="userName"
                        className="w-full"
                      />
                      <label htmlFor="userName">Select Users</label>
                    </FloatLabel>
                    <center>
                      {
                        <Button
                          variant="contained"
                          color="success"
                          onClick={handleFinalMergeUsersWithGroup}
                          disabled={
                            mergeGroupDetails.groupID.length === 0 ||
                            mergeGroupDetails.groupName.length === 0 ||
                            selectedUsersToMerge.length < 1
                          }
                        >
                          Add Users
                        </Button>
                      }
                    </center>
                  </div>
                </div>
              </Dialog>

              {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
              {/********** This is Group and Department dialog  ************/}

              <Dialog
                header={
                  "Add New " +
                  (isGroupOrDepartmentEdit === 1 ? "Group" : "Department")
                }
                visible={isDialogOpen}
                style={{ width: isMobile ? "95%" : "67vw" }}
                onHide={() => {
                  setIsDialogOpen(false);
                  // setUpdateGroupValue(createGroup("", "", "", "", "", ""));
                  // setUpdateDepartmentValue(createDepartment('','',''))
                  const dataFound = {
                    ...dataAlreadyExists,
                    group: false,
                    department: false,
                  }; //! in the event the user closes it in error state
                  setDataAlreadyExists(dataFound);
                  setEditMode(true);
                }}
              >
                {isGroupOrDepartmentEdit === 1 && (
                  <div>
                    <Container  style={{ marginTop: "1.8rem" }}>
                      <Grid container spacing={2}>
                        <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                          <div
                            id="edit-group"
                            style={{
                              boxShadow: "3px 3px 3px #f4ecec",
                              marginBottom: isMobile ? "1rem" : 0,
                              borderRadius: "1rem",
                              border: "1px solid #e9e3e3",
                              display: "grid",
                              justifyItems: "center",
                              padding: "0.5rem 0",
                              marginRight: isMobile ? "" : "0.7rem",
                            }}
                          >
                            <>
                              <br />
                              {/* {updateGroupValue.groupName}
                        <Dropdown
                          value={allGroupMap.find(
                            (data) => data.groupID === updateGroupValue.groupID
                          )}
                          onChange={(e) => {
                            const selectedGroup = allGroupMap.find(
                              (data) => data.groupID === e.value.groupID
                            );
                            if (selectedGroup) {
                              setUpdateGroupValue(selectedGroup);
                              setNewGroup(selectedGroup);
                            }
                            console.log("Group Event:", e.value);
                            console.log("Selected Group:", selectedGroup);
                          }}
                          options={allGroupMap}
                          placeholder="Update or Delete Group"
                          optionLabel="groupName"
                        /> */}

                              {/* <br /> */}
                              {/* <br /> */}
                              <FloatLabel>
                                <InputText
                                  //className="w-5rem"
                                  id="groupID"
                                  // type="number"
                                  value={newGroup.groupID}
                                  onChange={(event) => {
                                    // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                                    setNewGroup((prevState) => ({
                                      ...prevState,
                                      groupID: event.target.value,
                                    }));
                                  }}
                                  invalid={dataAlreadyExists.group}

                                  //   invalid={true}
                                />
                                {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                                <label for="groupID">Group Id</label>
                              </FloatLabel>
                              <br />
                              <br />
                              <FloatLabel>
                                <InputText
                                  id="groupName"
                                  // type="number"
                                  value={newGroup.groupName}
                                  onChange={(event) => {
                                    // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                                    setNewGroup((prevState) => ({
                                      ...prevState,
                                      groupName: event.target.value,
                                    }));
                                  }}

                                  //   invalid={true}
                                />
                                {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                                <label for="groupName">Group Name</label>
                              </FloatLabel>
                              <br />
                              <br />
                              <FloatLabel>
                                <InputText
                                  id="homePage"
                                  // type="number"
                                  value={newGroup.homePage}
                                  onChange={(event) => {
                                    // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                                    setNewGroup((prevState) => ({
                                      ...prevState,
                                      homePage: event.target.value,
                                    }));
                                  }}

                                  //   invalid={true}
                                />
                                {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                                <label for="homePage">HomePage</label>
                              </FloatLabel>
                              <br />
                              <br />
                              <FloatLabel>
                                <InputText
                                  id="phoneNumber"
                                  type="text"
                                  value={newGroup.phone}
                                  onChange={(event) => {
                                    const inputValue = event.target.value;
                                    const numericValue = inputValue.replace(
                                      /\D/g,
                                      ""
                                    ); // Remove non-numeric characters
                                    const formattedValue = numericValue.slice(
                                      0,
                                      10
                                    ); // Limit to 10 digits
                                    setNewGroup((prevState) => ({
                                      ...prevState,
                                      phone: formattedValue,
                                    }));
                                  }}

                                  //   invalid={true}
                                />
                                {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                                <label for="phoneNumber">Phone Number</label>
                              </FloatLabel>
                              <br />
                              <div style={{ display: 'flex',
  alignItems: 'center',
  width: '73%',
  justifyContent: 'flex-start',columnGap:"1.5rem"}}>
                              <div
                                style={{
                                  margin: 0,
                                  paddingBottom: "5px",
                                  fontSize: ".9rem",
                                }}
                              >
                                Status 
                              </div>
                              <ToggleButton
                                // style={!userDetails.active?{}:{ backgroundColor: 'red', borderColor: 'red', color: 'white' }}
                                // style={{background:'red !important'}}
                                // style={inactiveStyle}
                                className={`custom-toggle-button ${
                                  newGroup.active
                                    ? "toggle-button-active"
                                    : "toggle-button-inactive"
                                }`}
                                //className="activeBtn"
                                onLabel="Active"
                                offLabel="Inactive"
                                // onIcon="pi pi-check"
                                // offIcon="pi pi-times"
                                checked={newGroup.active}
                                onChange={(e) => {
                                  setNewGroup((prevState) => ({
                                    ...prevState,
                                    active: e.value,
                                  }));
                                }}
                              />
                              </div>
                              <br />

                              <center style={{marginBottom:"0.7rem"}}>
                                {editMode && (
                                  <Button
                                    variant="contained"
                                    color="success"
                                    size="small"
                                    onClick={handleGroupSave}
                                    disabled={
                                      newGroup.groupID.length === 0 ||
                                      newGroup.groupName.length === 0
                                    }
                                    startIcon={<AddCircleIcon />}
                                  >
                                    Add
                                  </Button>
                                )}
                               

                                {!editMode && (
                                  <Button
                                    variant="contained"
                                    color="success"
                                    size="small"
                                    onClick={updateGroupRow}
                                    sx={{marginRight:"1rem"}}
                                    startIcon=<SaveIcon/>
                                  >
                                    Update
                                  </Button>
                                )}

                                {!editMode && (
                                  <Button
                                    variant="contained"
                                    color="error"
                                    size="small"
                                    onClick={() => {
                                      setConfirmDialog(true);
                                    }}
                                    startIcon=<DeleteIcon/>
                                  >
                                    Delete
                                  </Button>
                                )}
                                {!editMode && (
                                  <IconButton onClick={resetGrouporDepartment}>
                                    <ReplayIcon />
                                  </IconButton>
                                )}
                              </center>
                            </>
                          </div>
                        </Grid>
                        <Grid xs={12} sm={12} md={12} lg={8} xl={8}>
                          <div id="group-table">
                            <DataTable
                              paginator
                              rows={6}
                              //rowsPerPageOptions={[10, 25, 50]}
                              stripedRows
                              showGridlines={isMobile ? true : false}
                              className="UserInfoTableStyle dataTableStyle HeaderColor"
                              value={allGroupMap}
                              removableSort
                              header={header}
                              globalFilter={globalFilter}
                              onRowClick={(e) => {
                                if (isMergeGroupActive) return;
                                const current_row = e.data;
                                console.log("Event:", e);
                                const selectedGroup = allGroupMap.find(
                                  (data) => data.groupID === current_row.groupID
                                );
                                if (selectedGroup) {
                                  // setUpdateGroupValue(selectedGroup);
                                  setNewGroup(selectedGroup);
                                }
                                setEditMode(false);
                                console.log("Group Event:", current_row);
                                console.log("Selected Group:", selectedGroup);
                              }}
                              selectionMode={"checkbox"}
                              selection={selectedGroups}
                              onSelectionChange={(e) =>
                                setSelectedGroups(e.value)
                              }
                            >
                              {isMergeGroupActive && (
                                <Column selectionMode="multiple"></Column>
                              )}
                              <Column
                                //field="groupID"
                                header="Group Id"
                                sortable
                                body={(rowData) => (
                                  <Typography sx={{ maxWidth: "1rem" }}>
                                    {rowData.groupID}
                                  </Typography>
                                )}
                              ></Column>
                              <Column
                                //field="groupName"
                                header="Group Name"
                                body={(rowData) => (
                                  <Chip label={rowData.groupName} />
                                )}
                                sortable
                              ></Column>
                              <Column
                                field="phone"
                                header="Phone Number"
                                sortable
                              ></Column>
                              <Column
                                field="homePage"
                                header="Home page"
                                sortable
                              ></Column>
                              <Column
                                field="active"
                                header="Status"
                                sortable
                                body={(rowData) =>
                                  rowData.active ? (
                                    // <PrimeReactButton
                                    //   size="small"
                                    //   rounded
                                    //   raised
                                    //   label="Active"
                                    //   severity="success"
                                    // />
                                    <Chip
                                      size="small"
                                      label="Active"
                                      color="success"
                                    />
                                  ) : (
                                    // <PrimeReactButton
                                    //   size="small"
                                    //   label="Inactve"
                                    //   severity="danger"
                                    // />
                                    <Chip
                                      size="small"
                                      label="Inactve"
                                      color="error"
                                    />
                                  )
                                }
                              ></Column>
                            </DataTable>
                          </div>
                        </Grid>
                      </Grid>
                    </Container>
                  </div>
                )}

                {isGroupOrDepartmentEdit === 2 && (
                  <Grid container spacing={2} sx={{marginTop:"0.5rem"}}>
                  <Grid xs={12} sm={12} md={12} lg={4} xl={4}>
                    <Card style={{ padding: "1rem" ,border: "1px solid #e9e3e3",boxShadow: "3px 3px 3px #f4ecec",marginRight:'1rem',display: "grid",
                              justifyItems: "center",alignItems:"centers",borderRadius: "1rem",    height: "17rem"
                            }}>
                      <div id="edit-department">
                        {/* <br />
                <Dropdown
                  value={allDepartments.find(
                    (data) => data.deptID === updateDepartmentValue.deptID
                  )}
                  onChange={(e) => {
                    const selectedDepartment = allDepartments.find(
                      (data) => data.deptID === e.value.deptID
                    );
                    if (selectedDepartment) {
                      setUpdateDepartmentValue(selectedDepartment);
                      setNewDepartment(selectedDepartment);
                    }
                    console.log("Department Event:", e.value);
                    console.log("Selected Department:", selectedDepartment);
                  }}
                  options={allDepartments}
                  placeholder="Update or Delete Department"
                  optionLabel="deptName"
                />
                <br /> */}
                        <br />

                        <FloatLabel>
                          <InputText
                            id="deptID"
                            // type="number"
                            value={newDepartment.deptID}
                            onChange={(event) => {
                              // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                              setNewDepartment((prevState) => ({
                                ...prevState,
                                deptID: event.target.value,
                              }));
                            }}
                            invalid={dataAlreadyExists.department}

                            //   invalid={true}
                          />
                          {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                          <label for="deptID">Department Id</label>
                        </FloatLabel>
                        <br />
                        <FloatLabel>
                          <InputText
                            id="deptName"
                            // type="number"
                            value={newDepartment.deptName}
                            onChange={(event) => {
                              // const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                              setNewDepartment((prevState) => ({
                                ...prevState,
                                deptName: event.target.value,
                              }));
                            }}

                            //   invalid={true}
                          />
                          {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
                          <label for="deptName">Department Name</label>
                        </FloatLabel>
                        <br />
                        {editMode && (
                          <Button
                            variant="contained"
                            color="success"
                            onClick={handleDepartmentSave}
                            disabled={
                              newDepartment.deptID.length === 0 ||
                              newDepartment.deptName.length === 0
                            }
                            startIcon={<AddCircleIcon />}
                            size="small"
                          >
                            Add
                          </Button>
                        )}

                        

                        {!editMode && (
                          <Button
                            variant="contained"
                            color="success"
                            startIcon=<SaveIcon/>
                            size="small"
                                 
                                    sx={{marginRight:"1rem"}}
                            onClick={handleDepartmentRowUpdate}
                          >
                            Update
                          </Button>
                        )}

                        {!editMode && (
                          <Button
                            variant="contained"
                            color="error"
                             size="small"
                            startIcon=<DeleteIcon/>
                            onClick={() => {
                              setConfirmDialog(true);
                            }}
                          >
                            Delete
                          </Button>
                        )}
                        {!editMode && (
                          <IconButton onClick={resetGrouporDepartment}>
                            <ReplayIcon />
                          </IconButton>
                        )}
                      </div>
                    </Card>
                    </Grid>
                    <Grid xs={12} sm={12} md={12} lg={8} xl={8}>
                      <DataTable
                        value={allDepartments}
                        removableSort
                        paginator
                        rows={2}
                        //rowsPerPageOptions={[5, 10, 25, 50]}
                        className="UserInfoTableStyle dataTableStyle HeaderColor"
                        header={header}
                        globalFilter={globalFilter}
                        onRowClick={(e) => {
                          const current_row = e.data;
                          console.log("Event:", e);
                          const selectedDepartment = allDepartments.find(
                            (data) => data.deptID === current_row.deptID
                          );
                          if (selectedDepartment) {
                            // setUpdateGroupValue(selectedGroup);
                            setNewDepartment(selectedDepartment);
                          }
                          setEditMode(false);
                          console.log("Group Event:", current_row);
                          console.log(
                            "Selected Department:",
                            selectedDepartment
                          );
                        }}
                      >
                        <Column
                          field="deptID"
                          header="Department Id"
                          sortable
                        ></Column>
                        <Column
                          //field="deptName"
                          header="Department Name"
                          sortable
                          body={(rowData) => (
                                  <Chip label={rowData.deptName} />
                                )}
                        ></Column>
                      </DataTable>
                    </Grid>
                  </Grid>
                )}
              </Dialog>
            </Container>
          </TabPanel>

          <TabPanel value="2">
            <div>
              <Container maxWidth="sm" style={{ marginTop: "1.8rem" }}>
                <Grid container spacing={2}>
                  <Grid xs={6} alignItems="center">
                    <Typography>
                      First Log in required password change
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography>
                      <ToggleButton
                        onLabel="Yes"
                        offLabel="No"
                        onIcon="pi pi-check"
                        offIcon="pi pi-times"
                        checked={userDetails.firstLoginRequired}
                        onChange={(e) => {
                          setUserDetails((prevState) => ({
                            ...prevState,
                            firstLoginRequired: e.value,
                          }));
                        }}
                      />
                    </Typography>
                  </Grid>
                </Grid>
                <br />
                <Grid container spacing={2} alignItems="center">
                  <Grid xs={6}>
                    <Typography>Password Expiry Duration (days)</Typography>
                  </Grid>
                  <Grid xs={6}>
                    <InputNumber
                      value={userDetails.passwordExpiryDuration}
                      onValueChange={(e) => {
                        setUserDetails((prevState) => ({
                          ...prevState,
                          passwordExpiryDuration: e.value,
                        }));
                      }}
                      min={1}
                      max={365}
                      showButtons
                    />
                  </Grid>
                </Grid>
              </Container>
            </div>
          </TabPanel>

          <TabPanel value="3">
            <Container maxWidth="md" style={{ marginTop: "1.8rem" }}>
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} lg={5} xl={5}>
                  <Typography sx={{ textAlign: isMobile ? "center" : "" }}>
                    OP360 Pages
                  </Typography>
                  <ListBox
                    listStyle={{ height: "250px" }}
                    filter
                    multiple
                    value={userDetails.workflowAllottedPageList.map(
                      (item) => item.page
                    )}
                    onChange={(e) => {
                      console.log("e.value : ", e.value);
                      setUserDetails((prevState) => {
                        const updatedDetails = {
                          ...prevState,
                          workflowAllottedPageList: e.value.map((val) =>
                            prevState.allWorkflowPageList.find(
                              (item) => item.page === val
                            )
                          ),
                        };

                        // Combine allotted pages from both lists and remove duplicates
                        const newAllottedPages = [
                          ...new Set([
                            ...updatedDetails.workflowAllottedPageList,
                            ...updatedDetails.g360AllottedPageList,
                          ]),
                        ];

                        // Check if the selected workflow home page has changed
                        const allotedPagesArray = e.value;
                        if (
                          !allotedPagesArray.includes(
                            prevState.workFlowHomePage
                          )
                        ) {
                          return {
                            ...updatedDetails,
                            allotedPages: newAllottedPages,
                            workFlowHomePage: "", // Reset workFlowHomePage if it doesn't match
                          };
                        } else {
                          return {
                            ...updatedDetails,
                            allotedPages: newAllottedPages,
                          };
                        }
                      });
                    }}
                    options={
                      userDetails?.allWorkflowPageList
                        ? Array.from(userDetails.allWorkflowPageList).map(
                            (item) => item.page
                          )
                        : []
                    }
                    itemTemplate={(option) => {
                      const item = userDetails.allWorkflowPageList.find(
                        (item) => item.page === option
                      );
                      return (
                        <div>
                          <input
                            type="checkbox"
                            checked={userDetails.workflowAllottedPageList.some(
                              (selectedItem) => selectedItem.page === item.page
                            )}
                            readOnly
                            style={{ marginRight: "0.5rem" }}
                          />
                          {item.aliasName}
                        </div>
                      );
                    }}
                  />
                </Grid>
                <Grid xs={2}></Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  lg={5}
                  xl={5}
                  sx={{ marginTop: isMobile ? "1rem" : "" }}
                >
                  <div>
                    <Typography sx={{ textAlign: isMobile ? "center" : "" }}>
                      G360 Pages
                    </Typography>
                    <ListBox
                      filter
                      multiple
                      value={userDetails.g360AllottedPageList.map(
                        (item) => item.page
                      )}
                      onChange={(e) => {
                        setUserDetails((prevState) => {
                          const updatedDetails = {
                            ...prevState,
                            g360AllottedPageList: e.value.map((val) => {
                              return prevState.allG360PageList.find(
                                (item) => item.page === val
                              );
                            }),
                          };
                          const newAllottedPages = [
                            ...new Set([
                              ...updatedDetails.workflowAllottedPageList,
                              ...updatedDetails.g360AllottedPageList,
                            ]),
                          ];
                          if (prevState.g360HomePage !== e.value) {
                            return {
                              ...updatedDetails,
                              allotedPages: newAllottedPages,
                              g360HomePage: "", // Reset workFlowHomePage if it doesn't match
                            };
                          } else {
                            return {
                              ...updatedDetails,
                              allotedPages: newAllottedPages,
                            };
                          }
                        });
                      }}
                      options={
                        userDetails?.allG360PageList
                          ? Array.from(userDetails.allG360PageList).map(
                              (item) => item.page
                            )
                          : []
                      }
                      itemTemplate={(option) => {
                        const item = userDetails.allG360PageList.find(
                          (item) => item.page === option
                        );
                        return (
                          <div>
                            <input
                              type="checkbox"
                              checked={userDetails.g360AllottedPageList.some(
                                (selectedItem) =>
                                  selectedItem.page === item.page
                              )}
                              readOnly
                              style={{ marginRight: "0.5rem" }}
                            />
                            {item.aliasName}
                          </div>
                        );
                      }}
                    />
                  </div>
                </Grid>
              </Grid>
            </Container>
          </TabPanel>

          <TabPanel value="4">
            <div
              style={{
                display: "grid",
                justifyItems: "stretch",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div>
                <Typography style={{ marginBottom: "0.4rem" }}>
                  OP360 Homepage
                </Typography>
                <Dropdown
                  className="w-full md:w-16rem"
                  value={userDetails.workFlowHomePage}
                  onChange={(e) => {
                    setUserDetails((prevState) => ({
                      ...prevState,
                      workFlowHomePage: e.value,
                    }));
                  }}
                  filter
                  options={userDetails.workflowAllottedPageList.map((item) => ({
                    label: item.aliasName,
                    value: item.page,
                  }))}
                  placeholder="Select an OP360 Homepage"
                  invalid={
                    userDetails.workFlowHomePage === "" &&
                    userDetails.allotedPages.length > 0
                  }
                />
              </div>
              <br />
              <div>
                <Typography style={{ marginBottom: "0.4rem" }}>
                  G360 Homepage
                </Typography>
                <Dropdown
                  className="w-full md:w-16rem"
                  value={userDetails.g360HomePage}
                  onChange={(e) => {
                    setUserDetails((prevState) => ({
                      ...prevState,
                      g360HomePage: e.value,
                    }));
                  }}
                  filter
                  options={userDetails.g360AllottedPageList.map((item) => ({
                    label: item.aliasName,
                    value: item.page,
                  }))}
                  placeholder="Select a G360 Homepage"
                />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="5">
            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>Email</div>
              <div style={{ width: isMobile ? "100px" : "" }}>
                <Chip size="medium" label={userDetails.userID} />
              </div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                User Name
              </div>
              <div>{userDetails.userName}</div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                Phone Number
              </div>
              <div>{userDetails.phone}</div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                User Department
              </div>
              <div>{userDetails?.department?.deptName}</div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                marginBottom: "20px",
                columnGap: "0.5rem",
              }}
            >
              <div
                style={{
                  minWidth: "170px",
                  fontWeight: "bold",
                  marginBottom: "5px",
                }}
              >
                User Groups
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  columnGap: "0.5rem",
                  rowGap: "0.5rem",
                  width: isMobile ? "100px" : "",
                }}
              >
                {userDetails.group.map((page, index) => (
                  <Chip
                    variant="outlined"
                    color="warning"
                    key={index}
                    label={page.groupName}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  minWidth: "170px",
                  fontWeight: "bold",
                  marginBottom: "5px",
                }}
              >
                Alloted Pages
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  columnGap: "0.5rem",
                  rowGap: "0.5rem",
                  width: isMobile ? "100px" : "",
                }}
              >
                {userDetails?.allotedPages?.map((group, index) => (
                  <Chip
                    variant="outlined"
                    color="info"
                    key={index}
                    label={group?.page}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                Green360 Homepage
              </div>
              <div>{userDetails.g360HomePage}</div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                OP360 Homepage
              </div>
              <div>{userDetails.workFlowHomePage}</div>
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                Green360 Admin
              </div>
              {userDetails.g360Admin ? (
                <CheckCircleOutlineIcon style={{ color: "green" }} />
              ) : (
                <CancelIcon style={{ color: "red" }} />
              )}
            </div>

            <div
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ minWidth: "170px", fontWeight: "bold" }}>
                Status
              </div>
              {userDetails.active ? (
                <CheckCircleOutlineIcon style={{ color: "green" }} />
              ) : (
                <CancelIcon style={{ color: "red" }} />
              )}
            </div>

            <center>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                sx={{ borderRadius: "2rem" }}
                color="success"
                onClick={handleSaveOrUpdateUser}
                // disabled={tabValue === "1"}
              >
                {location.state?.userID ? "Update" : "Add"} User
              </Button>
            </center>
          </TabPanel>
        </TabContext>
        {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
        <div
          style={{
            display: "flex",
            justifyContent: tabValue === "1" ? "flex-end" : "space-between",
            padding: "1rem",
          }}
        >
          {tabValue !== "1" && (
            <PrimeReactButton
              variant="contained"
              size="small"
              rounded
              label="Back"
              icon="pi pi-arrow-left"
              severity="secondary"
              onClick={handleBack}
              disabled={tabValue === "1"}
            />
          )}
          {tabValue !== "5" && (
            <PrimeReactButton
              rounded
              size="small"
              label="Next"
              iconPos="right"
              icon="pi pi-arrow-right"
              variant="contained"
              color="primary"
              onClick={handleChange}
              disabled={tabValue === "5" || userDetails.userID === ""}
            />
          )}
        </div>

        <SnackbarComponent
          openPopup={snackbarOpen}
          setOpenPopup={setSnackbarOpen}
          dialogMessage={snackbarMessage}
          snackbarSeverity={snackbarSeverity}
        />

        <div>
          <CustomDialog
            open={confirmDialog}
            setOpen={setConfirmDialog}
            proceedButtonText={"Delete"}
            cancelButtonText={"Cancel"}
            proceedButtonClick={
              isGroupOrDepartmentEdit === 1
                ? deleteGroupRow
                : isGroupOrDepartmentEdit === 2
                ? deleteDepartmentRow
                : undefined
            }
          />
        </div>
      </div>
    </Container>
  );
}
