import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import CssBaseline from "@mui/material/CssBaseline";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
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
import {TreeView} from "@mui/x-tree-view/TreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { PanelMenu } from "primereact/panelmenu";
import { Button } from "@mui/material";

const drawerWidth = 240;

const Main = styled("main", { shouldForwardProp: (prop) => prop !== "open" })(
  ({ theme, open }) => ({
    flexGrow: 1,
    padding: theme.spacing(3),
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    ...(open && {
      transition: theme.transitions.create("margin", {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
      marginLeft: 0,
    }),
  })
);

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  transition: theme.transitions.create(["margin", "width"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: `${drawerWidth}px`,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: "flex-end",
}));

export default function Menubar({ children }) {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const [menuJson, SetMenuJson] = React.useState([]);
  const userid = "info@greenwave.co.in";
  const handleDrawerOpen = () => {
    setOpen(true);
  };
  const handleLinkClick = (path) => {
    navigate(path);
    setOpen(false);
  };
  const renderTree = (items) =>
    items.map((item, index) => (
      <TreeItem
        key={item.label + index}
        nodeId={item.label + index}
        label={item.path ? (
          <Button onClick={() => handleLinkClick(item.path)}>{item.label}</Button>
        ) : (
          item.label
        )}
      >
        {Array.isArray(item.items) ? renderTree(item.items) : null}
      </TreeItem>
    ));


  const renderMenuItems = (items) => {
    console.log("Items",items)
    // if (items === null) {
    //   return null;
    // } else {
      return items.map((item) => ({
        ...item,
        label: <CustomMenuItem label={item.label} path={item.path} />,
        items: item.items ? renderMenuItems(item.items) : undefined,
      }));
    // }
  };

  const CustomMenuItem = ({ label, path }) => {
    if (path) {
      return <Button onClick={() => handleLinkClick(path)}>{label}</Button>;
    } else {
      return <div>{label}</div>;
    }
  };
  // const items = [
  //   {
  //     label: "Admin",
  //     icon: "pi pi-fw pi-user",
  //     items: [
  //       {
  //         label: "Configure",
  //         icon: "pi pi-fw pi-cog",
  //         items: [
  //           {
  //             label: "Application",
  //             icon: "pi pi-fw pi-desktop",
  //             path: "/admin/applicationConfigure",
  //           },
  //           {
  //             label: "Infrastructure",
  //             icon: "pi pi-fw pi-globe",
  //             path: "/admin/InfrastructureConfigure",
  //           },
  //           {
  //             label: "Device",
  //             icon: "pi pi-fw pi-mobile",
  //             items: [
  //               {
  //                 label: "Device Category",
  //                 icon: "pi pi-fw pi-tags",
  //                 path: "/admin/device/CategoryConfigure",
  //               },
  //               {
  //                 label: "Device Tree",
  //                 icon: "pi pi-fw pi-sitemap",
  //                 path: "/admin/deviceConfigure",
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //       {
  //         label: "Home",
  //         icon: "pi pi-fw pi-home",
  //         path: "/admin/home",
  //       },
  //       {
  //         label: "Create Admin",
  //         icon: "pi pi-fw pi-user-plus",
  //         path: "/admin/registration",
  //       },
  //       {
  //         label: "Create User",
  //         icon: "pi pi-fw pi-user-plus",
  //         path: "/user/registration",
  //       },
  //     ],
  //   },
  //   {
  //     label: "User",
  //     icon: "pi pi-fw pi-users",
  //     items: [
  //       {
  //         label: "Home",
  //         icon: "pi pi-fw pi-home",
  //         path: "/user/home",
  //       },
  //       {
  //         label: "Report",
  //         icon: "pi pi-fw pi-chart-bar",
  //         items: [
  //           {
  //             label: "Application",
  //             icon: "pi pi-fw pi-desktop",
  //             path: "/user/reportapplication",
  //           },
  //           {
  //             label: "Device",
  //             icon: "pi pi-fw pi-mobile",
  //             path: "/user/reportdevice",
  //           },
  //           {
  //             label: "Infrastructure",
  //             icon: "pi pi-fw pi-globe",
  //             path: "/user/reportinfrastructure",
  //           },
  //         ],
  //       },
  //     ],
  //   },
  // ];
  React.useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async (role) => {
    try {
      const response = await fetch(`http://localhost:8084/menu/${userid}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const menuData = await response.json();
        console.log("Menudata: ",menuData)
        SetMenuJson(menuData.items);

      } else {
        console.error("Error fetching data:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  const handleDrawerClose = () => {
    setOpen(false);
  };
  const location = useLocation();

  const callDashboard = () => {
    alert("newTest");
    //setVisible(true);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            sx={{ mr: 2, ...(open && { display: "none" }) }}
          >
            <MenuIcon />
          </IconButton>

          {/* <Button
             icon="pi pi-search"
            rounded
            text
            raised
            severity="success"
            aria-label="Search"
            onClick={() => setVisible(true)}
          /> */}
          <Typography variant="h6" noWrap component="div">
            Operations360
          </Typography>
          {location.pathname === "/dashboard" && (
            <IconButton>
              <MenuIcon onClick={callDashboard} />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === "ltr" ? (
              <ChevronLeftIcon />
            ) : (
              <ChevronRightIcon />
            )}
          </IconButton>
        </DrawerHeader>
        <Divider />
        {/* <List>
          {[{pagename:'Job Performer',pageurl:'/JobPerformer'}, {pagename:'Job Reviewer',pageurl:'/Jobreviewer'}].map((obj, index) => (
            <ListItem key={index} disablePadding>
              <ListItemButton component="a" href={obj.pageurl}>
                
                <ListItemText primary={obj.pagename} >{console.log(obj.pageurl)}
                  </ListItemText>
              </ListItemButton>
            </ListItem>
          ))}
        </List> */}
        {menuJson && (
          // <PanelMenu
          //   style={{ padding: "0.25rem" }}
          //   model={renderMenuItems(menuJson)}
          //   className="w-full md:w-20rem"
          // />
          <TreeView
            defaultCollapseIcon={<ChevronLeftIcon />}
            defaultExpandIcon={<ChevronRightIcon />}
          >
            {renderTree(menuJson)}
          </TreeView>
        )}
        {/* <Divider />
        <List>
          {['All mail', 'Trash', 'Spam'].map((text, index) => (
            <ListItem key={text} disablePadding>
              <ListItemButton>
                <ListItemIcon>
                  {index % 2 === 0 ? <InboxIcon /> : <MailIcon />}
                </ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List> */}
      </Drawer>
      <Main open={open}>
        <DrawerHeader />
        {children}
      </Main>
    </Box>
  );
}
