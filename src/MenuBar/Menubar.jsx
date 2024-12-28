// Importing necessary libraries and components
import { library } from "@fortawesome/fontawesome-svg-core"; // FontAwesome library for icons
import { fas } from "@fortawesome/free-solid-svg-icons"; // Solid icons from FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"; // FontAwesomeIcon component for React
import { ExpandLess, ExpandMore } from "@mui/icons-material"; // Icons for expand/collapse functionality
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"; // Left chevron icon
import ChevronRightIcon from "@mui/icons-material/ChevronRight"; // Right chevron icon
import LogoutIcon from "@mui/icons-material/Logout"; // Logout icon
import MenuIcon from "@mui/icons-material/Menu"; // Menu icon
import { motion } from "framer-motion";

// Importing Material-UI components
import {
  Avatar, // Component for displaying user avatars
  Button, // Button component
  Chip, // Chip component for displaying tags
  Collapse,
  Link,
  MenuItem, // Component for collapsible content
  Badge as MuiBadge,
  Popover,
  TextField, // Badge component, renamed to avoid conflict
  Tooltip, // Tooltip component for displaying additional info
  useMediaQuery, // Hook for handling responsive design
} from "@mui/material";

import MuiAppBar from "@mui/material/AppBar"; // AppBar component
import Box from "@mui/material/Box"; // Box component for layout
import CssBaseline from "@mui/material/CssBaseline"; // CSS baseline for consistent styling
import Divider from "@mui/material/Divider"; // Divider component for separating content
import MuiDrawer from "@mui/material/Drawer"; // Drawer component for side navigation
import IconButton from "@mui/material/IconButton"; // Icon button component
import List from "@mui/material/List"; // List component for displaying lists
import ListItem from "@mui/material/ListItem"; // List item component
import ListItemButton from "@mui/material/ListItemButton"; // Button for list items
import ListItemIcon from "@mui/material/ListItemIcon"; // Icon for list items
import ListItemText from "@mui/material/ListItemText"; // Text for list items
import { styled, useTheme } from "@mui/material/styles"; // Styling utilities from Material-UI
import Toolbar from "@mui/material/Toolbar"; // Toolbar component
import Typography from "@mui/material/Typography"; // Typography component for text styles
import { Badge } from "primereact/badge"; // Badge component from PrimeReact
import * as React from "react"; // Importing React library
import { Container } from "react-bootstrap"; // Container component from React Bootstrap
import { useLocation, useNavigate } from "react-router-dom"; // Hooks for routing
import { getActivitiesToReview } from "../ActivityReviewer/ActivityReviewerAPI"; // API call for activities
import { decryptTokenId, extendTokenExpiration, logout } from "../helper/AuthService"; // Authentication helper functions
import { fetchJobs } from "../JobPerformer/JobPerformerAPI"; // API call for fetching jobs
import { fetchJobsToReview } from "../JobReviewer/JobReviewerAPI"; // API call for jobs to review
import { allLogbookReportsApi } from "../LogbookReports/LogbookReportsApi"; // API call for logbook reports
import { getAllTaskByTenantId } from "../Task/TaskAPI"; // API call for tasks by tenant ID
import { getCurrentUser } from "../UserModuleUpdated/helper"; // Helper to get current user details
import {
  getTenantID, // Function to get Tenant ID
  getUserDetailsByUserID, // Function to get user details by user ID
} from "../UserModuleUpdated/UsermoduleApi"; // User module API

import {
  // Uncomment if needed
  // getCurrentUser ,
  // getCurrentUser ,
  getMenuDetails, // Function to get menu details
} from "./MenubarAPI"; // Menubar API functions

import MobileMenubar from "./MobileMenubar"; // Mobile menubar component
import GwLogo from "./resources/gwlogo.png"; // Importing logo image
import GwWhiteLogo from "../Image/GWWhiteLogo.png"; // Importing white logo image

// Environment variables to fetch tenant ID and user ID from session storage
const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID; // Tenant ID from environment variables
const REACT_APP_USERID = process.env.REACT_APP_USERID; // User ID from environment variables

// Adding solid icons to the FontAwesome library
library.add(fas);

// Setting the width for the drawer
const drawerWidth = 240;

// Function to define styles for opened drawer
const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: " hidden",
});

