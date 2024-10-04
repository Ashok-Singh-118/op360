import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  Fab,
  Grid,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import FormHelperText from "@mui/material/FormHelperText";
import { Card, Container } from "react-bootstrap";
import { Card as PrimeCard } from "primereact/card";
import { Dropdown } from "primereact/dropdown";
import { Steps } from "primereact/steps";
import { Await, Navigate, json } from "react-router-dom";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import HomeIcon from "@mui/icons-material/Home";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import "./taskCreation.css";
import AddIcon from "@mui/icons-material/Add";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Sidebar } from "primereact/sidebar";
import { InputNumber } from "primereact/inputnumber";
import { ToggleButton } from "primereact/togglebutton";
import CustomTreeView from "../components/shared/tree/tree.component";
import { TreeItem } from "@mui/x-tree-view";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import {
  getAllDepartments,
  getAllGroup,
  getAssetGroupTree,
  getAssetGroupsList,
  getGroupByGroupId,
} from "../Logbook Asset/LogbookAssetApi";
import ActivityFlow from "./ActivityFlow";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  reconnectEdge,
  useEdgesState,
  useNodesState,
} from "reactflow";
import { MultiSelect } from "primereact/multiselect";
import { getAllActiveFormInfo } from "../Logbook/LogbookApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import CustomDialog from "../components/shared/dialog/dialog.component";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import {
  getActivityConnections,
  getAllTaskByTenantId,
  getTaskBytaskId,
  handleSaveActivityConnections,
  handleSaveTask,
} from "./TaskAPI";
import { connect } from "formik";
import { TabPanel, TabView } from "primereact/tabview";
import TaskMaster from "./TaskMasterTest";
import { animate } from "framer-motion";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";

//import Primeflex
import "primereact/resources/themes/saga-blue/theme.css"; // Import a theme
import "primereact/resources/primereact.min.css"; // Core CSS
import "primeicons/primeicons.css"; // Icons
import "primeflex/primeflex.css"; // Flex utilities (optional)
import { makeStyles } from "@mui/styles";
import { Fieldset } from "primereact/fieldset";
import {
  fetchAllUsers,
  getAllGroupDetails,
} from "../UserModuleUpdated/UsermoduleApi";
import { calculateTotalDuration } from "../JobAssign/helper";

