import React, { useCallback, useEffect, useMemo } from "react";
// Importing React library, along with 'useEffect' hook, which allows performing side effects in the component.
import loginVideo from "./loginVideo.mp4";
import {
  Button,
  Container,
  Grid,
  Card,
  TextField,
  Typography,
  Box,
  Alert,
  Snackbar,
  Slide,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Chip,
  FormControlLabel,
  Checkbox,
  Tooltip,
} from "@mui/material";
import { motion } from "framer-motion";
// Importing various Material UI components:
// - Button: Material UI button component for clickable actions.
// - Container: A wrapper to manage the layout and spacing of child components.
// - Grid: Component to create a grid layout (used to organize the page structure).
// - Card: Used for displaying content inside a card layout.
// - TextField: Input field component for text inputs like username and password.
// - IconButton: A button for icons, often used for UI elements.
// - Typography: For managing text and headings in Material UI.
// - Box: A simple div-like component for layout purposes.
// - Alert: Displays a message inside a box with varying levels of severity (info, error, success).
// - Snackbar: Provides notifications as popups on the screen.
// - Slide: Handles transition animation for Snackbar.
// - Dialog: A modal window component for user interactions.
// - DialogActions, DialogContent, DialogContentText, DialogTitle: Subcomponents of Dialog used to manage the content, title, and actions inside the dialog box.

// import loginImage from "../Image/bg-login.png"; // Importing the login background image used for visual elements.

import debounce from "lodash.debounce";

import CloseIcon from "@mui/icons-material/Close";

import Operations360logo from "../Image/logo.png"; // Importing the logo of the application to be displayed on the login page.
import Greenwavelogo from "../Image/gw-logo.png";
import { useState } from "react"; // Importing 'useState' hook from React to manage component-level state variables.

// Importing helper functions from an external AuthService file:
import {
  decryptTokenId, // - decryptTokenId: A function to decrypt stored tokens, used to pre-fill login data.
  login,
  userWiseTenant, // - login: Function to handle the actual login process by interacting with backend APIs.
} from "../helper/AuthService";

// Importing hooks from 'react-router-dom' for navigation and working with routes:
import {
  useLocation, // - useLocation: Allows access to the current URL and query parameters.
  useNavigate, // - useNavigate: Used to navigate programmatically to different routes in the application.
} from "react-router-dom";

// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"; // Importing 'FontAwesomeIcon' component for using FontAwesome icons in the UI.

import { useTheme } from "@mui/material/styles"; // Importing 'useTheme' from Material UI to access the theme object for responsive design and custom styling.

import useMediaQuery from "@mui/material/useMediaQuery"; // Importing 'useMediaQuery' to create media queries in the component, often used for responsive design (e.g., checking if the screen is mobile-sized).

// Importing functions from the UserModule API:
import {
  changeUserPassword, // - changeUserPassword: Function to change the user’s password, called when the password is expired or during the first login.
  fetchAllPageDetails, // - fetchAllPageDetails: Used to fetch all available pages to route the user to the correct home page after login.
  updateLastLogin, // - updateLastLogin: Updates the last login time of the user after a successful login.
} from "../UserModuleUpdated/UsermoduleApi";

import { InputText } from "primereact/inputtext"; // Importing 'InputText' from PrimeReact library, used for input fields like passwords.

import { RotatingLines } from "react-loader-spinner"; // Importing 'RotatingLines' component from 'react-loader-spinner' to display a loading spinner when login is in progress.

import { Dropdown } from "primereact/dropdown";
import GreenwaveComponent from "./GreenwaveComponent";