const CssTextField = styled(TextField)({
  "& label.Mui-focused": {
    color: "white",
  },
  "& label.MuiInputLabel-root": {
    color: "white",
  },
  "& label..MuiInputLabel-filled": {
    color: "white",
  },
  "& .MuiInput-underline:after": {
    borderBottomColor: "#B2BAC2",
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#E0E3E7",
    },
    "&:hover fieldset": {
      borderColor: "#B2BAC2",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#6F7E8C",
    },
  },
});

// Function to define styles for closed drawer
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

// Styled component for the drawer header
const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

// Styled component for the app bar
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

// Styled component for the drawer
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

  const navigate = useNavigate(); //React hook to navigate to a path
  const [open, setOpen] = React.useState(false); //State to open the sidebar
  const [menuJson, SetMenuJson] = React.useState([]); //state to hold the information of the menubar
  const [openedChild, setOpenedChild] = React.useState([]); //state to open a child in the menubar
  const user = localStorage.getItem(REACT_APP_USERID); //constant to hold encrypted userid from session storage
  const tenant = localStorage.getItem(REACT_APP_TENANTID); //constant to hold encrypted tenant from session storage
  const tenantId = decryptTokenId(tenant); //decrypt tenant
  const userid = decryptTokenId(user); //decrypt user
  const [menuShow, setMenuShow] = React.useState(true); //state to show menu in expanded mode
  const [newCurrentUser, setnewCurrentUser] = React.useState(""); //state to show current user
  const [logbookReports, setLogbookReports] = React.useState(null); //state to hold all logbook reports of the current user
  const [allReportsLength, setAllReportsLength] = React.useState(0); //state to hold  the number of logbook reports of the current user
  const [filter, setFilter] = React.useState(""); //state to filter logbook reports of the current user
  const [performerBadge, setPerformerBadge] = React.useState(0); //state to show the number of activities to be performed by the user
  const [assignerBadge, setAssignerBadge] = React.useState(0); //state to show the number of jobs assigned by the user
  const [taskReviewerBadge, setTaskReviewerBadge] = React.useState(0); //state to show the number of tasks to be reviewed by the user
  const [activityReviewerBadge, setActivityReviewerBadge] = React.useState(0); //state  to show the number of activities to be reviewed by the user
  const [jobReviewerBadge, setJobReviewerBadge] = React.useState(0); //state to show the number of  jobs to be reviewed by the user
  const [openMenu, setOpenMenu] = React.useState(false); //state to open menu when user clicks on user name

  const handleMenuClick = (event) => {
    setOpenMenu(event.currentTarget); // Opens the menu
    //renderUserAndAdmin();
  };

  const handleCloseMenu = () => {
    setOpenMenu(false); // Closes the menu
  };

  /*
   * function to set the length of all  reports of the current user
   */
  const allReportsSize = async () => {
    const allReports = await allLogbookReportsApi(userid);
    setAllReportsLength(allReports?.length);
  };
  /*
   * function to get the number of tasks to be reviewed by the user
   */
  const taskreviewcount = async () => {
    const data = await getAllTaskByTenantId(); //function to fetch all tasks based on tenant

    const filteredTask =
      data && data.length > 0
        ? data.filter(
            (task) =>
              task.reviewer ===userid &&
              task.status === "Pending"
          )
        : [];
    //Filter the fetched data based on reviewer
    const tasksToReviewCount = filteredTask.length; //Find the length of tasks to be reviewed
    setTaskReviewerBadge(tasksToReviewCount); //Set the count into the state
  };
  const filteredLogbookreports = logbookReports?.filter((row) => {
    if (filter === null || filter === "" || filter === undefined)
      return logbookReports;
    if (logbookReports && logbookReports.length > 0) {
      return Object.values(row).some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(filter.toLowerCase()) //Matches the values based on the value  of the filter
      );
    }
  }); //filter the rows based on the input value

  /**
   * Function to find the the number of activities to be
   * reviewed by the user
   */
  const activityreviewercount = async () => {
    const details = await getActivitiesToReview(userid); //function which returns the jobs whose activities are to be reviewed
    let actcount = 0;
    details?.data?.map((job) => {
      actcount = actcount + job?.task?.activityList?.length;
    }); //Itereate  over the jobs and find the total number of activities to be reviewed

    setActivityReviewerBadge(actcount);
  };
  const jobreviewercount = async () => {
    const details = await fetchJobsToReview(userid);
    let jobcount = details?.data?.length;

    setJobReviewerBadge(jobcount);
  };
  //UseEffects
  React.useEffect(() => {
    //Functions called in useeffects
    fetchData();
    allReportsSize();
    fetchActivitiesCount();
    // fetchJobsCount();
    taskreviewcount();
    activityreviewercount();
    jobreviewercount();
    fetchUserDetailsByUserId();
  }, []);
  React.useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
      allReportsSize();
      fetchActivitiesCount();
      // fetchJobsCount();
      taskreviewcount();
      activityreviewercount();
      jobreviewercount();
      fetchUserDetailsByUserId();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  //Functions

  /**
   *
   * Function to fetch user details of current user
   */
  const fetchUserDetailsByUserId = async () => {
    // const user = localStorage.getItem(process.env.REACT_APP_USERID);
    const userid = getCurrentUser(); //Function which returns decrypted userid from session storage
    const userdetails = await getUserDetailsByUserID(userid); //Function to fetch user details by userid
    if (!userdetails) {
      return null;
    }

    const currentuser = userdetails.userName;
    if (!currentuser) {
      localStorage.clear(); // Clear the localStorage information
      navigate("/"); // Navigate to the '/' page if currentuser is undefined
    } else {
      setnewCurrentUser(currentuser); //set username of the current user
    }
  };
  //Fetch user's group based on current user
  const fetchUserGroup = async () => {
    //Find encrypted current user from session storage and then decrypt it
    const user = localStorage.getItem(process.env.REACT_APP_USERID);
    const performer = decryptTokenId(user); //
    const responsedata = await getUserDetailsByUserID(performer);
    if (!responsedata) {
      return null;
    }

    const responseUserGroupName = responsedata.group; //Find the groups with which the user is associated with

    let groups = "";
    responseUserGroupName.forEach((group) => {
      groups += group.groupName + ","; // Concatenate group names with a comma
    });
    // let groups = responseUserGroupName?.data;
    let userGroupList = performer?.concat(
      ",",

      groups
    );
    return userGroupList;
  };
  /**
   * Function to set the number of activities to be performed by a user
   */
  const fetchActivitiesCount = async () => {
    const performerGrouplist = await fetchUserGroup(); //Fetch the groups with which the user is associated
    const jobdetails = await fetchJobs(performerGrouplist); //Fetch  the job details based on the user and his/her groups

    let activitycount = 0;
    jobdetails?.data?.map(
      (job) => (activitycount = activitycount + job?.task?.activityList?.length)
    );
    setPerformerBadge(activitycount);
  };
  // const fetchJobsCount = async () => {
  //   const jobcount = await getNotStartedJobsCount(); //Fetch the count of jobs which are not started
  //   setAssignerBadge(jobcount);
  // };
  /**
   *
   * Function to set data for the menubar
   */
  const fetchData = async () => {
    try {
      // const response = await fetch(`http://localhost:8084/menu/${userid}`, {
      //   method: "GET",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      // });
      const menuData = await getMenuDetails(); //Function which fetch data for the menubar using api call
      
      SetMenuJson(menuData.items); //sets the data into the state
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  // Function to handle link click
  const handleLinkClick = async (path, label) => {
    if (label !== "Reports") {
      //If the  label is not reports then it will navigate to the respective page
      
      if(path===window.location.pathname) 
        navigate(0)//Navigates to the respective page
      else
        navigate(path)//Navigates to the respective pge
      setMenuShow(true);
      setOpenMenu(false); //Closes the menu which opens on username click
      setOpen(false); //closes the sidebar
      extendTokenExpiration();
    } else {
      //Else it will render the reports of the current user
      const allreports = await allLogbookReportsApi(userid); //Function to fetch all logbook reports
      if (!(allreports?.length > 0)) setLogbookReports([]);
      const allreportsize = allreports;
      //setAllReportsLength(allreports.size());
      setLogbookReports(
        allreports?.map((report) => ({
          label: report,
          path: `/workflow/reportview?selectedReport=${report}`,
        }))
      );
    }
  };
  // Function to convert name to initials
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
  // Function to render a tree of list items
  const renderTree = (items) => {
    // Map over each item in the items array
    return items.map((item, index) => {
      // Determine if the current item is selected based on the location pathname
      const isSelected = location.pathname === item.path;
      // Return a React Fragment with a unique key
      return (
        item.path !== "/workflow/admin" &&
        item.path !== "/workflow/userprofile" && ( <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.5 }}
        >

          <React.Fragment key={index}>
            {/* // Render a ListItem component */}
            <ListItem
              // Apply styles based on whether the item is selected
              sx={{
                borderLeft: isSelected ? " 5px solid #4097FF" : "none",
                background: isSelected ? "#4a5b64" : "inherit",
              }}
              // Add a class name for styling
              className="menuTree scrollBarHide"
            >
              {/* // Check if the item has child items */}
              {Array.isArray(item.items) &&
                // Check if the openedChild array is not empty and if it contains the current item
                (openedChild.length !== 0 &&
                openedChild.some(
                  (currentitem) =>
                    currentitem.label === item.label &&
                    currentitem.parent === item.parent
                ) ? (
                  // If the item is already opened, render a button to close it
                  <ListItemButton
                    onClick={() => {
                      setOpenedChild([]);
                    }}
                  >
                    <ExpandLess />
                  </ListItemButton>
                ) : (
                  // If the item is not opened, render a button to open it
                  <ListItemButton
                    onClick={() => {
                      setOpenedChild([...openedChild, item]);
                    }}
                  >
                    <ExpandMore />
                  </ListItemButton>
                ))}
              {/* // Render a tooltip with the item label */}
              <Tooltip placement="right" title={open ? "" : item.label}>
                {/* Anchor tag to duplicate the link in new window */}

                {/* // Render a ListItemButton with a custom style */}
                <ListItemButton
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                    color: isSelected ? "#4097FF" : "",
                    marginLeft: isSelected ? "-5px" : "",
                  }}
                  // Handle click event to navigate to the item's path
                  onClick={() => handleLinkClick(item.path, item.label)}
                >
                  <Link
                    href={item.path}
                    style={{ textDecoration: "none", color: "black" }}
                    onClick={(event) => {
                      event.preventDefault();
                    }}
                    // sx={{background:"green"}}
                  >
                    {/* // Check if the item has a logo */}
                    {item.logo && (
                      // Render a ListItemIcon with a custom style
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: open ? 3 : "auto",
                          justifyContent: "center",
                          alignItems: "center",
                          color: isSelected ? "#4097FF" : "",
                          //background:"red",
                          width: "1rem",
                          // minHeight: "30px",
                          // border:"1px solid red"
                          //background:"rgba(128, 128, 128, 0.5)"
                        }}
                      >
                        {/* // Render a FontAwesomeIcon with a badge based on the item label */}
                        {item.path === "/workflow/performer" ? (
                          <MuiBadge badgeContent={performerBadge} color="info">
                            <FontAwesomeIcon color="white" icon={item.logo} />
                          </MuiBadge>
                        ) : item.path === "/workflow/reports" ? (
                          <MuiBadge
                            badgeContent={allReportsLength}
                            color="info"
                          >
                            <FontAwesomeIcon color="white" icon={item.logo} />
                          </MuiBadge>
                        ) : item.path === "/workflow/taskreview" ? (
                          <MuiBadge
                            badgeContent={taskReviewerBadge}
                            color="info"
                          >
                            <FontAwesomeIcon color="white" icon={item.logo} />
                          </MuiBadge>
                        ) : item.path === "/workflow/activityReviewer" ? (
                          <MuiBadge
                            badgeContent={activityReviewerBadge}
                            color="info"
                          >
                            <FontAwesomeIcon color="white" icon={item.logo} />
                          </MuiBadge>
                        ) : item.path === "/workflow/jobreviewer" ? (
                          <MuiBadge
                            badgeContent={jobReviewerBadge}
                            color="info"
                          >
                            <FontAwesomeIcon color="white" icon={item.logo} />
                          </MuiBadge>
                        ) : (
                          <FontAwesomeIcon
                            // style={{
                            //   minWidth: "16px",
                            //   minHeight: "16px",
                            //   maxWidth: "16px",
                            //   maxHeight: "16px",
                            // }}
                            color="white"
                            icon={item.logo}
                          />
                        )}
                      </ListItemIcon>
                    )}
                  </Link>
                  {/* // Render a ListItemText with a custom style */}
                  {open ? (
                    <Link
                      href={item.path}
                      style={{ textDecoration: "none", color: "black" }}
                      onClick={(event) => {
                        event.preventDefault();
                      }}
                    >
                      <ListItemText
                        primary={
                          // Check if the item label is one of the special cases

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
                                size="normal "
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
                            <Typography sx={{ color: "#ffffffe8" }}>
                              {item.label}
                            </Typography>
                          )
                        }
                        sx={{
                          opacity: open ? 1 : 0,
                          whiteSpace: open ? "pre-wrap" : "none",
                        }}
                      />
                    </Link>
                  ) : (
                    <ListItemText
                      primary={
                        // Check if the item label is one of the special cases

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
                              size="normal "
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
                      sx={{
                        opacity: open ? 1 : 0,
                        whiteSpace: open ? "pre-wrap" : "none",
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
              {/* // Check if the item has child items */}
              {Array.isArray(item.items) ? (
                // Render a Collapse component with a custom style
                <Collapse
                  in={openedChild.some(
                    (currentitem) =>
                      currentitem.label === item.label &&
                      currentitem.parent === item.parent
                  )}
                  timeout="auto"
                  unmountOnExit
                >
                  {/* // Render a Container component with a custom style */}
                  <Container style={{ marginTop: "220px" }}>
                    {/* // Render a List component with the child items */}
                    <List>{renderTree(item.items)}</List>
                  </Container>
                </Collapse>
              ) : null}
            </ListItem>
          </React.Fragment>
          </motion.div>
        )
      );
    });
  };
  const renderUserAndAdmin = () => {
    const menuItems = menuJson;

    return (
      <Box
        sx={{
          background: "#263238",
        }}
      >
        {menuItems?.map((menuItem, index) =>
          menuItem.path === "/workflow/userprofile" ? (
            <Box key={index}>
              <Link
                href={menuItem.path}
                style={{ textDecoration: "none", color: "black" }}
                onClick={(event) => {
                  event.preventDefault();

                  menuItem?.path &&
                    handleLinkClick(menuItem.path, menuItem.label);
                }}
              >
                <MenuItem
                  sx={{
                    borderLeft:
                      location.pathname === "/workflow/userprofile"
                        ? " 5px solid #4097FF"
                        : "none",
                    background:
                      location.pathname === "/workflow/userprofile"
                        ? "#4a5b64"
                        : "",
                  }}
                >
                  <ListItemIcon>
                    <FontAwesomeIcon color="white" icon={menuItem.logo} />
                  </ListItemIcon>
                  <Typography sx={{ color: "white" }}>
                    {menuItem.label}
                  </Typography>
                </MenuItem>
                <Divider
                  sx={{
                    borderColor: "#ffffff30",
                    margin: "3px 0px !important",
                  }}
                />
              </Link>
            </Box>
          ) : menuItem.path === "/workflow/admin" ? (
            <Box key={index}>
              <Link
                href={menuItem.path}
                style={{ textDecoration: "none", color: "black" }}
                onClick={(event) => {
                  event.preventDefault();
                  menuItem?.path &&
                    handleLinkClick(menuItem.path, menuItem.label);
                }}
              >
                <MenuItem
                  sx={{
                    borderLeft:
                      location.pathname === "/workflow/admin"
                        ? " 5px solid #4097FF"
                        : "none",
                    background:
                      location.pathname === "/workflow/admin" ? "#4a5b64" : "",
                  }}
                >
                  <ListItemIcon>
                    <FontAwesomeIcon color="white" icon={menuItem.logo} />
                  </ListItemIcon>
                  <Typography sx={{ color: "white" }}>
                    {menuItem.label}
                  </Typography>
                </MenuItem>
                <Divider
                  sx={{
                    borderColor: "#ffffff30",
                    margin: "3px 0px !important",
                  }}
                />
              </Link>
            </Box>
          ) : null
        )}
        <MenuItem
          onClick={() => {
            const tenant = getTenantID();
            handleLogout();
            // navigate(`/?tenant=${tenant}`);
            navigate(`/`);
          }}
        >
          <ListItemIcon>
            <LogoutIcon sx={{ color: "white" }} fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ color: "white" }}>Logout</Typography>
        </MenuItem>
      </Box>
    );
  };

  //Function to expand the sidebar
  const handleDrawerOpen = () => {
    setOpen(true);
    setMenuShow(false);
  };

  //Function to contract the sidebar
  const handleDrawerClose = () => {
    setMenuShow(true);
    setOpen(false);
    setOpenedChild([]);
  };

  //Function to logout
  const handleLogout = () => {
    logout();
  };

  // Return the JSX component
  return (
    <>
      {/* Outer container with custom styles */}
      <Box sx={{ marginTop: isMobile ? "0" : "-45px", zIndex: "300" }}>
        {/* Material-UI CSS baseline */}
        <CssBaseline />

        {/* Fixed app bar with custom styles */}
        <AppBar
          position="fixed"
          open={open}
          sx={{ zIndex: 500, background: "#263238", boxShadow: "none" }}
        >
          {/* Mobile toolbar */}
          {isMobile && (
            <Toolbar>
              {/* Menu icon button */}
              <IconButton
                color="inherit"
                aria-label="open drawer"
                //onClick={handleDrawerOpen}
                edge="start"
              >
                <MenuIcon />
              </IconButton>
              {/* App title */}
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

        {/* Drawer component */}
        {isMobile || (
          <Drawer
            variant="permanent"
            open={open}
            className="muiMeunuBarZIndex"
            sx={{ background: "#263238" }}
          >
            {/* Fixed section at the top of the drawer */}
            <div
              className="fixedSection"
              style={{
                position: "sticky",
                top: "0",
                left: "0",
                background: "#263238",
                zIndex: "+1",
              }}
            >
              {/* Drawer header with menu icon and close icon */}
              <DrawerHeader variant="permanent">
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      marginLeft: open ? "1rem" : 0,
                    }}
                  >
                    {/* <img
                      src={GwLogo}
                      alt="GwLogo"
                      style={{ width: "2.4rem", height: "2.4rem" }}
                    /> */}
                    <div>
                      <Chip
                        label="Operations360"
                        size="medium"
                        sx={{
                          backgroundColor: "#3c4a52", // Set to a light color for dark backgrounds
                          color: "white", // Text color for contrast
                          //border: "1px solid #ddd" // Optional border for emphasis
                        }}
                        avatar={
                          <>
                            <img
                              src={GwWhiteLogo}
                              alt="GwLogo"
                              style={{ width: "2rem", height: "2rem" }}
                            />
                          </>
                        }
                      />
                    </div>
                  </div>
                  {/* Menu icon button */}
                  <IconButton
                    color="inherit"
                    aria-label="open drawer"
                    onClick={handleDrawerOpen}
                    //edge="start"
                    sx={{
                      marginLeft: "1.1rem",
                      //...(open && { display: "none" }),
                    }}
                  >
                    {" "}
                    {menuShow && (
                      <MenuIcon
                        sx={{
                          color: "#fff",
                          background: "#36444a",
                          padding: "0.2rem",
                          borderRadius: "50%",
                          width: "1.3em",
                          height: "1.3em",
                        }}
                      />
                    )}
                  </IconButton>
                </>
                {/* Close icon */}
                {!menuShow && (
                  <IconButton onClick={handleDrawerClose}>
                    {theme.direction === "rtl" ? (
                      <ChevronRightIcon sx={{ color: "white" }} />
                    ) : (
                      <ChevronLeftIcon sx={{ color: "white" }} />
                    )}
                  </IconButton>
                )}
              </DrawerHeader>
              {/* Divider */}
              <Divider sx={{ borderColor: "#ffffff30" }} />
            </div>

            {/* Navigation menu list */}
            <List>
              {menuJson && logbookReports === null && renderTree(menuJson)}
            </List>

            {/* Logbook reports list */}
            <List>
              <>
                {/* Back button */}
                {logbookReports && (
                  <Tooltip placement="right" title="Back To Main Menu">
                    <Button
                      onClick={() => {
                        setLogbookReports(null);
                      }}
                      // variant="contained"
                      // size="small"
                      // sx={{background:"red"}}
                    >
                      <i
                        class="fa fa-arrow-left"
                        style={{ color: "#fffffff2" }}
                        aria-hidden="true"
                      ></i>
                    </Button>
                  </Tooltip>
                )}
                <br />
              </>
              {/* Logbook report items */}
              {logbookReports && open && logbookReports?.length > 0 && (
                <>
                  {/* <TextField
                    label="Search Reports"
                    size="small"
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      
                      margin: "0.5rem",
                    }}
                    onChange={(event) => setFilter(event.target.value)}
                   
                    color="info"
                    focused
                  ></TextField> */}
                  <CssTextField
                    size="small"
                    sx={{ margin: "0.5rem" }}
                    label="Search Reports"
                    onChange={(event) => setFilter(event.target.value)}
                    id="custom-css-outlined-input"
                  />
                </>
              )}
              {logbookReports &&
                !logbookReports?.length > 0 &&
                open &&(
                  <>
                 
                  <Chip
                    label="No Reports Found"
                    size="small"
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "white",
                      // padding: "0px 10px",
                      margin: "0.5rem",
                    }}
                    // fullWidth
                  /></>
                )}
              {filteredLogbookreports &&
                filteredLogbookreports.map((itemLogbook, itemindex) => {
                  const params = new URLSearchParams(location.search); // Parse the query string
                  const selectedReport = params.get("selectedReport");
                  const isSelected = selectedReport === itemLogbook.label;
                  return (
                    <>
                      <ListItem
                        sx={{
                          borderLeft: isSelected
                            ? " 5px solid #4097FF"
                            : "none",
                          background: isSelected ? "#4a5b64" : "inherit",
                        }}
                      >
                        {/* Tooltip with report label */}
                        <Tooltip
                          placement="right"
                          title={open ? "" : itemLogbook.label}
                        >
                          {/* Report item button */}
                          <ListItemButton
                            key={itemindex}
                            sx={{
                              minHeight: 48,
                              justifyContent: open ? "initial" : "center",
                              color: isSelected ? "#4097FF" : "",
                              marginLeft: isSelected ? "-5px" : "",
                            }}
                            onClick={() =>
                              handleLinkClick(
                                itemLogbook.path,
                                itemLogbook.label
                              )
                            }
                          >
                            {/* Report icon */}
                            <Link
                              href={itemLogbook.path}
                              style={{ textDecoration: "none", color: "black" }}
                              onClick={(event) => {
                                event.preventDefault();
                              }}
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
                                <FontAwesomeIcon
                                  color="white"
                                  icon="fa-solid fa-file-lines"
                                />
                              </ListItemIcon>
                            </Link>
                            {/* Report label */}
                            {open ? (
                              <Link
                                href={itemLogbook.path}
                                style={{
                                  textDecoration: "none",
                                  color: "black",
                                }}
                                onClick={(event) => {
                                  event.preventDefault();
                                }}
                              >
                                <ListItemText
                                  primary={itemLogbook.label}
                                  sx={{
                                    opacity: open ? 1 : 0,
                                    whiteSpace: open ? "pre-wrap" : "none",
                                    color: "#ffffffe8",
                                  }}
                                />
                              </Link>
                            ) : (
                              <ListItemText
                                primary={itemLogbook.label}
                                sx={{
                                  opacity: open ? 1 : 0,
                                  whiteSpace: open ? "pre-wrap" : "none",
                                }}
                              />
                            )}
                          </ListItemButton>
                          {/* </a> */}
                        </Tooltip>
                      </ListItem>
                    </>
                  );
                })}
            </List>

            {/* Divider */}
            <Divider />

            {/* Fixed section at the bottom of the drawer */}
            <div
              className="fixedSection"
              style={{
                position: "sticky",
                bottom: "0",
                left: "0",
                background: "#263238",
                zIndex: "+1",
              }}
            >
              {/* User profile and logout button */}
              <div>
                {/* Divider */}
                <Divider sx={{ borderColor: "#ffffff30" }} />
                {/* User profile button */}
                <ListItemButton
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                  }}
                  onClick={handleMenuClick}
                >
                  {/* User avatar */}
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
                  {/* Logout button */}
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
                          //startIcon={<LogoutIcon sx={{ color: "##FF4181" }} />}
                          variant="outlined"
                          sx={{
                            border: "1px solid white",
                            color: "white",
                            borderRadius: "1rem",
                            whiteSpace: "pre-line",
                          }}
                        >
                          {newCurrentUser}
                        </Button>
                      </>
                    }
                  />
                </ListItemButton>
                <Popover
                  open={openMenu}
                  anchorEl={openMenu}
                  onClose={handleCloseMenu}
                  anchorOrigin={{
                    vertical: "center",
                    horizontal: "right",
                  }}
                  transformOrigin={{
                    vertical: "center",
                    horizontal: "left",
                  }}
                  sx={{ marginTop: "1rem", boxShadow: 0 }}
                >
                  {renderUserAndAdmin()}
                </Popover>
              </div>
            </div>
          </Drawer>
        )}
        {/* Mobile menubar */}
        {isMobile && <MobileMenubar />}

        {/* Main content area */}
        <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: isMobile ? 2 : 3,
          transition: "margin 0.3s ease-out",
          marginLeft: open ? `${drawerWidth}px` : 0,
        }}
      >
        <DrawerHeader />
        {children}
      </Box>
      </Box>
    </>
  );
}
