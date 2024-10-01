import React, { useEffect, useRef, useState } from "react";
import "./styles.css";
import dayjs from "dayjs";
import Box from "@mui/material/Box";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
//import DeleteIcon from "@mui/icons-material/Delete";
import CardHeader from "@mui/material/CardHeader";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { TreeView } from "@mui/x-tree-view/TreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import CustomDatePicker from "./dateComp";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import Typography from "@mui/material/Typography";
import { Toast } from "primereact/toast";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CircularProgress from "@mui/material/CircularProgress";
import HomeIcon from "@mui/icons-material/Home";
//import AddCircleIcon from '@mui/icons-material/AddCircle';
import AddIcon from "@mui/icons-material/Add";
import {
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  Divider,
  Fab,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Stack,
  Tooltip,
} from "@mui/material";
//import { Dialog } from "@mui/material";
import { Dialog } from "primereact/dialog";
//import CustomTree from "../../../components/Tree/tree.component";
import CustomTreeView from "../components/shared/tree/tree.component";
import { Dropdown } from "primereact/dropdown";
import CustomDialog from "../components/shared/dialog/dialog.component";
import Textfield from "../components/shared/textfield/textfield.component";
import CustomButton from "../components/shared/button/button.component";
import { useLocation, useNavigate } from "react-router-dom";
import { display, fontWeight, margin, width } from "@mui/system";
import ReplyIcon from "@mui/icons-material/Reply";
import DialogTitle from "@mui/material/DialogTitle";
import { Groups, Visibility } from "@mui/icons-material";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
//import Dropdown from "../components/shared/Dropdown1/dropdown";
import {
  getAllDepartments,
  deleteAnAssetGroup,
  handlePostData,
  getAssetGroupTree,
  getGroupByGroupId,
  CheckAssetGroupExists,
} from "../Logbook Asset/LogbookAssetApi";
import { MultiSelect } from "primereact/multiselect";
import { getAllActiveFormInfo, getAllFormInfo } from "../Logbook/LogbookApi";
import QRCode from "react-qr-code";
import AssetMasterTest from "./AssetMasterTest";
import { ProgressBar } from "primereact/progressbar";
import { getAllGroupDetails } from "../UserModuleUpdated/UsermoduleApi";
const DB_IP = process.env.REACT_APP_SERVERIP;