// This component handles user login for the application
function Login() {
  const [username, setUsername] = useState(""); // This username state variable holds username of the user
  const [password, setPassword] = useState(""); // This password state variable holds password of the user
  const [snackbarSeverity, setsnackbarSeverity] = useState(""); // snackbarSeverity state variable holds the Severity of a snackbar (success, error, info etc.)
  const [open, setOpen] = useState(false); // Manages whether the snackbar is visible
  const [snackbarText, setSnackbarText] = useState(""); // this state variable shows the text of snackbar
  const [loading, setLoading] = useState(false); // Shows loading spinner when login is in progress
  const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
    useState(false); // Manages password change dialog visibility
  const navigate = useNavigate(); // Helps navigate to different pages

  const [loggedInUser, setLoggedInUser] = useState(null); // Holds the information of a currently logged-in user

  const [newPassword, setNewPassword] = useState();
  const [confirmPassword, setConfirmPassword] = useState();

  // States for tenant selection dialog
  const [tenantDialogOpen, setTenantDialogOpen] = useState(false);

  // States for tenent and multiple tenants(if present)
  const [tenant, setTenant] = useState(
    localStorage.getItem("savedTenant")
      ? localStorage.getItem("savedTenant")
      : null
  );
  const [multipleTenants, setMultipleTenants] = useState([]);

  // const [showDropdown, setShowDropdown] = useState(true);

  const theme = useTheme(); // detect the theme
  const isMobile = useMediaQuery(theme.breakpoints.down("sm")); // using theme to detect the screen resolution

  // Get URL parameters (like tenantId) from the page location
  const location = useLocation();
  // const urlParams = new URLSearchParams(location.search);

  const [isChecked, setIsChecked] = useState(true);

  const [oneTenantPresent, setOneTenantPresent] = useState(false);

  // const [savedTenant, setSavedTenant] = useState(
  //   localStorage.getItem("savedTenant")
  // );

  // useEffect runs when the component mounts, checking for tenant ID and session data
  useEffect(() => {
    // check If the session storage has a password, decrypt it to pre-fill username and password fields of the login form
    if (localStorage.getItem(process.env.REACT_APP_PASSWORD)) {
      setUsername(
        decryptTokenId(localStorage.getItem(process.env.REACT_APP_USERID))
      ); // setting the username
      setPassword(
        decryptTokenId(localStorage.getItem(process.env.REACT_APP_PASSWORD))
      ); //setting the password
    }
  }, [location.search]); // Only re-run the effect when the search string changes

  // Opens the snackbar notification
  const handleClick = () => {
    setOpen(true);
  };

  // Closes the snackbar notification
  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return; // Prevents snackbar from closing on a click outside
    }
    setOpen(false);
  };

  // Method to validate input fields and show error notification if needed
  const validateLoginInput = (username, password) => {
    if (!username || !password) {
      handleClick();
      setSnackbarText("User ID and password are required.");
      setsnackbarSeverity("error");
      return false;
    }
    return true;
  };

  // Method to call the login API
  const performLogin = async (username, password, tenantId) => {
    const savedTenant = localStorage.getItem("savedTenant");

    if (savedTenant) {
      localStorage.clear();
      localStorage.setItem("savedTenant", savedTenant);
    } else {
      localStorage.clear();
    }

    return await login(username, password, tenantId);
  };

  // Method to check password expiry and handle first login requirements
  const checkPasswordExpiry = (loggedIn) => {
    const today = new Date();
    const formattedToday = `${today.getFullYear()}-${(today.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${today.getDate().toString().padStart(2, "0")}`;
    const todayDate = new Date(formattedToday);
    const expiryDate = new Date(loggedIn.passwordExpiryDate);

    return todayDate >= expiryDate || loggedIn.firstLoginRequired;
  };

  // Method to navigate to the user-specific page or default profile
  const navigateToHomePage = async (loggedIn) => {
    const allPages = await fetchAllPageDetails();
    const requiredPage = allPages?.find(
      (data) =>
        data.aliasName.toLowerCase() === loggedIn.workFlowHomePage.toLowerCase()
    )?.pageUrl;

    if (requiredPage) {
      navigate(requiredPage);
      await updateLastLogin(loggedIn);
    } else {
      navigate("/workflow/userprofile");
    }
  };

  // Method to handle login error
  const handleLoginError = () => {
    console.log("handle error called");
    handleClick();
    setSnackbarText(
      "Failed to login. Check User ID and password and Tenant ID"
    );
    setsnackbarSeverity("error");
  };

  // Main handleLogin function, now broken down into smaller methods
  const handleLogin = async (username, password, tenantId) => {
    if (!validateLoginInput(username, password)) return;

    setLoading(true);

    if (tenant && tenant !== null) {
      const loggedInObject = await performLogin(username, password, tenant);

      console.log("handleLogin :: ", loggedInObject);

      if (loggedInObject && loggedInObject !== null) {
        localStorage.setItem("savedTenant", tenant);

        setLoggedInUser(loggedInObject);

        if (checkPasswordExpiry(loggedInObject)) {
          setChangePasswordDialogOpen(true);
        } else {
          await navigateToHomePage(loggedInObject);
        }
      } else {
        handleLoginError();
      }
    } else {
      handleLoginError();
    }

    setLoading(false);
  };

  // // Main handleLogin function, now broken down into smaller methods
  // const handleDirectLogin = async (username, password, tenantId) => {
  //   if (!validateLoginInput(username, password)) return;

  //   setLoading(true);
  //   const loggedInObject = await performLogin(username, password, tenantId);

  //   console.log("handleDirectLogin :: ", loggedInObject);

  //   if (loggedInObject && loggedInObject !== null) {
  //     localStorage.setItem("savedTenant", loggedInObject);

  //     setLoginButtonText(`Logging in as ${tenantId} ...`);
  //     await new Promise((resolve) => setTimeout(resolve, 2000));
  //     setLoginButtonText("Log In");

  //     setLoggedInUser(loggedInObject);

  //     if (checkPasswordExpiry(loggedInObject)) {
  //       setChangePasswordDialogOpen(true);
  //     } else {
  //       await navigateToHomePage(loggedInObject);
  //     }
  //   } else {
  //     handleLoginError();
  //   }

  //   setLoading(false);
  // };

  // Fetch user-wise tenants and show a dropdown if multiple tenants are present
  const fetchUserWiseTenant = async () => {
    const userWiseTenants = await userWiseTenant(username);
    if (userWiseTenants && userWiseTenants.length > 0) {
      if (userWiseTenants.length === 1) {
        setTenantDialogOpen(true);
        const tenantId = userWiseTenants[0];
        setMultipleTenants(userWiseTenants);
        localStorage.removeItem("savedTenant");
        setTenant(tenantId);
        console.log("fetchUserWiseTenant : tenantId :: ", tenantId);
        setOneTenantPresent(true);
        // setTenantDialogOpen(true);
        // if (password) {
        //   handleDirectLogin(
        //     username,
        //     password,
        //     tenantId
        //     // urlParams.get("tenant")
        //   );
        // }
      } else {
        // If multiple tenants are found, show tenant selection dialog
        setTenantDialogOpen(true);
        setMultipleTenants(userWiseTenants);
      }
    } else {
      handleClick();
      setSnackbarText(`No Tenant found for Email : ${username}`);
      setsnackbarSeverity("error");
    }
  };

  // Render the change password dialog if required
  const renderChangePassword = (loggedInUser) => (
    <Dialog
      open={changePasswordDialogOpen}
      onClose={() => setChangePasswordDialogOpen(false)}
      aria-labelledby="form-dialog-title"
    >
      <DialogTitle id="form-dialog-title">Change Password</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {loggedInUser?.firstLoginRequired
            ? "This is your first login. Please set a new password."
            : "Your password has expired. Please set a new password."}
        </DialogContentText>

        {/* Input field for the new password */}
        <div className="flex flex-wrap align-items-center mb-3 gap-2">
          <label htmlFor="new password" className="p-sr-only">
            New Password
          </label>
          <InputText
            type="password"
            id="newPassword"
            placeholder="New Password"
            required
            className="p-invalid mr-2 p-inputtext-sm"
            onChange={(e) => {
              let pswrd = e.target.value.trim();
              setNewPassword(pswrd);
            }}
            value={newPassword}
          />
        </div>

        {/* Input field for confirming the new password */}
        <div className="flex flex-wrap align-items-center mb-3 gap-2">
          <label htmlFor="confirm password" className="p-sr-only">
            Confirm Password
          </label>
          <InputText
            type="password"
            id="confirm password"
            placeholder="Confirm Password"
            className="p-invalid mr-2 p-inputtext-sm"
            onChange={(e) => {
              let pswrd = e.target.value.trim();
              setConfirmPassword(pswrd);
            }}
            value={confirmPassword}
          />
        </div>
      </DialogContent>

      {/* Buttons to cancel or change password */}
      <DialogActions>
        <Button
          onClick={() => setChangePasswordDialogOpen(false)}
          color="primary"
        >
          Cancel
        </Button>
        <Button
          onClick={async () => {
            const updatedLoggedInUser = {
              ...loggedInUser,
              password: confirmPassword,
            };
            const response = await changeUserPassword(updatedLoggedInUser);
            if (response) {
              navigate(`/?tenant=${updatedLoggedInUser.tenantId}`);
            } else {
              handleClick();
              setSnackbarText("Error Changing password");
              setsnackbarSeverity("error");
              return;
            }
            setChangePasswordDialogOpen(false);
            setNewPassword("");
            setConfirmPassword("");
          }}
          color="primary"
          disabled={newPassword !== confirmPassword}
        >
          Change Password
        </Button>
      </DialogActions>
    </Dialog>
  );

  const handleTenantCheck = useCallback(
    debounce(async (username) => {
      const savedTenant = localStorage.getItem("savedTenant");
      console.log("email field : savedTenant :: ", savedTenant);
      console.log("email field : tenant :: ", tenant);

      const userWiseTenants = await userWiseTenant(username);

      if (userWiseTenants.length === 0) {
        setTenantDialogOpen(true);
        setMultipleTenants([]);
        handleClick();
        setSnackbarText(`No Tenant found for Email : ${username}`);
        setsnackbarSeverity("error");
        return;
      } else {
        console.log("tenant : ", userWiseTenants);
        setMultipleTenants(userWiseTenants);
        setTenantDialogOpen(true);
      }

      if (savedTenant) {
        // console.log("check : ", userWiseTenants);
        setTenantDialogOpen(false);
        return;
      }
    }, 600), // Adjust debounce delay as needed
    []
  );

  useEffect(() => {
    return () => {
      handleTenantCheck.cancel(); // Cancel debounce on component unmount
    };
  }, [handleTenantCheck]);

  // Trigger debounced tenant check on username change
  const handleUsernameChange = (e) => {
    const value = e.target.value;
    setUsername(value);
    handleTenantCheck(value); // Call debounced function with the new value
  };


  // const GreenwaveComponent = () => {
  //   const text = "by Greenwave Solutions Pvt Ltd";
  
  //   // Animation variants for each letter
  //   const letterAnimation = {
  //     hidden: { opacity: 0, x: 20 },
  //     visible: (i) => ({
  //       opacity: 1,
  //       x: 0,
  //       transition: {
  //         duration: 0.4,
  //         ease: "easeInOut",
  //         delay: i * 0.1, // Stagger each letter's animation
  //       },
  //     }),
  //   };
  
  //   return useMemo(() => (
  //     <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
  //       {/* Animated Text */}
  //       <Typography
  //                   sx={{ fontSize: "0.75rem", paddingLeft: ".15rem" }}
  //                 >
                    
  //         {text.split("").map((char, index) => (
  //           <motion.span
  //             key={index}
  //             custom={index}
  //             initial="hidden"
  //             animate="visible"
  //             exit="hidden"
  //             variants={letterAnimation}
  //             style={{ display: "inline-block" }}
  //           >
  //             {char === " " ? "\u00A0" : char}
  //           </motion.span>
  //         ))}
  //       </Typography>
  
  //       {/* Animated Logo */}
  //       <motion.a
  //         href="https://www.greenwave.co.in"
  //         target="_blank"
  //         initial={{ opacity: 0, scale: 0 }}
  //         animate={{
  //           opacity: 1,
  //           scale: 1,
  //           transition: { duration: 0.5, ease: "easeInOut", delay: text.length * 0.1 },
  //         }}
  //       >
  //         <img
  //           style={{ width: "30px", height: "30px" }}
  //           src={Greenwavelogo}
  //           alt="Greenwave Logo"
  //         />
  //       </motion.a>
  //     </div>
  //   ),[text.length]);
  // };

  // The main component that returns a login form layout
  return (
    // A container with a maximum width of "lg" and no padding
    <Container maxWidth="lg" sx={{ padding: "0" }}>
      <Box>
        {/* A box that centers the login form in the middle of the screen */}
        <Box
          sx={{
            position: "absolute", // Makes the box position absolute to the screen
            top: "50%", // Moves the box halfway down the screen
            left: "50%", // Moves the box halfway across the screen
            transform: "translate(-50%, -50%)", // Centers the box perfectly
            width: isMobile ? "90%" : "55rem", // Sets the width based on whether it's on mobile or not
            borderRadius: 3,
          }}
        >
          {/* A grid layout to arrange items horizontally */}
          <Grid
            container
            sx={{
              background: "#f9f9fb", // Sets the background color to white
              boxShadow: 2, // Adds a shadow around the grid
            }}
            spacing={0} // No space between grid items
          >
            {/* First half of the grid - the login form */}
            <Grid item xs={12} sm={6}>
              {/* A card to hold the form */}
              <Card sx={{ boxShadow: 0, p: 3 }}>
                {" "}
                {/* No shadow on this card and padding of 3 */}
                {/* Another grid inside the card for aligning content */}
                <Grid container>
                  {/* The company logo at the top */}
                  <Grid
                    // sx={{ mb: 1.5, mt: 1.5,display:"flex",alignItems: 'center',columnGap:"1rem", justifyContent: 'center' }}
                    item
                    xs={12}
                  >
                    {/* <img
                      style={{ width: "40px", height: "40px" }}
                      src={Greenwavelogo} // Source of the company logo
                      alt="Greenwave Logo" // No alternate text 
                      
                    />
                    <Divider orientation="vertical" /> */}
                  </Grid>

                  {/* Welcome text */}
                  <Grid
                    sx={{ display: "grid", alignItems: "center" }} // Centers the text
                    item
                    xs={12}
                  >
                    <Box
                      sx={{
                        textAlign: "left",
                        display: "flex",
                        alignItems: "center",
                        columnGap: "1rem",
                        justifyItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography sx={{ fontSize: "1rem" }}>
                        Welcome to Operations360™
                      </Typography>

                      <img
                        style={{ width: "30px", height: "30px" }}
                        src={Operations360logo} // Source of the company logo
                        alt="Operations360 Logo" // No alternate text
                      />
                    </Box>
                  </Grid>
                </Grid>
                {/* The login form */}
                <form>
                  {/* Input field for entering the email */}
                  {/* <TextField
                    fullWidth // Makes the input take the full width
                    label="Email" // The label above the input
                    variant="outlined" // Adds a border around the input
                    margin="normal" // Normal margin between the label and the input
                    size="small" // Smaller input size
                    value={username} // Binds to the username state
                    onChange={(e) => setUsername(e.target.value)} // Updates username when typing
                    onBlur={async () => {
                      const savedTenant = localStorage.getItem("savedTenant");

                      console.log("email field : savedTenant :: ", savedTenant);
                      console.log("email field : tenant :: ", tenant);
                      const userWiseTenants = await userWiseTenant(username);
                      if (userWiseTenants.length === 0) {
                        setTenantDialogOpen(true);

                        handleClick();
                        setSnackbarText(
                          `No Tenant found for Email : ${username}`
                        );
                        setsnackbarSeverity("error");

                        return;
                      }
                      if (savedTenant) {
                        console.log("check : ", tenantDialogOpen);
                        setTenantDialogOpen(false);
                        return;
                        // setSavedTenant(savedTenant);
                      }
                    }}
                    InputLabelProps={{ shrink: true }} // Forces the label to stay above
                  /> */}

                  <TextField
                    fullWidth
                    label="Email"
                    variant="outlined"
                    margin="normal"
                    size="small"
                    value={username}
                    onChange={handleUsernameChange} // Use debounced function on change
                    InputLabelProps={{ shrink: true }}
                  />

                  {/* Combined tenant selection dropdown or text field */}
                  {tenantDialogOpen ? (
                    // Display Dropdown when tenantDialogOpen is true
                    multipleTenants?.length > 1 ? (
                      <Dropdown
                        placeholder="Select a Tenant"
                        defaultValue={null}
                        value={tenant}
                        options={[
                          ...multipleTenants.map((tenant) => ({
                            label: tenant,
                            value: tenant,
                          })),
                        ]}
                        onChange={(e) => {
                          const selectedTenant = e.value;
                          setTenant(selectedTenant);
                          setTenantDialogOpen(false); // Close dropdown and switch to Chip
                          // localStorage.setItem("savedTenant", selectedTenant);
                        }}
                        className="p-mt-2 p-dropdown"
                        style={{ width: "100%",marginTop:"0.55rem" }}
                      />
                    ) : multipleTenants?.length === 1 ? (
                      <>
                        {console.log("tenant fetched : ", multipleTenants)}
                        <Box
                          display="flex"
                          alignItems="center"
                          justifyContent="flex-star"
                           marginTop="0.55rem"
                        >
                          <Typography whiteSpace={"nowrap"}>
                            Tenant :{" "}
                          </Typography>
                          <Chip
                            label={`${multipleTenants[0]}`}
                            variant="outlined"
                            size="small"
                            sx={{ padding: 0, margin: 0, marginLeft: "10px" }}
                            // onClick={async () => {
                            //   await fetchUserWiseTenant();
                            //   if (multipleTenants?.length > 0) {
                            //     await setTenantDialogOpen(true);
                            //   }
                            // }} // Toggle to Dropdown when clicked
                            // style={{ width: "100%" }} // Full width and margin styling
                            // onDelete={async () => {
                            //   await fetchUserWiseTenant();
                            //   if (multipleTenants?.length > 0) {
                            //     await setTenantDialogOpen(true);
                            //   }
                            // }} // Action for cross icon click
                            // deleteIcon={<CloseIcon color="red" />} // Cross icon
                          />
                        </Box>
                      </>
                    ) : (
                      ""
                    )
                  ) : (
                    // Display Chip and Save Tenant checkbox when tenantDialogOpen is false
                    tenant &&
                    !oneTenantPresent && (
                      <>
                        <Box
                          display="flex"
                          alignItems="center"
                          justifyContent="flex-star"
                          marginTop="0.55rem"
                          //background="red"
                        >
                          <Typography whiteSpace={"nowrap"}>
                            Tenant :{" "}
                          </Typography>
                          <Chip
                            label={`${tenant}`}
                            variant="outlined"
                            size="small"
                            sx={{
                              padding: 0,
                              margin: 0,
                              marginLeft: "10px",
                            }}
                            onClick={async () => {
                              await fetchUserWiseTenant();
                              if (multipleTenants?.length > 0) {
                                await setTenantDialogOpen(true);
                              }
                            }} // Toggle to Dropdown when clicked
                            // style={{ width: "100%" }} // Full width and margin styling
                            onDelete={async () => {
                              localStorage.removeItem("savedTenant");
                              await fetchUserWiseTenant();
                              if (multipleTenants?.length > 0) {
                                await setTenantDialogOpen(true);
                              }
                            }} // Action for cross icon click
                            deleteIcon={<CloseIcon color="red" />} // Cross icon
                          />

                          {/* <FormControlLabel
                              label="Save This Tenant"
                              sx={{
                                padding: 0,
                                margin: 0,
                                "& .MuiFormControlLabel-label": {
                                  fontSize: 15,
                                },
                              }} // Reduce label font size
                              control={ */}
                        </Box>
                        <Tooltip title="Save This Tenant">
                          <Checkbox
                            sx={{
                              "& .MuiSvgIcon-root": { fontSize: 15 },
                              display: "none",
                            }}
                            checked={isChecked}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setIsChecked(checked); // Update checkbox state
                              if (checked) {
                                console.log(
                                  "setIsChecked : tenant :: ",
                                  tenant
                                );
                                localStorage.setItem("savedTenant", tenant); // Save tenant if checked
                              }
                            }}
                          />
                        </Tooltip>
                        {/* }
                            /> */}
                      </>
                    )
                  )}

                  {/* Input field for entering the password */}
                  <TextField
                    fullWidth
                    label="Password" // The label above the input
                    type="password" // Hides the text as it's typed
                    variant="outlined"
                    margin="normal"
                    size="small"
                    value={password} // Binds to the password state
                    onChange={(e) => setPassword(e.target.value)} // Updates password when typing
                    InputLabelProps={{ shrink: true }} // Forces the label to stay above
                    onKeyDown={(e) => {
                      console.log("password field : tenant :: ", tenant);
                      if (e.key === "Enter") {
                        // When "Enter" is pressed, it triggers login
                        handleLogin(
                          username,
                          password,
                          tenant
                          // urlParams.get("tenant")
                        );
                      }
                    }}
                  />

                  {/* The login button */}
                  <Button
                    variant="contained" // The button is solid
                    fullWidth // Makes the button take full width
                    size="medium" // Medium size button
                    disabled={loading} // Disables the button if loading is true
                    sx={{
                      mb: 3,
                      mt: 2.5, // Adds margins around the button
                      // cursor: loading ? "none" : "pointer", // Sets cursor to 'none' when loading is true, otherwise 'pointer'
                    }}
                    onClick={async () => {
                      console.log("Login button : tenant :: ", tenant);
                      if (username && (!tenant || tenant == null)) {
                        // Call fetchUserWiseTenant if username is filled
                        fetchUserWiseTenant();
                      }
                      // const userTenant = await userWiseTenant(username);
                      if (tenant && tenant !== null) {
                        handleLogin(
                          username,
                          password,
                          tenant
                          // urlParams.get("tenant")
                        ); // Triggers the login function
                      }
                    }}
                    //autoFocus
                  >
                    Log In
                    {/* Button text */}
                    {/* A loading spinner inside the button when loading is true */}
                    {loading && (
                      <RotatingLines
                        visible={true} // Shows the spinner
                        height="20" // Spinner height
                        width="20" // Spinner width
                        strokeWidth="5" // Thickness of the spinner lines
                      />
                    )}
                  </Button>
                </form>
                {/* Social icon to visit the company's website */}
                <Box
                  sx={{
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    columnGap: "1rem",
                    justifyItems: "center",
                    justifyContent: "center",
                  }}
                >
                 <GreenwaveComponent/>
                </Box>
              </Card>
            </Grid>

            {/* Second half of the grid - an image shown only on non-mobile screens */}
            {!isMobile && (
              <Grid item xs={6}>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    borderLeft: "1px solid #d6d6d6", // Adds a border on the left
                    borderBottom: "1px solid #f9f9fb",
                  }}
                >
                  <video
                    autoPlay
                    loop
                    muted
                    style={{
                      // backgroundImage: `url(${h})`, // Background image
                      backgroundSize: "cover", // Image covers the entire space
                      backgroundPosition: "center", // Image is centered
                      width: "100%", // Takes full width of the container
                      height: "100%", // Takes full height of the container
                      borderLeft: "1px solid #d6d6d6", // Adds a border on the left
                      pointerEvents: "none",
                      // width: "100%",
                      // height: "100%",
                      objectFit: "cover", // Ensures the video covers the entire container
                      // zIndex: -1, // Places the video behind any other content
                    }}
                  >
                    <source src={loginVideo} type="video/mp4" />
                    {/* Your browser does not support the video tag. */}
                  </video>
                  {/* Additional content can be placed here */}
                </div>
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>
      {/* A pop-up message (Snackbar) that shows up when something happens */}
      <Snackbar
        open={open} // Opens the Snackbar when 'open' is true
        autoHideDuration={3000} // Automatically hides after 3 seconds
        onClose={handleClose} // Function to close the Snackbar
        TransitionComponent={Slide} // Animation when it shows up
        anchorOrigin={{ vertical: "top", horizontal: "right" }} // Position of the Snackbar
      >
        <Alert
          onClose={handleClose} // Function to close the alert
          severity={snackbarSeverity} // The type of alert (success, error, etc.)
          variant="filled" // Makes the alert a filled color
          sx={{ width: "100%" }} // Takes full width of the Snackbar
        >
          {snackbarText} {/* The message inside the alert */}
        </Alert>
      </Snackbar>
      {/* Logs the logged-in user to the console */}
      {/* Renders a "Change Password" form if the user is logged in */}
      {renderChangePassword(loggedInUser)}
    </Container>
  );
}

export default Login;
