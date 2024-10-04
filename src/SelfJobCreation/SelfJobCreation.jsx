import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import scanImg from "./resources/scan.jpg";
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import CardHeader from "@mui/material/CardHeader";
import "./SelfJob.css";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import debounce from "lodash.debounce";
import {
  createNewAutoJob,
  getAssetLogbooks,
  getpendingJobDetails,
  getPendingJobInfoforLogbook,
} from "./SelfJobCreationAPI";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import { Fragment, useRef, useState } from "react";
import { useEffect } from "react";
import PendingJobsModal from "./PendingJobsModal";
import MultipleLogbookModal from "./MultipleLogbookModal";
import DisabledByDefaultRoundedIcon from "@mui/icons-material/DisabledByDefaultRounded";
import EditIcon from "@mui/icons-material/Edit";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import SendIcon from "@mui/icons-material/Send";
import {
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { useLocation, useNavigate } from "react-router-dom";
import SelectAssetModal from "./SelectAssetModal";
import dayjs from "dayjs";
import UsersDropdown from "../components/shared/UsersDropdown/UsersDropdown.component";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { motion, AnimatePresence, stagger } from "framer-motion";

import { assetInfoByAssetIdApi, getAllAssetGroups } from "../Logbook Asset/LogbookAssetApi";
import {
  getAllActiveFormInfo,
  getAllTransactions,
} from "../Logbook/LogbookApi";
import {
  fetchAllotedPagesByUserId,
  fetchAllotedPagesByuserID,
} from "../CommonAPI";
import { Dropdown as PrimeReactDropdown } from "primereact/dropdown";
import { setLocalVariablesForSelfJob } from "./SelfJobHelper";
import { Fieldset } from "primereact/fieldset";
import {
  fetchAllUsers,
  getUserDetailsByUserID,
} from "../UserModuleUpdated/UsermoduleApi";
import { createTheme } from "@mui/material/styles";

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: "center",
  color: theme.palette.text.secondary,
}));

