import React, { useEffect } from "react";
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
  Checkbox,
  FormControlLabel,
} from "@mui/material";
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

import { Dialog as PrimeDialog } from "primereact/dialog";
// import { Dropdown as PrimeDropdown } from "primereact/dropdown";
import { Button as PrimeButton } from "primereact/button";

// import loginImage from "../Image/bg-login.png"; // Importing the login background image used for visual elements.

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
// import { FormControl } from "react-bootstrap";
// import { faL } from "@fortawesome/free-solid-svg-icons";
import { AES } from "crypto-js";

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

  const [afterLogInTenantDialogOpen, setAfterLogInTenantDialogOpen] =
    useState(false);
  const [afterLogInMultipleTenants, setAfterLogInMultipleTenants] = useState(
    []
  );

  const [loginButtonText, setLoginButtonText] = useState("Log In"); // State to control button text

  const theme = useTheme(); // detect the theme
  const isMobile = useMediaQuery(theme.breakpoints.down("sm")); // using theme to detect the screen resolution

  // Get URL parameters (like tenantId) from the page location
  const location = useLocation();
  // const urlParams = new URLSearchParams(location.search);

  // Secret key for encrypting and decrypting data
  const secretKey =
    "a8F4m9Jk1Tz2Xy7L6R5Pk3D8Ws0Nv4Gh2Uz9Bk6Qw5Ty1Vz8Jk4Mn2Qw3Er5Tg7";

  const [isChecked, setIsChecked] = useState(tenant ? true : false);

  // // Update localStorage when checkbox is checked
  // useEffect(() => {
  //   if (isChecked) {
  //     localStorage.setItem("savedTenant", tenant);
  //   } else {
  //     localStorage.removeItem("savedTenant");
  //   }
  // }, [isChecked, tenant]);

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

  // // Handles the login process when the user hits the login button
  // const handleLogin = async (username, password, tenantId) => {
  //   if (!username || !password) {
  //     // If username or password is empty, show an error notification
  //     handleClick();
  //     setSnackbarText("User ID and password are required.");
  //     setsnackbarSeverity("error");
  //     return;
  //   }
  //   setLoading(true); // Show loading spinner
  //   localStorage.clear(); // Clear previous session data
  //   const loggedInObject = await login(username, password, [tenantId]); // Call login API
  //   console.log("loggedIn : ", loggedInObject);

  //   let token = "";
  //   let loggedIn = null;

  //   if (loggedInObject !== null && loggedInObject.length === 1) {
  //     loggedIn = loggedInObject[0].user;

  //     // Encrypt the tenant ID and username for storage
  //     const encryptedTenantId = AES.encrypt(
  //       loggedInObject[0].tenantId,
  //       secretKey
  //     ).toString();
  //     const encryptedUserName = AES.encrypt(username, secretKey).toString();

  //     // Store the token and encrypted values in session storage
  //     await localStorage.setItem("token", loggedInObject[0].token); // Save the token
  //     await localStorage.setItem(
  //       process.env.REACT_APP_TENANTID,
  //       encryptedTenantId // Save the encrypted tenant ID
  //     );
  //     await localStorage.setItem(
  //       process.env.REACT_APP_USERID,
  //       encryptedUserName // Save the encrypted username
  //     );
  //   } else {
  //     setAfterLogInMultipleTenants(loggedInObject);
  //     setAfterLogInTenantDialogOpen(true);
  //   }

  //   if (loggedIn !== null) {
  //     // If login is successful, set the user data
  //     setLoggedInUser(loggedIn);

  //     if (
  //       localStorage.getItem("token") !== null &&
  //       localStorage.getItem("token") !== ""
  //     ) {
  //       //check if the token is not empty

  //       token = localStorage.getItem("token"); // Get the session token

  //       // Check if the password is expired or if this is the user's first login
  //       const today = new Date();
  //       const yyyy = today.getFullYear();
  //       let mm = today.getMonth() + 1; // Months start at 0!
  //       let dd = today.getDate();
  //       if (dd < 10) dd = "0" + dd;
  //       if (mm < 10) mm = "0" + mm;
  //       const formattedToday = yyyy + "-" + mm + "-" + dd;

  //       const todayDate = new Date(formattedToday);
  //       const expiryDate = new Date(loggedIn.passwordExpiryDate);

  //       const isPasswordExpired =
  //         todayDate >= expiryDate || loggedIn.firstLoginRequired;

  //       if (isPasswordExpired) {
  //         // If the password is expired or it's the first login, open the password change dialog
  //         setChangePasswordDialogOpen(true);
  //       } else {
  //         // Otherwise, fetch page details and navigate to the required page
  //         const allPages = await fetchAllPageDetails();
  //         const requiredPage = allPages?.find(
  //           (data) =>
  //             data.aliasName.toLowerCase() ===
  //             loggedIn.workFlowHomePage.toLowerCase()
  //         )?.pageUrl;

  //         if (requiredPage) {
  //           navigate(requiredPage); // Navigate to the user's home page
  //           await updateLastLogin(loggedIn); // Update the last login time
  //         } else {
  //           navigate("/workflow/userprofile"); // If no specific page, navigate to profile
  //         }
  //       }
  //     }

  //     // Check if the token is available after a short delay
  //     const startTime = Date.now();
  //     while (token === null && Date.now() - startTime < 2000) {
  //       token = localStorage.getItem("token");
  //     }

  //     if (!token) {
  //       // If login failed, show an error message
  //       handleClick();
  //       setSnackbarText("Failed to login. Check User ID and password");
  //       setsnackbarSeverity("error");
  //     }
  //   } else {
  //     if (tenant) {
  //       // If login failed, show an error message
  //       handleClick();
  //       setSnackbarText("Failed to login. Check User ID and password");
  //       setsnackbarSeverity("error");
  //     }
  //   }
  //   setLoading(false); // Hide loading spinner
  // };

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

    localStorage.clear();

    localStorage.setItem("savedTenant", savedTenant);
    return await login(username, password, tenantId);
  };

  // Method to store session data
  const storeSessionData = async (loginData, username) => {
    const encryptedTenantId = AES.encrypt(
      loginData.tenantId,
      secretKey
    ).toString();
    const encryptedUserName = AES.encrypt(username, secretKey).toString();

    await localStorage.setItem("token", loginData.token);
    await localStorage.setItem(
      process.env.REACT_APP_TENANTID,
      encryptedTenantId
    );
    await localStorage.setItem(process.env.REACT_APP_USERID, encryptedUserName);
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
    handleClick();
    setSnackbarText("Failed to login. Check User ID and password");
    setsnackbarSeverity("error");
  };

  // Main handleLogin function, now broken down into smaller methods
  const handleLogin = async (username, password, tenantId) => {
    if (!validateLoginInput(username, password)) return;

    setLoading(true);

    if (tenant) {
      const loggedInObject = await performLogin(username, password, [tenant]);

      if (loggedInObject) {
        localStorage.setItem("savedTenant", tenant);

        setLoginButtonText(`Logging in as ${tenant}`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
        setLoginButtonText("Log In");

        const loggedIn = loggedInObject[0].user;
        await storeSessionData(loggedInObject[0], username);
        setLoggedInUser(loggedIn);

        if (checkPasswordExpiry(loggedIn)) {
          setChangePasswordDialogOpen(true);
        } else {
          await navigateToHomePage(loggedIn);
        }
      }
    }

    const loggedInObject = await performLogin(username, password, tenantId);

    if (loggedInObject && loggedInObject.length === 1) {
      const loggedIn = loggedInObject[0].user;

      localStorage.setItem("savedTenant", loggedInObject[0].tenantId);

      setLoginButtonText(`Logging in as ${loggedInObject[0].tenantId}`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setLoginButtonText("Log In");

      await storeSessionData(loggedInObject[0], username);
      setLoggedInUser(loggedIn);

      if (checkPasswordExpiry(loggedIn)) {
        setChangePasswordDialogOpen(true);
      } else {
        await navigateToHomePage(loggedIn);
      }
    } else if (loggedInObject) {
      setAfterLogInMultipleTenants(loggedInObject);
      setAfterLogInTenantDialogOpen(true);
    } else {
      handleLoginError();
    }

    setLoading(false);
  };

  // Fetch user-wise tenants and show a dropdown if multiple tenants are present
  const fetchUserWiseTenant = async () => {
    const userWiseTenants = await userWiseTenant(username);
    if (userWiseTenants && userWiseTenants.length > 0) {
      if (userWiseTenants.length === 1) {
        setTenant(userWiseTenants[0]);
        handleLogin(
          username,
          password,
          userWiseTenants[0]
          // urlParams.get("tenant")
        );
      } else {
        setMultipleTenants(userWiseTenants);
        if (!tenant) {
          setTenantDialogOpen(true);
        } else {
          setTenantDialogOpen(false);
        }
      }
    } else {
      handleClick();
      setSnackbarText(`No Tenant found for Email : ${username}`);
      setsnackbarSeverity("error");
    }
  };

  const renderTenantSelectionDialog = () => (
    <PrimeDialog
      visible={tenantDialogOpen}
      onHide={() => setTenantDialogOpen(false)}
      header="Select Tenant"
    >
      <div className="p-grid p-dir-col p-justify-center">
        {multipleTenants.map((tenant) => (
          <PrimeButton
            style={{ margin: "5px" }}
            rounded
            key={tenant}
            label={tenant}
            className="p-mt-2 p-button-outlined"
            onClick={() => {
              setTenantDialogOpen(false);
              setTenant(tenant);
              handleLogin(
                username,
                password,
                [tenant]
                // urlParams.get("tenant")
              );
            }}
          />
        ))}
      </div>
    </PrimeDialog>
  );

  const renderAfterLoginTenantSelectionDialog = () => (
    <PrimeDialog
      visible={afterLogInTenantDialogOpen}
      onHide={() => setAfterLogInTenantDialogOpen(false)}
      header="Select Tenant"
    >
      <div className="p-grid p-dir-col p-justify-center">
        {afterLogInMultipleTenants.map((tenant) => (
          <PrimeButton
            style={{ margin: "5px" }}
            rounded
            key={tenant.tenantId}
            label={tenant.tenantId}
            className="p-mt-2 p-button-outlined"
            onClick={async () => {
              setAfterLogInTenantDialogOpen(false);
              const loggedIn = tenant.user;

              localStorage.setItem("savedTenant", tenant.tenantId);

              setLoginButtonText(`Logging in as ${tenant.tenantId}`);
              await new Promise((resolve) => setTimeout(resolve, 2000));
              setLoginButtonText("Log In");

              await storeSessionData(tenant, username);
              setLoggedInUser(loggedIn);
              if (checkPasswordExpiry(loggedIn)) {
                setChangePasswordDialogOpen(true);
              } else {
                await navigateToHomePage(loggedIn);
              }
            }}
          />
        ))}
      </div>
    </PrimeDialog>
  );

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
                  <TextField
                    fullWidth // Makes the input take the full width
                    label="Email" // The label above the input
                    variant="outlined" // Adds a border around the input
                    margin="normal" // Normal margin between the label and the input
                    size="small" // Smaller input size
                    value={username} // Binds to the username state
                    onChange={(e) => setUsername(e.target.value)} // Updates username when typing
                    onBlur={fetchUserWiseTenant}
                    InputLabelProps={{ shrink: true }} // Forces the label to stay above
                  />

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

                  {tenant && (
                    <>
                      <TextField
                        fullWidth
                        label="Tenant" // The label above the input
                        type="Tenant" // Hides the text as it's typed
                        variant="outlined"
                        margin="normal"
                        size="small"
                        value={tenant} // Binds to the password state
                        InputLabelProps={{ shrink: true }} // Forces the label to stay above
                      />
                      {/* <Checkbox
                        checked={isChecked}
                        onChange={(e) => {
                          setIsChecked(e.target.checked); // Update checkbox state
                          localStorage.setItem("savedTenant", tenant); // Update localStorage when checkbox is checked
                        }}
                      /> */}
                      <FormControlLabel
                        label="Save This Tenant"
                        control={
                          <Checkbox
                            checked={isChecked}
                            onChange={(e) => {
                              setIsChecked(e.target.checked); // Update checkbox state
                              localStorage.setItem("savedTenant", tenant); // Update localStorage when checkbox is checked
                            }}
                          />
                        }
                      />
                    </>
                  )}

                  {/* The login button */}
                  <Button
                    variant="contained" // The button is solid
                    fullWidth // Makes the button take full width
                    size="medium" // Medium size button
                    disabled={loading} // Disables the button if loading is true
                    sx={{ mb: 3, mt: 2.5 }} // Adds margins around the button
                    onClick={async () => {
                      // if (username) {
                      //   // Call fetchUserWiseTenant if username is filled
                      //   fetchUserWiseTenant();
                      // }
                      const userTenant = await userWiseTenant(username);
                      handleLogin(
                        username,
                        password,
                        userTenant
                        // urlParams.get("tenant")
                      ); // Triggers the login function
                    }}
                    //autoFocus
                  >
                    {/* Log In */}
                    {loginButtonText} {/* Button text */}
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
                  <Typography
                    sx={{ fontSize: "0.75rem", paddingLeft: ".15rem" }}
                  >
                    by Greenwave Solutions Pvt Ltd
                  </Typography>

                  <img
                    style={{ width: "30px", height: "30px" }}
                    src={Greenwavelogo} // Source of the company logo
                    alt="Greenwave Logo" // No alternate text
                  />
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
      {renderTenantSelectionDialog()}
      {renderAfterLoginTenantSelectionDialog()}
    </Container>
  );
}

export default Login;
