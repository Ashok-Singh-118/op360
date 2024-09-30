import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import MailIcon from "@mui/icons-material/Mail";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Avatar,
  Button,
  Collapse,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import axios from "axios";
import { decryptTokenId, logout } from "../helper/AuthService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { allLogbookReportsApi } from "../LogbookReports/LogbookReportsApi";
import { Container } from "react-bootstrap";
import { Badge } from "primereact/badge";
import { Badge as MuiBadge } from "@mui/material";
import MobileMenubar from "./MobileMenubar";
import {
  getActivityStatusCount,
  // getCurrentUser,
  // getCurrentUser,
  getMenuDetails,
  getNotStartedJobsCount,
} from "./MenubarAPI";
import {
  getTenantID,
  getUserDetailsByUserID,
} from "../UserModuleUpdated/UsermoduleApi";
import { fetchJobs, getPerformerStats } from "../JobPerformer/JobPerformerAPI";
import { getActivitiesToReview } from "../ActivityReviewer/ActivityReviewerAPI";
import { fetchJobsToReview } from "../JobReviewer/JobReviewerAPI";
import { getCurrentUser } from "../UserModuleUpdated/helper";
import { getAllTaskByTenantId } from "../Task/TaskAPI"

const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
const REACT_APP_USERID = process.env.REACT_APP_USERID;

library.add(fas);
const drawerWidth = 240;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