export default function SelfJobCreation() {
  const defaultTheme = createTheme(); // Directly create the theme
  const isMobile = useMediaQuery(defaultTheme.breakpoints.down("sm")); // Use breakpoints from default theme
  /**
   * ***************************All useStates here **********************************
   */
  const env_userID = process.env.REACT_APP_USERID;

  const navigate = useNavigate();

  const [assetIdScan, setAssetIdScan] = useState("");
  const [assetIdScanError, setAssetIdScanError] = useState(false);
  const [clearVisible, setClearVisible] = useState(false);

  //for Asset Properties
  const logbookAssetPropsName = ["Asset Name", "Asset Id"];
  const logbookAssetPropsValues = ["assetName", "id"];

  //for Logbook Properties
  const logBookProps = ["Logbook Name", "Logbook Id", "Logbook Version"];
  const logBookPropsValue = ["formName", "formID", "versionNumber"];

  const [allActiveFormsMap, setAllActiveFormsMap] = useState([]);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("info");

  const [openPendingJobDlg, setOpenPendingJobDlg] = useState(false);
  const [openMultipleLogbookModal, setOpenMultipleLogbookModal] =
    useState(false);
  const [openSelectAssetModal, setOpenSelectAssetModal] = useState(false);

  // const[selectedForm,setSelectedForm]=useState({})

  //these are the logbook details of Selected Logbook Info
  const [currentAssetInfo, setCurrentAssetInfo] = useState({});
  const [currentLogbookInfo, setCurrentLogbookInfo] = useState({});

  const [multipleLogbooksDropdown, setMultipleLogbookDropdown] = useState(null);
  const [selectedLogbook, setSelectedLogbook] = useState(""); //this is the dropdown value selected in MultipleLogbookModal

  const [
    pendingJobDetailsForSelectedAsset,
    setPendingJobDetailsForSelectedAsset,
  ] = useState({});

  const [mainLogbookSelection, setMainLogbookSelection] = useState(""); //for main dropdown of logbook
  const logbookSelectRef = useRef(null);

  const [allUsersData, setAllUsersData] = useState([]);
  const [approverList, setApproverList] = useState([]);

  const [currentLogbookApprover, setCurrentLogbookApprover] = useState(""); //later on it will change dynamically
  const [booleanSelfApproved, setBooleanSelfApproved] = useState(true);

  //for Select Asset Modal
  const [assetGroupList, setAssetGroupList] = useState([]);
  const [selectedNode, setSelectedNode] = useState({});

  //add on
  const [currentAutoJobName, setCurrentAutoJobNAme] = useState(`Self job`);
  const location = useLocation();

  function formConstructor(formName, formId) {
    return {
      formName: formName,
      formId: formId,
    };
  }

  function createUserDropdown(userName, userValue) {
    return {
      userName: userName,
      userValue: userValue,
    };
  }

  function createAssetGroupDropDown(groupName, groupId) {
    return {
      groupName: groupName,
      groupId: groupId,
    };
  }

  async function fetchDataForAssetGroup() {
    let assetGroupData = await getAllAssetGroups();
    console.log("Asset Group from API : ", assetGroupData);
    if (assetGroupData) {
      assetGroupData = assetGroupData.map((item, index) => {
        return createAssetGroupDropDown(item.groupName, item.groupId);
      });
    }

    if (assetGroupData) {
      setAssetGroupList(assetGroupData);
    }
  }

  const fetchAllActiveForms = async () => {
    console.log("fetchAllActiveForms() called");
    // const userID='info@greenwave.co.in'
    let userID = sessionStorage.getItem(env_userID);
    userID = decryptTokenId(userID);
    console.log("Current userID : ", userID);

    const userDetails = await getUserDetailsByUserID(userID);

    let currentUserGroupDetails = [];
    if (userDetails) {
      currentUserGroupDetails = userDetails.group.map((data) => {
        return data.groupID;
      });
    }

    let finalFormList = [];
    const allForms = await getAllActiveFormInfo();

    if (allForms) {
      allForms.forEach((logbook) => {
        if (
          currentUserGroupDetails.some((data) =>
            logbook.userGroup.split(",").includes(data)
          )
          // || userDetails.department.deptId.trim().toLowerCase() === logbook.department.trim().toLowerCase()
        ) {
          finalFormList.push(logbook);
        }
      });
    }

    console.log("Final Logbook forms :", finalFormList);
    let map = new Map();
    if (finalFormList) {
      finalFormList.forEach((form) => {
        console.log("Form : ", form);
        map.set(form.formID, form);
      });
      setAllActiveFormsMap(map);
      console.log("Form Map : ", map);
    }
  };

  const userHasPageAccess = async () => {
    console.log("userHasPageAccess() called ");
    const allotedPages = await fetchAllotedPagesByUserId();
    console.log("Alloted pages : ", allotedPages);

    if (allotedPages) {
      const current_path = location.pathname;
      const index = allotedPages
        .filter((page) => page !== null)
        .findIndex((data) => data.toLowerCase() === current_path);
      if (index === -1) {
        navigate("/restricted");
      }
    }
  };
  useEffect(() => {
    console.log("UseEffect called");
    extendTokenExpiration();
    userHasPageAccess();
    fetchAllActiveForms();
    getAllUsers();
    fetchDataForAssetGroup();
  }, []);

  useEffect(() => {
    if (assetIdScan === "") {
      setClearVisible(false);
      setCurrentAssetInfo({});
      setCurrentLogbookInfo({});
      return;
    }
    const delayDebounceFn = setTimeout(() => {
      console.log("Current AssetId Scan : ", assetIdScan);
      updateAsset(assetIdScan);
    }, 800);

    return () => clearTimeout(delayDebounceFn);
  }, [assetIdScan]);

  const updateAsset = async (assetStr) => {
    //setAssetIdScan(e.target.value);
    try {
      console.log("updateAsset() called ");
      setClearVisible(true);
      const scanStr = assetStr;
      console.log("Updated Scan Asset Id : ", scanStr);
      if (scanStr === "") return;

      //call for API
      const scanStrAssetDetails = await assetInfoByAssetIdApi(scanStr);
      console.log("Selected Asset Details", scanStrAssetDetails);
      if (scanStrAssetDetails) {
        setCurrentAssetInfo(scanStrAssetDetails);
      }
      const pendingJobDetails = await getpendingJobDetails(scanStr);
      console.log("Pending Job Details : ", pendingJobDetails);

      setAssetIdScanError(false);

      if (pendingJobDetails && pendingJobDetails.jobid) {
        //This is the moment the pending job Modal will be shown
        setPendingJobDetailsForSelectedAsset(pendingJobDetails);
        setOpenPendingJobDlg(true);
      } else if (
        scanStrAssetDetails.logbook &&
        scanStrAssetDetails.logbook.length > 0
      ) {
        //setOpenMultipleLogbookModal(true)
        if (scanStrAssetDetails.logbook.length === 1) {
          console.log("LogbookList Size is 1");
          const currentLogbook = scanStrAssetDetails.logbook[0];//It is returning the formId which is an integer
          console.log("Current Logbook : ", currentLogbook);
          if (allActiveFormsMap.get(currentLogbook)) {
            console.log(
              "Form Id found in map : ",
              allActiveFormsMap.get(currentLogbook)
            );
            // setSelectedForm(allActiveFormsMap.get(currentLogbook))
          }
        } else {
          console.log("Logbook List size is greater than 1");
          console.log("Currently Active Forms Map : ", allActiveFormsMap);
          console.log(
            "Logbook List of the selected Asset : ",
            scanStrAssetDetails.logbook
          );
          const dropdownList = [];
          scanStrAssetDetails.logbook.forEach((formId) => {
            if (allActiveFormsMap.get(formId)) {
              dropdownList.push(
                // new formConstructor(
                //   allActiveFormsMap.get(formId)?.formName,
                //   formId
                // )
                allActiveFormsMap.get(formId)
              );
            }
          });
          console.log(
            "New Dropdown list for Multiple Logbooks => ",
            dropdownList
          );
          console.log(allActiveFormsMap);
          // console.log("****",allActiveFormsMap.get("86"))
          setMultipleLogbookDropdown(dropdownList);
          setOpenMultipleLogbookModal(true);
        }
      } else {
        setAssetIdScanError(true);
        setSnackbarMessage("No Active Logbook found for Selected Asset");
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      }
    } catch (e) {
      setAssetIdScanError(true);
      setSnackbarMessage("Error !");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  // const handleAssetIdChange = debounce(updateAsset, 800); // creating a debouncing effect of 800ms

  const handleMainLogbookChange = async (e) => {
    console.log("handleMainLogbookChange() called");
    setAssetIdScan("");
    setCurrentAssetInfo({});
    setCurrentLogbookInfo({});

    const currentLogbookKey = e.target.value;
    setMainLogbookSelection(currentLogbookKey);
    // const formDetails = allActiveFormsMap.get(currentLogbookKey);
    const formDetails = currentLogbookKey;
    console.log("formDetails", formDetails);

    const currentUser = decryptTokenId(sessionStorage.getItem(env_userID));
    const pendingLogBookFormDetails = await getPendingJobInfoforLogbook(
      formDetails.formName,
      formDetails.formID,
      formDetails.versionNumber,
      currentUser
    );
    if (!pendingLogBookFormDetails) {
      setSnackbarMessage("Error !");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }
    console.log("pendingLogBookFormDetails : ", pendingLogBookFormDetails);
    if (pendingLogBookFormDetails && pendingLogBookFormDetails.jobid) {
      console.log("Pending Form Details : ", pendingLogBookFormDetails);
      setPendingJobDetailsForSelectedAsset(pendingLogBookFormDetails);
      setOpenPendingJobDlg(true);
      return;
    }
    if (formDetails) {
      setCurrentLogbookInfo(formDetails);
    }

    //While changing the logbook I have to check that
    //whether that particular user has already started any job previously with respect to that logbook
    //then it will automatically navigate to the logbook with the required data...
    //Starting new will approve the previous job and will initiate a new job whole new
  };

  async function getAllUsers() {
    console.log("getAllApprover()");
    let userList = await fetchAllUsers();
    console.log("User List from API : ", userList);
    if (userList) {
      const activeUsers=userList.filter(user=>user.active)
      setAllUsersData(activeUsers);
    }

    if (userList) {
      let approverList = [];
      userList.filter(user=>user.active).forEach((user) => {
        if (
          user.allotedPages.some(
            (data) => data.page.toLowerCase() === "job reviewer" 
          )
        )
          approverList.push(
            createUserDropdown("(" + user.userName + ")", user.userID)
          );
      });
      console.log("Current Approver List : ", approverList);
      setApproverList(approverList);
    }

    // setCurrentLogbookApprover("info@greenwave.co.in"); //Later on it wil change dynamically
    setCurrentLogbookApprover(
      decryptTokenId(sessionStorage.getItem(env_userID))
    );
    // setCurrentAutoJobNAme(`Auto job created by ${decryptTokenId(sessionStorage.getItem("username"))}`)
  }

  const handleSelfApproverChange = (event) => {
    console.log("handleSelfApproverChange() called ", event.target.checked);
    const checked = event.target.checked;
    setBooleanSelfApproved(event.target.checked);
    if (checked) {
      // setCurrentLogbookApprover("info@greenwave.co.in"); //Later on it will change dynamically
      setCurrentLogbookApprover(
        decryptTokenId(sessionStorage.getItem(env_userID))
      );
      // setCurrentAutoJobNAme(`Auto job created by ${decryptTokenId(sessionStorage.getItem("username"))}`)
    } else {
      setCurrentLogbookApprover("");
    }
  };

  const handleSelectAssetModal = () => {
    console.log("handleSelectAssetModal() called ");
    setAssetIdScan("");
    setMainLogbookSelection("");
    setOpenSelectAssetModal(true);
  };

  function createAutoJob(
    jobid,
    activityid,
    jobname,
    assetid,
    assetname,
    logbookid,
    formname,
    logbookversion,
    performer,
    reviewer,
    status
  ) {
    return {
      jobid: jobid,
      activityid: activityid !== undefined ? activityid : null,
      // jobname: "Auto job created by " + jobname,
      jobname: jobname,
      assetid: assetid !== undefined ? assetid : null,
      assetname: assetname !== undefined ? assetname : null,
      logbookid: logbookid,
      formname: formname,
      logbookversion: logbookversion,
      performer: performer,
      reviewer: reviewer,
      //activitystarttime: activitystarttime,
      status: status,
    };
  }

  const handleFinalProceedClick = async () => {
    // const jobId = state.jobId;
    // const activityId = state.activityId;
    // const userID = state.userID;
    // const formName = state.formName;
    // const versionNumber = state.versionNumber;
    // const transactionData = state.transactionData;

    console.log("handleFinalProceedClick() called");
    const generateJobId = "AJ" + dayjs().format("YYYYMMDDTHHmmssSSS");
    const generateActivityId = "AA" + dayjs().format("YYYYMMDDTHHmmssSSS");
    console.log("Generated JobId : ", generateJobId);
    console.log("Generated ActivityId : ", generateActivityId);
    const newAutoJob = createAutoJob(
      generateJobId,
      generateActivityId,
      // "info@greenwave.co.in", //Later on it will be changed dynamically ....
      // decryptTokenId(sessionStorage.getItem("username")),//Auto Job created by <> will be changed
      currentAutoJobName,
      currentAssetInfo.id,
      currentAssetInfo.assetName,
      currentLogbookInfo.formID,
      currentLogbookInfo.formName,
      currentLogbookInfo.versionNumber,
      // "info@greenwave.co.in",
      decryptTokenId(sessionStorage.getItem(env_userID)),
      currentLogbookApprover,
      "Started"
    );

    console.log("New Auto Job Object : ", newAutoJob);
    const success = await createNewAutoJob(newAutoJob);
    const currentTransactionData = await getAllTransactions(
      generateJobId,
      generateActivityId,
      currentLogbookInfo.formName,
      currentLogbookInfo.versionNumber
    );
    console.log("Current Transaction Data from API : ", currentTransactionData);
    if (!currentTransactionData) {
      console.error("Transaction Data fetch failed !");
      setSnackbarMessage("Error !");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }
    if (success) {
      localStorage.setItem("jobId", generateJobId);
      localStorage.setItem("activityId", generateActivityId);
      localStorage.setItem("formName", currentLogbookInfo.formName);
      localStorage.setItem("versionNumber", currentLogbookInfo.versionNumber);
      //Setting Local Variables
      setLocalVariablesForSelfJob(
        generateJobId,
        generateActivityId,
        currentAutoJobName,
        currentLogbookApprover,
        decryptTokenId(sessionStorage.getItem(env_userID)),
        "Started",
        "",
        currentLogbookInfo.formName,
        currentLogbookInfo.versionNumber,
        dayjs().format("DD-MM-YYYY HH:mm:ss")
      );
      navigate(
        "/workflow/LogbookForm"
        //   , {
        //   state: {
        //     jobId: generateJobId,
        //     activityId: generateActivityId,
        //     // userID: "info@greenwave.co.in", //Later on it will be changed dynamically
        //     userID: currentLogbookApprover,
        //     formName: currentLogbookInfo.formName,
        //     versionNumber: currentLogbookInfo.versionNumber,
        //     transactionData: currentTransactionData.length > 0 ? currentTransactionData[currentTransactionData.length-1]:{},
        //   },
        // }
      );
    } else {
      setSnackbarMessage("Error initializing Autojob ! ");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  return (
    <div>
      {openPendingJobDlg && (
        <PendingJobsModal
          openPendingJobDlg={openPendingJobDlg}
          setOpenPendingJobDlg={setOpenPendingJobDlg}
          pendingJobDetailsForSelectedAsset={pendingJobDetailsForSelectedAsset}
          snackbarSeverity={snackbarSeverity}
          setSnackbarSeverity={setSnackbarSeverity}
          snackbarOpen={snackbarOpen}
          setSnackbarOpen={setSnackbarOpen}
          snackbarMessage={snackbarMessage}
          setSnackbarMessage={setSnackbarMessage}
          currentLogbookApprover={currentLogbookApprover}
          currentAutoJobName={currentAutoJobName}
          setMainLogbookSelection={setMainLogbookSelection}
        />
      )}
      <MultipleLogbookModal
        openMultipleLogbookModal={openMultipleLogbookModal}
        setOpenMultipleLogbookModal={setOpenMultipleLogbookModal}
        currentLogbookInfo={currentLogbookInfo}
        setCurrentLogbookInfo={setCurrentLogbookInfo}
        multipleLogbooksDropdown={multipleLogbooksDropdown}
        selectedLogbook={selectedLogbook}
        setSelectedLogbook={setSelectedLogbook}
        allActiveFormsMap={allActiveFormsMap}
        setPendingJobDetailsForSelectedAsset={
          setPendingJobDetailsForSelectedAsset
        }
        setOpenPendingJobDlg={setOpenPendingJobDlg}
      />
      <SelectAssetModal
        openSelectAssetModal={openSelectAssetModal}
        setOpenSelectAssetModal={setOpenSelectAssetModal}
        assetGroupList={assetGroupList}
        selectedNode={selectedNode}
        setSelectedNode={setSelectedNode}
        setCurrentAssetInfo={setCurrentAssetInfo}
        currentAssetInfo={currentAssetInfo}
        currentLogbookInfo={currentLogbookInfo}
        setCurrentLogbookInfo={setCurrentLogbookInfo}
        setOpenPendingJobDlg={setOpenPendingJobDlg}
        pendingJobDetailsForSelectedAsset={pendingJobDetailsForSelectedAsset}
        setPendingJobDetailsForSelectedAsset={
          setPendingJobDetailsForSelectedAsset
        }
        allActiveFormsMap={allActiveFormsMap}
      />
      <Container maxWidth="md">
        <Grid container spacing={12}>
          <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
            <Card
              sx={{
                //width: { xs: "100%", sm: "90%", md: "27rem" },
                // width:"100%",
                // height: "34rem",
                //marginLeft: "45px",
                borderRadius: 2,
                boxShadow: 1,
              }}
              //elevation={2}
            >
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: "1rem",
                  padding: "0.5rem 0",
                }}
              >
                Scan Barcode
              </Typography>
              <Divider />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <CardMedia
                    sx={{
                      height: 265,
                      width: 265,
                      objectFit: "contain",
                      marginLeft: "auto",
                      marginRight: "auto",
                      marginTop: "0.8rem",
                    }}
                    image={scanImg}
                    title="scanner"
                  />
                </Grid>
                <Grid item xs={12}>
                  <CardContent sx={{ textAlign: "center", margin: "0 4rem" }}>
                    <Stack direction="column" spacing={2}>
                      <TextField
                        variant="outlined"
                        label="Asset-ID"
                        size="small"
                        value={assetIdScan}
                        InputProps={{
                          endAdornment: clearVisible && (
                            <InputAdornment position="end">
                              <Tooltip title="Clear">
                                <IconButton
                                  aria-label="clear search"
                                  onClick={() => {
                                    setAssetIdScan("");
                                    setAssetIdScanError(false);
                                  }}
                                >
                                  <DisabledByDefaultRoundedIcon />
                                </IconButton>
                              </Tooltip>
                            </InputAdornment>
                          ),
                        }}
                        error={assetIdScanError}
                        onChange={(e) => {
                          setAssetIdScan(e.target.value);
                          setMainLogbookSelection("");
                          setCurrentLogbookInfo({});
                        }}
                      ></TextField>
                      <Chip
                        label="Or Select Logbook"
                        variant="filled"
                        // onClick={() => {
                        //   console.log("Chip clicked");
                        //   logbookSelectRef.current.click();
                        // }}
                      />
                      {/* <FormControl fullWidth>
                <InputLabel id="Select Logbook">Select Logbook</InputLabel>
                <Select
                  value={mainLogbookSelection}
                  label="Select Logbook"
                  onChange={handleMainLogbookChange}
                  ref={logbookSelectRef}
                >
                  {allActiveFormsMap &&
                    Array.from(allActiveFormsMap).map(([keys, values]) => (
                      <MenuItem
                        sx={{ maxHeight: "200px" }}
                        value={keys}
                        key={keys}
                        component={motion.div}
                        whileHover={{ scale: 1.1, originX: 0 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {values.formName}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl> */}
                      <PrimeReactDropdown
                        value={mainLogbookSelection}
                        onChange={(e) => handleMainLogbookChange(e)}
                        placeholder="Select Logbook"
                        filter
                        optionLabel="formName"
                        options={Array.from(allActiveFormsMap.values())}
                        clearIcon
                      />
                      <Chip
                        label="Or Select An Asset"
                        variant="filled"
                        onClick={handleSelectAssetModal}
                      />
                    </Stack>
                  </CardContent>
                </Grid>
              </Grid>
            </Card>
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
            <Card
              sx={{
                //width: { xs: "100%", sm: "90%", md: "27rem" },
                // width:"100%",
                // height: "34rem",
                // marginLeft: "45px",
                borderRadius: 2,
                boxShadow: 1,
              }}
            >
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: "1rem",
                  padding: "0.5rem 0",
                }}
              >
                Selected Logbook Info
              </Typography>
              <Divider />

              <CardContent
                sx={{
                  marginLeft: "0.9rem",
                  marginTop: "0.2rem",
                  marginRight: "0.9rem",
                  padding: "0",
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Fieldset
                      className="fieldSetStyle"
                      style={{ marginTop: "0.5rem" }}
                      legend="Asset Info"
                    >
                      {logbookAssetPropsName.map((element, index) => (
                        <Fragment key={index}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={4}
                            sx={{ marginBottom: "0.7rem" }}
                          >
                            <Stack
                              direction="column"
                              spacing={4}
                              width={"120px"}
                            >
                              <div
                                style={{
                                  fontWeight: "500",
                                  fontSize: "0.85rem",
                                }}
                              >
                                {element}
                              </div>
                            </Stack>
                            <Stack direction="column" spacing={4}>
                              <div style={{ fontSize: "0.85rem" }}>
                                {
                                  currentAssetInfo[
                                    logbookAssetPropsValues[index]
                                  ]
                                }
                              </div>
                            </Stack>
                          </Stack>
                        </Fragment>
                      ))}
                    </Fieldset>
                  </Grid>
                  <Grid item xs={12}>
                    <Fieldset
                      className="fieldSetStyle"
                      style={{ marginTop: "0rem" }}
                      legend="Logbook Info"
                    >
                      {logBookProps.map((element, index) => (
                        <Fragment key={index}>
                          <Stack
                            direction="row"
                            spacing={4}
                            sx={{ marginBottom: "0.7rem" }}
                            alignItems="center"
                          >
                            <Stack
                              direction="column"
                              spacing={4}
                              width={"120px"}
                            >
                              <div
                                style={{
                                  fontWeight: "500",
                                  fontSize: "0.85rem",
                                }}
                              >
                                {element}
                              </div>
                            </Stack>
                            <Stack direction="column" spacing={4}>
                              <div
                                style={{
                                  marginTop: "0px",
                                  fontSize: "0.85rem",
                                }}
                              >
                                {currentLogbookInfo[
                                  logBookPropsValue[index]
                                ] === null ||
                                currentLogbookInfo[logBookPropsValue[index]] ===
                                  undefined ? (
                                  ""
                                ) : (
                                  <Chip
                                    size="small"
                                    label={
                                      currentLogbookInfo[
                                        logBookPropsValue[index]
                                      ]
                                    }
                                  />
                                )}
                              </div>
                            </Stack>
                          </Stack>
                        </Fragment>
                      ))}
                    </Fieldset>
                  </Grid>
                  <Grid item xs={12}>
                    <Fieldset
                      className="fieldSetStyle"
                      style={{ marginTop: "0rem", marginBottom: "0.5rem" }}
                      legend="Approver Info"
                    >
                      <div
                      // style={{
                      //   display: "flex",
                      //   justifyContent: "space-between",
                      // }}
                      >
                        <Stack
                          direction="row"
                          spacing={4}
                          sx={{ marginBottom: "0.2rem" }}
                          alignItems="center"
                        >
                          <Stack direction="column" spacing={4} width={"120px"}>
                            <div
                              style={{ fontWeight: "500", fontSize: "0.85rem" }}
                            >
                              Select Approver
                            </div>
                          </Stack>
                          <Stack direction="column" spacing={4}>
                            <div style={{ marginTop: "0px" }}>
                              <UsersDropdown
                                usersDropdownList={approverList}
                                selectedOption={currentLogbookApprover}
                                disabled={booleanSelfApproved}
                                handleDropdownChange={(e) => {
                                  setCurrentLogbookApprover(e.target.value);
                                  // setCurrentAutoJobNAme(`Auto job created by ${e.target.value}`);
                                }}
                                style={{
                                  height: "30px",
                                  width: isMobile ? "6rem" : "10rem",
                                }}
                              />
                            </div>
                          </Stack>
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={4}
                          sx={{ marginBottom: "0.2rem" }}
                          alignItems="center"
                        >
                          <Stack direction="column" spacing={4} width={"120px"}>
                            <div
                              style={{ fontWeight: "500", fontSize: "0.85rem" }}
                            >
                              Self Approved
                            </div>
                          </Stack>
                          <Stack direction="column" spacing={4}>
                            <div style={{ marginTop: "0px" }}>
                              <Checkbox
                                checked={booleanSelfApproved}
                                onChange={(event) =>
                                  handleSelfApproverChange(event)
                                }
                                inputProps={{ "aria-label": "controlled" }}
                              />
                            </div>
                          </Stack>
                        </Stack>
                      </div>
                      {
                        <Stack
                          direction="row"
                          spacing={4}
                          sx={{ marginBottom: "0.2rem" }}
                          alignItems="center"
                        >
                          <Stack direction="column" spacing={4} width={"120px"}>
                            <div
                              style={{
                                fontWeight: "500",
                                fontSize: "0.85rem",
                              }}
                            >
                              Auto Job Name
                            </div>
                          </Stack>
                          <Stack direction="column" spacing={4}>
                            <div style={{ marginTop: "0px" }}>
                              <TextField
                                disabled={
                                  !(
                                    currentLogbookApprover.length > 0 &&
                                    currentLogbookInfo.formID
                                  )
                                }
                                size="small"
                                style={{ width: isMobile ? "6rem" : "10rem" }}
                                value={currentAutoJobName}
                                label="Job Name"
                                variant="outlined"
                                onChange={(e) =>
                                  setCurrentAutoJobNAme(e.target.value)
                                }
                              />
                            </div>
                          </Stack>
                        </Stack>
                      }
                    </Fieldset>
                  </Grid>
                </Grid>
              </CardContent>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    sx={{ marginBottom: "0.5rem" }}
                    startIcon={<SendIcon />}
                    onClick={handleFinalProceedClick}
                    disabled={
                      !(
                        currentLogbookApprover.length > 0 &&
                        currentLogbookInfo.formID
                      )
                    }
                  >
                    Proceed
                  </Button>
                }
              </div>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <SnackbarComponent
        openPopup={snackbarOpen}
        setOpenPopup={setSnackbarOpen}
        dialogMessage={snackbarMessage}
        snackbarSeverity={snackbarSeverity}
      />
    </div>
  );
}