const useStyles = makeStyles((theme) => ({
  errorOutline: {
    "& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: theme.palette.error.main,
    },
  },
}));
export default function TaskCreation({ dbTaskDetails }) {
  const stepperRef = useRef(null);
  const [dlgVisible, setDlgVisible] = useState(false);
  const [assetDlg, setAssetDlg] = useState(false);
  const [buttonShow, setButtonShow] = useState(true);
  const [checked, setChecked] = useState(false);
  const [isTaskNameMatched, setIsTaskNameMatched] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [taskName, setTaskName] = useState("");
  const [activityName, setActivityName] = useState("");
  const [updatedActivityName, setUpdatedActivityName] = useState("");
  const [activityAbbr, setActivityAbbr] = useState("");
  const [description, setDescription] = useState("");
  const [selectedReviwer, setSelectedReviwer] = useState("");
  const [selectedAssetGroup, setSelectedAssetGroup] = useState("");
  const [snackbarText, setSnackbarText] = useState("Data saved !");
  const [snackbarSeverity, setsnackbarSeverity] = useState("success");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [hours, setHours] = useState(0);
  const [buffer, setBuffer] = useState(0);
  const [taskTotalDuration, setTaskTotalDuration] = useState(0);
  const [assetGroups, setAssetGroups] = useState([]);
  const [taskList, setTaskList] = useState([]);
  const [logbookOptions, setLogbookOptions] = useState([]);
  const [allActiveLogbooks, setAllActiveLogbooks] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [selectedLogbooks, setSelectedLogbooks] = useState("");
  const [globalFilter, setGlobalFilter] = useState(null);
  const [reviewOptions, setReviewOptions] = useState([]);
  const [assetId, setAssetId] = useState("");
  const [delOpen, setDelOpen] = useState(false);
  const [tabChangeOpen, setTabChangeOpen] = useState(false);
  const [showCreation, setShowCreation] = useState(true);
  const [loading, setLoading] = useState(false);
  const [assetLogbookData, setAssetLogbookData] = useState([]);
  const [withoutAssetLogbookData, setWithoutAssetLogbookData] = useState([]);
  const [taskDetails, setTaskDetails] = useState(null);
  const [activityList, setActivityList] = useState([]);
  const [allAssets, setAllAssets] = useState("");
  const [allAssetIds, setAllAssetIds] = useState("");
  const [activityLogbook, setActivityLogbook] = useState("");
  const [activityDepartment, setActivityDepartment] = useState("");
  // const [activityGroups, setActivityGroups] = useState([]);
  const [groupList, setGroupList] = useState([]);
  const [withoutAssetGroupList, setWithoutAssetGroupList] = useState([]);
  const [withoutAssetselectedGroups, setWithoutAssetSelectedGroups] =
    useState("");
  const [withoutAssetSelectedLogbooks, setWithoutAssetSelectedLogbooks] =
    useState("");
  const [withoutAssetLogbookOptions, setWithoutAssetLogbookOptions] = useState(
    []
  );
  const [selectedGroups, setSelectedGroups] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [departmentList, setDepartmentList] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [logbookIdListMap, setLogbookIdListMap] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [initXpos, setInitXpos] = useState(0);
  const [initYpos, setInitYpos] = useState(0);

  const [flowNode, setFlowNode] = useState("");
  const [treeData, setTreeData] = useState(null);

  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const reconnectDone = useRef(true);
  const debounceTimeout = useRef(null);
  const [error, setError] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [abbrError, setAbbrError] = useState(false);
  // const debounceTimeout = 300;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      // Customize the message to show in the confirmation dialog
      const confirmationMessage = "Are you sure you want to leave?";

      // Set the confirmation message
      event.returnValue = confirmationMessage; // Standard
      return confirmationMessage; // For older browsers
    };

    // Add event listener
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Cleanup event listener on component unmount
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);
  useEffect(() => {
    async function fetchData() {
      await extendTokenExpiration();
      // let getAllDepartment = await getAllDepartments();
      // setDepartmentList(getAllDepartment);
      //let getAllGrp = await getAllGroup();
      let getAllGrp = await getAllGroupDetails();
      setWithoutAssetGroupList(getAllGrp);
      let data = await getAllActiveFormInfo();
      setLogbookIdListMap(data);
      if (
        dbTaskDetails !== null &&
        dbTaskDetails !== undefined &&
        dbTaskDetails !== ""
      ) {
        let activityconnections = [];
        activityconnections = await getActivityConnectionsFromAPI(
          dbTaskDetails.taskId
        );
        // setIsTaskNameMatched(true);
        setTaskDetails(dbTaskDetails);
        setActivityList(dbTaskDetails.activityList);
        setTaskName(dbTaskDetails.taskName);
        setSelectedAssetGroup(dbTaskDetails.assetGroup);
        setDescription(dbTaskDetails.description);
        setSelectedReviwer(dbTaskDetails.reviewer);

        const nodesData = dbTaskDetails.activityList?.map((activity) => ({
          id: activity.activityId,
          data: { label: activity.activityName, sequence: activity.sequence },
          position: { x: activity.xPos, y: activity.yPos },
        }));

        setNodes(nodesData);
        console.log("AShok : ", activityconnections);
        if (activityconnections.length !== 0) {
          const linksData = activityconnections.map((connection) => ({
            id: connection.sourceId + connection.targetId,
            source: connection.sourceId,
            target: connection.targetId,
            animated: true,
            data: {
              sourceName: connection.source,
              targetName: connection.target,
            },
          }));

          console.log("linksData : ", linksData);

          setEdges(linksData);
        }
      }
    }

    fetchData();

    async function getActivityConnectionsFromAPI(taskId) {
      const connections = await getActivityConnections(taskId);
      console.log("Connectons: ", connections);
      const activityconnections =
        connections === null || connections === undefined || connections === ""
          ? []
          : connections;

      return activityconnections;
    }
  }, []);
  // useEffect(() => {
  //   async function getDistinctUserGroupNames() {
  //     if (
  //       selectedDept !== "" &&
  //       selectedDept !== null &&
  //       selectedDept !== undefined
  //     ) {
  //       console.log("Inside the Condition : ", logbookIdListMap);
  //       setLoading(true);
  //       // setSelectedGroups([]);
  //       const userGroups = logbookIdListMap
  //         ?.filter(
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

  //       const groupNamesPromises = [...userGroups]?.map(async (groupId) => {
  //         console.log("LgBook USERgrp ID : ", groupId);
  //         const response = await getGroupByGroupId(groupId);
  //         console.log("From API : ", response ? response.groupName : null);
  //         return response ? response.groupName : null;
  //       });

  //       const groupNames = await Promise.all(groupNamesPromises);
  //       setLoading(false);
  //       return [...new Set(groupNames?.filter((name) => name !== null))];
  //     }
  //   }

  //   getDistinctUserGroupNames().then((groupNames) => {
  //     console.log("KOLKATA : ", groupNames);
  //     setGroupList(groupNames);
  //   });
  // }, [selectedDept]);

  useEffect(() => {
    console.log("Node Deatils : ", nodes);
  }, [nodes]);

  useEffect(() => {
    console.log("Edge Details : ", edges);
  }, [edges]);

  useEffect(() => {
    async function fetchLogBookList() {
      let data = await getAllActiveFormInfo();
      setAllActiveLogbooks(data);
      let groups = await getAllGroupDetails();
      setAllGroups(groups);
      const taskList = await getAllTaskByTenantId();
      console.log("Task List : ", taskList);
      setTaskList(
        taskList === null || taskList === undefined || taskList === ""
          ? []
          : taskList
      );
    }
    fetchLogBookList();
  }, []);

  useEffect(() => {
    async function filterGroupsById() {
      setSelectedGroups("");
      setSelectedLogbooks("");
      setLogbookOptions([]);
      const groupNames = selectedNode?.groups ? selectedNode.groups : [];

      //console.log(selectedFormNames);
      setGroupList(groupNames);
    }

    filterGroupsById();
  }, [selectedNode]);

  useEffect(() => {
    async function filterLogBookList() {
      if (selectedGroups) {
        setSelectedLogbooks("");
        setLoading(true);

        const filteredLogbooks = await Promise.all(
          allActiveLogbooks?.map(async (logbook) => {
            const userGroups = logbook.userGroup
              ? logbook.userGroup.split(",").map((group) => group.trim())
              : [];

            const isInSelectedGroups = await Promise.all(
              userGroups.map(async (group) => {
                const groupByGroupId = allGroups.find(
                  (item) => item.groupID === group
                );
                return (
                  selectedGroups.trim() === groupByGroupId?.groupName?.trim()
                );
              })
            ).then((results) => results.some(Boolean));

            const isInSelectedDept = false; // This logic needs to be implemented if required

            return isInSelectedGroups || isInSelectedDept ? logbook : null;
          })
        );

        const validLogbooks = filteredLogbooks.filter(Boolean);

        const options = validLogbooks.map((logbook) => ({
          label: logbook.formName,
          value: logbook.formName,
        }));

        // setSelectedLogbooks(
        //   options.map((option) => (option.value ? option.value : ""))
        // );
        setLogbookOptions(options);
        setLoading(false);
      }
    }

    filterLogBookList();
  }, [selectedGroups, allActiveLogbooks, allGroups, selectedNode?.department]);

  useEffect(() => {
    //   async function filterLogbooksById() {
    //     if(selectedGroups!==""&&selectedGroups!==null&&selectedGroups!==undefined){
    //     setSelectedLogbooks([]);
    //     const selectedFormNames = allActiveLogbooks
    //       .filter((logbook) => {selectedNode?.department?.trim()===logbook?.department?.trim()
    //         && logbook?.userGroup?.includes(selectedGroups?.trim())
    //       })
    //       .map((logbook) => logbook.formName);

    //     //console.log(selectedFormNames);
    //     setLogbookOptions(selectedFormNames);
    //   }
    // }
    //   filterLogbooksById();

    async function filterLogBookList() {
      // console.log("AllisWell : ", logbookIdListMap);
      if (
        withoutAssetselectedGroups !== "" &&
        withoutAssetselectedGroups !== null &&
        withoutAssetselectedGroups !== undefined
      ) {
        console.log("Group Object : ", withoutAssetselectedGroups);
        setWithoutAssetSelectedLogbooks("");
        setLoading(true);
        const filteredLogbooks = await Promise.all(
          allActiveLogbooks.map(async (logbook) => {
            const userGroups = logbook.userGroup
              ? logbook.userGroup.split(",").map((group) => group.trim())
              : [];
            console.log("userGroups array:", userGroups);

            const isInSelectedGroups = await Promise.all(
              userGroups.map(async (group) => {
                // const groupByGroupIds =
                //   withoutAssetselectedGroups?.groupName === group;

                // const groupByGroupId = groupByGroupIds?.groupName
                //   ? groupByGroupIds?.groupName
                //   : "";
                // console.log(
                //   "Group Names : ",
                //   groupByGroupId ? groupByGroupId : ""
                // );
                // console.log("Suraj:", group);
                // console.log("Ashok : ", logbook);
                // console.log("groupByGroupId : ", groupByGroupId);
                // console.log("selectedGroups : ", selectedGroups);
                console.log("grup Id lg : ", group);
                console.log(
                  "check : ",
                  withoutAssetselectedGroups.groupID?.trim() === group
                );
                return withoutAssetselectedGroups.groupID?.trim() === group;
              })
            ).then((results) => results.some(Boolean));
            console.log("LAST ATTEMPT : ", selectedNode?.department);
            const isInSelectedDept = false;
            // logbook.department?.trim() === selectedNode?.department?.trim() ||
            // logbook.department?.trim() === selectedDept?.trim();
            // console.log("UserGroupName:", isInSelectedGroups);
            // console.log("UserDeptName:", isInSelectedDept);
            console.log(
              "LastLogbook",
              isInSelectedGroups || isInSelectedDept ? logbook : null
            );

            return isInSelectedGroups || isInSelectedDept ? logbook : null;
          })
        );

        console.log("ABCD : ", filteredLogbooks);

        const validLogbooks = filteredLogbooks.filter(
          (logbook) => logbook !== null
        );

        console.log("Filter", validLogbooks);

        const options = validLogbooks?.map((logbook) => ({
          label: logbook.formName,
          value: logbook.formName,
        }));

        // setWithoutAssetSelectedLogbooks(options?.map((option) => option.value));

        console.log("Lpgbook options ", options);

        setWithoutAssetLogbookOptions(options);
        setLoading(false);
      }
    }
    filterLogBookList();
  }, [withoutAssetselectedGroups]);

  // useEffect(() => {
  //   const handler = setTimeout(() => {
  //     if (activityAbbr.length > 6) {
  //       setError(true);
  //     } else {
  //       setError(false);
  //     }
  //   }, debounceTimeout);

  //   return () => {
  //     clearTimeout(handler);
  //   };
  // }, [activityAbbr]);

  useEffect(() => {
    const handler = setTimeout(() => {
      // Check if the abbreviation exceeds 6 characters
      const abbrTooLong = activityAbbr.length > 6;

      // Check if the activityName or activityAbbr already exists in the activityList
      const nameExists = activityList?.some(
        (activity) =>
          activity.activityName &&
          activity.activityName.toLowerCase() === activityName.toLowerCase() &&
          activity.activityId !== selectedNodeId
      );
      const abbrExists = activityList?.some(
        (activity) =>
          activity.activityAbrv &&
          activity.activityAbrv.toLowerCase() === activityAbbr.toLowerCase() &&
          activity.activityId !== selectedNodeId
      );

      setNameError(nameExists);
      setAbbrError(abbrExists || abbrTooLong);
    }, debounceTimeout);

    return () => {
      clearTimeout(handler);
    };
  }, [activityName, activityAbbr, activityList]);

  // useEffect(() => {
  //   if (
  //     assetLogbookData?.length !== 0 &&
  //     assetLogbookData !== undefined &&
  //     assetLogbookData !== null
  //   ) {
  //     const assets = assetLogbookData.map((asset) => asset.asset).join(", ");
  //     const assetIds = assetLogbookData
  //       .map((asset) => asset.assetId)
  //       .join(", ");
  //     setAllAssets(assets);
  //     setAllAssetIds(assetIds);

  //     if (assetLogbookData.length > 0) {
  //       setActivityLogbook(assetLogbookData[0]?.logbook);
  //       setActivityDepartment(assetLogbookData[0]?.department);
  //       setActivityGroups(
  //         Array.isArray(assetLogbookData[0].groups)
  //           ? assetLogbookData[0].groups
  //           : assetLogbookData[0].groups.split(", ")
  //       );
  //     }
  //   }
  // }, [assetLogbookData]);

  const calculateNodeSequences = (nodes, edges) => {
    const nodeLevels = {};
    const queue = [];

    // Find all root nodes (nodes with no incoming edges)
    nodes.forEach((node) => {
      const hasIncomingEdges = edges.some((edge) => edge.target === node.id);
      if (!hasIncomingEdges) {
        nodeLevels[node.id] = 1;
        queue.push(node.id);
      }
    });

    // Perform BFS to assign levels
    while (queue.length > 0) {
      const currentNodeId = queue.shift();
      const currentLevel = nodeLevels[currentNodeId];

      edges.forEach((edge) => {
        if (edge.source === currentNodeId) {
          nodeLevels[edge.target] = currentLevel + 1;
          queue.push(edge.target);
        }
      });
    }

    // Update nodes with their sequence levels
    const newNodes = nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        sequence: nodeLevels[node.id] || "",
      },
    }));

    return newNodes;
  };
  const hasCycle = (nodes, edges, newEdge) => {
    const { source, target } = newEdge;
    const graph = {};

    nodes.forEach((node) => {
      graph[node.id] = [];
    });

    edges.forEach((edge) => {
      graph[edge.source]?.push(edge.target);
    });

    graph[source].push(target);

    const visited = new Set();
    const stack = new Set();

    const dfs = (node) => {
      if (!visited.has(node)) {
        visited.add(node);
        stack.add(node);

        for (const neighbor of graph[node]) {
          if (!visited.has(neighbor) && dfs(neighbor)) {
            return true;
          } else if (stack.has(neighbor)) {
            return true;
          }
        }
      }

      stack.delete(node);
      return false;
    };

    return dfs(source);
  };
  const onConnect = useCallback(
    (params) => {
      const sourceNode = nodes.find((node) => node.id === params.source);
      const targetNode = nodes.find((node) => node.id === params.target);
      const newEdge = {
        ...params,
        animated: true,
        data: {
          sourceName: sourceNode?.data.label || "",
          targetName: targetNode?.data.label || "",
        },
      };

      if (hasCycle(nodes, edges, newEdge)) {
        console.log("Circuit present, edge not added");
        return;
      }

      const newEdges = addEdge(newEdge, edges);
      setEdges(newEdges);
      setNodes((nds) => calculateNodeSequences(nds, newEdges));
    },
    [nodes, edges, setEdges, setNodes]
  );

  const onReconnectStart = useCallback(() => {
    reconnectDone.current = false;
  }, []);

  const onReconnect = useCallback(
    (oldEdge, newConnection) => {
      reconnectDone.current = true;
      const sourceNode = nodes.find((node) => node.id === newConnection.source);
      const targetNode = nodes.find((node) => node.id === newConnection.target);
      const newEdge = {
        ...newConnection,
        animated: true,
        data: {
          sourceName: sourceNode?.data.label || "",
          targetName: targetNode?.data.label || "",
        },
      };

      if (hasCycle(nodes, edges, newEdge)) {
        console.log("Circuit present, edge not reconnected");
        return;
      }

      const newEdges = reconnectEdge(oldEdge, newEdge, edges);
      setEdges(newEdges);
      setNodes((nds) => calculateNodeSequences(nds, newEdges));
    },
    [nodes, edges, setEdges, setNodes]
  );

  const onReconnectEnd = useCallback(
    (_, edge) => {
      if (!reconnectDone.current) {
        const newEdges = edges.filter((e) => e.id !== edge.id);
        setEdges(newEdges);
        setNodes((nds) => calculateNodeSequences(nds, newEdges));
      }
      reconnectDone.current = true;
    },
    [edges, setEdges, setNodes]
  );

  useEffect(() => {
    console.log("UseEffect Called");

    fetchAssetAllGroups();
    fetchAllUsersForReview();
  }, []);

  useEffect(() => {
    console.log("UseEffect Called");
    fetchAssetTree();
  }, [selectedAssetGroup]);
  async function fetchAssetTree() {
    if (
      selectedAssetGroup !== "" &&
      selectedAssetGroup !== null &&
      selectedAssetGroup !== undefined
    ) {
      let data = await getAssetGroupTree(selectedAssetGroup);
      // console.log("selectedAssetGroup : ", selectedAssetGroup);
      // console.log("TreeData : ", data[0]);
      if (data) {
        setTreeData(data[0]);
      } else {
        setTreeData(null);
      }
    } else {
      setTreeData(null);
    }
  }
  async function fetchAssetAllGroups() {
    let data = await getAssetGroupsList();
    const groupNames = data?.map((group) => group.groupName);
    //console.log("Ashok : ", groupNames);
    if (groupNames) {
      setAssetGroups(groupNames);
    } else {
      setAssetGroups([]);
    }
    // console.log("Asset Group data : ", data);
  }
  const getloggedInUser = () => {
    const loggedInUser = process.env.REACT_APP_USERID;
    // console.log('Tenant Varaible from env : ',loggedInUser)
    const encryptedUser = sessionStorage.getItem(loggedInUser);
    const User = decryptTokenId(encryptedUser);
    console.log("Current LoggedIn user ID : ", User);
    return User;
  };
  async function fetchAllUsersForReview() {
    let data = await fetchAllUsers();
    console.log("data of all users : ", data);
    const currUser = getloggedInUser();

    const options = data
      ?.filter(
        (user) =>
          user.userID !== currUser &&
          user.active &&
          user.allotedPages?.some((pageObj) => {
            return pageObj.page === "Activity Reviewer";
          })
      )
      ?.map((user) => ({
        label: `${user.userName} (${user.userID})`,
        value: user.userID,
      }));

    console.log("Reviewer List:", options);

    setReviewOptions(options);
  }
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

  const generateTaskId = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const milliseconds = String(date.getMilliseconds()).padStart(3, "0");

    return `T${year}${month}${day}T${hours}${minutes}${seconds}${milliseconds}`;
  };
  const generateActivityId = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const milliseconds = String(date.getMilliseconds()).padStart(3, "0");

    return `A${year}${month}${day}T${hours}${minutes}${seconds}${milliseconds}`;
  };
  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  const handleContextMenu = (event, node) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedNode(node);
  };
  const handleSaveDraftTask = async () => {
    if (
      dbTaskDetails?.status === "Published" ||
      dbTaskDetails?.status === "Pending"
    ) {
      console.log("Published Task passed");
      stepperRef.current.nextCallback();
      return;
    }
    if (taskName === "" || taskName === undefined || taskName === null) {
      setSnackbarOpen(true);
      setSnackbarText("Task Name Should Not be Empty !");
      setsnackbarSeverity("error");
      return;
    }
    if (
      selectedReviwer === "" ||
      selectedReviwer === undefined ||
      selectedReviwer === null
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Choose reviewer !");
      setsnackbarSeverity("error");
      return;
    }

    console.log("dbTaskDetails : ", dbTaskDetails);
    if (
      dbTaskDetails === null ||
      dbTaskDetails === undefined ||
      dbTaskDetails === ""
    ) {
      console.log("sdbtask details true");

      if (
        taskList !== undefined &&
        taskList !== null &&
        taskList !== "" &&
        taskList.length !== 0
      ) {
        // const isTaskNameMatched = isTaskNamePresent(taskList, taskName);
        // console.log("isTaskNameMatched : ", isTaskNameMatched);
        // if (isTaskNameMatched !== undefined) {
        //   if (isTaskNameMatched === true) {
        //     // setIsTaskNameMatched(false);
        //     setSnackbarOpen(true);
        //     setSnackbarText("Task Name Already Exist !");
        //     setsnackbarSeverity("error");
        //     return;
        //   } else setIsTaskNameMatched(true);
        // }
      }
    }
    console.log("Testing : ", taskDetails?.taskId);

    let taskId =
      dbTaskDetails?.taskId !== "" &&
      dbTaskDetails?.taskId !== undefined &&
      dbTaskDetails?.taskId !== null
        ? dbTaskDetails?.taskId
        : taskDetails?.taskId !== "" &&
          taskDetails?.taskId !== undefined &&
          taskDetails?.taskId !== null
        ? taskDetails?.taskId
        : generateTaskId();
    console.log("nea task ID : ", taskId);
    let status =
      dbTaskDetails?.status !== "" &&
      dbTaskDetails?.status !== undefined &&
      dbTaskDetails?.status !== null
        ? dbTaskDetails?.status
        : "Not Ready";

    const env_userId = process.env.REACT_APP_USERID;
    const user = sessionStorage.getItem(env_userId);

    let creator =
      dbTaskDetails?.creator !== "" &&
      dbTaskDetails?.creator !== undefined &&
      dbTaskDetails?.creator !== null
        ? dbTaskDetails?.creator
        : decryptTokenId(user);

    const tenantId =
      dbTaskDetails?.tenantId !== "" &&
      dbTaskDetails?.tenantId !== undefined &&
      dbTaskDetails?.tenantId !== null
        ? dbTaskDetails?.tenantId
        : getTenantID();

    const newTask = {
      creationTime: new Date(),
      taskId: taskId,
      taskName: taskName,
      creator:
        creator === undefined || creator === null
          ? decryptTokenId(user)
          : creator,
      reviewer: selectedReviwer,
      assetGroup: selectedAssetGroup,
      description: description,
      activityList: activityList,
      status: status === undefined || status === null ? "Not Ready" : status,
      tenantId:
        tenantId === undefined || tenantId === null ? getTenantID() : tenantId,
    };
    // setTaskDetails({
    //   taskId: taskId,
    //   taskName: taskName,
    //   reviewer: selectedReviwer,
    //   assetGroup: selectedAssetGroup,
    //   description: description,
    //   activityList: activityList,
    //   status: "Not Ready",
    // });
    console.log("NewTask : ", newTask);

    // if (isTaskNameMatched) {
    //   console.log("No DB transaction ");
    //   stepperRef.current.nextCallback();
    //   return;
    // }
    //  await handleSaveTask(newTask);
    const apiStatus = await handleSaveTask(newTask);
    if (
      apiStatus !== null &&
      apiStatus !== undefined &&
      apiStatus !== "" &&
      (apiStatus === 200 || apiStatus === 201)
    ) {
      setTaskDetails(newTask);
      setSnackbarOpen(true);
      setSnackbarText("Task Save as Draft !");
      setsnackbarSeverity();
      stepperRef.current.nextCallback();
      setActiveStep(activeStep + 1);
    } else {
      setSnackbarOpen(true);
      setSnackbarText("Database Error !");
      setsnackbarSeverity("error");
    }
  };
  function isTaskNamePresent(taskList, selectedTaskName) {
    const normalizedSelectedTaskName = selectedTaskName.trim().toLowerCase();
    for (let task of taskList) {
      if (task.taskName.trim().toLowerCase() === normalizedSelectedTaskName) {
        setIsTaskNameMatched(true);
        return true;
      }
    }
    setIsTaskNameMatched(false);
    return false;
  }
  const handleChange = (e) => {
    const { value } = e.target;
    setTaskName(value);
    if (dbTaskDetails === null || dbTaskDetails === undefined) {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }

      debounceTimeout.current = setTimeout(() => {
        isTaskNamePresent(taskList, value);
      }, 500); // Adjust the delay as needed
    }
  };
  const handleSaveDraftActivity = async () => {
    if (
      dbTaskDetails?.status === "Published" ||
      dbTaskDetails?.status === "Pending"
    ) {
      console.log("Published Task passed");
      stepperRef.current.nextCallback();
      return;
    }
    if (activityList?.length === 0) {
      setSnackbarText("Create atleast one activity !");
      setsnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    let cnnection = checkConnections();
    if (!cnnection) {
      setSnackbarOpen(true);
      setSnackbarText("All nodes should be connected with any node");
      setsnackbarSeverity("error");
      return;
    }
    setActiveStep(activeStep + 1);
    console.log("AllISWEll2 : ", activityList);
    console.log("AllISWEll 3 : ", taskDetails);
    console.log("NodeLIst : ", nodes);
    const updatedActivityList = activityList.map((activity) => {
      const matchingNode = nodes.find(
        (node) => node.id === activity.activityId
      );

      if (matchingNode) {
        return {
          ...activity,
          sequence: matchingNode.data.sequence,
          xPos: matchingNode.position.x,
          yPos: matchingNode.position.y,
        };
      }

      return activity;
    });
    console.log("ACtivity Sequence : ", updatedActivityList);
    setActivityList(updatedActivityList);
    setTaskDetails({
      ...taskDetails,
      activityList: updatedActivityList,
    });
    console.log("Modified Task ", {
      ...taskDetails,
      activityList: updatedActivityList,
    });

    // console.log(
    //   "posted data : ",
    //   json.stringify(
    //     json.parse({
    //       ...taskDetails,
    //       activityList: updatedActivityList,
    //     })
    //   )
    // );

    let edgesList = [];

    edges.forEach((edge) => {
      const newEdge = {
        taskId: taskDetails.taskId,
        sourceId: edge.source,
        source: edge.data.sourceName,
        targetId: edge.target,
        target: edge.data.targetName,
        tenantId: getTenantID(),
      };
      edgesList = [...edgesList, newEdge];
    });

    console.log("EdgesList : ", edgesList);

    console.log(
      "EdgesList Strigyfy : ",
      JSON.stringify({
        edgesList,
      })
    );
    console.log(
      "Final JSON",
      JSON.stringify({
        ...taskDetails,
        activityList: updatedActivityList,
      })
    );
    const parsed = {
      ...taskDetails,
      activityList: updatedActivityList,
    };

    // const sequenceDurationMap = updatedActivityList.reduce((acc, activity) => {
    //   const { sequence, duration } = activity;
    //   if (!acc[sequence] || acc[sequence] < duration) {
    //     acc[sequence] = duration;
    //   }
    //   return acc;
    // }, {});

    // const totalDuration = Object.values(sequenceDurationMap).reduce(
    //   (sum, duration) => sum + duration,
    //   0
    // );

    const totalDuration = calculateTotalDuration(updatedActivityList);
    console.log("Task Total Duration : ", totalDuration);

    setTaskTotalDuration(totalDuration);

    console.log("New Json : ", parsed);
    console.log("Connection for db insert : ", edgesList);
    if (edgesList.length === 0) {
      edgesList = [
        {
          taskId: null,
          sourceId: null,
          source: null,
          targetId: null,
          target: null,
        },
      ];
    }
    const apiStatus1 = await handleSaveActivityConnections(edgesList);
    // await handleSaveTask(parsed);
    const apiStatus = await handleSaveTask(parsed);
    if (
      apiStatus !== null &&
      apiStatus !== undefined &&
      apiStatus !== "" &&
      (apiStatus === 200 || apiStatus === 201) &&
      apiStatus1 !== null &&
      apiStatus1 !== undefined &&
      apiStatus1 !== "" &&
      (apiStatus1 === 200 || apiStatus1 === 201)
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Acvities Saved Successfully");
      setsnackbarSeverity("success");

      stepperRef.current.nextCallback();
    }
  };

  const deleteGroup = async () => {
    // const success = await deleteAnAssetGroup(assetGroupId);
    // console.log("delete status ", success);
    // if (success === true) {
    setsnackbarSeverity("success");
    setSnackbarText("Row Deleted Successfully");
    setSnackbarOpen(true);

    setAssetLogbookData(
      assetLogbookData.filter((row) => row.assetId !== assetId)
    );
    setDelOpen(false);
    // } else {
    //   setsnackbarSeverity("error");
    //   setSnackbarText("Failed To Delete");

    //   setSnackbarOpen(true);
    // }
  };
  const handleAddAssetClick = () => {
    if (
      activityName === "" ||
      activityName === undefined ||
      activityName === null
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Activity Name Should Not be Empty !");
      setsnackbarSeverity("error");
      return;
    }
    if (
      activityAbbr === "" ||
      activityAbbr === undefined ||
      selectedReviwer === null
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Activity Abbreviation should not be empty !");
      setsnackbarSeverity("error");
      return;
    }

    setAssetDlg(true);
  };

  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    const encryptedTenant = sessionStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
  };

  const handleAddNode = () => {
    if (activityName.trim() && activityAbbr.trim()) {
      setFlowNode({ id: activityAbbr, name: activityName });

      setActivityAbbr("");
      setActivityName();
    }
  };

  const handleAddAssetLogbookClick = () => {
    if (!selectedGroups) {
      setSnackbarOpen(true);
      setSnackbarText("Please select a group !");
      setsnackbarSeverity("error");
      return;
    }
    const newAssetLogbook = {
      assetId: selectedNode.id,
      logbook: selectedLogbooks === undefined ? "" : selectedLogbooks,
      asset: selectedNode.assetName,
      // groups: selectedNode.groups,
      groups: selectedGroups,
      department: selectedNode.department,
    };

    if (assetLogbookData?.length === 0) {
      console.log("newAssetLogbook : ", newAssetLogbook);
      setAssetLogbookData([...assetLogbookData, newAssetLogbook]);
      setSnackbarOpen(true);
      setSnackbarText("Added successfully");
      setsnackbarSeverity("success");
      // setSelectedAssetGroup("");
      setSelectedLogbooks("");
      setSelectedGroups();
      setSelectedNode(null);

      return;
    }
    if (
      assetLogbookData?.length !== 0 &&
      assetLogbookData !== undefined &&
      assetLogbookData !== null
    ) {
      const assetExists = assetLogbookData?.some(
        (asset) =>
          asset.asset === selectedNode.assetName &&
          asset.assetId === selectedNode.id
      );
      console.log("assetExists : ", assetExists);
      if (assetExists) {
        setSnackbarOpen(true);
        setSnackbarText("Asset already added");
        setsnackbarSeverity("error");
        return;
      }
    }

    const userGroup = assetLogbookData?.some(
      (asset) => asset?.groups?.trim() === selectedGroups?.trim()
    );
    console.log("My Group : ", userGroup);

    const logbookExists = assetLogbookData?.some((asset) => {
      console.log("asset.logbook:", asset?.logbook);

      return (
        (asset?.logbook === undefined || asset?.logbook === null
          ? false
          : asset?.logbook) ===
        (selectedLogbooks === undefined || selectedLogbooks === null
          ? false
          : selectedLogbooks)
      );
    });

    console.log("My Logbook : ", logbookExists);
    console.log("My selected Logbook : ", selectedLogbooks);
    console.log("My Asset Logbook Data : ", assetLogbookData);

    if (userGroup) {
      if (logbookExists) {
        setAssetLogbookData([...assetLogbookData, newAssetLogbook]);
        setSelectedLogbooks("");
        setSelectedGroups();
        setSelectedNode(null);
        setSnackbarOpen(true);
        setSnackbarText("Added successfully");
        setsnackbarSeverity("success");
      } else {
        setSnackbarOpen(true);
        setSnackbarText("Logbook should be same");
        setsnackbarSeverity("error");
      }
    } else {
      setSnackbarText("Group Should be same");
      setsnackbarSeverity("error");
      setSnackbarOpen(true);
    }
    console.log("AssetLogbook : ", newAssetLogbook);
  };
  const renderHeader = () => {
    return (
      <div
        className="table-header"
        style={{
          display: isMobile ? "grid" : "flex",
          justifyContent: "space-between",
          alignItems: "center",
          margin: "0rem 0.8rem",
        }}
      >
        {/* <h5 className="mx-0 my-1">Manage Groups</h5> */}
        <h4 className="mx-0 my-1">Activity Overview</h4>
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            type="search"
            className="p-inputtext-sm"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Keyword Search"
          />
        </span>
      </div>
    );
  };
  const header = renderHeader();
  const addNode = () => {
    if (
      activityName?.trim() === "" ||
      activityName?.trim() === undefined ||
      activityName?.trim() === null
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Activity Name Should Not be Empty !");
      setsnackbarSeverity("error");
      return;
    }
    if (
      activityAbbr?.trim() === "" ||
      activityAbbr?.trim() === undefined ||
      activityAbbr?.trim() === null
    ) {
      setSnackbarOpen(true);
      setSnackbarText("Activity Abbreviation Should Not be Empty !");
      setsnackbarSeverity("error");
      return;
    }

    // if (assetLogbookData?.length === 0) {
    //   setSnackbarOpen(true);
    //   setSnackbarText("Please add atleast one Asset !");
    //   setsnackbarSeverity("error");
    //   return;
    // }
    const duration = hours * 60 + minutes;
    if (duration === 0) {
      setSnackbarOpen(true);
      setSnackbarText("Duration can't be Zero (0) ");
      setsnackbarSeverity("error");
      return;
    }
    // if (
    //   activityAbbr === "" ||
    //   activityAbbr === undefined ||
    //   selectedReviwer === null
    // ) {
    //   setSnackbarOpen(true);
    //   setSnackbarText("Activity Abbreviation should not be empty !");
    //   setsnackbarSeverity("error");
    //   return;
    // }

    console.log("AllISWEll : ", taskDetails);

    let activityId = "";

    if (
      activityList.activityId !== null &&
      activityList.activityId !== undefined
    ) {
      console.log("DB activity ID : ", activityList.activityId);
      activityId = activityList.activityId;
    } else {
      activityId = generateActivityId();
      console.log("Auto Generate activity ID : ", activityId);
    }

    const x = initXpos + 10;
    const y = initYpos + 10;

    setInitXpos(x);
    setInitYpos(y);

    if (activityName?.trim() && activityId?.trim()) {
      const newNode = {
        id: activityId,
        data: { label: activityName, sequence: 1 },
        position: { x: x, y: y },
      };

      setNodes((nds) => [...nds, newNode]);

      console.log("Object : ", assetLogbookData);
      const assets =
        assetLogbookData.length !== 0
          ? assetLogbookData.map((asset) => asset.asset).join(",")
          : "";
      console.log("Assets : ", assets);
      const assetIds =
        assetLogbookData.length !== 0
          ? assetLogbookData.map((asset) => asset.assetId).join(",")
          : "";
      console.log("Assets ID : ", assetIds);

      const activityLogbook =
        assetLogbookData?.length > 0 ? assetLogbookData[0].logbook : "";
      console.log("logbook : ", activityLogbook);
      const withoutAssetactivityGroup =
        withoutAssetLogbookData?.length > 0
          ? withoutAssetLogbookData[0]?.groups
          : "";
      console.log("without asset Groups : ", withoutAssetactivityGroup);

      const withoutAssetactivityLogbook =
        withoutAssetLogbookData?.length > 0
          ? withoutAssetLogbookData[0]?.logbook
          : "";
      console.log("withou asset logbook : ", withoutAssetactivityLogbook);

      const activityGroups = Array.isArray(assetLogbookData[0]?.groups)
        ? assetLogbookData[0]?.groups
        : typeof assetLogbookData[0]?.groups === "string"
        ? assetLogbookData[0]?.groups.split(", ")
        : [];

      const newActivity = {
        taskId: taskDetails.taskId,
        actAbrv: activityAbbr,
        activityId: newNode.id,
        activityName: newNode.data.label,
        xPos: newNode.position.x,
        yPos: newNode.position.y,
        sequence: newNode.data.sequence,
        assetName: assets,
        assetId: assetIds,
        logbook:
          activityLogbook === null ||
          activityLogbook === undefined ||
          activityLogbook === ""
            ? withoutAssetactivityLogbook
            : activityLogbook,
        enforce: checked,
        buffer: buffer,
        duration: duration,
        minutes: minutes,
        hours: hours,
        assetLogbookData: assetLogbookData,
        withoutAssetLogbookData: withoutAssetLogbookData,
        userDept: "",
        userGroup:
          activityGroups === null ||
          activityGroups === undefined ||
          activityGroups === "" ||
          activityGroups?.length === 0
            ? withoutAssetactivityGroup
            : activityGroups === ""
            ? ""
            : activityGroups?.join(),
        activityUserGroupList:
          activityGroups === null ||
          activityGroups === undefined ||
          activityGroups === "" ||
          activityGroups?.length === 0
            ? [withoutAssetactivityGroup]
            : activityGroups === "" ||
              activityGroups === null ||
              activityGroups === undefined
            ? []
            : activityGroups,
        tenantId: getTenantID(),
        creationTime: new Date(),
      };
      console.log("Ashok : ", newActivity);
      // setTaskDetails({...taskDetails,taskDetails.activityList:newActivity);
      setTaskDetails({
        ...taskDetails,
        activityList: [...taskDetails.activityList, newActivity], // Assuming activityList is an array
      });
      setActivityList([...activityList, newActivity]);
      // setActivityAbbr();
      // setActivityName();
    }
    setActivityAbbr("");
    setActivityName("");
    setHours(0);
    setMinutes(0);
    setBuffer(0);
    setAssetLogbookData([]);
    setWithoutAssetLogbookData([]);
    setSelectedLogbooks("");
    handleOnCancelClick();
  };
  const checkConnections = () => {
    if (nodes.length === 1) {
      console.log("No need to check");
      return true;
    }

    const visited = new Set();
    const queue = [nodes[0]?.id];

    while (queue.length > 0) {
      const currentNodeId = queue.shift();
      if (!visited.has(currentNodeId)) {
        visited.add(currentNodeId);
        edges.forEach((edge) => {
          if (edge.source === currentNodeId && !visited.has(edge.target)) {
            queue.push(edge.target);
          } else if (
            edge.target === currentNodeId &&
            !visited.has(edge.source)
          ) {
            queue.push(edge.source);
          }
        });
      }
    }

    if (visited.size === nodes.length) {
      console.log("All nodes are connected");
      return true;
    } else {
      console.log("All nodes should be connected with any node");
      return false;
    }
  };

  const onNodeClick = (event, node) => {
    if (
      dbTaskDetails?.status === "Published" ||
      dbTaskDetails?.status === "Pending"
    ) {
      console.log("Published Task passed");
      // stepperRef.current.nextCallback();
      return;
    }

    setWithoutAssetLogbookData([]);
    setAssetLogbookData([]);
    setActivityName(node.data.label);
    setUpdatedActivityName(node.data.label);
    setSelectedNodeId(node.id);

    console.log(`Node clicked: ${node.id}, Name: ${node.data.label}`);
    const foundActivity = activityList.find(
      (activity) => activity.activityId === node.id
    );
    console.log("Activity Founded : ", foundActivity);
    if (foundActivity) {
      setActivityAbbr(foundActivity.actAbrv);
      setActivityName(foundActivity.activityName);

      console.log("Duartion Test : ", foundActivity.duration);
      setMinutes(foundActivity.duration % 60);
      setBuffer(foundActivity.buffer);
      setChecked(foundActivity.enforce);
      setHours(Math.floor(foundActivity.duration / 60));
      setDlgVisible(true);
      setButtonShow(false);
      if (
        foundActivity.assetLogbookData !== null &&
        foundActivity.assetLogbookData !== undefined
      ) {
        setAssetLogbookData(foundActivity.assetLogbookData);
      } else {
        const assetLogbookData = foundActivity
          ? foundActivity?.assetIDList?.map((assetId, index) => ({
              assetId: assetId,
              logbook: foundActivity.logbook,
              asset: foundActivity.assetNameList[index],
              groups: foundActivity?.activityUserGroupList[0],
              department: foundActivity.userDept,
            }))
          : [];

        if (assetLogbookData?.length > 0) {
          // console.log(" first if ", assetLogbookData);
          if (assetLogbookData[0].assetId !== "") {
            // console.log("Inside If : ", assetLogbookData);

            setAssetLogbookData(assetLogbookData);
          } else {
            // console.log("Inside if else");
            setAssetLogbookData([]);
          }
        } else {
          // console.log("Inside Else: ", assetLogbookData);
          setAssetLogbookData(assetLogbookData);
        }
      }
      console.log("before IF MyData : ", foundActivity.withoutAssetLogbookData);
      if (
        foundActivity.withoutAssetLogbookData !== null &&
        foundActivity.withoutAssetLogbookData !== undefined
      ) {
        console.log("MyData : ", foundActivity.withoutAssetLogbookData);
        setWithoutAssetLogbookData(foundActivity.withoutAssetLogbookData);
      } else {
        if (
          (foundActivity.assetId === "" ||
            foundActivity.assetId === null ||
            foundActivity.assetId === undefined) &&
          foundActivity?.activityUserGroupList[0] !== ""
        ) {
          let WithoutAssetLogbookData = [];
          WithoutAssetLogbookData = [
            {
              groups: foundActivity?.activityUserGroupList[0],
              logbook: foundActivity.logbook,
            },
          ];

          if (WithoutAssetLogbookData.length > 0) {
            // console.log(" first if ", assetLogbookData);
            // if (assetLogbookData[0].assetId !== "") {
            // console.log("Inside If : ", assetLogbookData);

            setWithoutAssetLogbookData(WithoutAssetLogbookData);
            // } else {
            // console.log("Inside if else");
            //   setAssetLogbookData([]);
            // }
          } else {
            // console.log("Inside Else: ", assetLogbookData);
            setWithoutAssetLogbookData([]);
          }
        }
      }
    }
  };
  const updateNodeName = () => {
    if (selectedNodeId) {
      let tempNode = null;
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNodeId) {
            tempNode = node;
            return { ...node, data: { ...node.data, label: activityName } };
          } else {
            return node;
          }
        })
      );
      console.log("Temp Node : ", tempNode);
      const assets =
        assetLogbookData.length !== 0
          ? assetLogbookData.map((asset) => asset.asset).join(",")
          : "";
      console.log("Assets : ", assets);
      const assetIds =
        assetLogbookData.length !== 0
          ? assetLogbookData.map((asset) => asset.assetId).join(",")
          : "";
      console.log("Assets ID : ", assetIds);
      const activityLogbook =
        assetLogbookData?.length > 0 ? assetLogbookData[0].logbook : "";
      console.log("logbook : ", activityLogbook);
      const duration = hours * 60 + minutes;

      const withoutAssetactivityGroup =
        withoutAssetLogbookData?.length > 0
          ? withoutAssetLogbookData[0]?.groups
          : "";
      console.log("without asset Groups : ", withoutAssetactivityGroup);

      const withoutAssetactivityLogbook =
        withoutAssetLogbookData?.length > 0
          ? withoutAssetLogbookData[0]?.logbook
          : "";
      console.log("withou asset logbook : ", withoutAssetactivityLogbook);

      const activityGroups = Array.isArray(assetLogbookData[0]?.groups)
        ? assetLogbookData[0]?.groups
        : typeof assetLogbookData[0]?.groups === "string"
        ? assetLogbookData[0]?.groups.split(", ")
        : [];

      console.log("activityGroups : ", activityGroups);

      const updatedActivity = {
        taskId: taskDetails.taskId,
        actAbrv: activityAbbr,
        activityId: selectedNodeId,
        activityName: activityName,
        xPos: tempNode !== null ? tempNode.position.x : 0,
        yPos: tempNode !== null ? tempNode.position.y : 0,
        sequence: tempNode !== null ? tempNode.data.sequence : 1,
        assetName: assets,
        assetId: assetIds,
        logbook:
          activityLogbook === null ||
          activityLogbook === undefined ||
          activityLogbook === ""
            ? withoutAssetactivityLogbook
            : activityLogbook,
        enforce: checked,
        buffer: buffer,
        duration: duration,
        minutes: minutes,
        hours: hours,
        assetLogbookData: assetLogbookData,
        withoutAssetLogbookData: withoutAssetLogbookData,
        userDept: activityDepartment,
        userGroup:
          activityGroups === null ||
          activityGroups === undefined ||
          activityGroups === "" ||
          activityGroups?.length === 0
            ? withoutAssetactivityGroup
            : activityGroups?.join(),
        activityUserGroupList:
          activityGroups === null ||
          activityGroups === undefined ||
          activityGroups === "" ||
          activityGroups?.length === 0
            ? [withoutAssetactivityGroup]
            : activityGroups,
        tenantId: getTenantID(),
        creationTime: new Date(),
      };

      console.log("upadated found Act : ", updatedActivity);

      const updatedActivityList = activityList.map((activity) => {
        if (activity.activityId === selectedNodeId) {
          return { ...activity, ...updatedActivity };
        }
        return activity;
      });

      console.log("updated Act : ", updatedActivityList);
      setActivityList(updatedActivityList);
      handleOnCancelClick();
    }
  };

  const deleteNode = () => {
    if (selectedNodeId) {
      const newNodes = nodes.filter((node) => node.id !== selectedNodeId);
      const newEdges = edges.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId
      );
      setNodes(newNodes);
      setEdges(newEdges);
      setSelectedNodeId(null);
      const updatedActivityList = activityList.filter(
        (activity) => activity.activityId !== selectedNodeId
      );
      console.log("Updated Activity after delete : ", updatedActivityList);
      setActivityList(updatedActivityList);
      setTaskDetails({ ...taskDetails, activityList: updatedActivityList });
      handleOnCancelClick();
    }
  };

  const handleSaveForApproval = async () => {
    if (
      dbTaskDetails?.status === "Published" ||
      dbTaskDetails?.status === "Pending"
    ) {
      console.log("Published Task passed");
      setShowCreation(false);
      return;
    }
    const loggedInUserIncrpited = sessionStorage.getItem(
      process.env.REACT_APP_USERID
    );
    const loggedInUser = decryptTokenId(loggedInUserIncrpited);
    let updatedData = {};
    if (loggedInUser?.toLowerCase() === taskDetails.reviewer?.toLowerCase()) {
      updatedData = { ...taskDetails, status: "Published" };
      console.log("Self Approved : ", updatedData);
    } else {
      console.log("user : ", loggedInUser?.toLowerCase());
      console.log("Approver :", taskDetails.reviewer?.toLowerCase());
      console.log(
        "check ",
        loggedInUser?.toLowerCase() === taskDetails.reviewer.toLowerCase()
      );
      updatedData = { ...taskDetails, status: "Pending" };
      console.log("Pending Status : ", updatedData);
    }

    const apiStatus = await handleSaveTask(updatedData);

    if (
      apiStatus !== null &&
      apiStatus !== undefined &&
      apiStatus !== "" &&
      (apiStatus === 200 || apiStatus === 201)
    ) {
      // setTaskDetails({ ...taskDetails, status: "Pending" });
      console.log("Approval Sented Successfully");
      setSnackbarOpen(true);
      setSnackbarText("Approval Sented Successfully");
      setsnackbarSeverity("success");

      setTaskDetails();
      setActivityList([]);
      setShowCreation(false);
    } else {
      setSnackbarOpen(true);
      setSnackbarText("Databas Error !");
      setsnackbarSeverity("error");
    }
  };

  const handleOnCancelClick = () => {
    setActivityAbbr("");
    setActivityName("");
    setHours(0);
    setMinutes(0);
    setBuffer(0);
    setAssetLogbookData([]);
    setSelectedLogbooks("");
    setChecked();
    setButtonShow(true);
    setUpdatedActivityName("");
    setWithoutAssetLogbookData([]);

    setSelectedGroups("");
    setWithoutAssetSelectedGroups("");
  };
  const actionTemplate = (rowData) => {
    return (
      <Button
        icon="pi pi-trash"
        className="p-button-danger"
        rounded
        size="small"
        text
        raised
        onClick={() => {
          //console.log("Suraj ", rowData.Id);
          setAssetId(rowData.assetId);
          setDelOpen(true);
        }}
      />
    );
  };
  const formGroupStyle = {
    display: isMobile ? "grid" : "flex",
    alignItems: "center",
    marginBottom: "1rem",
  };

  const labelStyle = {
    marginRight: "2rem",
    width: "150px", // adjust this width as needed
  };

  const formWrapperStyle = {
    display: "flex",
    justifyContent: "center",
  };

  const formStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const handleTabChange = (e) => {
    console.log("Tab is Change : ", e.index);
    // setDelOpen(true);
    // const tabNo = e.index;
    // setTabChangeOpen(true);
    const currentIndex = activeIndex === 1 ? 0 : 1;
    if (currentIndex === 1) {
      if (assetLogbookData?.length !== 0) {
        setTabChangeOpen(true);
        //setActiveIndex(e.index);
      } else {
        setActiveIndex(e.index);
      }
    } else {
      if (withoutAssetLogbookData?.length !== 0) {
        setTabChangeOpen(true);
        //setActiveIndex(e.index);
      } else {
        setActiveIndex(e.index);
      }
    }

    // setDelOpen(true);
    // setActiveIndex(e.index);
  };
  const tabchange = () => {
    // console.log("Tab is Change  YES : ", );
    const currentIndex = activeIndex === 1 ? 0 : 1;
    if (currentIndex === 0) {
      setWithoutAssetLogbookData([]);
      setActiveIndex(currentIndex);
    } else {
      setAssetLogbookData([]);
      setActiveIndex(currentIndex);
    }
  };

  const handleWithoutAssetAddAssetLogbookClick = () => {
    if (!withoutAssetselectedGroups) {
      setSnackbarOpen(true);
      setSnackbarText("Please selcet a group !");
      setsnackbarSeverity("error");
      return;
    }

    if (withoutAssetselectedGroups) {
      const newData = {
        groups: withoutAssetselectedGroups?.groupName,
        logbook: withoutAssetSelectedLogbooks,
      };

      if (withoutAssetLogbookData?.length === 0) {
        setWithoutAssetLogbookData([...withoutAssetLogbookData, newData]);

        setSnackbarOpen(true);
        setSnackbarText("added successfully !");
        setsnackbarSeverity("success");
        setWithoutAssetSelectedGroups("");
        setWithoutAssetSelectedLogbooks("");
        return;
      } else {
        setSnackbarOpen(true);
        setSnackbarText("Only one group is allowed !");
        setsnackbarSeverity("error");
        setWithoutAssetSelectedGroups("");
        setWithoutAssetSelectedLogbooks("");
      }

      // const groupExists = withoutAssetLogbookData.some(
      //   (asset) =>
      //     asset?.groups ===
      //     (withoutAssetselectedGroups?.groupName === undefined ||
      //     withoutAssetselectedGroups?.groupName === null
      //       ? ""
      //       : withoutAssetselectedGroups?.groupName)
      // );

      // const logbookExists = withoutAssetLogbookData.some(
      //   (asset) =>
      //     asset?.logbook ===
      //     (withoutAssetSelectedLogbooks === undefined ||
      //     withoutAssetSelectedLogbooks === null
      //       ? ""
      //       : withoutAssetSelectedLogbooks)
      // );
      // if (groupExists) {
      //   if (logbookExists) {
      //     setWithoutAssetLogbookData([...withoutAssetLogbookData, newData]);

      //     setSnackbarOpen(true);
      //     setSnackbarText("added successfully !");
      //     setsnackbarSeverity("success");
      //     setWithoutAssetSelectedGroups("");
      //     setWithoutAssetSelectedLogbooks("");
      //   } else {
      //     setSnackbarOpen(true);
      //     setSnackbarText("Logbook should be same");
      //     setsnackbarSeverity("error");
      //     return;
      //   }
      // } else {
      //   setSnackbarText("Group should  be same");
      //   setsnackbarSeverity("error");
      //   setSnackbarOpen(true);
      //   return;
      // }

      // setWithoutAssetLogbookData([...withoutAssetLogbookData, newData]);
      // setSnackbarOpen(true);
      // setSnackbarText("added successfully !");
      // setsnackbarSeverity("success");
    }
  };

  // Function to handle deleting a logbook
  const handleDelete = (rowData) => {
    setWithoutAssetLogbookData(
      withoutAssetLogbookData.filter((item) => item !== rowData)
    );
  };
  const handleChangeAbbvr = (e) => {
    const value = e.target.value;
    setActivityAbbr(value);
  };

  function formatDuration(minutes) {
    const days = Math.floor(minutes / 1440); // 1440 minutes in a day
    const hours = Math.floor((minutes % 1440) / 60); // 60 minutes in an hour
    const mins = minutes % 60;

    return `${days > 0 ? `${days}d ` : ""}${
      hours > 0 ? `${hours}h ` : ""
    }${mins}m`;
  }
  const duration =
    dbTaskDetails?.status === "Published" || dbTaskDetails?.status === "Pending"
      ? dbTaskDetails?.hourMinutes
      : taskTotalDuration;

  // Action template for the delete button
  const withoutAssetActionTemplate = (rowData) => {
    return (
      <Button
        icon="pi pi-trash"
        className="p-button-danger"
        onClick={() => handleDelete(rowData)}
      />
    );
  };
  return (
    <>
      {showCreation ? (
        <>
          <Container maxWidth="lg" sx={{ padding: "0 !important" }}>
            <div
              style={{
                background: "white",
                marginLeft: isMobile ? "" : "4%",
                borderRadius: "1rem",
                boxShadow:
                  "0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)",
              }}
            >
              <Card>
                <div>
                  <div
                    style={{
                      padding: isMobile ? "" : "0.2rem 1.1rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      columnGap: "0.3rem",
                    }}
                  >
                    <Typography sx={{ fontWeight: 600, fontSize: "0.8rem" }}>
                      {dbTaskDetails ? (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            columnGap: "0.6rem",
                          }}
                        >
                          <div class="fadeoutdown animation-duration-300 ">
                            <Tooltip title="Home" placement="top">
                              <IconButton
                                color="info"
                                aria-label="home"
                                size="large"
                                onClick={() => {
                                  setShowCreation(false);
                                }}
                              >
                                <HomeIcon />
                              </IconButton>
                            </Tooltip>
                          </div>
                          {/* <Typography fontWeight="bold" fontSize="0.85rem">
                            Task Name{" "}
                          </Typography> */}
                          <Chip label={dbTaskDetails.taskName} />
                        </div>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <div class="fadeoutdown animation-duration-300 ">
                            <Tooltip title="Home" placement="top">
                              <IconButton
                                color="info"
                                aria-label="home"
                                size="large"
                                onClick={() => {
                                  setShowCreation(false);
                                }}
                              >
                                <HomeIcon />
                              </IconButton>
                            </Tooltip>
                          </div>

                          <Typography fontWeight="bold" fontSize="0.85rem">
                            Create Task{" "}
                          </Typography>
                        </div>
                      )}
                    </Typography>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        columnGap: "0.6rem",
                      }}
                    >
                      {activeStep === 1 ? (
                        <Button
                          rounded
                          size="small"
                          severity="help"
                          icon={
                            <>
                              <PlaylistAddIcon />
                            </>
                          }
                          onClick={() => {
                            handleOnCancelClick();
                            setDlgVisible(true);
                          }}
                        >
                          Add Activity
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  <Divider />
                  <Stepper
                    ref={stepperRef}
                    style={{ flexBasis: "50rem" }}
                    linear
                    className="forBorderRadius"
                    activeIndex={activeStep}
                  >
                    <StepperPanel header="Task Creation">
                      <div
                        //  className="flex flex-column h-12rem"
                        style={{ height: "63vh" }}
                      >
                        {/* <center> */}
                        {/* <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium"> */}
                        <div style={formWrapperStyle}>
                          <form style={formStyle}>
                            <div style={formGroupStyle}>
                              <label htmlFor="task-name" style={labelStyle}>
                                Task Name
                              </label>
                              <TextField
                                id="task-name"
                                label="Task Name"
                                variant="outlined"
                                disabled={dbTaskDetails}
                                value={taskName}
                                // onChange={(e) => setTaskName(e.target.value)}
                                error={isTaskNameMatched}
                                helperText={
                                  isTaskNameMatched
                                    ? "Already exist in the database"
                                    : ""
                                }
                                onChange={handleChange}
                              />
                            </div>
                            <div style={formGroupStyle}>
                              <label
                                htmlFor="asset-group-dropdown"
                                style={labelStyle}
                              >
                                Select an Asset Group
                              </label>
                              <Dropdown
                                id="asset-group-dropdown"
                                value={selectedAssetGroup}
                                onChange={(e) => setSelectedAssetGroup(e.value)}
                                options={assetGroups}
                                disabled={
                                  dbTaskDetails?.status === "Published" ||
                                  dbTaskDetails?.status === "Pending"
                                    ? true
                                    : false
                                }
                                showClear
                                filter
                                variant="filled"
                                placeholder="Select an Asset Group"
                                className="w-full md:w-14rem"
                              />
                            </div>
                            <div style={formGroupStyle}>
                              <label
                                htmlFor="reviewer-dropdown"
                                style={labelStyle}
                              >
                                Select a Reviewer
                              </label>
                              <Dropdown
                                id="reviewer-dropdown"
                                value={selectedReviwer}
                                onChange={(e) => setSelectedReviwer(e.value)}
                                options={reviewOptions}
                                showClear
                                filter
                                variant="filled"
                                placeholder="Select a Reviewer"
                                className="w-full md:w-14rem"
                                disabled={
                                  dbTaskDetails?.status === "Published" ||
                                  dbTaskDetails?.status === "Pending"
                                    ? true
                                    : false
                                }
                              />
                            </div>
                            <div style={formGroupStyle}>
                              <label htmlFor="description" style={labelStyle}>
                                Description
                              </label>
                              <TextField
                                id="description"
                                label="Description"
                                multiline
                                maxRows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full md:w-14rem"
                                disabled={
                                  dbTaskDetails?.status === "Published" ||
                                  dbTaskDetails?.status === "Pending"
                                    ? true
                                    : false
                                }
                              />
                            </div>
                          </form>
                        </div>
                        {/* </center> */}
                        {/* </div> */}
                      </div>
                      <div className="flex pt-4 justify-content-end">
                        <Button
                          disabled={isTaskNameMatched}
                          label={
                            dbTaskDetails?.status === "Published" ||
                            dbTaskDetails?.status === "Pending"
                              ? "Next"
                              : "Save as Draft & Proceed"
                          }
                          icon="pi pi-arrow-right"
                          iconPos="right"
                          size="small"
                          rounded
                          onClick={handleSaveDraftTask}
                        />
                      </div>
                    </StepperPanel>
                    <StepperPanel header="Activity">
                      <div>
                        <div
                          // className="flex flex-column h-12rem"
                          style={{ height: "62vh", backgroundColor: "#F8F8F8" }}
                        >
                          {/* <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium"> */}
                          <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesChange={onNodesChange}
                            onEdgesChange={onEdgesChange}
                            snapToGrid
                            onReconnect={onReconnect}
                            onReconnectStart={onReconnectStart}
                            onReconnectEnd={onReconnectEnd}
                            onConnect={onConnect}
                            onNodeClick={onNodeClick}
                            fitView
                            attributionPosition="top-right"
                            nodesDraggable={
                              dbTaskDetails?.status === "Published" ||
                              dbTaskDetails?.status === "Pending"
                                ? false
                                : true
                            }
                            edgesUpdatable={
                              dbTaskDetails?.status === "Published" ||
                              dbTaskDetails?.status === "Pending"
                                ? false
                                : true
                            }
                          >
                            <Controls />
                            <MiniMap />
                            <Background />
                          </ReactFlow>
                          {/* </div> */}
                        </div>
                        <div>
                          {/* <Fab
                            color="primary"
                            aria-label="add"
                            //className="fab-animation"
                            style={{
                              position: "fixed",
                              bottom: "15%",
                              right: 16,
                              animation: "fadeIn 0.5s ease-in-out",
                            }}
                            onClick={() => setDlgVisible(true)}
                          >
                            <AddIcon />
                          </Fab> */}
                        </div>
                      </div>
                      <div className="flex pt-4 justify-content-between">
                        <Button
                          label="Back"
                          size="small"
                          severity="secondary"
                          rounded
                          icon="pi pi-arrow-left"
                          onClick={() => {
                            stepperRef.current.prevCallback();
                            setActiveStep(activeStep - 1);
                          }}
                        />
                        <Button
                          label={
                            dbTaskDetails?.status === "Published" ||
                            dbTaskDetails?.status === "Pending"
                              ? "Next"
                              : "Save and Proceed"
                          }
                          size="small"
                          icon="pi pi-arrow-right"
                          rounded
                          disabled={nodes.length === 0}
                          iconPos="right"
                          onClick={handleSaveDraftActivity}
                          //onClick={() => stepperRef.current.nextCallback()}
                        />
                      </div>
                    </StepperPanel>
                    <StepperPanel header="Confirm">
                      <div
                      //  className="flex flex-column h-12rem"
                      // style={{ height: "65vh" }}
                      >
                        <Container maxWidth="lg" sx={{}}>
                          <PrimeCard
                            style={{
                              marginTop: "0",
                              padding: "0",
                              marginBottom: "1rem",
                            }}
                          >
                            <Grid
                              container
                              style={{
                                marginTop: "0",
                                padding: "0",
                                marginBottom: "1rem",
                              }}
                              spacing={2}
                            >
                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={12}
                              >
                                <Typography fontWeight="600" fontSize="0.85rem">
                                  Task Overview
                                </Typography>
                              </Grid>
                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography sx={{ ml: isMobile ? 0 : 7 }}>
                                  Task Name
                                </Typography>
                              </Grid>
                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography>
                                  {taskDetails ? taskDetails.taskName : ""}
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography sx={{ ml: isMobile ? 0 : 7 }}>
                                  Description
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography>
                                  {taskDetails ? taskDetails.description : ""}
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography sx={{ ml: isMobile ? 0 : 7 }}>
                                  Approver
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <>
                                  <Chip
                                    label={
                                      taskDetails ? taskDetails.reviewer : ""
                                    }
                                  />
                                </>
                              </Grid>
                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography sx={{ ml: isMobile ? 0 : 7 }}>
                                  Asset Group
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography>
                                  {taskDetails ? taskDetails.assetGroup : ""}
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                <Typography sx={{ ml: isMobile ? 0 : 7 }}>
                                  Total Duration
                                </Typography>
                              </Grid>

                              <Grid
                                sx={{
                                  border: "1px solid #dbdbdb",
                                  padding: "0.5rem",
                                }}
                                xs={6}
                              >
                                {/* const totalDuration = 
                                activityList.reduce((accumulator, activity) 
                                => accumulator + activity.duration, 0) */}

                                <Chip
                                  color="info"
                                  size="small"
                                  // label={
                                  //   <>
                                  //     dbTaskDetails?.status === "Published" ||
                                  //     dbTaskDetails?.status === "Pending" ?
                                  //     dbTaskDetails?.hourMinutes :
                                  //     taskTotalDuration
                                  //   </>
                                  // }
                                  label={formatDuration(duration)}
                                />
                              </Grid>
                            </Grid>
                          </PrimeCard>
                          <div>
                            <PrimeCard
                              className="noPadding"
                              style={{
                                marginTop: "0",
                                padding: "0",
                              }}
                            >
                              <DataTable
                                paginator
                                rows={10}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                removableSort
                                className="UserInfoTableStyle dataTableStyle"
                                stripedRows
                                // tableStyle={{ minWidth: "50rem" }}
                                value={activityList}
                                header={header}
                                globalFilter={globalFilter}
                              >
                                <Column
                                  field="sequence"
                                  header="Order"
                                  sortable
                                  // style={{ width: "25%" }}
                                />
                                <Column
                                  field="activityName"
                                  header="Activity Name"
                                  sortable
                                  //style={{ width: "25%" }}
                                />
                                <Column
                                  field="actAbrv"
                                  header="Identifier"
                                  sortable
                                  //style={{ width: "25%" }}
                                />
                                <Column
                                  header="Group"
                                  sortable
                                  body={(rowData) =>
                                    rowData?.activityUserGroupList[0]
                                  }
                                  //style={{ width: "25%" }}
                                />
                                <Column
                                  field="logbook"
                                  header="Logbook"
                                  // body={groupIdTemplate}
                                  sortable
                                  // style={{ width: "25%" }}
                                />

                                <Column
                                  field="duration"
                                  header="Duration(Minutes)"
                                  sortable
                                  //style={{ width: "25%" }}
                                />
                                <Column
                                  field="buffer"
                                  header="Buffer(Minutes)"
                                  sortable
                                  //style={{ width: "25%" }}
                                />
                                <Column
                                  field="enforce"
                                  header="Enforce"
                                  sortable
                                  //style={{ width: "25%" }}
                                />

                                <Column
                                  field="assetName"
                                  header="Asset Name"
                                  sortable
                                  //style={{ width: "25%" }}
                                />
                              </DataTable>
                            </PrimeCard>
                          </div>
                        </Container>
                      </div>
                      <div className="flex pt-4 justify-content-between">
                        <Button
                          label="Back"
                          severity="secondary"
                          rounded
                          size="small"
                          icon="pi pi-arrow-left"
                          onClick={() => {
                            stepperRef.current.prevCallback();
                            setActiveStep(activeStep - 1);
                          }}
                        />
                        <Button
                          label={
                            dbTaskDetails?.status === "Published" ||
                            dbTaskDetails?.status === "Pending"
                              ? "Close"
                              : "Send for Approval"
                          }
                          icon={
                            dbTaskDetails?.status === "Published" ||
                            dbTaskDetails?.status === "Pending"
                              ? "pi pi-times"
                              : "pi pi-send"
                          }
                          rounded
                          severity={
                            dbTaskDetails?.status === "Published" ||
                            dbTaskDetails?.status === "Pending"
                              ? "warning"
                              : "success"
                          }
                          size="small"
                          iconPos="right"
                          onClick={handleSaveForApproval}
                          //onClick={() => stepperRef.current.nextCallback()}
                        />
                      </div>
                    </StepperPanel>
                  </Stepper>

                  {/* <Dialog
                header="Activity Creation"
                visible={dlgVisible}
                maximizable
                style={{ width: "50vw" }}
                onHide={() => {
                  if (!dlgVisible) return;
                  setDlgVisible(false);
                }}
              > */}
                  <Sidebar
                    header={
                      updatedActivityName && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            width: "100%",
                            justifyContent: "space-between",
                          }}
                        >
                          <div
                            className="font-bold"
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            {/* <Typography fontWeight="700">
                              {"Activity Name      "}
                            </Typography> */}
                            <Chip label={updatedActivityName} />
                          </div>

                          <Tooltip title="Delete Activity" placement="right">
                            <Button
                              rounded
                              text
                              icon="pi pi-trash"
                              severity="danger"
                              onClick={deleteNode}
                            ></Button>
                          </Tooltip>
                        </div>
                      )
                    }
                    visible={dlgVisible}
                    position="right"
                    style={{ width: "28rem" }}
                    onHide={() => {
                      if (!dlgVisible) return;
                      setDlgVisible(false);
                    }}
                  >
                    <center>
                      <div>
                        <TextField
                          id="outlined-basic"
                          style={{ marginTop: "10px" }}
                          label="Activity Name"
                          variant="outlined"
                          required
                          error={nameError}
                          value={activityName}
                          onChange={(e) => setActivityName(e.target.value)}
                          helperText={
                            nameError
                              ? "This activity name already exists."
                              : ""
                          }
                        />
                        {/* {nameError && (
                          <FormHelperText error>
                            The activity name must be unique.
                          </FormHelperText>
                        )} */}

                        <br></br>
                        <br></br>

                        <TextField
                          id="outlined-basic"
                          style={{ marginTop: "10px" }}
                          label="Activity Identifier"
                          variant="outlined"
                          required
                          error={abbrError}
                          value={activityAbbr}
                          onChange={(e) => setActivityAbbr(e.target.value)}
                          helperText={
                            abbrError
                              ? activityAbbr.length > 6
                                ? "Abbreviation cannot exceed 6 characters."
                                : "This abbreviation already exists."
                              : ""
                          }
                        />
                        {/* {abbrError && (
                          <FormHelperText error>
                            {activityAbbr.length > 6
                              ? "The abbreviation must be 6 characters or fewer."
                              : "The abbreviation must be unique."}
                          </FormHelperText>
                        )} */}
                        {/* {error && (
                          <FormHelperText error>
                            The abbreviation must be 6 characters or fewer.
                          </FormHelperText>
                        )} */}

                        <br></br>
                        <br></br>
                        <Button
                          label="Add Logbook & Asset"
                          rounded
                          size="small"
                          severity="help"
                          //onClick={() => setAssetDlg(true)}
                          onClick={handleAddAssetClick}
                        />
                        <br></br>
                        <br></br>
                        <div>
                          {assetLogbookData?.length !== 0 && (
                            <DataTable
                              showGridlines
                              className="UserInfoTableStyle dataTableStyle"
                              value={assetLogbookData}
                              header={"Existing Assets and Logbooks"}
                            >
                              <Column
                                field="asset"
                                header="Asset"
                                sortable
                                // style={{ width: "25%" }}
                              />
                              <Column
                                field="groups"
                                header="Group"
                                // body={groupIdTemplate}
                                sortable
                                // style={{ width: "25%" }}
                              />
                              <Column
                                field="logbook"
                                header="Logbook"
                                // body={groupIdTemplate}
                                sortable
                                // style={{ width: "25%" }}
                              />
                            </DataTable>
                          )}
                          {withoutAssetLogbookData?.length !== 0 && (
                            <DataTable
                              showGridlines
                              className="UserInfoTableStyle dataTableStyle"
                              value={withoutAssetLogbookData}
                              header={"Existing Groups and Logbooks"}
                            >
                              <Column
                                field="groups"
                                header="Group"
                                sortable
                                // style={{ width: "25%" }}
                              />
                              <Column
                                field="logbook"
                                header="Logbook"
                                // body={groupIdTemplate}
                                sortable
                                // style={{ width: "25%" }}
                              />
                            </DataTable>
                          )}
                        </div>
                        <Fieldset
                          className="fieldSetStyle"
                          style={{ marginTop: "0.5rem" }}
                          legend="Duration"
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              columnGap: "1rem",
                              justifyContent: "space-between",
                            }}
                          >
                            <div>
                              <label
                                htmlFor="minmax-buttons"
                                className="font-bold block"
                                style={{
                                  fontSize: "0.9rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                Hours
                              </label>
                              <InputNumber
                                //buttonLayout="vertical"
                                className="widthSet"
                                inputStyle={{ width: "100px" }}
                                inputId="minmax-buttons"
                                variant="filled"
                                value={hours}
                                onValueChange={(e) => setHours(e.value)}
                                mode="decimal"
                                showButtons
                                min={0}
                                max={8760}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="minmax-buttons"
                                className="font-bold block"
                                style={{
                                  fontSize: "0.9rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                Minutes
                              </label>
                              <InputNumber
                                required
                                className="widthSet"
                                inputStyle={{ width: "100px" }}
                                inputId="minmax-buttons"
                                value={minutes}
                                onValueChange={(e) => {
                                  const newValue = e.value;
                                  if (newValue > 59) {
                                    setMinutes(59);
                                  } else if (newValue < 1) {
                                    setMinutes(0);
                                  } else {
                                    setMinutes(newValue);
                                  }
                                }}
                                mode="decimal"
                                showButtons
                                min={0}
                                max={59}
                              />
                            </div>
                          </div>
                        </Fieldset>
                        <Fieldset
                          className="fieldSetStyle"
                          style={{ marginTop: "0.5rem" }}
                          legend="Buffer(minutes)"
                        >
                          <div className="flex-auto">
                            <InputNumber
                              inputStyle={{ width: "100%" }}
                              inputId="minmax-buttons"
                              value={buffer}
                              onValueChange={(e) => setBuffer(e.value)}
                              mode="decimal"
                              showButtons
                              min={0}
                              max={100}
                            />
                          </div>
                        </Fieldset>
                        <br></br>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            columnGap: "1rem",
                            justifyContent: "center",
                          }}
                        >
                          <label className="font-bold block">Enforce</label>
                          <ToggleButton
                            onLabel="Yes"
                            offLabel="No"
                            size="small"
                            onIcon="pi pi-check"
                            offIcon="pi pi-times"
                            checked={checked}
                            onChange={(e) => setChecked(e.value)}
                            className="w-6rem"
                          />
                        </div>
                        <br></br>

                        {buttonShow ? (
                          <Button
                            label="Add Activity"
                            icon="pi pi-check"
                            severity="success"
                            rounded
                            disabled={
                              !activityAbbr ||
                              !activityName ||
                              nameError ||
                              abbrError
                            }
                            onClick={addNode}
                          />
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              columnGap: "0.8rem",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Button
                              label="Update"
                              icon="pi pi-file-edit"
                              rounded
                              size="small"
                              severity="success"
                              disabled={
                                !activityAbbr ||
                                !activityName ||
                                nameError ||
                                abbrError
                              }
                              onClick={updateNodeName}
                            ></Button>
                            <Button
                              label="Cancel"
                              icon="pi pi-times"
                              rounded
                              size="small"
                              severity="help"
                              onClick={handleOnCancelClick}
                            ></Button>
                          </div>
                        )}
                      </div>
                    </center>
                    {/* </Dialog> */}
                  </Sidebar>
                  <Dialog
                    header={
                      <>
                        Add Logbook & Asset for :{" "}
                        <Chip
                          color="success"
                          size="small"
                          label={activityName}
                        />
                      </>
                    }
                    visible={assetDlg}
                    maximizable
                    style={{ width: isMobile ? "90%" : "50vw" }}
                    onHide={() => {
                      if (!assetDlg) return;
                      setAssetDlg(false);
                      setSelectedGroups("");
                    }}
                  >
                    <div>
                      <Divider sx={{ marginBottom: "0.6rem", opacity: 0.8 }} />
                      <PrimeCard className="primeCardStyle cardBodyPadding">
                        <TabView
                          activeIndex={activeIndex}
                          onTabChange={handleTabChange}
                          className="tabViewStyle"
                        >
                          <TabPanel header="With Asset">
                            <div>
                              {" "}
                              <PrimeCard
                                // title="Advanced Card"
                                subTitle="Asset Tree"
                                // className="md:w-24rem"
                                style={{ boxShadow: "none", padding: "0.5rem" }}
                              >
                                {treeData !== null && (
                                  <CustomTreeView
                                    data={treeData}
                                    renderTree={renderTree}
                                    handleNodeClick={handleNodeClick}
                                    handleContextMenu={handleContextMenu}
                                  />
                                )}
                              </PrimeCard>
                              <Divider sx={{ margin: "0.5rem 0" }} />
                              <PrimeCard
                                //   className="md:w-24rem"
                                style={{ boxShadow: "none" }}
                              >
                                <div
                                  style={{
                                    display: "grid",
                                    justifyItems: "center",
                                    marginTop: "1rem",
                                  }}
                                >
                                  <Dropdown
                                    //emptyMessage=""
                                    value={selectedGroups}
                                    onChange={(e) => setSelectedGroups(e.value)}
                                    options={groupList}
                                    // disabled={loading}
                                    // optionLabel="name"
                                    display="chip"
                                    filter
                                    showClear
                                    variant="filled"
                                    placeholder="Select a Group"
                                    className="w-25rem"
                                  />
                                  <br></br>

                                  <div
                                    className="Test1"
                                    style={{ display: "inline-flex" }}
                                  >
                                    <Dropdown
                                      //emptyMessage=""
                                      value={selectedLogbooks}
                                      onChange={(e) =>
                                        setSelectedLogbooks(e.value)
                                      }
                                      options={logbookOptions}
                                      disabled={loading}
                                      // optionLabel="name"
                                      display="chip"
                                      filter
                                      showClear
                                      variant="filled"
                                      placeholder="Select a Logbook"
                                      className="w-25rem"
                                    />
                                    {!loading ? <></> : <CircularProgress />}
                                  </div>
                                  <br></br>

                                  <Button
                                    label="ADD"
                                    icon="pi pi-plus"
                                    rounded
                                    size="small"
                                    onClick={handleAddAssetLogbookClick}
                                  />
                                </div>
                              </PrimeCard>
                              <br></br>
                              <PrimeCard>
                                <DataTable
                                  removableSort
                                  className="UserInfoTableStyle HeaderColor"
                                  // tableStyle={{ minWidth: "50rem" }}
                                  value={assetLogbookData}
                                  header={header}
                                  globalFilter={globalFilter}
                                >
                                  <Column
                                    field="asset"
                                    header="Asset"
                                    sortable
                                    // style={{ width: "25%" }}
                                  />
                                  <Column
                                    field="logbook"
                                    header="Logbook"
                                    // body={groupIdTemplate}
                                    sortable
                                    // style={{ width: "25%" }}
                                  />
                                  <Column
                                    field="groups"
                                    header="Group"
                                    sortable
                                    //style={{ width: "25%" }}
                                  />
                                  {/* <Column
                            field="department"
                            header="Department"
                            sortable
                            //style={{ width: "25%" }}
                          /> */}
                                  <Column
                                    field="Action"
                                    header="Action"
                                    body={actionTemplate}
                                  />
                                </DataTable>
                              </PrimeCard>
                            </div>
                          </TabPanel>

                          <TabPanel header="Without Asset">
                            <div>
                              {" "}
                              <PrimeCard
                                style={{ boxShadow: "none" }}
                                //   className="md:w-24rem"
                              >
                                <div
                                  style={{
                                    display: "grid",
                                    justifyItems: "center",
                                    marginTop: "1rem",
                                  }}
                                >
                                  {/* <Dropdown
                                    //emptyMessage=""
                                    value={selectedDept}
                                    onChange={(e) => setSelectedDept(e.value)}
                                    options={departmentList}
                                    // disabled={loading}
                                    // optionLabel="name"
                                    display="chip"
                                    filter
                                    showClear
                                    variant="filled"
                                    placeholder="Select a Department"
                                    className="w-full md:w-25rem"
                                  />
                                  <br></br>
                                  <br></br> */}
                                  <Dropdown
                                    //emptyMessage=""
                                    value={withoutAssetselectedGroups}
                                    onChange={(e) =>
                                      setWithoutAssetSelectedGroups(e.value)
                                    }
                                    options={withoutAssetGroupList}
                                    // disabled={loading}
                                    optionLabel="groupName"
                                    display="chip"
                                    filter
                                    showClear
                                    variant="filled"
                                    placeholder="Select a Group"
                                    className="w-full md:w-25rem"
                                  />
                                  <br></br>

                                  <div
                                    className="Test1"
                                    style={{ display: "inline-flex" }}
                                  >
                                    <Dropdown
                                      value={withoutAssetSelectedLogbooks}
                                      onChange={(e) =>
                                        setWithoutAssetSelectedLogbooks(e.value)
                                      }
                                      options={withoutAssetLogbookOptions}
                                      disabled={loading}
                                      display="chip"
                                      filter
                                      showClear
                                      variant="filled"
                                      placeholder="Select a Logbook"
                                      className="w-full md:w-25rem"
                                    />
                                    {!loading ? <></> : <CircularProgress />}
                                  </div>
                                  <br></br>

                                  <Button
                                    label="ADD"
                                    icon="pi pi-plus"
                                    rounded
                                    size="small"
                                    onClick={
                                      handleWithoutAssetAddAssetLogbookClick
                                    }
                                  />
                                  <br></br>
                                </div>
                              </PrimeCard>
                              <DataTable
                                removableSort
                                className="UserInfoTableStyle HeaderColor dataTableStyle"
                                value={withoutAssetLogbookData}
                                header="Activity Overview"
                                globalFilter={null}
                              >
                                <Column
                                  field="groups"
                                  header="Group"
                                  sortable
                                />
                                <Column
                                  field="logbook"
                                  header="Logbook"
                                  sortable
                                />
                                <Column
                                  field="Action"
                                  header="Action"
                                  body={withoutAssetActionTemplate}
                                />
                              </DataTable>
                            </div>
                          </TabPanel>
                        </TabView>
                      </PrimeCard>
                    </div>
                  </Dialog>
                  <SnackbarComponent
                    openPopup={snackbarOpen}
                    setOpenPopup={setSnackbarOpen}
                    dialogMessage={snackbarText}
                    snackbarSeverity={snackbarSeverity}
                  ></SnackbarComponent>
                  <CustomDialog
                    open={delOpen}
                    setOpen={setDelOpen}
                    proceedButtonText={"YES"}
                    proceedButtonClick={deleteGroup}
                    cancelButtonText={"NO"}
                  ></CustomDialog>

                  <CustomDialog
                    open={tabChangeOpen}
                    setOpen={setTabChangeOpen}
                    proceedButtonText={"YES"}
                    proceedButtonClick={tabchange}
                    cancelButtonText={"NO"}
                  ></CustomDialog>
                </div>
              </Card>
            </div>
          </Container>
        </>
      ) : (
        <>
          <TaskMaster></TaskMaster>
        </>
      )}
    </>
  );
}