export default function AssetCreation({
  assetGroupId,
  assetGroupName,
  allAssetGroups,
}) {
  const toast = useRef(null);
  const [selectedPlantAndProject, setSelectedPlantAndProject] = useState({
    plantId: "",
    project: "",
  });
  const [showCreation, setShowCreation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAssetAssociated, setIsAssetAssociated] = useState(false);

  const [plantIdList, setPlantIdList] = useState([]);
  const [projectList, setProjectList] = useState([]);
  const [snackbarText, setSnackbarText] = useState("Data saved !");
  const [snackbarSeverity, setsnackbarSeverity] = useState("success");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [categoryError, setCategoryError] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isError, setIsError] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [childNodeName, setChildNodeName] = useState("");
  const [childNodeId, setChildNodeId] = useState("");
  const [rootNodeName, setRootNodeName] = useState("");
  const [data, setData] = useState(null);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState(0);
  const [description, setDescription] = useState("");
  const [warrantyEndDate, setwarrantyEndDate] = useState(dayjs());
  const [supportEndDate, setSupportEndDate] = useState(dayjs());
  const [selectedImage, setSelectedImage] = useState(null);
  const [postDataStatus, setPostDataStatus] = useState(null);
  const [selectedImageBytes, setSelectedImageBytes] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  // const [plantId, setPlantId] = useState("P009");
  const [plantid, setPlantid] = useState(null);
  const [showAddItemButton, setShowAddItemButton] = useState(false);
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 });
  const [clickedNode, setClickedNode] = useState(null);
  const [visible, setVisible] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [isEditing, setIsEditing] = useState(false); // To track if the node is being edited
  const [isEditingMake, setIsEditingMake] = useState(false); // To track if the node is being edited
  const [isEditingModel, setIsEditingModel] = useState(false); // To track if the node is being edited
  const [isEditingSerialNo, setIsEditingSerialNo] = useState(false);
  const [isEditingCapacity, setIsEditingCapacity] = useState(false); // To track if the node is being edited
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [isEditingGroups, setIsEditingGroups] = useState(false);
  const [isEditingLogbooks, setIsEditingLogbooks] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false); // To track if the node is being edited
  const [isEditingWarrantyDate, setIsEditingWarrantyDate] = useState(false); // To track if the node is being edited
  const [isEditingSupportDate, setIsEditingSupportDate] = useState(false); // To track if the node is being edited
  const [isEditingImageFile, setIsEditingImageFile] = useState(false); // To track if the node is being edited
  const [isEditingCatagory, setIsEditingCatagory] = useState(false);
  const [isEditingUnit, setIsEditingUnit] = useState(false);
  const [isEditingDepertment, setIsEditingDepertment] = useState(false); // To track if the node is being edited
  const [plantDetails, setPlantDetails] = useState([]);
  const [editedName, setEditedName] = useState("");
  const [editedMake, setEditedMake] = useState("");
  const [editedModel, setEditedModel] = useState("");
  const [editedCapacity, setEditedCapacity] = useState(0);
  const [editedLocation, setEditedLocation] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedSerialNo, setEditedSerialNo] = useState("");
  const [editedGroups, setEditedGroups] = useState([]);
  const [editedLogbooks, setEditedLogbooks] = useState([]);
  const [editedWarrantyDate, setEditedWarrantyDate] = useState(dayjs());
  const [editedSupportDate, setEditedSupportDate] = useState(dayjs());
  const [editedImageBytes, setEditedImageBytes] = useState(null);
  const [editedImage, setEditedImage] = useState(null);
  const [editedCategory, setEditedCategory] = useState("");
  const [editedUnit, setEditedUnit] = useState("");
  const [editedDepertment, setEditedDepertment] = useState("");
  const [open, setOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [departmentList, setDepartmentList] = useState([]);
  const [groupList, setGroupList] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [selectedLogbooks, setSelectedLogbooks] = useState([]);
  const [selectedLogbooksLocal, setSelectedLogbooksLocal] = useState(null);
  const [filteredLogbooks, setFilteredLogbooks] = useState([]);
  const [logbookOptions, setLogbookOptions] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [autogenId, setAutogenId] = useState(true);
  const [disabledText, setDisabledText] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [location, setLocation] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [serialno, setSerialNo] = useState("");
  const [loader, setLoader] = useState(true);
  const debounceTimeout = useRef(null);
  //const { userData, setUserData } = useUserContext();
  // const [plantid, setPlantid] = useState(null);
  const [projectDetails, setProjectDetails] = useState([]);
  // const [selectedPlantId, setSelectedPlantId] = useState("Plant Demo 1");
  // const [selectedProject, setselectedProject] = useState("Project Demo 1");
  // const [plantDetails, setPlantDetails] = useState([]);
  const navigate = useNavigate();
  const [isAssetNameMatched, setIsAssetNameMatched] = useState(false);
  const [projects, setProjects] = useState([]);
  const currentPageLocation = useLocation().pathname;

  const [logbookIdListMap, setLogbookIdListMap] = useState([]);

  const handleDrawerOpen = () => {
    setOpen(true);
  };
  const handleDrawerClose = () => {
    setOpen(false);
  };

  // useEffect(() => {
  //   async function getDistinctUserGroupNames() {
  //     if (
  //       selectedDept !== "" &&
  //       selectedDept !== null &&
  //       selectedDept !== undefined
  //     ) {
  //       console.log("Inside the Condition : ", logbookIdListMap);
  //       setLoading(true);
  //       setSelectedGroups([]);
  //       const userGroups = logbookIdListMap
  //         .filter(
  //           (item) =>
  //             item.department.trim().toLowerCase() ===
  //             selectedDept.toLowerCase()
  //         )
  //         .map((item) => item.userGroup)
  //         .reduce((acc, userGroup) => {
  //           userGroup
  //             .split(",")
  //             .forEach((group) => acc.add(group.trim().toLowerCase()));
  //           return acc;
  //         }, new Set());

  //       const groupNamesPromises = [...userGroups].map(async (groupId) => {
  //         console.log("LgBook USERgrp ID : ", groupId);
  //         const response = await getGroupByGroupId(groupId);
  //         console.log("From API : ", response ? response.groupName : null);
  //         return response ? response.groupName : null;
  //       });

  //       const groupNames = await Promise.all(groupNamesPromises);
  //       setLoading(false);
  //       return [...new Set(groupNames.filter((name) => name !== null))];
  //     }
  //   }

  //   getDistinctUserGroupNames().then((groupNames) => {
  //     console.log("KOLKATA : ", groupNames);
  //     setGroupList(groupNames);
  //   });
  // }, [selectedDept]);

  useEffect(() => {
    async function fetchGroupList() {
      let getAllGrp = await getAllGroupDetails();

      getAllGrp = getAllGrp.map((group) => group.groupName);
      console.log("FInal Grps : ", getAllGrp);

      setGroupList(getAllGrp);
      // console.log("Ashok : ", getAllGrp);
      let getAllDepartment = await getAllDepartments();
      setDepartmentList(getAllDepartment);
      if (
        assetGroupId !== "" ||
        assetGroupId !== undefined ||
        assetGroupId !== null
      ) {
        console.log("assetGroupId ", assetGroupId);
        setLoader(true);
        const apiData = await getAssetGroupTree(assetGroupId);
        console.log("APIDATA : ", apiData);
        if (apiData[0].id === null) return;

        setData(apiData[0]);
        setLoader(false);
        const result = await CheckAssetGroupExists(assetGroupName);
        setIsAssetAssociated(result);
      } else {
        setData(null);
        setLoader(false);
      }
    }
    fetchGroupList();
  }, []);
  useEffect(() => {
    onAtuogenIdChange();
  }, []);
  useEffect(() => {
    async function fetchLogBookList() {
      let data = await getAllActiveFormInfo();
      setLogbookIdListMap(data);

      console.log("Logbook data : ", data);
      // const set = new Set();
      //   const map = new Map();
      //   data.forEach((form) => {
      //     // set.add(form.formName);
      //     map.set(form.formName, form.formID);
      //   });
      //   // setLogbookList([...set]);
      //   console.log("Logbookss : ", map);
      //   setLogbookIdListMap(map);
    }
    fetchLogBookList();
  }, []);
  // useEffect(() => {
  //   const filteredLogbooks = logbookIdListMap
  //     .filter((logbook) => selectedNode.logbook?.includes(logbook.formID))
  //     .map((logbook) => ({
  //       label: logbook.formName,
  //       value: logbook.formID,
  //     }));
  //   setLogbookOptions(filteredLogbooks);
  // }, [selectedNode]);

  // useEffect(() => {
  //   async function filterLogBookList() {
  //     setSelectedLogbooks([]);
  //     setLoading(true);

  //     console.log("AllisWell : ", logbookIdListMap);

  //     const filteredLogbooks = await Promise.all(
  //       logbookIdListMap.map(async (logbook) => {
  //         const userGroups = logbook.userGroup
  //           ? logbook.userGroup.split(",").map((group) => group.trim())
  //           : [];
  //         // console.log("userGroups array:", userGroups);

  //         const isInSelectedGroups = await Promise.all(
  //           userGroups.map(async (group) => {
  //             const groupByGroupId = await getGroupByGroupId(group);
  //             // console.log("Suraj:", group);
  //             // console.log("Ashok : ", logbook);
  //             // console.log("groupByGroupId : ", groupByGroupId);
  //             // console.log("selectedGroups : ", selectedGroups);
  //             // console.log("check : ", selectedGroups.includes(groupByGroupId));
  //             return selectedGroups.includes(groupByGroupId);
  //           })
  //         ).then((results) => results.some(Boolean));

  //         const isInSelectedDept = logbook.department?.trim() === selectedDept;
  //         // console.log("UserGroupName:", isInSelectedGroups);
  //         // console.log("UserDeptName:", isInSelectedDept);
  //         // console.log(
  //         //   "LastLogbook",
  //         //   isInSelectedGroups || isInSelectedDept ? logbook : null
  //         // );

  //         return isInSelectedGroups || isInSelectedDept ? logbook : null;
  //       })
  //     );

  //     console.log("ABCD : ", filteredLogbooks);

  //     const validLogbooks = filteredLogbooks.filter(
  //       (logbook) => logbook !== null
  //     );

  //     console.log("Filter", validLogbooks);

  //     const options = validLogbooks?.map((logbook) => ({
  //       label: logbook.formName,
  //       value: logbook.formID,
  //     }));

  //     setSelectedLogbooks(options?.map((option) => option.value));

  //     // console.log("Lpgbook options ", options);

  //     setLogbookOptions(options);

  //     //console.log("Filter Logbook:", validLogbooks);
  //     setLoading(false);
  //   }

  //   filterLogBookList();
  // }, [selectedGroups, selectedDept]);

  // useEffect(() => {

  //   filterLogBookList();
  // }, []);
  // const filterUserGroupListForedited = async () => {
  //   const response = await getDistinctUserGroupNames();
  //   console.log("Distinct Group Names : ", response);

  //   if (response) {
  //     setGroupList(response);
  //   }
  // };

  async function getDistinctUserGroupNames() {
    if (
      selectedNode?.department !== null &&
      selectedNode?.department !== undefined &&
      selectedNode?.department !== ""
    ) {
      const selectedDept = selectedNode?.department;
      console.log("Inside the Condition : ", logbookIdListMap);
      setLoading(true);
      setSelectedGroups([]);
      const userGroups = logbookIdListMap
        .filter(
          (item) =>
            item.department.trim().toLowerCase() === selectedDept.toLowerCase()
        )
        .map((item) => item.userGroup)
        .reduce((acc, userGroup) => {
          userGroup
            .split(",")
            .forEach((group) => acc.add(group.trim().toLowerCase()));
          return acc;
        }, new Set());

      const groupNamesPromises = [...userGroups].map(async (groupId) => {
        console.log("LgBook USERgrp ID : ", groupId);
        const response = await getGroupByGroupId(groupId);
        console.log("From API : ", response ? response.groupName : null);
        return response ? response.groupName : null;
      });

      const groupNames = await Promise.all(groupNamesPromises);
      setLoading(false);
      return [...new Set(groupNames.filter((name) => name !== null))];
    }
    return [];
  }

  async function filterLogBookListForedited() {
    setEditedLogbooks([]);
    console.log(
      "GroupA : ",
      editedGroups.length !== 0 && editedGroups !== null
        ? editedGroups
        : selectedNode?.groups !== null
        ? selectedNode?.groups
        : []
    );
    console.log(
      "DepA : ",
      editedDepertment !== "" && editedDepertment !== null
        ? editedDepertment
        : selectedNode?.department !== null
        ? selectedNode?.department
        : ""
    );
    const filteredLogbooks = await Promise.all(
      logbookIdListMap.map(async (logbook) => {
        const userGroups = logbook.userGroup
          ? logbook.userGroup.split(",").map((group) => group.trim())
          : [];
        console.log("userGroups array:", userGroups);

        const isInEditedGroups = await Promise.all(
          userGroups.map(async (group) =>
            (editedGroups.length !== 0 && editedGroups !== null
              ? editedGroups
              : selectedNode?.groups !== null
              ? selectedNode?.groups
              : []
            ).includes(await getGroupByGroupId(group))
          )
        ).then((results) => results.some(Boolean));

        const isInEditedDepertment =
          logbook.department?.trim() ===
          (editedDepertment !== "" && editedDepertment !== null
            ? editedDepertment
            : selectedNode?.department !== null
            ? selectedNode?.department
            : "");

        return isInEditedGroups || isInEditedDepertment ? logbook : null;
      })
    );

    const validLogbooks = filteredLogbooks.filter(
      (logbook) => logbook !== null
    );

    console.log("Filter", validLogbooks);

    const options = validLogbooks?.map((logbook) => ({
      label: logbook.formName,
      value: logbook.formID,
    }));

    setEditedLogbooks(options?.map((option) => option.value));
    const test = options?.map((option) => option.value);
    console.log("Test", test);

    if (test?.length !== 0) {
      setSelectedNode({ ...selectedNode, logbook: test });
    }

    setLogbookOptions(options);

    console.log("Filter Logbook:", validLogbooks);
  }

  //   async function filterLogBookListForEdit() {
  //     // console.log("Logs : ", logbookIdListMap);
  //     //   console.log("selected Dept : ", selectedDept);
  //     //   console.log("selected Group : ", selectedGroups);
  //     // setEditedLogbooks([]);
  //     const filteredLogbooks = logbookIdListMap.filter(
  //       (logbook) =>
  //         selectedNode.groups.includes(logbook.selectedGrp?.trim()) ||
  //         logbook.department?.trim() === selectedNode.department
  //     );
  //     const options = filteredLogbooks?.map((logbook) => ({
  //       label: logbook.formName,
  //       value: logbook.formID,
  //     }));

  //     // setEditedLogbooks(options?.map((option) => option.value));
  //     const test = options?.map((option) => option.value);
  //     console.log("Test ", test);
  //     const abc = [];
  //     if (test?.length !== 0) {
  //       //   selectedNode.logbook = test;
  //     }
  //     // setLogbookOptions(options);

  //     // setFilteredLogbooks(filteredLogbooks);
  //     // console.log("Filter Logbook : ", filteredLogbooks);
  //   }

  function isAssetNamePresent(assetList, selectedAssetName) {
    const normalizedSelectedTaskName = selectedAssetName.trim().toLowerCase();
    for (let asset of assetList) {
      if (asset.groupName.trim().toLowerCase() === normalizedSelectedTaskName) {
        setIsAssetNameMatched(true);
        return true;
      }
    }
    setIsAssetNameMatched(false);
    return false;
  }
  const handleChange = (e) => {
    const { value } = e.target;
    setRootNodeName(value);
    if (assetGroupId !== undefined || assetGroupId !== null) {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }

      debounceTimeout.current = setTimeout(() => {
        isAssetNamePresent(allAssetGroups, value);
      }, 500); // Adjust the delay as needed
    }
  };
  const functionsCalledOnUseEffect = async () => {
    // fetchDivs();

    setProjectDetails(projects);
    const uniquePlantNames = Array.from(
      new Set(projects?.map((plant) => plant.plant_name))
    );
    setPlantDetails(uniquePlantNames);
    //await fetchData();

    // setShowpipispinner(false);
  };
  useEffect(() => {
    functionsCalledOnUseEffect();
  }, []);

  // useEffect(() => {
  //   console.log('useEffect triggered:', selectedPlantAndProject);

  //   if (selectedPlantAndProject.plantId && selectedPlantAndProject.project) {
  //     console.log('Plant Id:', selectedPlantAndProject.plantId, 'Project:', selectedPlantAndProject.project);
  //     fetchInfraFromDb(selectedPlantAndProject.plantId, selectedPlantAndProject.project);
  //   } else {
  //     console.log('Plant ID or Project is missing:', selectedPlantAndProject);
  //   }
  // }, [selectedPlantAndProject]);
  React.useEffect(() => {
    console.log("useEffect called ");
    console.log("Data => ", data);
    // Recursively update the nodeLevel in the data
    const updateNodeLevel = (node, level) => {
      node.node_level = level;
      if (Array.isArray(node.children)) {
        node.children.forEach((child) => updateNodeLevel(child, level + 1));
      }
    };

    if (data) {
      updateNodeLevel(data, 0);
    }
  }, [data]);

  const handleCategoryChange = (event) => {
    const value = event.target.value;
    if (value === "selectAnyone") {
      setSelectedCategory();
    }
    setSelectedCategory(value);
  };
  const handleEditCategoryChange = (event) => {
    setEditedCategory(event.target.value);
  };
  const handleEdit = async (property) => {
    console.log("property ==> ", property);
    switch (property) {
      case "Name":
        setEditedName(selectedNode.assetName);
        setIsEditing(true);
        break;
      case "Make":
        setEditedMake(selectedNode.make);
        setIsEditingMake(true);
        break;
      case "Model":
        setEditedModel(selectedNode.model);
        setIsEditingModel(true);
        break;
      case "SerialNo":
        setEditedSerialNo(selectedNode.serialno);
        setIsEditingSerialNo(true);
        break;
      case "Capacity":
        setEditedCapacity(selectedNode.capacity);
        setIsEditingCapacity(true);
        break;
      case "Location":
        setEditedLocation(selectedNode.location);
        setIsEditingLocation(true);
        break;
      case "Description":
        setEditedDescription(selectedNode.description);
        setIsEditingDescription(true);
        break;
      //   case "WarrantyDate":
      //     setEditedWarrantyDate(dayjs());
      //     setIsEditingWarrantyDate(true);
      //     break;
      //   case "SupportDate":
      //     setEditedSupportDate(dayjs());
      //     setIsEditingSupportDate(true);
      //     break;
      case "ImageFile":
        setEditedImageBytes(selectedNode.image_file);
        setIsEditingImageFile(true);
        break;
      case "Catagory":
        setEditedCategory(selectedNode.category);
        setIsEditingCatagory(true);
        break;
      case "Unit":
        setEditedUnit(selectedNode.unit);
        setIsEditingUnit(true);
        break;
      case "Department":
        // await filterLogBookListForEdit();

        setEditedDepertment(selectedNode.department);
        setIsEditingDepertment(true);
        break;
      case "Groups":
        // await filterUserGroupListForedited();
        // console.log("DB groupList : ", groupList);
        console.log("DB Group : ", selectedNode?.groups);
        setEditedGroups(selectedNode?.groups);
        setIsEditingGroups(true);
        break;
      case "logbook":
        await filterLogBookListForedited();
        setEditedLogbooks(selectedNode.logbook);
        setIsEditingLogbooks(true);
        break;
      default:
        break;
    }
  };

  const handleSaveName = async (property) => {
    let selNode = selectedNode;
    let localData;
    console.log("Edited Name : ", editedName);
    if (!editedName && property === "Name") {
      setsnackbarSeverity("error");
      setSnackbarText("Please enter a Asset name !");
      setSnackbarOpen(true);
      return;
    }
    if (selectedNode) {
      const updatedData = JSON.parse(JSON.stringify(data));
      findAndEditNode(
        property,
        updatedData,
        selectedNode.id,
        editedName,
        editedMake,
        editedModel,
        editedSerialNo,
        editedCapacity,
        editedLocation,
        editedDescription,
        editedWarrantyDate,
        editedSupportDate,
        editedImageBytes,
        editedCategory,
        editedUnit,
        editedDepertment,
        editedGroups,
        editedLogbooks
      );

      localData = updatedData;

      const success = await handlePostData([localData]);
      console.log("success ?", success);
      if (success?.status === 200) {
        setData(updatedData);
        // setIsEditing(false);
        // setIsEditingMake(false);
        // setIsEditingModel(false);
        // setIsEditingCapacity(false);
        // setIsEditingLocation(false);
        // setIsEditingDescription(false);
        // setIsEditingWarrantyDate(false);
        // setIsEditingSupportDate(false);
        // setIsEditingImageFile(false);
        // setIsEditingCatagory(false);
        // setIsEditingSerialNo(false);
        // setIsEditingGroups(false);
        // setIsEditingDepertment(false);
        // setIsEditingLogbooks(false);
        // setIsEditingUnit(false);
        handleCancelNameEdit(property);
      }
    }
    console.log(selNode);
  };

  const handleCancelNameEdit = (property) => {
    console.log("cancel property= ", property);
    switch (property) {
      case "Name":
        setIsEditing(false);
        return;
        break;
      case "Make":
        setIsEditingMake(false);
        return;
        break;
      case "Model":
        setIsEditingModel(false);
        return;
        break;
      case "SerialNo":
        setIsEditingSerialNo(false);
        return;
        break;
      case "Capacity":
        setIsEditingCapacity(false);
        return;
        break;
      case "Location":
        setIsEditingLocation(false);
        return;
        break;
      case "Description":
        setIsEditingDescription(false);
        return;
        break;
      case "WarrantyDate":
        setIsEditingWarrantyDate(false);
        return;
        break;

      case "SupportDate":
        setIsEditingSupportDate(false);
        return;
        break;
      case "ImageFile":
        setIsEditingImageFile(false);
        return;
        break;
      case "Catagory":
        setIsEditingCatagory(false);
        return;
        break;
      case "Unit":
        setIsEditingUnit(false);
        return;
        break;
      case "Department":
        console.log("Singh : ", selectedLogbooksLocal.logbook);

        setIsEditingDepertment(false);
        return;
        break;
      case "Groups":
        setIsEditingGroups(false);
        return;
        break;
      case "logbook":
        setIsEditingLogbooks(false);
        return;
        break;
      default:
        break;
    }

    setIsEditingMake(false);
    setIsEditingModel(false);
    setIsEditingCapacity(false);

    setIsEditingDescription(false);
    setIsEditingSupportDate(false);
    setIsEditingWarrantyDate(false);
    setIsEditingImageFile(false);
    setIsEditingCatagory(false);
    setIsEditingGroups(false);
    setIsEditingSerialNo(false);
    setIsEditingLocation(false);
    setIsEditingDepertment(false);
    setIsEditingLogbooks(false);
    setIsEditingUnit(false);
  };
  const findAndEditNode = (
    property,
    node,
    targetNodeId,
    editedValue,
    editedMake1,
    editedModel1,
    editedSerialNo1,
    editedCapacity1,
    editedLocation1,
    editedDescription1,
    editedWarrantyDate1,
    editedSupportDate1,
    editedImageBytes1,
    editedCategory1,
    editedUnit1,
    editedDepertment1,
    editedGroups1,
    editedLogbooks1
  ) => {
    console.log("serial : ", editedSerialNo1);
    if (node.id === targetNodeId) {
      switch (property) {
        case "Name":
          // if(editedValue){
          node.assetName = editedValue;
          setSelectedNode(node);
          // }
          // else{
          //   setsnackbarSeverity("error");
          //     setSnackbarText("Please enter a Asset name !");
          //     setSnackbarOpen(true);
          //     setCategoryError(true);
          //     setIsEditing(true);
          //     // setIsError(true);
          //     // setIsError(true);
          //     return;

          // }
          break;
        case "Make":
          node.make = editedMake1;
          setSelectedNode(node);
          break;
        case "Model":
          node.model = editedModel1;
          setSelectedNode(node);
          break;
        case "SerialNo":
          node.serialno = editedSerialNo1;
          setSelectedNode(node);
          break;
        case "Capacity":
          node.capacity = editedCapacity1;
          setSelectedNode(node);
          break;
        case "Location":
          node.location = editedLocation1;
          setSelectedNode(node);
          break;
        case "Description":
          node.description = editedDescription1;
          setSelectedNode(node);
          break;
        // case "WarrantyDate":
        //   node.warranty_end_date = editedWarrantyDate1.format("YYYY-MM-DD");
        //   setSelectedNode(node);
        //   break;
        // case "SupportDate":
        //   node.warranty_support_end_date =
        //     editedSupportDate1.format("YYYY-MM-DD");
        //   setSelectedNode(node);
        //   break;
        case "ImageFile":
          node.image_file = Array.from(editedImageBytes1);
          setSelectedNode(node);
          break;
        case "Catagory":
          node.category = editedCategory1;
          setSelectedNode(node);
          break;
        case "Unit":
          node.unit = editedUnit1;
          setSelectedNode(node);
          break;
        case "Department":
          node.department = editedDepertment1;
          node.logbook = selectedNode.logbook;
          setSelectedNode(node);
          break;
        case "Groups":
          console.log("EDITED : ", editedGroups1);
          node.groups = editedGroups1;
          node.logbook = selectedNode.logbook;
          setSelectedNode(node);
          break;
        case "logbook":
          node.logbook = editedLogbooks1;
          setSelectedNode(node);
          break;
        default:
          break;
      }
    } else if (Array.isArray(node.children)) {
      node.children.forEach((child) =>
        findAndEditNode(
          property,
          child,
          targetNodeId,
          editedValue,
          editedMake1,
          editedModel1,
          editedSerialNo1,
          editedCapacity1,
          editedLocation1,
          editedDescription1,
          editedWarrantyDate1,
          editedSupportDate1,
          editedImageBytes1,
          editedCategory1,
          editedUnit1,
          editedDepertment1,
          editedGroups1,
          editedLogbooks1
        )
      );
    }
  };
  const createInitialData = (rootName, level = 0) => ({
    id: `M${new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 19)}`,
    assetName: rootName,
    node_level: level,
    children: [],
  });
  const getAllNodeIds = (nodes) => {
    console.log("Traversing nodes...");
    console.log("Data structure:", nodes);

    const nodeIds = [];

    const traverse = (node) => {
      console.log("Node ID:", node.id);
      nodeIds.push(node.id);
      if (Array.isArray(node.children)) {
        node.children.forEach((child) => traverse(child));
      }
    };

    if (Array.isArray(nodes)) {
      nodes.forEach((node) => {
        console.log("Parent Node:", node);
        traverse(node);
      });
    } else {
      console.log("Parent Node:", nodes);
      traverse(nodes);
    }

    console.log("All node IDs:", nodeIds);
    return nodeIds;
  };

  // console.log("Data:", data);

  const renderTree = (nodes) => (
    <TreeItem
      key={nodes.id}
      nodeId={nodes.id}
      label={nodes.assetName}
      onClick={() => handleNodeClick(nodes)}
      onContextMenu={(e) => handleContextMenu(e, nodes)}
    >
      {Array.isArray(nodes.children)
        ? nodes.children?.map((node) => renderTree(node))
        : null}
    </TreeItem>
  );

  const handleNodeClick = (node) => {
    console.log("left click ", node.assetName);
    console.log("SelNode : ", node);
    setSelectedNode(node);
    setSelectedLogbooksLocal(node);
    setClickedNode(node);
    setShowAddItemButton(false);
  };

  const handleContextMenu = (event, node) => {
    console.log("Right click ", node.assetName);

    event.preventDefault();
    event.stopPropagation();
    setSelectedNode(node);
    setShowAddItemButton(true);
    setButtonPosition({ x: event.clientX, y: event.clientY });
  };
  const handleClickOutsideNode = () => {
    setShowAddItemButton(false);
  };

  const handleRootNodeCreate = () => {
    const rootName = rootNodeName.trim();
    if (rootName !== "") {
      setData(createInitialData(rootName));
      setRootNodeName("");
    }
  };

  const handleChildNodeAdd = async () => {
    if (childNodeId.trim() === "") {
      // toast.current.show({
      //   severity: "error",
      //   summary: "Error",
      //   detail: "Please enter a node name.",
      // });
      setsnackbarSeverity("error");
      setSnackbarText("Please enter a Asset ID !");
      setSnackbarOpen(true);
      setCategoryError(true);
      setIsError(true);
      setIsError(true);
      return;
    }
    if (childNodeName.trim() === "") {
      // toast.current.show({
      //   severity: "error",
      //   summary: "Error",
      //   detail: "Please enter a node name.",
      // });
      setsnackbarSeverity("error");
      setSnackbarText("Please enter a Asset name !");
      setSnackbarOpen(true);
      setCategoryError(true);
      setIsError(true);
      setIsError(true);
      return;
    }
    // if (selectedDept.trim() === "") {
    //   // toast.current.show({
    //   //   severity: "error",
    //   //   summary: "Error",
    //   //   detail: "Please enter a node name.",
    //   // });
    //   setsnackbarSeverity("error");
    //   setSnackbarText("Please Choose a Depertmenet !");
    //   setSnackbarOpen(true);
    //   setCategoryError(true);
    //   setIsError(true);
    //   setIsError(true);
    //   return;
    // }

    console.log("selectedImageBytes => ", selectedImageBytes);
    let img_file = null;
    if (selectedImageBytes != null) {
      img_file = Array.from(selectedImageBytes);
    }
    if (childNodeName.trim() !== "" && selectedNode) {
      const parentNodeId =
        (selectedNode.id === selectedNode.id.charAt(0)) === "M"
          ? selectedNode.assetName
          : selectedNode.id;
      //const newChildNodeId = `${parentNodeId}/${childNodeName.trim()}`;
      const newChildNodeId = childNodeId?.trim();
      // Check if the child node name is unique within the selected node's hierarchy
      const selectedNodeIdParts = parentNodeId.split("/");
      const nodeNameAlreadyExists = selectedNodeIdParts.some(
        (part) => part.toLowerCase() === childNodeName.trim().toLowerCase()
      );

      if (nodeNameAlreadyExists) {
        // toast.current.show({
        //   severity: "error",
        //   summary: "Error",
        //   detail: "Node name allready exist in this branch",
        // });

        setsnackbarSeverity("error");
        setSnackbarText("Asset name allready exist in this branch");
        setSnackbarOpen(true);
        setCategoryError(true);
        setIsError(true);
        return; // Don't proceed with adding the node
      }

      // Check if the parent node already has a child node with the same name
      if (
        selectedNode.children.some(
          (child) =>
            child.assetName.toLowerCase() === childNodeName.trim().toLowerCase()
        )
      ) {
        // alert(
        //   "A parent node cannot have more than one child node with the same name."
        // );
        setsnackbarSeverity("error");
        setSnackbarText(
          "A parent node cannot have more than one child Asset with the same name."
        );
        setSnackbarOpen(true);
        setCategoryError(true);
        setIsError(true);
        return; // Don't proceed with adding the node
      }

      const newChildNode = {
        id: newChildNodeId,
        assetName: childNodeName,
        node_level: selectedNode.node_level + 1,
        make,
        model,
        capacity,
        description,
        location,
        unit: selectedUnit,
        serialno,
        warranty_end_date: warrantyEndDate.format("YYYY-MM-DD"),
        warranty_support_end_date: supportEndDate.format("YYYY-MM-DD"),
        category: selectedCategory,
        groups: selectedGroups,
        department: selectedDept,
        logbook: selectedLogbooks,
        image_file: img_file,
        children: [],
      };

      let dataLocal;
      console.log();
      setData((prevData) => {
        const updatedData = JSON.parse(JSON.stringify(prevData));
        findAndAddChildNode(updatedData, selectedNode.id, newChildNode);
        dataLocal = updatedData;
        return updatedData;
      });

      // Clear input fields after adding a child node

      const response = await handlePostData([dataLocal]);
      if (response?.status === 200) {
        setChildNodeName("");
        setMake("");
        setModel("");
        setCapacity(0);
        setwarrantyEndDate(dayjs());
        setSupportEndDate(dayjs());
        setSelectedImage(null);
        setSelectedImageBytes();
        setDescription("");
        setChildNodeId("");
        setSelectedDept("");
        setSelectedGroups([]);
        setSelectedUnit("");
        setSerialNo("");
        setLocation("");
        setAutogenId(false);
        setVisible(false);

        setsnackbarSeverity();
        setSnackbarText("Asset added Successfully");
        setSnackbarOpen(true);
        setCategoryError(true);
      } else {
        setsnackbarSeverity("error");
        setSnackbarText("Error !");
        setSnackbarOpen(true);
      }

      // setIsError(true);
      // setIsError(true);
    }
  };

  const findAndAddChildNode = (node, targetNodeId, childNode) => {
    if (node.id === targetNodeId) {
      node.children.push(childNode);
    } else if (Array.isArray(node.children)) {
      node.children.forEach((child) =>
        findAndAddChildNode(child, targetNodeId, childNode)
      );
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);

        const dataUrl = reader.result;
        const base64String = dataUrl.split(",")[1];
        const byteCharacters = atob(base64String);
        const byteNumbers = new Array(byteCharacters?.length);
        for (let i = 0; i < byteCharacters?.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        setSelectedImageBytes(byteArray);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedImage(reader.result);

        const dataUrl = reader.result;
        const base64String = dataUrl.split(",")[1];
        const byteCharacters = atob(base64String);
        const byteNumbers = new Array(byteCharacters?.length);
        for (let i = 0; i < byteCharacters?.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        setEditedImageBytes(byteArray);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrintJson = () => {
    if (data) {
      console.log("JSON Representation:", JSON.stringify(data, null, 2));
    } else {
      console.log("No data available to print.");
    }
  };
  //   const handlePostData = async (dataLocal) => {
  //     console.log("data for post ", dataLocal);

  //     // try {
  //     //   const response = await fetch(
  //     //     `http://${DB_IP}/device/admin/saveTree/${plantid}/${selectedProject}`,
  //     //     {
  //     //       method: "POST",
  //     //       headers: {
  //     //         "Content-Type": "application/json",
  //     //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //     //       },
  //     //       body: JSON.stringify(dataLocal),
  //     //     }
  //     //   );

  //     //   if (response.ok) {
  //     //     setPostDataStatus("Data successfully posted!");
  //     //     console.log("post completed");
  //     //     return true;
  //     //   } else {
  //     //     setPostDataStatus("Error posting data. Please try again.");
  //     //     return false;
  //     //   }
  //     // } catch (error) {
  //     //   console.error("Error posting data:", error);
  //     //   setPostDataStatus("Error posting data. Please try again.");
  //     //   return false;
  //     // }
  //   };

  //   const handleDeleteData = async () => {
  //     console.log("handle Delete call");
  //     try {
  //       const response = await fetch(
  //         `http://${DB_IP}/device/admin/delete/${plantid}/${selectedProject}`,
  //         {
  //           method: "DELETE",
  //           headers: {
  //             Authorization: `Bearer ${localStorage.getItem("token")}`,
  //             "Content-Type": "application/json",
  //           },
  //         }
  //       );

  //       if (response.ok) {
  //         setPostDataStatus("Data successfully Delete!");
  //         console.log("Delete completed");
  //       } else {
  //         setPostDataStatus("Error posting data. Please try again.");
  //       }
  //     } catch (error) {
  //       console.error("Error Deleting data:", error);
  //       setPostDataStatus("Error Deleting data. Please try again.");
  //     }
  //   };

  const handleDialogOpen = () => {
    setDelOpen(true);
  };
  const handleDeleteNode = async () => {
    if (selectedNode && selectedNode.id.charAt(0) === "M") {
      // If the selected node is the root, clear all data and hide the right panel
      if (selectedNode.children.length === 0) {
        setsnackbarSeverity();
        setSnackbarText("Asset Deleted Successfully");
        setSnackbarOpen(true);
        setCategoryError(true);
        setData(null);
        setSelectedNode(null);

        setDelOpen(false);
        return;
      }

      const success = await deleteAnAssetGroup(selectedNode.id);
      console.log("delete status ", success);
      if (success === true) {
        setsnackbarSeverity();
        setSnackbarText("Asset Deleted Successfully");
        setSnackbarOpen(true);
        setCategoryError(true);
        setData(null);
        setSelectedNode(null);

        setDelOpen(false);
      } else {
        setsnackbarSeverity("error");
        setSnackbarText("Failed To Delete");

        setCategoryError(true);
        setSnackbarOpen(true);
      }
    } else if (selectedNode) {
      let localData;

      const setDataPromise = new Promise((resolve, reject) => {
        setData((prevData) => {
          const updatedData = JSON.parse(JSON.stringify(prevData));
          findAndDeleteNode(updatedData, selectedNode.id);
          localData = updatedData;
          resolve(); // Resolve the promise once data is updated
          return updatedData;
        });
      });

      setDataPromise.then(() => {
        // Now you can safely use localData
        handlePostData([localData]);
      });

      setSelectedNode(null);
      setDelOpen(false);
      // handlePostData(testData);
    }
  };
  function arrayBufferToBase64(buffer) {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  const findAndDeleteNode = (node, targetNodeId) => {
    if (node.children) {
      node.children = node.children.filter(
        (child) => child.id !== targetNodeId
      );
      node.children.forEach((child) => findAndDeleteNode(child, targetNodeId));
    }
  };
  const handleClick = () => {
    setVisible(true);
    onAtuogenIdChange();
  };
  const urllist = [
    { pageName: "Home", pagelink: "/admin/home" },
    { pageName: "Configuration", pagelink: "/admin/configurePage" },
    {
      pageName: "Configure Device",
      pagelink: "/admin/DeviceConfigure",
    },
  ];
  const onAtuogenIdChange = (e) => {
    const id = `A${new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 19)}`;

    if (e?.target?.checked) {
      setChildNodeId(id);
      setDisabledText(true);
      setAutogenId(e?.target?.checked);
    } else {
      if (autogenId === true) {
        setChildNodeId(id);
        setDisabledText(true);
        setAutogenId(true);
      }
      setDisabledText(false);
      setChildNodeId("");
      setAutogenId(e?.target?.checked);
    }
    // setAutogenId(e?.target?.checked);
  };
  const QRcodeGenerator = ({ value, size = 100 }) => {
    return (
      <QRCode
        title={value}
        // value={value}
        // level="level"
        size={100}
        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
        value={value}
        viewBox={`0 0 256 256`}
      />
    );
  };
  return (
    <>
      {!showCreation ? (
        <Container maxWidth="lg" className="noPadding-sm">
          {loader && assetGroupId ? (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              <CircularProgress
              // mode="indeterminate"
              // style={{ height: "6px" }}
              ></CircularProgress>
            </div>
          ) : (
            <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.5rem 0.8rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Tooltip title="Back" placement="top">
                    <Chip
                      color="info"
                      label={
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            columnGap: "0.3rem",
                          }}
                        >
                          <HomeIcon fontSize="small" />
                          {assetGroupName === "" ||
                          assetGroupName === null ||
                          assetGroupName === undefined
                            ? "Create An Asset"
                            : assetGroupName}
                        </div>
                      }
                      onClick={() => {
                        setShowCreation(true);
                      }}
                    />
                  </Tooltip>
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  {assetGroupId && (
                    <Tooltip title="Asset Group Id" placement="top">
                      <Chip variant="outlined" label={assetGroupId} />
                    </Tooltip>
                  )}
                </div>
              </div>
              <Divider />
              <div className="split-screen" onClick={handleClickOutsideNode}>
                <div style={{ display: "flex", width: "100%" }}>
                  <div className="left-panel">
                    <div id="create-device-tree">
                      {data === null && (
                        <>
                          <Textfield
                            className="textInput"
                            label="Enter Asset Group Name"
                            variant="outlined"
                            value={rootNodeName}
                            onChange={handleChange}
                            //  onChange={(e) => setRootNodeName(e.target.value)}
                            style={{
                              marginTop: "0.6rem",
                              marginLeft: "2%",
                              width: "360px",
                            }}
                            error={isAssetNameMatched}
                            helperText={
                              isAssetNameMatched
                                ? "Group Name Already Exist"
                                : ""
                            }
                          />
                          <br />
                          <CustomButton
                            style={{
                              marginLeft: "2%",
                              width: "360px",
                              marginTop: "0.2rem",
                            }}
                            className="button"
                            disabled={isAssetNameMatched || rootNodeName === ""}
                            variant="contained"
                            color="primary"
                            onClick={handleRootNodeCreate}
                            buttontext={"Create Asset Group"}
                          ></CustomButton>
                          <br />
                          <br />
                        </>
                      )}

                      {data !== null && (
                        <div className="treeViewContainer">
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            {/* <Chip
                            sx={{
                              marginLeft: "5px",
                              
                              marginBottom: "15px",
                            }}
                            label="Device Tree:"
                            color="info"
                            
                          /> */}
                            {/* <Chip
                            label={
                              <div>
                                <InfoOutlinedIcon fontSize="small" />
                                Select Device to view details
                              </div>
                            }
                          /> */}
                          </div>

                          <CustomTreeView
                            data={data}
                            renderTree={renderTree}
                            handleNodeClick={handleNodeClick}
                            handleContextMenu={handleContextMenu}
                          />
                          <br />
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className={`right-panel ${data === null ? "hidden" : ""}`}
                  >
                    {data !== null && selectedNode && (
                      <>
                        <div>
                          <Dialog
                            header={`Create Asset for : ${selectedNode.assetName}`}
                            visible={visible}
                            maximizable
                            style={{ width: "50vw" }}
                            onHide={() => setVisible(false)}
                          >
                            <Divider sx={{ opacity: "0.8" }} />
                            <br />
                            <center>
                              <Box
                                sx={{
                                  minWidth: 10,
                                  maxWidth: 500,
                                }}
                              >
                                {childNodeId && (
                                  <div
                                    style={{ height: "100px", width: "100px" }}
                                  >
                                    <QRcodeGenerator value={childNodeId} />
                                  </div>
                                )}
                                <br></br>
                                <div style={{ display: "flex" }}>
                                  <Textfield
                                    required
                                    className="textInput"
                                    label="Asset ID"
                                    variant="outlined"
                                    fullWidth
                                    disabled={disabledText}
                                    value={childNodeId}
                                    onChange={(e) =>
                                      setChildNodeId(e.target.value)
                                    }
                                  />
                                  <Checkbox
                                    title={"Auto Generated Id"}
                                    checked={autogenId}
                                    onChange={(e) => onAtuogenIdChange(e)}
                                  />
                                </div>

                                <br />

                                <Textfield
                                  required
                                  className="textInput"
                                  label="Asset Name"
                                  variant="outlined"
                                  fullWidth
                                  value={childNodeName}
                                  onChange={(e) =>
                                    setChildNodeName(e.target.value)
                                  }
                                />

                                <br />
                                <br />

                                <Textfield
                                  //required
                                  className="textInput"
                                  label="Make"
                                  variant="outlined"
                                  fullWidth
                                  value={make}
                                  onChange={(e) => setMake(e.target.value)}
                                />
                                <br />
                                <br />
                                <Textfield
                                  //required
                                  className="textInput"
                                  label="Model"
                                  variant="outlined"
                                  fullWidth
                                  value={model}
                                  onChange={(e) => setModel(e.target.value)}
                                />
                                <br />
                                <br />
                                <Textfield
                                  //required
                                  className="textInput"
                                  label="Serial No."
                                  variant="outlined"
                                  fullWidth
                                  value={serialno}
                                  onChange={(e) => setSerialNo(e.target.value)}
                                />
                                <br />
                                <br />

                                {/* <Dropdown
                                value={selectedDept}
                                onChange={(e) => setSelectedDept(e.value)}
                                options={departmentList}
                                //optionLabel="name"
                                showClear
                                filter
                                variant="filled"
                                placeholder="Select a Department"
                                className="w-full md:w-14rem"
                              />
                              <br />
                              <br /> */}
                                <div
                                  className="Test1"
                                  style={{ display: "inline-flex" }}
                                >
                                  <MultiSelect
                                    value={selectedGroups}
                                    onChange={(e) => setSelectedGroups(e.value)}
                                    options={groupList}
                                    // optionLabel="name"
                                    disabled={loading}
                                    display="chip"
                                    filter
                                    fullWidth
                                    placeholder="Select Groups"
                                    // className="w-140rem"
                                    style={{ width: "31.5rem" }}
                                  />
                                  {!loading ? <></> : <CircularProgress />}
                                </div>

                                <br />
                                <br />

                                <Dropdown
                                  value={selectedCategory}
                                  onChange={(e) => setSelectedCategory(e.value)}
                                  options={["Area", "Building", "Equipment"]}
                                  //optionLabel="name"
                                  showClear
                                  filter
                                  variant="filled"
                                  placeholder="Select a Category"
                                  //className="w-14rem"
                                  style={{ width: "31.5rem" }}
                                />

                                {/* {departmentList} */}
                                <br />
                                <br />
                                {/* {loading ? } */}
                                {/* <div
                              className="Test1"
                              style={{ display: "inline-flex" }}
                            >
                              {/* <MultiSelect
                                //emptyMessage=""
                                value={selectedLogbooks}
                                onChange={(e) => setSelectedLogbooks(e.value)}
                                options={logbookOptions}
                                disabled={loading}
                                // optionLabel="name"
                                display="chip"
                                filter
                                placeholder="Select logbook"
                                className="w-full md:w-20rem"
                              /> */}
                                {/* </div>
                            <br />
                            <br /> */}
                                <Dropdown
                                  value={selectedUnit}
                                  onChange={(e) => setSelectedUnit(e.value)}
                                  options={["KG", "Litre", "Pound", "Metre"]}
                                  //optionLabel="name"
                                  showClear
                                  filter
                                  variant="filled"
                                  placeholder="Select a unit"
                                  //className="w-14rem"
                                  style={{ width: "31.5rem" }}
                                />
                                <br />
                                <br />

                                <Textfield
                                  //required
                                  className="textInput"
                                  label="Capacity"
                                  variant="outlined"
                                  fullWidth
                                  type="number"
                                  value={capacity}
                                  onChange={(e) => setCapacity(e.target.value)}
                                />
                                <br />
                                <br />
                                <Textfield
                                  //required
                                  className="textInput"
                                  label="Loaction"
                                  variant="outlined"
                                  fullWidth
                                  multiline
                                  maxRows={4}
                                  value={location}
                                  onChange={(e) => setLocation(e.target.value)}
                                />

                                <br />
                                <br />
                                <Textfield
                                  required
                                  className="textInput"
                                  label="Description"
                                  variant="outlined"
                                  fullWidth
                                  multiline
                                  maxRows={4}
                                  value={description}
                                  onChange={(e) =>
                                    setDescription(e.target.value)
                                  }
                                />
                                <br />
                                <br />
                                {/* <div>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                  />
                                </div> */}

                                {/* {selectedImage && (
                                  <div className="image-preview">
                                    Preview:
                                    <br />
                                    <img
                                      src={selectedImage}
                                      height="100px"
                                      width="200px"
                                      alt="Preview"
                                    />
                                  </div>
                                )} */}

                                <br />
                                <CustomButton
                                  className="button"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleChildNodeAdd}
                                  buttontext={"Add Asset"}
                                  startIcon=<AddCircleIcon />
                                ></CustomButton>
                              </Box>
                              <br />
                            </center>
                          </Dialog>
                        </div>

                        {selectedNode && selectedNode.id.charAt(0) !== "M" && (
                          <div
                            className="clicked-node"
                            style={{ width: "100%" }}
                          >
                            <Card
                              sx={
                                {
                                  //minWidth: 550,
                                  //backgroundColor: "#f4f4f4",
                                  //borderRadius: "10px",
                                  //boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
                                }
                              }
                            >
                              <Box
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  padding: "0.6rem",
                                }}
                              >
                                {/* <Chip
                                size="large"
                                sx={{ fontSize: "0.8rem", fontWeight: "600" }}
                                label={
                                  selectedNode
                                    ? `Selected Asset: ${selectedNode.assetName}
                              `
                                    : "Select a Asset"
                                }
                              /> */}
                                <Typography
                                  sx={{
                                    fontSize: "0.8rem",
                                    fontWeight: "600",
                                    display: "grid",
                                    justifyItems: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  {selectedNode ? (
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyItems: "center",
                                        alignItems: "center",
                                      }}
                                    >
                                      {/* Selected Asset :{" "}
                                    <div style={{ fontWeight: "600" }}>
                                      {selectedNode.assetName}
                                    </div> */}
                                      <Chip
                                        size="large"
                                        sx={{
                                          fontSize: "0.8rem",
                                          fontWeight: "600",
                                        }}
                                        label={
                                          selectedNode
                                            ? `Selected Asset: ${selectedNode.assetName}
                              `
                                            : "Select a Asset"
                                        }
                                      />
                                    </div>
                                  ) : (
                                    <>Select an Asset</>
                                  )}
                                </Typography>

                                <div
                                  style={{
                                    display: "flex",
                                    columnGap: "0.5rem",
                                  }}
                                >
                                  <div
                                    id="delete-selected-node"
                                    style={{ display: "flex" }}
                                  >
                                    {!isAssetAssociated && (
                                      <CustomButton
                                        className="button"
                                        variant="contained"
                                        size={"small"}
                                        color="error" // Use secondary color for delete button
                                        //onClick={handleDeleteNode}
                                        endIcon={<DeleteIcon />}
                                        onClick={handleDialogOpen}
                                        buttontext={"Delete Asset"}
                                      ></CustomButton>
                                    )}
                                  </div>
                                  <div
                                    id="add-new-node"
                                    style={{ display: "flex" }}
                                  >
                                    {!isAssetAssociated && (
                                      <CustomButton
                                        className="button"
                                        size={"small"}
                                        variant="contained"
                                        color="secondary" // Use secondary color for delete button
                                        //onClick={handleDeleteNode}

                                        onClick={handleClick}
                                        endIcon={<AddCircleIcon />}
                                        buttontext={"Add Item"}
                                      ></CustomButton>
                                    )}
                                  </div>
                                </div>
                              </Box>
                              <Divider sx={{ opacity: 0.8 }} />
                              <div
                                className="Card-Components"
                                style={{
                                  padding: "0.9rem",

                                  overflow: "auto",
                                }}
                              >
                                {/* <div
                                style={{
                                  display: "flex",
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Chip
                                  label={
                                    <div>
                                      <InfoOutlinedIcon fontSize="small" />
                                      Click on the fields to edit
                                    </div>
                                  }
                                />
                              </div> */}

                                {selectedNode.id && (
                                  <div
                                    style={{
                                      display: "grid",
                                      justifyItems: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <div
                                      style={{
                                        height: "100px",
                                        width: "100px",
                                      }}
                                    >
                                      <QRcodeGenerator
                                        value={selectedNode.id}
                                      />
                                    </div>
                                    <Typography
                                      style={{
                                        fontWeight: "bold",
                                        marginBottom: "0px",
                                        textAlign: "left",
                                        marginTop: "0.7rem",
                                      }}
                                    >
                                      {/* ID :{" "} */}
                                      {selectedNode.id === "" ||
                                      selectedNode.id === undefined ||
                                      selectedNode.id === null
                                        ? "NA"
                                        : selectedNode.id}
                                    </Typography>
                                  </div>
                                )}
                                {/* <br></br>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  columnGap: "1rem",
                                  marginBottom: "15px",
                                }}
                              >
                                <div style={{ marginBottom: "0px" }}>
                                  <Typography
                                    style={{
                                      fontWeight: "bold",
                                      marginBottom: "0px",
                                      textAlign: "left",
                                    }}
                                  >
                                    ID :{" "}
                                    {selectedNode.id === "" ||
                                    selectedNode.id === undefined ||
                                    selectedNode.id === null
                                      ? "NA"
                                      : selectedNode.id}
                                  </Typography>
                                </div>
                              </div> */}
                                <div
                                  className="selection-card"
                                  style={{
                                    display: "grid",
                                    marginLeft: "3rem",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Name:
                                      </Typography>
                                    </div>

                                    <div>
                                      {isEditing && !isAssetAssociated ? (
                                        <>
                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Name
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Name"
                                              name="Edit Name"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Name"
                                              value={editedName}
                                              onChange={(e) =>
                                                setEditedName(e.target.value)
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName("Name")
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Name"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("Name")}
                                          >
                                            {selectedNode.assetName === ""
                                              ? "NA"
                                              : selectedNode.assetName}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Make:
                                      </Typography>
                                    </div>

                                    <div>
                                      {isEditingMake && !isAssetAssociated ? (
                                        <>
                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Make
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Make"
                                              name="Edit Make"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Make"
                                              value={editedMake}
                                              onChange={(e) =>
                                                setEditedMake(e.target.value)
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName("Make")
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Make"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("Make")}
                                          >
                                            {selectedNode.make === "" ||
                                            selectedNode.make === undefined ||
                                            selectedNode.make === null
                                              ? "NA"
                                              : selectedNode.make}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Model:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingModel && !isAssetAssociated ? (
                                        <>
                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Model
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Model"
                                              name="Edit Model"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Model"
                                              value={editedModel}
                                              onChange={(e) =>
                                                setEditedModel(e.target.value)
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName(
                                                            "Model"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Model"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("Model")}
                                          >
                                            {selectedNode.model === "" ||
                                            selectedNode.model === undefined ||
                                            selectedNode.model === null
                                              ? "NA"
                                              : selectedNode.model}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Serial No:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingSerialNo &&
                                      !isAssetAssociated ? (
                                        <>
                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Serial No
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Serial No"
                                              name="Edit Serial No"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Serial No"
                                              value={editedSerialNo}
                                              onChange={(e) =>
                                                setEditedSerialNo(
                                                  e.target.value
                                                )
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName(
                                                            "SerialNo"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "SerialNo"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("SerialNo")
                                            }
                                          >
                                            {selectedNode.serialno === "" ||
                                            selectedNode.serialno ===
                                              undefined ||
                                            selectedNode.serialno === null
                                              ? "NA"
                                              : selectedNode.serialno}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Category:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingCatagory &&
                                      !isAssetAssociated ? (
                                        <>
                                          <Dropdown
                                            value={editedCategory}
                                            onChange={(e) =>
                                              setEditedCategory(e.value)
                                            }
                                            options={[
                                              "Area",
                                              "Building",
                                              "Equipment",
                                            ]}
                                            showClear
                                            filter
                                            variant="filled"
                                            placeholder="Select a Category"
                                            className="w-full md:w-14rem"
                                          />

                                          <Tooltip title="Save">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("Catagory")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </Tooltip>

                                          <Tooltip title="Cancel">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit("Catagory")
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </Tooltip>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("Catagory")
                                            }
                                          >
                                            {selectedNode.category === "" ||
                                            selectedNode.category ===
                                              undefined ||
                                            selectedNode.category === null
                                              ? "NA"
                                              : selectedNode.category}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Groups:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingGroups && !isAssetAssociated ? (
                                        <>
                                          <MultiSelect
                                            value={editedGroups}
                                            onChange={(e) =>
                                              setEditedGroups(e.value)
                                            }
                                            options={groupList}
                                            // optionLabel="name"
                                            display="chip"
                                            filter
                                            placeholder="Select Groups"
                                            className="w-full md:w-20rem"
                                          />

                                          <Tooltip title="Save">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("Groups")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </Tooltip>

                                          <Tooltip title="Cancel">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit("Groups")
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </Tooltip>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("Groups")}
                                          >
                                            {selectedNode.groups?.length ===
                                            0 ? (
                                              "NA"
                                            ) : (
                                              <div
                                                style={{
                                                  display: "flex",
                                                  columnGap: "0.5rem",
                                                  rowGap: "0.5rem",
                                                  flexWrap: "wrap",
                                                  flexDirection: "row",
                                                }}
                                              >
                                                {selectedNode.groups?.map(
                                                  (option, index) => (
                                                    <Chip
                                                      size="small"
                                                      key={index}
                                                      label={option}
                                                    />
                                                  )
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  ></div>
                                  {/* <div style={{ marginBottom: "0px" }}>
                                    <Typography
                                      style={{
                                        fontWeight: "bold",
                                        marginBottom: "0px",
                                        textAlign: "left",
                                      }}
                                    >
                                      Department:
                                    </Typography>
                                    </div>
                                    <div>
                                    {isEditingDepertment ? (
                                      <>
                                        <Dropdown
                                          value={editedDepertment}
                                          onChange={(e) =>
                                            setEditedDepertment(e.value)
                                          }
                                          options={departmentList}
                                          //optionLabel="name"
                                          showClear
                                          filter
                                          variant="filled"
                                          placeholder="Select a Department"
                                          className="w-full md:w-14rem"
                                        />

                                        <Tooltip title="Save">
                                          <IconButton
                                            onClick={() =>
                                              handleSaveName("Department")
                                            }
                                            edge="end"
                                          >
                                            <SaveOutlinedIcon color="success" />
                                          </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Cancel">
                                          <IconButton
                                            onClick={() =>
                                              handleCancelNameEdit("Department")
                                            }
                                            edge="end"
                                          >
                                            <CancelOutlinedIcon color="error" />
                                          </IconButton>
                                        </Tooltip>
                                      </>
                                    ) : (
                                      <>
                                        <div
                                          className="value-comp"
                                          onClick={() =>
                                            handleEdit("Department")
                                          }
                                        >
                                          {selectedNode.department ?? "NA"}
                                        </div>
                                      </>
                                    )}
                                  </div> */}

                                  {/* 
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <p
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          logbook:
                                        </p>
                                      </div>
                                      <div>
                                        {isEditingLogbooks ? (
                                          <>
                                            <MultiSelect
                                              value={editedLogbooks}
                                              onChange={(e) =>
                                                setEditedLogbooks(e.value)
                                              }
                                              options={logbookOptions}
                                              // optionLabel="name"
                                              display="chip"
                                              filter
                                              placeholder="Select logbook"
                                              className="w-full md:w-20rem"
                                            />

                                            <Tooltip title="Save">
                                              <IconButton
                                                onClick={() =>
                                                  handleSaveName("logbook")
                                                }
                                                edge="end"
                                              >
                                                <SaveOutlinedIcon color="success" />
                                              </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Cancel">
                                              <IconButton
                                                onClick={() =>
                                                  handleCancelNameEdit("logbook")
                                                }
                                                edge="end"
                                              >
                                                <CancelOutlinedIcon color="error" />
                                              </IconButton>
                                            </Tooltip>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() => handleEdit("logbook")}
                                            >
                                              {selectedNode.logbook?.length === 0 ||
                                              selectedNode.logbook === null ? (
                                                "NA"
                                              ) : (
                                                <Stack direction="row" spacing={1}>
                                                  {selectedNode.logbook?.map(
                                                    (option, index) => {
                                                      console.log(
                                                        "OPTION : ",
                                                        option
                                                      );
                                                      console.log(
                                                        "INDEX : ",
                                                        index
                                                      );
                                                      const trimmedOption = option;
                                                      const foundOption =
                                                        logbookIdListMap?.find(
                                                          (opt) =>
                                                            opt.formID ===
                                                            trimmedOption
                                                        );
                                                      if (foundOption) {
                                                        return (
                                                          <Chip
                                                            key={index}
                                                            label={
                                                              foundOption.formName
                                                            }
                                                          />
                                                        );
                                                      }
                                                      return null;
                                                    }
                                                  )}
                                                </Stack>
                                              )}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div> */}

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Unit:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingUnit && !isAssetAssociated ? (
                                        <>
                                          <Dropdown
                                            value={editedUnit}
                                            onChange={(e) =>
                                              setEditedUnit(e.value)
                                            }
                                            options={[
                                              "KG",
                                              "Litre",
                                              "Pound",
                                              "Metre",
                                            ]}
                                            //optionLabel="name"
                                            showClear
                                            filter
                                            variant="filled"
                                            placeholder="Select a unit"
                                            className="w-full md:w-14rem"
                                          />
                                          <Tooltip title="Save">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("Unit")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </Tooltip>

                                          <Tooltip title="Cancel">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit("Unit")
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </Tooltip>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("Unit")}
                                          >
                                            {selectedNode.unit === "" ||
                                            selectedNode.unit === undefined ||
                                            selectedNode.unit === null
                                              ? "NA"
                                              : selectedNode.unit}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Capacity:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingCapacity &&
                                      !isAssetAssociated ? (
                                        <>
                                          {/* <Textfield
                                          label="Edit Node Name"
                                          variant="outlined"
                                          type="number"
                                          value={editedCapacity}
                                          onChange={(e) =>
                                            setEditedCapacity(e.target.value)
                                          }
                                        />
                                        <CustomButton
                                          variant="contained"
                                          color="primary"
                                          onClick={() => handleSaveName("Capacity")}
                                          buttontext={"Save"}
                                        ></CustomButton>
                                        <CustomButton
                                          variant="contained"
                                          color="secondary"
                                          onClick={() =>
                                            handleCancelNameEdit("Capacity")
                                          }
                                          buttontext={"Cancel"}
                                        ></CustomButton> */}

                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Capacity
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Capacity"
                                              name="Edit Capacity"
                                              required
                                              type="number"
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Capacity"
                                              value={editedCapacity}
                                              onChange={(e) =>
                                                setEditedCapacity(
                                                  e.target.value
                                                )
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName(
                                                            "Capacity"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Capacity"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("Capacity")
                                            }
                                          >
                                            {selectedNode.capacity ?? 0}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Location:
                                      </Typography>
                                    </div>
                                    <div>
                                      {isEditingLocation &&
                                      !isAssetAssociated ? (
                                        <>
                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Location
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Location"
                                              name="Edit Location"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Location"
                                              value={editedLocation}
                                              onChange={(e) =>
                                                setEditedLocation(
                                                  e.target.value
                                                )
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName(
                                                            "Location"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Location"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("Location")
                                            }
                                          >
                                            {selectedNode.location === ""
                                              ? "NA"
                                              : selectedNode.location}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        Description:
                                      </Typography>
                                    </div>

                                    <div>
                                      {isEditingDescription &&
                                      !isAssetAssociated ? (
                                        <>
                                          {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  value={editedDescription}
                                  onChange={(e) =>
                                    setEditedDescription(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Description")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() =>
                                    handleCancelNameEdit("Description")
                                  }
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                          <FormControl fullWidth>
                                            <InputLabel htmlFor="EditNodeName">
                                              Edit Description
                                            </InputLabel>
                                            <OutlinedInput
                                              autoFocus
                                              autoComplete="Edit Description"
                                              name="Edit Description"
                                              required
                                              fullWidth
                                              id="EditNodeName"
                                              label="Edit Description"
                                              value={editedDescription}
                                              onChange={(e) =>
                                                setEditedDescription(
                                                  e.target.value
                                                )
                                              }
                                              endAdornment={
                                                <>
                                                  <Tooltip title="Save">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleSaveName(
                                                            "Description"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <SaveOutlinedIcon color="success" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>

                                                  <Tooltip title="Cancel">
                                                    <InputAdornment position="end">
                                                      <IconButton
                                                        onClick={() =>
                                                          handleCancelNameEdit(
                                                            "Description"
                                                          )
                                                        }
                                                        edge="end"
                                                      >
                                                        <CancelOutlinedIcon color="error" />
                                                      </IconButton>
                                                    </InputAdornment>
                                                  </Tooltip>
                                                </>
                                              }
                                            />
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("Description")
                                            }
                                          >
                                            {selectedNode.description === "" ||
                                            selectedNode.description ===
                                              undefined ||
                                            selectedNode.description === null
                                              ? "NA"
                                              : selectedNode.description}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {/* <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              columnGap: "1rem",
                              marginBottom: "15px",
                            }}
                          >
                            <div style={{ marginBottom: "0px" }}>
                              <p
                                style={{
                                  fontWeight: "bold",
                                  marginBottom: "0px",
                                }}
                              >
                                Support End Date:
                              </p>
                            </div>

                            <div>
                              {isEditingSupportDate ? (
                                <>
                                  <FormControl fullWidth>
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <div>
                                        <CustomDatePicker
                                          label="Edit Support End Date"
                                          value={editedSupportDate}
                                          onChange={(newDate) =>
                                            setEditedSupportDate(newDate)
                                          }
                                        />
                                      </div>

                                      <div
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                        }}
                                      >
                                        <Tooltip title="Save">
                                          <InputAdornment position="end">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("SupportDate")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </InputAdornment>
                                        </Tooltip>

                                        <Tooltip title="Cancel">
                                          <InputAdornment position="end">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit(
                                                  "SupportDate"
                                                )
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </InputAdornment>
                                        </Tooltip>
                                      </div>
                                    </div>
                                  </FormControl>
                                </>
                              ) : (
                                <>
                                  <div
                                    className="value-comp"
                                    onClick={() => handleEdit("SupportDate")}
                                  >
                                    {selectedNode.warranty_support_end_date}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              columnGap: "1rem",
                              marginBottom: "15px",
                            }}
                          >
                            <div style={{ marginBottom: "0px" }}>
                              <p
                                style={{
                                  fontWeight: "bold",
                                  marginBottom: "0px",
                                }}
                              >
                                Warranty End Date:
                              </p>
                            </div>

                            <div>
                              {isEditingWarrantyDate ? (
                                <>
                                  {/* <CustomDatePicker
                                  label="Warranty End Date"
                                  value={editedWarrantyDate}
                                  onChange={(newDate) =>
                                    setEditedWarrantyDate(newDate)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("WarrantyDate")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() =>
                                    handleCancelNameEdit("WarrantyDate")
                                  }
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                  {/* <FormControl fullWidth>
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <div>
                                        <CustomDatePicker
                                          label="Edit Warranty End Date"
                                          value={editedWarrantyDate}
                                          onChange={(newDate) =>
                                            setEditedWarrantyDate(newDate)
                                          }
                                        />
                                      </div>
                                      <div
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                        }}
                                      >
                                        <Tooltip title="Save">
                                          <InputAdornment position="end">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("WarrantyDate")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </InputAdornment>
                                        </Tooltip>

                                        <Tooltip title="Cancel">
                                          <InputAdornment position="end">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit(
                                                  "WarrantyDate"
                                                )
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </InputAdornment>
                                        </Tooltip>
                                      </div>
                                    </div>
                                  </FormControl>
                                </>
                              ) : (
                                <>
                                  <div
                                    className="value-comp"
                                    onClick={() => handleEdit("WarrantyDate")}
                                  >
                                    {selectedNode.warranty_end_date}
                                  </div>
                                </>
                              )}
                            </div>
                          </div> */}

                                  {/* <div style={{ marginBottom: "10px" }}>
                                  <div>
                                    {isEditingImageFile ? (
                                      <>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={handleEditImageChange}
                                        />
                                        
                                        <Tooltip title="Save">
                                          <IconButton
                                            onClick={() =>
                                              handleSaveName("ImageFile")
                                            }
                                            edge="end"
                                          >
                                            <SaveOutlinedIcon color="success" />
                                          </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Cancel">
                                          <IconButton
                                            onClick={() =>
                                              handleCancelNameEdit("ImageFile")
                                            }
                                            edge="end"
                                          >
                                            <CancelOutlinedIcon color="error" />
                                          </IconButton>
                                        </Tooltip>
                                      </>
                                    ) : (
                                      <>
                                        <div
                                          className="value-comp"
                                          onClick={() =>
                                            handleEdit("ImageFile")
                                          }
                                        >
                                          <div
                                            style={{
                                              display: "grid",
                                              justifyItems: "center",
                                            }}
                                          >
                                            <Tooltip title="Asset Image">
                                            <div style={{height :'330px'}}>
                                            <img
                                              width="240"
                                              height="150"
                                              src={
                                                selectedNode.image_file
                                                  ? `data:image/jpeg;base64,${selectedNode.image_file}`
                                                  : "path/to/placeholder/image.jpg"
                                              }
                                              alt="NoImage"
                                              style={{ borderRadius: "5px" }}
                                              onError={(e) => {
                                                e.target.onerror = null; // Prevent infinite loop
                                                if (selectedNode.image_file) {
                                                  const base64String =
                                                    arrayBufferToBase64(
                                                      selectedNode.image_file
                                                    );
                                                  e.target.src = `data:image/jpeg;base64,${base64String}`;
                                                }
                                              }}
                                            />
                                          </div>
                                          </Tooltip>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div> */}
                                </div>
                              </div>
                            </Card>
                          </div>
                        )}

                        {selectedNode && selectedNode.id.charAt(0) === "M" && (
                          <div
                            className="dlg"
                            style={{ overflow: "auto", width: "100%" }}
                          >
                            <div
                              className="clicked-node"
                              style={{ width: "100%" }}
                            >
                              <Card
                                sx={{
                                  //minWidth: 550,

                                  //backgroundColor: "#aa0000",
                                  borderRadius: "10px",
                                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
                                }}
                              >
                                <Box
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    padding: "0.9rem",
                                  }}
                                >
                                  <Chip
                                    size="large"
                                    sx={{
                                      fontSize: "0.8rem",
                                      fontWeight: "600",
                                    }}
                                    label={
                                      selectedNode
                                        ? `Selected Asset: ${selectedNode.assetName}
                              `
                                        : "Select a Asset"
                                    }
                                  />

                                  <div style={{ display: "flex" }}>
                                    <div
                                      id="delete-selected-node"
                                      style={{ display: "flex" }}
                                    >
                                      {!isAssetAssociated && (
                                        <CustomButton
                                          className="button"
                                          variant="contained"
                                          size={"small"}
                                          color="error" // Use secondary color for delete button
                                          //onClick={handleDeleteNode}
                                          endIcon={<DeleteIcon />}
                                          onClick={handleDialogOpen}
                                          buttontext={"Delete Node"}
                                        ></CustomButton>
                                      )}
                                    </div>
                                    &nbsp;&nbsp;
                                    <div
                                      id="add-new-node"
                                      style={{ display: "flex" }}
                                    >
                                      {!isAssetAssociated && (
                                        <CustomButton
                                          className="button"
                                          size={"small"}
                                          variant="contained"
                                          color="secondary" // Use secondary color for delete button
                                          //onClick={handleDeleteNode}

                                          onClick={() => setVisible(true)}
                                          endIcon={<AddCircleIcon />}
                                          buttontext={"Add Item"}
                                        ></CustomButton>
                                      )}
                                    </div>
                                  </div>
                                </Box>
                                <Divider sx={{ opacity: 0.8 }} />

                                <div
                                  className="Card-Components"
                                  style={{ padding: "0.9rem" }}
                                >
                                  {/* <h3
                          style={{
                            marginBottom: "15px",
                            color: "#333",
                          }}
                        >
                          Node Details:
                        </h3> */}
                                  {selectedNode.id && (
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <div
                                        style={{
                                          height: "100px",
                                          width: "100px",
                                        }}
                                      >
                                        <QRcodeGenerator
                                          value={selectedNode.id}
                                        />
                                      </div>
                                    </div>
                                  )}

                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                      justifyContent: "center",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <Typography
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                          textAlign: "left",
                                        }}
                                      >
                                        ID :{" "}
                                        {selectedNode.id === "" ||
                                        selectedNode.id === undefined ||
                                        selectedNode.id === null
                                          ? "NA"
                                          : selectedNode.id}
                                      </Typography>
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "grid",
                                      marginLeft: "2rem",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                            textAlign: "left",
                                          }}
                                        >
                                          Name:
                                        </Typography>
                                      </div>

                                      <div>
                                        {isEditing && !isAssetAssociated ? (
                                          <>
                                            {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  value={editedName}
                                  onChange={(e) =>
                                    setEditedName(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Name")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() => handleCancelNameEdit("Name")}
                                  buttontext={"Cancel"}
                                ></CustomButton> */}
                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Name
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Name"
                                                name="Edit Name"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Name"
                                                value={editedName}
                                                onChange={(e) =>
                                                  setEditedName(e.target.value)
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Name"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Name"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() => handleEdit("Name")}
                                            >
                                              {selectedNode.assetName === ""
                                                ? "NA"
                                                : selectedNode.assetName}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Make:
                                        </Typography>
                                      </div>

                                      <div>
                                        {isEditingMake && !isAssetAssociated ? (
                                          <>
                                            {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  value={editedMake}
                                  onChange={(e) =>
                                    setEditedMake(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Make")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() => handleCancelNameEdit("Make")}
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Make
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Make"
                                                name="Edit Make"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Make"
                                                value={editedMake}
                                                onChange={(e) =>
                                                  setEditedMake(e.target.value)
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Make"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Make"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() => handleEdit("Make")}
                                            >
                                              {selectedNode.make === "" ||
                                              selectedNode.make === undefined ||
                                              selectedNode.make === null
                                                ? "NA"
                                                : selectedNode.make}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Model:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingModel &&
                                        !isAssetAssociated ? (
                                          <>
                                            {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  value={editedModel}
                                  onChange={(e) =>
                                    setEditedModel(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Model")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() => handleCancelNameEdit("Model")}
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Model
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Model"
                                                name="Edit Model"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Model"
                                                value={editedModel}
                                                onChange={(e) =>
                                                  setEditedModel(e.target.value)
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Model"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Model"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Model")
                                              }
                                            >
                                              {selectedNode.model === "" ||
                                              selectedNode.model ===
                                                undefined ||
                                              selectedNode.model === null
                                                ? "NA"
                                                : selectedNode.model}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Serial No:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingSerialNo &&
                                        !isAssetAssociated ? (
                                          <>
                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Serial No
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Serial No"
                                                name="Edit Serial No"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Serial No"
                                                value={editedSerialNo}
                                                onChange={(e) =>
                                                  setEditedSerialNo(
                                                    e.target.value
                                                  )
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "SerialNo"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "SerialNo"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("SerialNo")
                                              }
                                            >
                                              {selectedNode.serialno === "" ||
                                              selectedNode.serialno ===
                                                undefined ||
                                              selectedNode.serialno === null
                                                ? "NA"
                                                : selectedNode.serialno}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Category:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingCatagory &&
                                        !isAssetAssociated ? (
                                          <>
                                            <Dropdown
                                              value={editedCategory}
                                              onChange={(e) =>
                                                setEditedCategory(e.value)
                                              }
                                              options={[
                                                "Area",
                                                "Building",
                                                "Equipment",
                                              ]}
                                              //optionLabel="name"
                                              showClear
                                              filter
                                              variant="filled"
                                              placeholder="Select a Category"
                                              className="w-full md:w-14rem"
                                            />

                                            <Tooltip title="Save">
                                              <IconButton
                                                onClick={() =>
                                                  handleSaveName("Catagory")
                                                }
                                                edge="end"
                                              >
                                                <SaveOutlinedIcon color="success" />
                                              </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Cancel">
                                              <IconButton
                                                onClick={() =>
                                                  handleCancelNameEdit(
                                                    "Catagory"
                                                  )
                                                }
                                                edge="end"
                                              >
                                                <CancelOutlinedIcon color="error" />
                                              </IconButton>
                                            </Tooltip>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Catagory")
                                              }
                                            >
                                              {selectedNode.category === "" ||
                                              selectedNode.category ===
                                                undefined ||
                                              selectedNode.category === null
                                                ? "NA"
                                                : selectedNode.category}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Groups:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingGroups &&
                                        !isAssetAssociated ? (
                                          <>
                                            {/* <Dropdown
                                    value={editedGroups}
                                    onChange={(e) => setEditedGroups(e.value)}
                                    options={["Area", "Building", "Equipment"]}
                                    //optionLabel="name"
                                    showClear
                                    filter
                                    variant="filled"
                                    placeholder="Select a Category"
                                    className="w-full md:w-14rem"
                                  /> */}
                                            <MultiSelect
                                              value={editedGroups}
                                              onChange={(e) =>
                                                setEditedGroups(e.value)
                                              }
                                              options={groupList}
                                              // optionLabel="name"
                                              display="chip"
                                              filter
                                              placeholder="Select Groups"
                                              className="w-full md:w-20rem"
                                            />

                                            <Tooltip title="Save">
                                              <IconButton
                                                onClick={() =>
                                                  handleSaveName("Groups")
                                                }
                                                edge="end"
                                              >
                                                <SaveOutlinedIcon color="success" />
                                              </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Cancel">
                                              <IconButton
                                                onClick={() =>
                                                  handleCancelNameEdit("Groups")
                                                }
                                                edge="end"
                                              >
                                                <CancelOutlinedIcon color="error" />
                                              </IconButton>
                                            </Tooltip>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Groups")
                                              }
                                            >
                                              {selectedNode.groups?.length ===
                                              0 ? (
                                                "NA"
                                              ) : (
                                                <Stack
                                                  direction="row"
                                                  spacing={1}
                                                >
                                                  {selectedNode.groups?.map(
                                                    (option, index) => (
                                                      <Chip
                                                        size="small"
                                                        key={index}
                                                        label={option}
                                                      />
                                                    )
                                                  )}
                                                </Stack>
                                              )}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                      }}
                                    >
                                      {/* <div style={{ marginBottom: "0px" }}>
                                  <p
                                    style={{
                                      fontWeight: "bold",
                                      marginBottom: "0px",
                                    }}
                                  >
                                    logbook:
                                  </p>
                                </div>
                                <div>
                                  {isEditingLogbooks ? (
                                    <>
                                      <MultiSelect
                                        value={editedLogbooks}
                                        onChange={(e) =>
                                          setEditedLogbooks(e.value)
                                        }
                                        options={logbookOptions}
                                        // optionLabel="name"
                                        display="chip"
                                        filter
                                        placeholder="Select logbook"
                                        className="w-full md:w-20rem"
                                      />

                                      <Tooltip title="Save">
                                        <IconButton
                                          onClick={() =>
                                            handleSaveName("logbook")
                                          }
                                          edge="end"
                                        >
                                          <SaveOutlinedIcon color="success" />
                                        </IconButton>
                                      </Tooltip>

                                      <Tooltip title="Cancel">
                                        <IconButton
                                          onClick={() =>
                                            handleCancelNameEdit("logbook")
                                          }
                                          edge="end"
                                        >
                                          <CancelOutlinedIcon color="error" />
                                        </IconButton>
                                      </Tooltip>
                                    </>
                                  ) : (
                                    <>
                                      <div
                                        className="value-comp"
                                        onClick={() => handleEdit("logbook")}
                                      >
                                        {selectedNode.logbook?.length === 0 ||
                                        selectedNode.logbook === null ? (
                                          "NA"
                                        ) : (
                                          <Stack direction="row" spacing={1}>
                                            {selectedNode.logbook?.map(
                                              (option, index) => {
                                                console.log(
                                                  "OPTION : ",
                                                  option
                                                );
                                                console.log("INDEX : ", index);
                                                const trimmedOption = option;
                                                const foundOption =
                                                  logbookIdListMap?.find(
                                                    (opt) =>
                                                      opt.formID ===
                                                      trimmedOption
                                                  );
                                                if (foundOption) {
                                                  return (
                                                    <Chip
                                                      key={index}
                                                      label={
                                                        foundOption.formName
                                                      }
                                                    />
                                                  );
                                                }
                                                return null;
                                              }
                                            )}
                                          </Stack>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div> */}
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Unit:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingUnit && !isAssetAssociated ? (
                                          <>
                                            <Dropdown
                                              value={editedUnit}
                                              onChange={(e) =>
                                                setEditedUnit(e.value)
                                              }
                                              options={[
                                                "KG",
                                                "Litre",
                                                "Pound",
                                                "Metre",
                                              ]}
                                              //optionLabel="name"
                                              showClear
                                              filter
                                              variant="filled"
                                              placeholder="Select a unit"
                                              className="w-full md:w-14rem"
                                            />
                                            <Tooltip title="Save">
                                              <IconButton
                                                onClick={() =>
                                                  handleSaveName("Unit")
                                                }
                                                edge="end"
                                              >
                                                <SaveOutlinedIcon color="success" />
                                              </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Cancel">
                                              <IconButton
                                                onClick={() =>
                                                  handleCancelNameEdit("Unit")
                                                }
                                                edge="end"
                                              >
                                                <CancelOutlinedIcon color="error" />
                                              </IconButton>
                                            </Tooltip>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() => handleEdit("Unit")}
                                            >
                                              {selectedNode.unit === "" ||
                                              selectedNode.unit === undefined ||
                                              selectedNode.unit === null
                                                ? "NA"
                                                : selectedNode.unit}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Capacity:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingCapacity &&
                                        !isAssetAssociated ? (
                                          <>
                                            {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  type="number"
                                  value={editedCapacity}
                                  onChange={(e) =>
                                    setEditedCapacity(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Capacity")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() =>
                                    handleCancelNameEdit("Capacity")
                                  }
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Capacity
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Capacity"
                                                name="Edit Capacity"
                                                required
                                                type="number"
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Capacity"
                                                value={editedCapacity}
                                                onChange={(e) =>
                                                  setEditedCapacity(
                                                    e.target.value
                                                  )
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Capacity"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Capacity"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Capacity")
                                              }
                                            >
                                              {selectedNode.capacity ?? 0}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Location:
                                        </Typography>
                                      </div>
                                      <div>
                                        {isEditingLocation &&
                                        !isAssetAssociated ? (
                                          <>
                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Location
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Location"
                                                name="Edit Location"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Location"
                                                value={editedLocation}
                                                onChange={(e) =>
                                                  setEditedLocation(
                                                    e.target.value
                                                  )
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Location"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Location"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Location")
                                              }
                                            >
                                              {selectedNode.location === ""
                                                ? "NA"
                                                : selectedNode.location}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: "1rem",
                                        marginBottom: "15px",
                                      }}
                                    >
                                      <div style={{ marginBottom: "0px" }}>
                                        <Typography
                                          style={{
                                            fontWeight: "bold",
                                            marginBottom: "0px",
                                          }}
                                        >
                                          Description:
                                        </Typography>
                                      </div>

                                      <div>
                                        {isEditingDescription &&
                                        !isAssetAssociated ? (
                                          <>
                                            {/* <Textfield
                                  label="Edit Node Name"
                                  variant="outlined"
                                  value={editedDescription}
                                  onChange={(e) =>
                                    setEditedDescription(e.target.value)
                                  }
                                />
                                <CustomButton
                                  variant="contained"
                                  color="primary"
                                  onClick={() => handleSaveName("Description")}
                                  buttontext={"Save"}
                                ></CustomButton>
                                <CustomButton
                                  variant="contained"
                                  color="secondary"
                                  onClick={() =>
                                    handleCancelNameEdit("Description")
                                  }
                                  buttontext={"Cancel"}
                                ></CustomButton> */}

                                            <FormControl fullWidth>
                                              <InputLabel htmlFor="EditNodeName">
                                                Edit Description
                                              </InputLabel>
                                              <OutlinedInput
                                                autoFocus
                                                autoComplete="Edit Description"
                                                name="Edit Description"
                                                required
                                                fullWidth
                                                id="EditNodeName"
                                                label="Edit Description"
                                                value={editedDescription}
                                                onChange={(e) =>
                                                  setEditedDescription(
                                                    e.target.value
                                                  )
                                                }
                                                endAdornment={
                                                  <>
                                                    <Tooltip title="Save">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleSaveName(
                                                              "Description"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <SaveOutlinedIcon color="success" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>

                                                    <Tooltip title="Cancel">
                                                      <InputAdornment position="end">
                                                        <IconButton
                                                          onClick={() =>
                                                            handleCancelNameEdit(
                                                              "Description"
                                                            )
                                                          }
                                                          edge="end"
                                                        >
                                                          <CancelOutlinedIcon color="error" />
                                                        </IconButton>
                                                      </InputAdornment>
                                                    </Tooltip>
                                                  </>
                                                }
                                              />
                                            </FormControl>
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              className="value-comp"
                                              onClick={() =>
                                                handleEdit("Description")
                                              }
                                            >
                                              {selectedNode.description ===
                                                "" ||
                                              selectedNode.description ===
                                                undefined ||
                                              selectedNode.description === null
                                                ? "NA"
                                                : selectedNode.description}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {/* <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <p
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                        }}
                                      >
                                        Support End Date:
                                      </p>
                                    </div>

                                    <div>
                                      {isEditingSupportDate ? (
                                        <>
                                          <FormControl fullWidth>
                                            <div
                                              style={{
                                                display: "flex",
                                                alignItems: "center",
                                              }}
                                            >
                                              <div>
                                                <CustomDatePicker
                                                  label="Edit Support End Date"
                                                  value={editedSupportDate}
                                                  onChange={(newDate) =>
                                                    setEditedSupportDate(newDate)
                                                  }
                                                />
                                              </div>

                                              <div
                                                style={{
                                                  display: "flex",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Tooltip title="Save">
                                                  <InputAdornment position="end">
                                                    <IconButton
                                                      onClick={() =>
                                                        handleSaveName("SupportDate")
                                                      }
                                                      edge="end"
                                                    >
                                                      <SaveOutlinedIcon color="success" />
                                                    </IconButton>
                                                  </InputAdornment>
                                                </Tooltip>

                                                <Tooltip title="Cancel">
                                                  <InputAdornment position="end">
                                                    <IconButton
                                                      onClick={() =>
                                                        handleCancelNameEdit(
                                                          "SupportDate"
                                                        )
                                                      }
                                                      edge="end"
                                                    >
                                                      <CancelOutlinedIcon color="error" />
                                                    </IconButton>
                                                  </InputAdornment>
                                                </Tooltip>
                                              </div>
                                            </div>
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("SupportDate")}
                                          >
                                            {selectedNode.warranty_support_end_date}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      columnGap: "1rem",
                                      marginBottom: "15px",
                                    }}
                                  >
                                    <div style={{ marginBottom: "0px" }}>
                                      <p
                                        style={{
                                          fontWeight: "bold",
                                          marginBottom: "0px",
                                        }}
                                      >
                                        Warranty End Date:
                                      </p>
                                    </div>

                                    <div>
                                      {isEditingWarrantyDate ? (
                                        <>
                                          {/* <CustomDatePicker
                                          label="Warranty End Date"
                                          value={editedWarrantyDate}
                                          onChange={(newDate) =>
                                            setEditedWarrantyDate(newDate)
                                          }
                                        />
                                        <CustomButton
                                          variant="contained"
                                          color="primary"
                                          onClick={() => handleSaveName("WarrantyDate")}
                                          buttontext={"Save"}
                                        ></CustomButton>
                                        <CustomButton
                                          variant="contained"
                                          color="secondary"
                                          onClick={() =>
                                            handleCancelNameEdit("WarrantyDate")
                                          }
                                          buttontext={"Cancel"}
                                        ></CustomButton> */}

                                    {/* <FormControl fullWidth>
                                            <div
                                              style={{
                                                display: "flex",
                                                alignItems: "center",
                                              }}
                                            >
                                              <div>
                                                <CustomDatePicker
                                                  label="Edit Warranty End Date"
                                                  value={editedWarrantyDate}
                                                  onChange={(newDate) =>
                                                    setEditedWarrantyDate(newDate)
                                                  }
                                                />
                                              </div>
                                              <div
                                                style={{
                                                  display: "flex",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Tooltip title="Save">
                                                  <InputAdornment position="end">
                                                    <IconButton
                                                      onClick={() =>
                                                        handleSaveName("WarrantyDate")
                                                      }
                                                      edge="end"
                                                    >
                                                      <SaveOutlinedIcon color="success" />
                                                    </IconButton>
                                                  </InputAdornment>
                                                </Tooltip>

                                                <Tooltip title="Cancel">
                                                  <InputAdornment position="end">
                                                    <IconButton
                                                      onClick={() =>
                                                        handleCancelNameEdit(
                                                          "WarrantyDate"
                                                        )
                                                      }
                                                      edge="end"
                                                    >
                                                      <CancelOutlinedIcon color="error" />
                                                    </IconButton>
                                                  </InputAdornment>
                                                </Tooltip>
                                              </div>
                                            </div>
                                          </FormControl>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() => handleEdit("WarrantyDate")}
                                          >
                                            {selectedNode.warranty_end_date}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div> */}

                                    {/* <div style={{ marginBottom: "10px" }}>
                                    <div>
                                      {isEditingImageFile ? (
                                        <>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleEditImageChange}
                                          />
                                                  
                                          <Tooltip title="Save">
                                            <IconButton
                                              onClick={() =>
                                                handleSaveName("ImageFile")
                                              }
                                              edge="end"
                                            >
                                              <SaveOutlinedIcon color="success" />
                                            </IconButton>
                                          </Tooltip>
                                          <Tooltip title="Cancel">
                                            <IconButton
                                              onClick={() =>
                                                handleCancelNameEdit(
                                                  "ImageFile"
                                                )
                                              }
                                              edge="end"
                                            >
                                              <CancelOutlinedIcon color="error" />
                                            </IconButton>
                                          </Tooltip>
                                        </>
                                      ) : (
                                        <>
                                          <div
                                            className="value-comp"
                                            onClick={() =>
                                              handleEdit("ImageFile")
                                            }
                                          >
                                            <div
                                              style={{
                                                display: "grid",
                                                justifyItems: "center",
                                              }}
                                            >
                                              <img
                                                width="240"
                                                height="150"
                                                src={
                                                  selectedNode.image_file
                                                    ? `data:image/jpeg;base64,${selectedNode.image_file}`
                                                    : "path/to/placeholder/image.jpg"
                                                }
                                                alt="NoImage"
                                                style={{ borderRadius: "5px" }}
                                                onError={(e) => {
                                                  e.target.onerror = null;
                                                  if (selectedNode.image_file) {
                                                    const base64String =
                                                      arrayBufferToBase64(
                                                        selectedNode.image_file
                                                      );
                                                    e.target.src = `data:image/jpeg;base64,${base64String}`;
                                                  }
                                                }}
                                              />
                                            </div>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div> */}
                                  </div>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}

                        {/* <Button
                            className="button"
                            variant="contained"
                            color="primary"
                            onClick={handlePrintJson}
                          >
                            Print JSON
                          </Button> */}
                        <br></br>
                        {/* <Button
                            className="button"
                            variant="contained"
                            color="primary"
                            onClick={handlePostData}
                          >
                            Save
                          </Button> */}
                        <br />

                        {showAddItemButton && (
                          <div
                            style={{
                              position: "absolute",
                              top: buttonPosition.y,
                              left: buttonPosition.x,
                              zIndex: 9999,
                            }}
                          >
                            {/* <CustomButton
                        className="button"
                        variant="contained"
                        color="secondary"
                        onClick={() => setVisible(true)}
                        buttontext={"Add Item"}
                      ></CustomButton> */}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {/* <Fab
                color="primary"
                aria-label="add"
                //className="fab-animation"
                style={{
                  position: "fixed",
                  bottom: 16,
                  right: 16,
                  animation: "fadeIn 0.5s ease-in-out",
                }}
                onClick={() => {
                  //console.log("Suraj ", rowData.groupId);
                  //   setAssetGroupId(null);
                  setShowCreation(true);
                }}
              >
                <ArrowBackIosIcon />
              </Fab> */}
                <CustomDialog
                  open={delOpen}
                  setOpen={setDelOpen}
                  proceedButtonText={"YES"}
                  proceedButtonClick={handleDeleteNode}
                  cancelButtonText={"NO"}
                ></CustomDialog>
                <SnackbarComponent
                  openPopup={snackbarOpen}
                  setOpenPopup={setSnackbarOpen}
                  dialogMessage={snackbarText}
                  snackbarSeverity={snackbarSeverity}
                ></SnackbarComponent>
              </div>
            </Card>
          )}
        </Container>
      ) : (
        <div>
          <AssetMasterTest></AssetMasterTest>
        </div>
      )}
    </>
  );
}