export default function MiniDrawer({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const [menuJson, SetMenuJson] = React.useState([]);
  const [openedChild, setOpenedChild] = React.useState([]);
  const user = sessionStorage.getItem(REACT_APP_USERID);
  const tenant = sessionStorage.getItem(REACT_APP_TENANTID);
  const tenantId = decryptTokenId(tenant);
  const userid = decryptTokenId(user);
  const [menuShow, setMenuShow] = React.useState(true);
  const [newCurrentUser, setnewCurrentUser] = React.useState("");
  const [logbookReports, setLogbookReports] = React.useState(null);
  const [allReportsLength, setAllReportsLength] = React.useState(0);
  const [performerBadge, setPerformerBadge] = React.useState(0);
  const [assignerBadge, setAssignerBadge] = React.useState(0);
  const [taskReviewerBadge, setTaskReviewerBadge] = React.useState(0);
  const [activityReviewerBadge, setActivityReviewerBadge] = React.useState(0);
  const [jobReviewerBadge, setJobReviewerBadge] = React.useState(0);

  const alReportsSize = async () => {
    const allReports = await allLogbookReportsApi(userid);
    setAllReportsLength(allReports?.length);
  };
  const taskreviewcount = async () => {
    const data = await getAllTaskByTenantId();
    
    const filteredTask =
      data && data.length > 0
        ? data.filter(
            (task) =>
              task.reviewer ===
                decryptTokenId(sessionStorage.getItem("username")) &&
              task.status === "Pending"
          )
        : [];

    const tasksToReviewCount = filteredTask.length;
  

  
    setTaskReviewerBadge(tasksToReviewCount);
  };
  


  const activityreviewercount = async () => {
    const details = await getActivitiesToReview(userid);
    let actcount = 0;
    details?.data?.map((job) => {
      actcount = actcount + job?.task?.activityList?.length;
    });
    setActivityReviewerBadge(actcount);
  };
  const jobreviewercount = async () => {
    const details = await fetchJobsToReview(userid);
    let jobcount = details?.data?.length;

    setJobReviewerBadge(jobcount);
  };
  //UseEffects
  React.useEffect(() => {
    fetchData();
    alReportsSize();
    fetchActivitiesCount();
    fetchJobsCount();
    taskreviewcount();
    activityreviewercount();
    jobreviewercount();
    fetchUserDetailsByUserId();
  }, []);
  // React.useEffect(() => {
  //   const interval = setInterval(() => {
  //     fetchData();
  //   alReportsSize();
  //   fetchActivitiesCount();
  //   fetchJobsCount();
  //   taskreviewcount();
  //   activityreviewercount()
  //   jobreviewercount()
  //   fetchUserDetailsByUserId();
  //   }, 5000);
  //   return () => clearInterval(interval);
  // }, []);

  //Functions
  const fetchUserDetailsByUserId = async () => {
    // const user = sessionStorage.getItem(process.env.REACT_APP_USERID);
    const userid = getCurrentUser();
    console.log("userid", userid);
    const userdetails = await getUserDetailsByUserID(userid);
    if (!userdetails) {
      console.error("No data returned from getUserDetailsByUserID.");
      return null;
    }

    const currentuser = userdetails.userName;
    if (!currentuser) {
      sessionStorage.clear(); // Clear the sessionStorage information
      navigate("/"); // Navigate to the '/' page if currentuser is undefined
    } else {
      setnewCurrentUser(currentuser);
    }
  };
  const fetchPerformerGroupAndDept = async () => {
    const user = sessionStorage.getItem(process.env.REACT_APP_USERID);
    const performer = decryptTokenId(user);
    const responsedata = await getUserDetailsByUserID(performer);
    if (!responsedata) {
      console.error("No data returned from getUserDetailsByUserID.");
      return null;
    }

    const responseUserGroupName = responsedata.group;

    let groups = "";
    responseUserGroupName.forEach((group) => {
      groups += group.groupName + ","; // Concatenate group names with a comma
    });
    // let groups = responseUserGroupName?.data;
    let userGroupDeptList = performer?.concat(
      ",",

      groups
    );
    return userGroupDeptList;
  };
  const fetchActivitiesCount = async () => {
    const performerlist = await fetchPerformerGroupAndDept();
    const jobdetails = await fetchJobs(performerlist);
    let activitycount = 0;
    jobdetails?.data?.map(
      (job) => (activitycount = activitycount + job?.task?.activityList?.length)
    );
    setPerformerBadge(activitycount);
  };
  const fetchJobsCount = async () => {
    const jobcount = await getNotStartedJobsCount();
    setAssignerBadge(jobcount);
  };
  const fetchData = async (role) => {
    try {
      // const response = await fetch(`http://localhost:8084/menu/${userid}`, {
      //   method: "GET",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      // });
      const menuData = await getMenuDetails();

      SetMenuJson(menuData.items);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  const handleLinkClick = async (path, label) => {
    if (label !== "Reports") {
      navigate(path);
      setMenuShow(true);
      setOpen(false);
    } else {
      const allreports = await allLogbookReportsApi(userid);
      const allreportsize = allreports;
      //setAllReportsLength(allreports.size());
      setLogbookReports(
        allreports.map((report) => ({
          label: report,
          path: `/workflow/reportview?selectedReport=${report}`,
        }))
      );
    }
  };
  const convertToInitials = (name) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (
        parts[0].charAt(0).toUpperCase() + parts[1].charAt(0).toUpperCase()
      );
    } else if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    } else {
      return "";
    }
  };
  const location = useLocation();
  console.log("isMobile", isMobile);

  const renderTree = (items) => {
    return items.map((item, index) => {
      const isSelected = location.pathname === item.path;
      return (
        <React.Fragment key={index}>
          <ListItem
            sx={{
              borderLeft: isSelected ? " 5px solid #4097FF" : "none",
              background: isSelected ? "#e9eff7" : "inherit",
            }}
            className="menuTree scrollBarHide"
          >
            {Array.isArray(item.items) &&
              (openedChild.length !== 0 &&
              openedChild.some(
                (currentitem) =>
                  currentitem.label === item.label &&
                  currentitem.parent === item.parent
              ) ? (
                <ListItemButton
                  onClick={() => {
                    setOpenedChild([]);
                  }}
                >
                  <ExpandLess />
                </ListItemButton>
              ) : (
                <ListItemButton
                  onClick={() => {
                    setOpenedChild([...openedChild, item]);
                  }}
                >
                  <ExpandMore />
                </ListItemButton>
              ))}
            <Tooltip placement="right" title={item.label}>
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  color: isSelected ? "#4097FF" : "",
                  marginLeft: isSelected ? "-5px" : "",
                }}
                onClick={() => handleLinkClick(item.path, item.label)}
              >
                {item.logo && (
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 3 : "auto",
                      justifyContent: "center",
                      alignItems: "center",
                      color: isSelected ? "#4097FF" : "",
                    }}
                  >
                    {item.label === "Performer" ? (
                      <MuiBadge badgeContent={performerBadge} color="info">
                        <FontAwesomeIcon icon={item.logo} />
                      </MuiBadge>
                    ) : item.label === "Reports" ? (
                      <MuiBadge badgeContent={allReportsLength} color="info">
                        <FontAwesomeIcon icon={item.logo} />
                      </MuiBadge>
                    ) : item.label === "Task Reviewer" ? (
                      <MuiBadge badgeContent={taskReviewerBadge} color="info">
                        <FontAwesomeIcon icon={item.logo} />
                      </MuiBadge>
                    ) : item.label === "Activity Reviewer" ? (
                      <MuiBadge
                        badgeContent={activityReviewerBadge}
                        color="info"
                      >
                        <FontAwesomeIcon icon={item.logo} />
                      </MuiBadge>
                    ) : item.label === "Job Reviewer" ? (
                      <MuiBadge badgeContent={jobReviewerBadge} color="info">
                        <FontAwesomeIcon icon={item.logo} />
                      </MuiBadge>
                    ) : (
                      <FontAwesomeIcon icon={item.logo} />
                    )}
                  </ListItemIcon>
                )}

                {/* "Use this section if you want the badge icon to appear on the right side of the text */}
                <ListItemText
                  primary={
                    item.label === "Performer-notUsed" ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          columnGap: "0.8rem",
                        }}
                      >
                        Performer
                        <Badge
                          style={{
                            minWidth: "1.1rem",
                            height: "1.1rem",
                            lineHeight: "1.1rem",
                          }}
                          size="normal"
                          severity="info"
                          value={performerBadge}
                        ></Badge>
                      </div>
                    ) : item.label === "Job Assign-notUsed" ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          columnGap: "0.8rem",
                        }}
                      >
                        Job Assign
                        <Badge
                          style={{
                            minWidth: "1.1rem",
                            height: "1.1rem",
                            lineHeight: "1.1rem",
                          }}
                          size="normal"
                          severity="info"
                          value={assignerBadge}
                        ></Badge>
                      </div>
                    ) : item.label === "Task Reviewer-notUsed" ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          columnGap: "0.8rem",
                        }}
                      >
                        Task Reviewer
                        <Badge
                          style={{
                            minWidth: "1.1rem",
                            height: "1.1rem",
                            lineHeight: "1.1rem",
                          }}
                          size="normal"
                          severity="info"
                          value={taskReviewerBadge}
                        ></Badge>
                      </div>
                    ) : item.label === "Reports-notUsed" ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          columnGap: "0.8rem",
                        }}
                      >
                        Reports
                        <Badge
                          style={{
                            minWidth: "1.1rem",
                            height: "1.1rem",
                            lineHeight: "1.1rem",
                          }}
                          size="normal"
                          severity="info"
                          value={allReportsLength}
                        ></Badge>
                      </div>
                    ) : (
                      item.label
                    )
                  }
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </Tooltip>
            {Array.isArray(item.items) ? (
              <Collapse
                in={openedChild.some(
                  (currentitem) =>
                    currentitem.label === item.label &&
                    currentitem.parent === item.parent
                )}
                timeout="auto"
                unmountOnExit
              >
                <Container style={{ marginTop: "220px" }}>
                  <List>{renderTree(item.items)}</List>
                </Container>
              </Collapse>
            ) : null}
          </ListItem>
        </React.Fragment>
      );
    });
  };

  const handleDrawerOpen = () => {
    setOpen(true);
    setMenuShow(false);
  };

  const handleDrawerClose = () => {
    setMenuShow(true);
    setOpen(false);
    setOpenedChild([]);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <Box sx={{ marginTop: isMobile ? "0" : "-45px", zIndex: "300" }}>
        <CssBaseline />

        <AppBar
          position="fixed"
          open={open}
          sx={{ zIndex: 500, background: "none", boxShadow: "none" }}
        >
          {isMobile && (
            <Toolbar>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                //onClick={handleDrawerOpen}
                edge="start"
              >
                <MenuIcon />
              </IconButton>
              <Typography
                variant="h6"
                sx={{ fontSize: "0.8rem" }}
                noWrap
                component="div"
              >
                Operations 360
              </Typography>
            </Toolbar>
          )}
        </AppBar>
        {isMobile || (
          <Drawer variant="permanent" open={open} className="muiMeunuBarZIndex">
            <div
              className="fixedSection"
              style={{
                position: "sticky",
                top: "0",
                left: "0",
                background: "white",
                zIndex: "+1",
              }}
            >
              <DrawerHeader variant="permanent">
                <>
                  <IconButton
                    color="inherit"
                    aria-label="open drawer"
                    onClick={handleDrawerOpen}
                    //edge="start"
                    sx={{
                      marginLeft: "50px",
                      //...(open && { display: "none" }),
                    }}
                  >
                    {" "}
                    {menuShow && <MenuIcon />}
                  </IconButton>
                </>
                {!menuShow && (
                  <IconButton onClick={handleDrawerClose}>
                    {theme.direction === "rtl" ? (
                      <ChevronRightIcon />
                    ) : (
                      <ChevronLeftIcon />
                    )}
                  </IconButton>
                )}
              </DrawerHeader>
              <Divider />
            </div>
            <List>
              {menuJson && logbookReports === null && renderTree(menuJson)}
            </List>
            {/* Rendering of Logbook reports */}
            <List>
              {logbookReports && (
                <Button
                  onClick={() => {
                    setLogbookReports(null);
                  }}
                >
                  <i class="fa fa-arrow-left" aria-hidden="true"></i>
                </Button>
              )}
              {logbookReports &&
                logbookReports.map((itemLogbook, itemindex) => {
                  const params = new URLSearchParams(location.search); // Parse the query string
                  const selectedReport = params.get("selectedReport");
                  const isSelected = selectedReport === itemLogbook.label;
                  return (
                    <ListItem
                      sx={{
                        borderLeft: isSelected ? " 5px solid #4097FF" : "none",
                        background: isSelected ? "#e9eff7" : "inherit",
                      }}
                    >
                      <Tooltip placement="right" title={itemLogbook.label}>
                        <ListItemButton
                          key={itemindex}
                          sx={{
                            minHeight: 48,
                            justifyContent: open ? "initial" : "center",
                            color: isSelected ? "#4097FF" : "",
                            marginLeft: isSelected ? "-5px" : "",
                          }}
                          onClick={() =>
                            handleLinkClick(itemLogbook.path, itemLogbook.label)
                          }
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 0,
                              mr: open ? 3 : "auto",
                              justifyContent: "center",
                              alignItems: "center",
                              color: isSelected ? "#4097FF" : "",
                            }}
                          >
                            <FontAwesomeIcon icon="fa-solid fa-file-lines" />
                          </ListItemIcon>
                          <ListItemText
                            primary={itemLogbook.label}
                            sx={{ opacity: open ? 1 : 0 }}
                          />
                        </ListItemButton>
                      </Tooltip>
                    </ListItem>
                  );
                })}
            </List>
            <Divider />
            <div
              className="fixedSection"
              style={{
                position: "sticky",
                bottom: "0",
                left: "0",
                background: "white",
                zIndex: "+1",
              }}
            >
              {/* <DrawerHeader variant="permanent">
              <Avatar>H</Avatar>
              <div>
                <Tooltip title="Logout" position="right">
                  <LogoutIcon
                    sx={{ marginRight: "0.4rem" }}
                    fontSize="small"
                    onClick={() => {
                      handleLogout();
                      navigate("/");
                    }}
                  />
                </Tooltip>
              </div>
            </DrawerHeader> */}
              <div>
                <Divider />
                <ListItemButton
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 3 : "auto",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Tooltip title={newCurrentUser} placement="right">
                      <Avatar
                        sx={{
                          width: 35,
                          height: 35,
                          fontSize: "0.9rem",
                          background: "#4097FF",
                          color: "white",
                        }}
                      >
                        {convertToInitials(newCurrentUser)}
                      </Avatar>
                    </Tooltip>
                  </ListItemIcon>
                  <ListItemText
                    sx={{
                      opacity: open ? 1 : 0,

                      // display: "flex !important",
                      // justifyContent: "center !important",
                    }}
                    primary={
                      <>
                        <Button
                          disabled={!open}
                          size="small"
                          onClick={() => {
                            const tenant = getTenantID();
                            handleLogout();
                            navigate(`/?tenant=${tenant}`);
                          }}
                          startIcon={<LogoutIcon />}
                          variant="outlined"
                          color="error"
                        >
                          Logout
                        </Button>
                        {/* <Tooltip title="Logout" position="right">
                        <LogoutIcon
                          sx={{ marginRight: "0.4rem" }}
                          fontSize="small"
                          onClick={() => {
                            handleLogout();
                            navigate("/");
                          }}
                        />
                      </Tooltip> */}
                      </>
                    }
                  />
                </ListItemButton>
              </div>
            </div>
          </Drawer>
        )}
        {isMobile && <MobileMenubar />}
        <Box component="main" sx={{ flexGrow: 1, p: isMobile ? 2 : 3 }}>
          <DrawerHeader />
          {children}
        </Box>
      </Box>
    </>
  );
}
