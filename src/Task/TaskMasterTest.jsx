import Card from "@mui/material/Card";
import { useContext, useEffect, useState } from "react";

import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Knob } from "primereact/knob";

import { Ripple } from "primereact/ripple";

import { Button } from "primereact/button";

import { DataTable } from "primereact/datatable";
import { useLocation, useNavigate } from "react-router-dom";
import { InputText } from "primereact/inputtext";
import {
  AppBar,
  Avatar,
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Chip,
  Container,
  Divider,
  Fab,
  Grid,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { ProgressBar } from "primereact/progressbar";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import "primereact/resources/themes/saga-blue/theme.css"; // Import a theme
import "primereact/resources/primereact.min.css"; // Core CSS
import "primeicons/primeicons.css"; // Icons
import "primeflex/primeflex.css"; // Flex utilities (optional)
import TouchRipple from "@mui/material/ButtonBase/TouchRipple";
import { Gauge, gaugeClasses } from "@mui/x-charts";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import TaskCreation from "./TaskCreation";
import { motion } from "framer-motion";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import CustomDialog from "../components/shared/dialog/dialog.component";
import {
  CheckTaskIdExists,
  deleteATask,
  getActivityConnections,
  getAllTaskByTenantId,
} from "./TaskAPI";
import { fetchAllotedPagesByUserId } from "../CommonAPI";

export default function TaskMaster() {
  const [allTasks, setAllTasks] = useState([]);
  const [publishedTasks, setAllPublishedTasks] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [draftTasks, setDraftTasks] = useState([]);
  const [rejectedTasks, setRejectedTasks] = useState([]);
  const [values, setValues] = useState([]);
  const [selectedTask, setSelectedTask] = useState({});
  const [rejectedCardStyle, setRejectedCardStyle] = useState({});
  const [allCardStyle, setAllCardStyle] = useState({});
  const [publishCardStyle, setPublishCardStyle] = useState({});
  const [pendingCardStyle, setPendingCardStyle] = useState({});
  const [draftStyle, setDraftStyle] = useState({});
  const [taskDialogVisible, setTaskDialogVisible] = useState(false);
  const [addTaskFormDialogVisible, setAddTaskFormDialogVisible] =
    useState(false);
  const [allGroups, setAllGroups] = useState([]);
  const [allDepts, setAllDepts] = useState([]);
  const [allAssetGroups, setAllAssetGroups] = useState([]);
  const [activityConnections, setActivityConnections] = useState([]);
  const [users, setUsers] = useState([]);
  const [taskUpdated, setTaskUpdated] = useState(false);
  const [activityNodePositions, setActivityNodePositions] = useState([]);
  const [taskAdded, setTaskAdded] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskId, setTaskId] = useState("");
  const [taskForDelete, setTaskForDelete] = useState(null);
  const [edges, setEdges] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [showCreation, setShowCreation] = useState(false);
  const [taskDetails, setTaskDetails] = useState(null);
  const [globalFilter, setGlobalFilter] = useState(null);
  const [snackbarText, setSnackbarText] = useState("Data saved !");
  const [snackbarSeverity, setsnackbarSeverity] = useState("success");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const currentPathName = useLocation().pathname;
  // const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  let options = {
    state: {
      task: {},
      groups: allGroups,
      depts: allDepts,
      assetGroups: allAssetGroups,
      activityConnections: activityConnections,
    },
  };

  const newColors = ["#ff6f00", "#0097a7"];
  const getTenantID = () => {
    const env_tenant = process.env.REACT_APP_TENANTID;
    const encryptedTenant = sessionStorage.getItem(env_tenant);
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
  };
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
    fetchAllotedPages();
  }, []);
  const fetchAllotedPages = async () => {
    await extendTokenExpiration();
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages?.includes(currentPathName)) navigate("/restricted");
  };
  useEffect(() => {
    const fetchAllTasks = async () => {
      const data = await getAllTaskByTenantId();

      console.log(data);
      setAllTasks(data);
      setValues(data);
      setDataLoading(false);

      // .catch((e) => navigate("/"));
    };
    setDataLoading(true);
    fetchAllTasks();
    setDataLoading(false);
  }, []);

  useEffect(() => {
    if (!allTasks) {
      setAllTasks([]);
    }

    if (allTasks !== null) {
      console.log("Inside The If : ", allTasks);
      const published = allTasks?.filter((task) => task.status === "Published");
      console.log(published);
      setAllPublishedTasks(published);
      setPendingTasks(allTasks?.filter((task) => task.status === "Pending"));
      setDraftTasks(allTasks?.filter((task) => task.status === "Not Ready"));
      setRejectedTasks(allTasks?.filter((task) => task.status === "Rejected"));
    }
  }, [allTasks]);

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       accept: "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchData = async () => {
  //     const tenantId = getTenantID();
  //     await fetch(
  //       `${process.env.REACT_APP_USERMODULE}/usermodule/allusersbytenantid/${tenantId}`,
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         if (data) {
  //           console.log(data.payload);

  //           // data.payload.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));

  //           setUsers(data.payload);
  //         }

  //         // console.log(rows);
  //       });
  //     // .catch(e => navigate('/'));
  //   };

  //   fetchData();
  // }, []);

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchAllGroups = async () => {
  //     const tenantId = getTenantID();
  //     await fetch(
  //       `${process.env.REACT_APP_USERMODULE}/usermodule/getallgroupdetails/${tenantId}`,
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         if (data) setAllGroups(data.payload);

  //         console.log("userGroups", allGroups);
  //       });
  //     // .catch(e => navigate('/'));
  //   };

  //   fetchAllGroups();
  // }, []);

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchAllDepts = async () => {
  //     await fetch(
  //       `${process.env.REACT_APP_USERMODULE}/usermodule/getalldeptartments`,
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         if (data) {
  //           setAllDepts(data.payload);

  //           console.log("user dept", allDepts);
  //         }
  //       });
  //     // .catch(e => navigate('/'));
  //   };

  //   fetchAllDepts();
  // }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllAssetGroups = async () => {
      const tenantId = getTenantID();
      await fetch(
        `${process.env.REACT_APP_ASSETAPI}/api/assetgroups/${tenantId}`,
        options
      )
        .then((resp) => resp.json())
        .then((data) => {
          setAllAssetGroups(data);

          console.log(data);
        });
      // .catch(e => navigate('/'));
    };

    fetchAllAssetGroups();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllActivityConnections = async () => {
      // const tenantId = getTenantID();
      // await fetch(
      //   `${process.env.REACT_APP_TASKAPI}/task/acivityConnections/${taskId}/${tenantId}`,
      //   options
      // )
      //   .then((resp) => resp.json())
      //   .then((data) => {
      //     setActivityConnections(data);
      //     // if (options.state) options.state.activityConnections = data.payload;
      //     console.log("Connections : ", data);
      //     if (options && options.state) options.state.edges = data;
      //   });
      // .catch(e => navigate('/'));
    };

    fetchAllActivityConnections();
  }, [taskId]);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllNodePositions = async () => {
      // if (selectedTask)
      //   await fetch(
      //     `${process.env.REACT_APP_TASKAPI}/tasks/getAllActivityNodePositionsByTaskId?taskId=${selectedTask.taskId}`,
      //     options
      //   )
      //     .then((resp) => resp.json())
      //     .then((data) => {
      //       setActivityNodePositions(data.payload);
      //       console.log(data.payload);
      //     });
      // .catch(e => navigate('/'));
    };

    fetchAllNodePositions();
  }, [selectedTask]);

  const updateTaskHandler = (data) => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    };

    const updateTask = async () => {
      await fetch(`${process.env.REACT_APP_TASKAPI}/tasks/saveTask`, options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data);
        });
      // .catch(e => navigate('/'));
    };

    updateTask();

    setTaskUpdated(taskUpdated === true ? false : true);
  };

  const addTaskHandler = (task) => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    };

    console.log("options", options);

    const addTask = async () => {
      await fetch(`${process.env.REACT_APP_TASKAPI}/tasks/saveTask`, options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data);
        });
      // .catch(e => navigate('/'));
    };

    addTask();

    setTaskUpdated(taskUpdated === true ? false : true);
  };

  //initialize card style

  useEffect(() => {
    setAllCardStyle({
      height: 100,
      width: isMobile ? "100%" : "33%",
      margin: 20,
      backgroundColor: "#1c1936",
      color: "white",
    });
    // setAllCardStyle({
    //   ...allCardStyle,
    //   backgroundColor: "#1c1936",
    //   color: "white",
    // });

    setPublishCardStyle({
      height: 100,
      width: isMobile ? "100%" : "33%",
      margin: 20,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPendingCardStyle({
      height: 100,
      width: isMobile ? "100%" : "33%",
      margin: 20,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setDraftStyle({
      height: 100,
      width: isMobile ? "100%" : "33%",
      margin: 20,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setRejectedCardStyle({
      height: 100,
      width: isMobile ? "100%" : "33%",
      margin: 20,
      backgroundColor: "#eeeeee",
      color: "black",
    });
  }, [allTasks]);

  const allTaskClickHandler = () => {
    setValues(allTasks);

    setAllCardStyle({
      ...allCardStyle,
      backgroundColor: "#1c1936",
      color: "white",
    });

    setPublishCardStyle({
      ...publishCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPendingCardStyle({
      ...pendingCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setDraftStyle({
      ...draftStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setRejectedCardStyle({
      ...rejectedCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });
  };

  const allPublishedClickHandler = () => {
    setValues(publishedTasks);

    setAllCardStyle({
      ...allCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPublishCardStyle({
      ...publishCardStyle,
      backgroundColor: "#26a03a",
      color: "white",
    });

    setPendingCardStyle({
      ...pendingCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setDraftStyle({
      ...draftStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setRejectedCardStyle({
      ...rejectedCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });
  };

  const allPendingClickHandler = () => {
    setValues(pendingTasks);

    setAllCardStyle({
      ...allCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPublishCardStyle({
      ...publishCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPendingCardStyle({
      ...pendingCardStyle,
      backgroundColor: "#394e97",
      color: "white",
    });

    setDraftStyle({
      ...draftStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setRejectedCardStyle({
      ...rejectedCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });
  };

  const allDraftClickHandler = () => {
    setValues(draftTasks);

    setAllCardStyle({
      ...allCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPublishCardStyle({
      ...publishCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPendingCardStyle({
      ...pendingCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setDraftStyle({
      ...draftStyle,
      backgroundColor: "#97800c",
      color: "white",
    });

    setRejectedCardStyle({
      ...rejectedCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });
  };

  const allrejectedClickHandler = () => {
    setValues(rejectedTasks);

    setAllCardStyle({
      ...allCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPublishCardStyle({
      ...publishCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setPendingCardStyle({
      ...pendingCardStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setDraftStyle({
      ...draftStyle,
      backgroundColor: "#eeeeee",
      color: "black",
    });

    setRejectedCardStyle({
      ...rejectedCardStyle,
      backgroundColor: "#EF4444",
      color: "white",
    });
  };

  const renderDepartment = (rowData) => {
    const departments = rowData.userDeptsList;

    return departments.map((department) => (
      <div style={{ marginBottom: "0.3rem" }}>
        <Chip
          variant="outlined"
          color="primary"
          size="small"
          key={department}
          rounded
          label={department}
        ></Chip>
      </div>
    ));
  };
  const renderSatus = (rowData) => {
    const allUserStatus = rowData.status;
    console.log("statsuData", allUserStatus);
    return (
      <>
        {rowData?.remarks ? (
          <Badge
            badgeContent={
              <Tooltip title={`Remarks : ${rowData?.remarks}`} placement="top">
                <InfoOutlinedIcon className="iconStyle" />
              </Tooltip>
            }
          >
            <Tag
              rounded
              style={{ fontWeight: "600", fontSize: "0.72rem" }}
              value={allUserStatus}
              severity={
                allUserStatus === "Published"
                  ? "success"
                  : allUserStatus === "Pending"
                  ? "info"
                  : allUserStatus === "Not Ready" ||
                    allUserStatus === "Rejected"
                  ? "danger"
                  : ""
              }
            ></Tag>
          </Badge>
        ) : (
          <Tag
            rounded
            style={{ fontWeight: "600", fontSize: "0.72rem" }}
            value={allUserStatus}
            severity={
              allUserStatus === "Published"
                ? "success"
                : allUserStatus === "Pending"
                ? "info"
                : allUserStatus === "Not Ready" || allUserStatus === "Rejected"
                ? "danger"
                : ""
            }
          ></Tag>
        )}
      </>
    );
    // return allUserStatus.map((status, index) => (
    //   console.log("statusInfo",status)

    //));
  };

  const renderGroup = (rowData) => {
    const groups = rowData.userGroupsList;
    console.log("groupData", groups);

    return groups.map((group) => (
      <div style={{ marginBottom: "0.3rem" }}>
        <Chip key={group} size="small" label={group}></Chip>
      </div>
    ));
  };

  const taskNameTemplate = (rowData) => {
    return (
      <>
        {rowData?.description ? (
          <Badge
            badgeContent={
              <Tooltip title={rowData.description} placement="top">
                <InfoOutlinedIcon className="iconStyle" />
              </Tooltip>
            }
          >
            <Tooltip title={rowData.taskId} placement="top">
              <Typography  sx={{fontWeight:"600",fontSize:"0.9rem"}}>{rowData.taskName}</Typography>
            </Tooltip>
          </Badge>
        ) : (
          <Tooltip title={rowData.taskId} placement="top">
            <Typography sx={{fontWeight:"600",fontSize:"0.9rem"}}>{rowData.taskName}</Typography>
          </Tooltip>
        )}
      </>
    );
  };
  const cretetorInfo = (rowData) => {
    const backgroundColor = newColors[0];
    console.log(`checkColor ${backgroundColor}`);
    const creatorName = rowData.creator;
    if (creatorName === "" || creatorName === null) {
      return "";
    }

    // const creatorNameFullNAme=(rowData.creator) ? null  : (rowData.creator).split("@",1);
    const creatorNameParts = creatorName.charAt(0).toUpperCase();

    //const creatorNameLastName = rowData.creator.split("@", 1)[0].split(".")[1];

    const creationTime = rowData.creationTime;
    console.log(
      "cretetorInfo",
      // creatorNameFirstName,
      // creatorNameLastName,
      creatorNameParts,
      creatorName,
      creationTime
    );
    return (
      <>
        <div
          style={{
            display: "flex",
            columnGap: "1rem",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <>
            {/* <Avatar
              sizes=""
              sx={{
                bgcolor: "#0097a7",
                fontSize: "0.95rem",
                width: 32,
                height: 32,
              }}
            >
              {creatorNameParts}
            </Avatar> */}
          </>
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              padding: "0.2rem",
            }}
          >
            <Badge
              badgeContent={
                <Tooltip title={creationTime} placement="top">
                  <InfoOutlinedIcon className="iconStyle" />
                </Tooltip>
              }
            >
              <Tooltip title={creatorName} placement="top">
                <Avatar
                  style={{
                    backgroundColor: "#2196F3",
                    color: "#ffffff",
                    width: 35,
                    height: 35,
                    fontSize: "1rem",
                  }}
                  shape="circle"
                >
                  {getInitials(creatorName)}
                </Avatar>
              </Tooltip>
            </Badge>
          </div>
        </div>
      </>
    );
  };
  const reviewerInfo = (rowData) => {
    const backgroundColor = newColors[0];
    console.log(`checkColor ${backgroundColor}`);
    const creatorName = rowData.reviewer;
    if (creatorName === "" || creatorName === null) {
      return "";
    }

    // const creatorNameFullNAme=(rowData.reviewer) ? null  : (rowData.reviewer).split("@",1);
    const creatorNameParts = creatorName.charAt(0).toUpperCase();

    //const creatorNameLastName = rowData.reviewer.split("@", 1)[0].split(".")[1];

    const creationTime = rowData.creationTime;
    console.log(
      "cretetorInfo",
      // creatorNameFirstName,
      // creatorNameLastName,
      creatorNameParts,
      creatorName,
      creationTime
    );
    return (
      <>
        <div
          style={{
            display: "flex",
            columnGap: "1rem",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <>
            {/* <Avatar
              sizes=""
              sx={{
                bgcolor: "#0097a7",
                fontSize: "0.95rem",
                width: 32,
                height: 32,
              }}
            >
              {creatorNameParts}
            </Avatar> */}
          </>
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              padding: "0.2rem",
            }}
          >
            {/* <Badge
              badgeContent={
                <Tooltip title={creationTime} placement="top">
                  <InfoOutlinedIcon className="iconStyle" />
                </Tooltip>
              }
            > */}
            <Tooltip title={creatorName} placement="top">
              <Avatar
                style={{
                  backgroundColor: "#2196F3",
                  color: "#ffffff",
                  width: 35,
                  height: 35,
                  fontSize: "1rem",
                }}
                shape="circle"
              >
                {getInitials(creatorName)}
              </Avatar>
            </Tooltip>
            {/* </Badge> */}
          </div>
        </div>
      </>
    );
  };
  const navigate = useNavigate();

  const onRowClickHandler = (event) => {
    // if (event.data.status === "Published") {
    //   setSnackbarText("Task has been published");
    //   setsnackbarSeverity("error");
    //   setSnackbarOpen(true);
    //   return;
    // }
    setSelectedTask(event.data);
    setTaskDetails(event.data);
    setShowCreation(true);
    console.log("dataTest : ", event.data);

    setTaskId(event.data.taskId);

    // setTaskDialogVisible(true);

    //  fetchAllActivityConnections(event.data.taskId);

    // setTimeout(() => {
    //   options.state = {
    //     task: event.data,
    //     groups: allGroups,
    //     depts: allDepts,
    //     assetGroups: allAssetGroups,
    //     edges: edges,
    //   };

    //   navigate("/workflow/edittask", options);
    // }, 1500);
  };

  console.log(activityConnections);
  console.log(taskId);
  console.log(selectedTask);

  useEffect(() => {
    setTaskId(selectedTask ? selectedTask.taskId : "");

    console.log(taskId);
  }, [selectedTask]);

  useEffect(() => {
    const fetchAllActivityConnections = (taskId) => {
      if (selectedTask && selectedTask.taskId) {
        const data = getActivityConnections(selectedTask.taskId);
        setActivityConnections(data);
      }
    };

    fetchAllActivityConnections();
  }, [selectedTask]);
  const ActionButton = ({ rowData }) => {
    // console.log("rowData?.groupName : ::: ", rowData);
    const [isAssetAssociated, setIsAssetAssociated] = useState(true);

    useEffect(() => {
      const fetchData = async () => {
        // console.log("rowData?.groupName ->  ", rowData?.groupName);
        const result = await CheckTaskIdExists(rowData?.taskId);

        // console.log("setIsAssetAssociated ", result);
        setIsAssetAssociated(
          result ||
            rowData?.status === "Published" ||
            rowData?.status === "Pending"
        );
      };

      fetchData();
    }, [rowData?.taskId]);

    if (isAssetAssociated === null) {
      return null; // While loading, return nothing or a loader if you prefer
    }

    return !isAssetAssociated ? (
      <Button
        icon="pi pi-trash"
        className="p-button-danger disabledFocus"
        rounded
        text
        raised
        onClick={() => {
          console.log("Suraj ", rowData);
          setTaskForDelete(rowData);
          setDelOpen(true);
        }}
      />
    ) : (
      <Button
        icon="pi pi-eye"
        className="p-button-info disabledFocus"
        rounded
        text
        raised
        onClick={() => {
          // setAssetGroupId(rowData.groupId);
          // setAssetGroupName(rowData.groupName);
          // setShowCreation(true);
          setSelectedTask(rowData);
          setTaskDetails(rowData);
          setShowCreation(true);
          console.log("dataTest : ", rowData);

          setTaskId(rowData.taskId);
        }}
      />
    );
  };
  const renderHeader = () => {
    return (
      <div
        className="table-header"
        style={{
          display: isMobile ? "grid" : "flex ",
          justifyContent: "space-between",
          alignItems: "center",
          margin: "0rem 0.8rem",
        }}
      >
        <h4 className="mx-0 my-1">Manage Tasks</h4>
        <span className="p-input-icon-right">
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
  const getInitials = (email) => {
    if (!email) {
      return "NA";
    }
    const namePart = email?.split("@")[0];
    const nameParts = namePart?.split(".");
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    return initials;
  };
  function formatDuration(rowData) {
    const minutes = rowData.hourMinutes;
    const days = Math.floor(minutes / 1440); // 1440 minutes in a day
    const hours = Math.floor((minutes % 1440) / 60); // 60 minutes in an hour
    const mins = minutes % 60;

    return `${days > 0 ? `${days}d ` : ""}${
      hours > 0 ? `${hours}h ` : ""
    }${mins}m`;
  }
  const deleteTask = async () => {
    const success = await deleteATask(taskForDelete);

    console.log("delete status ", success);
    if (success?.status === 200 || success?.status === 201) {
      console.log(
        "after Del : ",
        values.filter((task) => task.taskId !== taskForDelete?.taskId)
      );
      setAllTasks(
        allTasks.filter((task) => task.taskId !== taskForDelete?.taskId)
      );
      setValues(values.filter((task) => task.taskId !== taskForDelete?.taskId));
      setDelOpen(false);
      setsnackbarSeverity();
      setSnackbarText("Task Deleted Successfully");
      setSnackbarOpen(true);
    } else {
      setsnackbarSeverity("error");
      setSnackbarText("Failed To Delete");

      setSnackbarOpen(true);
    }
  };
  const addTaskNavigationHandler = () => {
    const options = {
      state: {
        users: users,
        groups: allGroups,
        depts: allDepts,
        assetGroups: allAssetGroups,
        task: {
          taskId: "",
          taskName: "", // Shorthand property assignment, assuming taskName is defined
          reviewer: "",
          description: "",
          userGroupsList: [],
          userDeptsList: [],
          assetGroup: "",
          status: "",
          creator: "", // Assign the creator property from context
          creationTime: "",
        },
      },
    };

    navigate("/workflow/addtask", options);
  };
  const header = renderHeader();
  return (
    <>
      {!showCreation ? (
        <Container
          maxWidth="lg"
          sx={{ padding: "0 !important", background: "white",boxShadow:2,borderRadius:2 }}
        >
          <span
            style={{
              display: "flex",
              justifyContent: "center",
              textAlign: "center",
              position: "static",
              flexWrap: isMobile ? "wrap" : "",
            }}
          >
            <Card
              className="card1 p-ripple shadow-2"
              style={allCardStyle}
              onClick={allTaskClickHandler}
            >
              <Grid container>
                <Grid xs={12}>
                  <Typography sx={{ padding: "0.2rem 0" }}>
                    All Tasks
                  </Typography>
                </Grid>
                <Divider />
                <Grid
                  sx={{ background: "white" }}
                  container
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                >
                  {/* <Knob
                style={{ margin: "0.2rem 0" }}
                value={allTasks ? allTasks.length : 0}
                max={allTasks ? allTasks.length : 0}
                valueColor="#757575"
                size={70}
                disabled
              /> */}
                  <Gauge
                    width={70}
                    height={70}
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: "#9e9e9e",
                      },
                    })}
                    value={allTasks ? allTasks.length : 0}
                    valueMax={allTasks ? allTasks.length : 0}
                  />
                </Grid>
              </Grid>
              <Ripple
                pt={{
                  root: { style: { background: "rgba(75, 175, 80, 0.3)" } },
                }}
              />
            </Card>

            <Card
              className="card2 p-ripple shadow-2"
              style={publishCardStyle}
              onClick={allPublishedClickHandler}
            >
              <Grid container>
                <Grid
                  //sx={{ background: "#eeeeee" }}
                  xs={12}
                >
                  <Typography sx={{ padding: "0.2rem 0" }}>
                    Published Tasks
                  </Typography>
                </Grid>
                <Divider />
                <Grid
                  sx={{ background: "white" }}
                  container
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                >
                  {/* <Knob
                style={{ margin: "0.2rem 0" }}
                value={publishedTasks ? publishedTasks.length : 0}
                max={allTasks ? allTasks.length : 0}
                valueColor="#43a047"
                size={70}
                disabled
              /> */}
                  <Gauge
                    width={70}
                    height={70}
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: "#43a047",
                      },
                    })}
                    value={publishedTasks ? publishedTasks.length : 0}
                    valueMax={allTasks ? allTasks.length : 0}
                  />
                </Grid>
              </Grid>
            </Card>

            <Card
              className="card3 p-ripple shadow-2"
              style={pendingCardStyle}
              onClick={allPendingClickHandler}
            >
              <Grid container>
                <Grid xs={12}>
                  <Typography sx={{ padding: "0.2rem 0" }}>
                    Pending Tasks
                  </Typography>
                </Grid>
                <Divider />
                <Grid
                  sx={{ background: "white" }}
                  container
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                >
                  {/* <Knob
                style={{ margin: "0.2rem 0" }}
                value={pendingTasks ? pendingTasks.length : 0}
                max={allTasks ? allTasks.length : 0}
                valueColor="#0288d1"
                size={70}
                disabled
              /> */}
                  <Gauge
                    width={70}
                    height={70}
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: "#0288d1",
                      },
                    })}
                    value={pendingTasks ? pendingTasks.length : 0}
                    valueMax={allTasks ? allTasks.length : 0}
                  />
                </Grid>
              </Grid>
            </Card>

            <Card
              className="card4 p-ripple shadow-2"
              style={draftStyle}
              onClick={allDraftClickHandler}
            >
              <Grid container>
                <Grid xs={12}>
                  <Typography sx={{ padding: "0.2rem 0" }}>
                    Draft Tasks
                  </Typography>
                </Grid>
                <Divider />
                <Grid
                  sx={{ background: "white" }}
                  container
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                >
                  {/* <Knob
                style={{ margin: "0.2rem 0" }}
                value={draftTasks ? draftTasks.length : 0}
                max={allTasks ? allTasks.length : 0}
                valueColor="#ffd600"
                size={70}
                disabled
              /> */}
                  <Gauge
                    width={70}
                    height={70}
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: "#ffd600",
                      },
                    })}
                    value={draftTasks ? draftTasks.length : 0}
                    valueMax={allTasks ? allTasks.length : 0}
                  />
                </Grid>
              </Grid>
            </Card>

            <Card
              className="card5 p-ripple shadow-2"
              style={rejectedCardStyle}
              onClick={allrejectedClickHandler}
            >
              <Grid container>
                <Grid xs={12}>
                  <Typography sx={{ padding: "0.2rem 0" }}>
                    Rejected Tasks
                  </Typography>
                </Grid>
                <Divider />
                <Grid
                  sx={{ background: "white" }}
                  container
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  xs={12}
                >
                  {/* <Knob
                style={{ margin: "0.2rem 0" }}
                value={rejectedTasks ? rejectedTasks.length : 0}
                max={allTasks ? allTasks.length : 0}
                valueColor="#f44336"
                size={70}
                disabled
              /> */}
                  <Gauge
                    width={70}
                    height={70}
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: "#f44336",
                      },
                    })}
                    value={rejectedTasks ? rejectedTasks.length : 0}
                    valueMax={allTasks ? allTasks.length : 0}
                  />
                </Grid>
              </Grid>
            </Card>
          </span>

          {/* <InputText value={taskName} placeholder="Enter task name to filter" onChange={(e) => {
       
       setTaskName(e.target.value);

       console.log(e.target.value);

       if(taskName)
       setValues(values.filter(value => value.taskName.includes(e.target.value)));
      
       else setValues(allTasks);
        
      }}/> */}

          <DataTable
            size="small"
            className="UserInfoTableStyle HeaderColor"
            //showGridlines
            value={values}
            dataKey="taskId"
            stripedRows="true"
            header={header}
            globalFilter={globalFilter}
            selectionMode="single"
            paginator
            rows={5}
            style={{borderRadius:2}}
            emptyMessage={
              dataLoading ? (
                <ProgressBar
                  mode="indeterminate"
                  style={{ height: "6px" }}
                ></ProgressBar>
              ) : (
                "No Data Available "
              )
            }
            // loading
            //   </>

            selection={selectedTask}
            onSelectionChange={(e) => setSelectedTask(e.value)}
            onRowClick={onRowClickHandler}
            removableSort
          >
            <Column
              field="taskName"
              bodyStyle={{
                minWidth: "6rem",
              }}
              sortable
              header="Task Name"
              body={taskNameTemplate}
            ></Column>
            {/* <Column field="creator" sortable header="Creator"></Column> */}
            <Column
              body={cretetorInfo}
              bodyStyle={{
                minWidth: "6.5rem",
              }}
              header="Creator Info"
            ></Column>
            {/* <Column field="creationTime" sortable header="Creation Time"></Column> */}
            <Column
              field="hourMinutes"
              sortable
              header="Total Duration(Min)"
              body={formatDuration}
            ></Column>
            <Column field="noOfActivites" header="Activities" sortable></Column>
            {/* <Column header="Department" body={renderDepartment}></Column>
            <Column header="Group" body={renderGroup}></Column> */}
            {/* <Column
              body={(rowData) => (
                <Tooltip title={rowData.description} placement="top">
                  <Typography
                    style={{
                      width: "100px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      padding: "5px",
                    }}
                  >
                    {rowData.description}
                  </Typography>
                </Tooltip>
              )}
              header="Description"
            ></Column> */}
            {/* <Column field="remarks" sortable header="Remarks"></Column> */}
            <Column
              bodyStyle={{
                minWidth: "6rem",
              }}
              body={renderSatus}
              // sortable
              header="Status"
            ></Column>
            <Column
              body={(rowData) => (
                <Chip size="small" label={rowData.assetGroup} />
              )}
              header="Asset Group"
            ></Column>
            <Column
              // field="reviewer"

              header="Reviewer"
              body={reviewerInfo}
              bodyStyle={{
                minWidth: "6.5rem",
              }}
            ></Column>
            <Column
              field="Action"
              header="Action"
              body={(rowData) => <ActionButton rowData={rowData} />}
            />
          </DataTable>
          {isMobile && (
            <AppBar
              position="fixed"
              color="primary"
              sx={{ top: "auto", bottom: 0 }}
            >
              <BottomNavigation showLabels>
                <BottomNavigationAction
                  label="Add New Task"
                  icon={<NoteAddIcon color="primary" />}
                  onClick={() => {
                    setShowCreation(true);
                  }}
                />
              </BottomNavigation>
            </AppBar>
          )}
          {/* <TaskFormDialog task={selectedTask} groups={allGroups} depts={allDepts} assetGroups={allAssetGroups}
       activityConnections={activityConnections} activityNodePositions={activityNodePositions} visible={taskDialogVisible} onHide={() => {
            
            setTaskDialogVisible(false);

            setSelectedTask(null);

            }}
          updateTaskHandler={updateTaskHandler} logbooks={[]}/>  */}

          {/*========/==========THIS IS FOR ADDING A NEW TASK}==========/===========*/}

          {/* <Button
        id=""
        onClick={addTaskNavigationHandler}
        style={{
          position: "relative",
          // left: "90rem",
          // top: "40rem",
          backgroundColor: "#002db3",
        }}
      >
        <i className="pi pi-plus-circle"></i>
      </Button> */}
          {isMobile || (
            <Tooltip title="Add New Task" placement="top">
              <Fab
                color="primary"
                aria-label="add"
                size="medium"
                // <Fab
                //   color="primary"
                //   aria-label="add"
                //className="fab-animation"
                style={{
                  position: "fixed",
                  bottom: 50,
                  right: 50,
                  animation: "fadeIn 0.5s ease-in-out",
                }}
                onClick={() => {
                  setShowCreation(true);
                }}
              >
                <AddIcon />
              </Fab>
            </Tooltip>
          )}
          <CustomDialog
            open={delOpen}
            setOpen={setDelOpen}
            proceedButtonText={"YES"}
            proceedButtonClick={deleteTask}
            cancelButtonText={"NO"}
          ></CustomDialog>
          <SnackbarComponent
            openPopup={snackbarOpen}
            setOpenPopup={setSnackbarOpen}
            dialogMessage={snackbarText}
            snackbarSeverity={snackbarSeverity}
          ></SnackbarComponent>
          {/* <AddTaskFormDialog visible={addTaskFormDialogVisible} onHide={() => setAddTaskFormDialogVisible(false)} users={users} groups={allGroups} depts={allDepts} assetGroups={allAssetGroups} addTaskHandler={addTaskHandler}
            logbooks={[]}  activityConnections={activityConnections} activityNodePositions={activityNodePositions}/> */}
        </Container>
      ) : (
        <>
          {/* <motion.div
           className="box"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: 0.5,
              ease: [0, 0.71, 0.2, 1.01]
            }}
                > */}
          <div class="fadeindown animation-duration-300 ">
            <TaskCreation dbTaskDetails={taskDetails}></TaskCreation>
          </div>
          {/* </motion.div> */}
        </>
      )}
    </>
  );
}
