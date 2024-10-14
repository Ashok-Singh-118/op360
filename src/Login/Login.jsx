import React, { useEffect } from "react";
// Importing React library, along with 'useEffect' hook, which allows performing side effects in the component.

import {
  Button,
  Container,
  Grid,
  Card,
  TextField,
  IconButton,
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

import loginImage from "../Image/bg-login.png";
// Importing the login background image used for visual elements.

import Operations360logo from "../Image/logo.png";
// Importing the logo of the application to be displayed on the login page.

import { useState } from "react";
// Importing 'useState' hook from React to manage component-level state variables.

import { decryptTokenId, login } from "../helper/AuthService";
// Importing helper functions from an external AuthService file:
// - decryptTokenId: A function to decrypt stored tokens, used to pre-fill login data.
// - login: Function to handle the actual login process by interacting with backend APIs.

import { useLocation, useNavigate } from "react-router-dom";
// Importing hooks from 'react-router-dom' for navigation and working with routes:
// - useLocation: Allows access to the current URL and query parameters.
// - useNavigate: Used to navigate programmatically to different routes in the application.

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// Importing 'FontAwesomeIcon' component for using FontAwesome icons in the UI.

import { useTheme } from "@mui/material/styles";
// Importing 'useTheme' from Material UI to access the theme object for responsive design and custom styling.

import useMediaQuery from "@mui/material/useMediaQuery";
// Importing 'useMediaQuery' to create media queries in the component, often used for responsive design (e.g., checking if the screen is mobile-sized).

import {
  changeUserPassword,
  fetchAllPageDetails,
  updateLastLogin,
} from "../UserModuleUpdated/UsermoduleApi";
// Importing functions from the UserModule API:
// - changeUserPassword: Function to change the user’s password, called when the password is expired or during the first login.
// - fetchAllPageDetails: Used to fetch all available pages to route the user to the correct home page after login.
// - updateLastLogin: Updates the last login time of the user after a successful login.

import { InputText } from "primereact/inputtext";
// Importing 'InputText' from PrimeReact library, used for input fields like passwords.

import { RotatingLines } from "react-loader-spinner";
// Importing 'RotatingLines' component from 'react-loader-spinner' to display a loading spinner when login is in progress.

// This component handles user login for the application
function Login() {
  // These state variables hold values for username, password, snackbar notifications, loading, etc.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  const [open, setOpen] = useState(false); // Manages whether the snackbar is visible
  const [snackbarText, setSnackbarText] = useState("");
  const [loading, setLoading] = useState(false); // Shows loading spinner when login is in progress
  const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
    useState(false); // Manages password change dialog visibility
  const navigate = useNavigate(); // Helps navigate to different pages

  // Holds the currently logged-in user's data
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [newPassword, setNewPassword] = useState();
  const [confirmPassword, setConfirmPassword] = useState();

  // Custom hooks to detect theme and check if it's mobile screen size
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Get URL parameters (like tenant ID) from the page location
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);

  // useEffect runs when the component mounts, checking for tenant ID and session data
  useEffect(() => {
    const tenantId = urlParams.get("tenant");
    if (tenantId) {
      console.log("tenant : ", tenantId); // Logs the tenant ID if it exists
    } else {
      console.error("Tenant ID not found in URL"); // Error if no tenant ID
    }
    // If the session storage has a password, decrypt it to pre-fill username and password fields
    if (sessionStorage.getItem(process.env.REACT_APP_PASSWORD)) {
      setUsername(
        decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_USERID))
      );
      setPassword(
        decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_PASSWORD))
      );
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

  // Handles the login process when the user submits the login form
  const handleLogin = async (username, password, tenantId) => {
    if (!username || !password) {
      // If username or password is empty, show an error notification
      handleClick();
      setSnackbarText("User ID and password are required.");
      setsnackbarSeverity("error");
      return;
    }
    setLoading(true); // Show loading spinner
    sessionStorage.clear(); // Clear previous session data
    const loggedIn = await login(username, password, tenantId); // Call login API
    let token = "";

    if (loggedIn !== null) {
      // If login is successful, set the user data
      setLoggedInUser(loggedIn);

      if (
        sessionStorage.getItem("token") !== null &&
        sessionStorage.getItem("token") !== ""
      ) {
        token = sessionStorage.getItem("token"); // Get the session token

        // Check if the password is expired or if this is the user's first login
        const today = new Date();
        const yyyy = today.getFullYear();
        let mm = today.getMonth() + 1; // Months start at 0!
        let dd = today.getDate();
        if (dd < 10) dd = "0" + dd;
        if (mm < 10) mm = "0" + mm;
        const formattedToday = yyyy + "-" + mm + "-" + dd;

        const todayDate = new Date(formattedToday);
        const expiryDate = new Date(loggedIn.passwordExpiryDate);

        const isPasswordExpired =
          todayDate >= expiryDate || loggedIn.firstLoginRequired;

        if (isPasswordExpired) {
          // If the password is expired or it's the first login, open the password change dialog
          setChangePasswordDialogOpen(true);
        } else {
          // Otherwise, fetch page details and navigate to the required page
          const allPages = await fetchAllPageDetails();
          const requiredPage = allPages?.find(
            (data) =>
              data.aliasName.toLowerCase() ===
              loggedIn.workFlowHomePage.toLowerCase()
          )?.pageUrl;

          if (requiredPage) {
            navigate(requiredPage); // Navigate to the user's home page
            await updateLastLogin(loggedIn); // Update the last login time
          } else {
            navigate("/workflow/userprofile"); // If no specific page, navigate to profile
          }
        }
      }

      // Check if the token is available after a short delay
      const startTime = Date.now();
      while (token === null && Date.now() - startTime < 2000) {
        token = sessionStorage.getItem("token");
      }

      if (!token) {
        // If login failed, show an error message
        handleClick();
        setSnackbarText("Failed to login. Check User ID and password");
        setsnackbarSeverity("error");
      }
    } else {
      // If login failed, show an error message
      handleClick();
      setSnackbarText("Failed to login. Check User ID and password");
      setsnackbarSeverity("error");
    }
    setLoading(false); // Hide loading spinner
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

  // Renders the login page with a card layout
  return (
    <Container maxWidth="lg" sx={{ padding: "0" }}>
      <Box>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: isMobile ? "90%" : "55rem",
          }}
        >
          <Grid
            container
            sx={{
              background: "white",
              boxShadow: 6,
            }}
            spacing={0}
          >
            <Grid item xs={12} sm={6}>
              <Card sx={{ boxShadow: 0, p: 3 }}>
                <Grid container>
                  <Grid sx={{ mb: 0.5, mt: 2 }} item xs={12}>
                    <img
                      style={{ width: "40px", height: "40px" }}
                      src={Operations360logo}
                      alt=""
                    />
                  </Grid>
                  <Grid
                    sx={{ display: "grid", alignItems: "center" }}
                    item
                    xs={12}
                  >
                    <Typography variant="h6" gutterBottom>
                      Welcome to Operations360™
                    </Typography>
                  </Grid>
                </Grid>
                <form>
                  <TextField
                    fullWidth
                    label="Email"
                    variant="outlined"
                    margin="normal"
                    size="small"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    variant="outlined"
                    margin="normal"
                    size="small"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleLogin(
                          username,
                          password,
                          urlParams.get("tenant")
                        );
                      }
                    }}
                  />
                  <Button
                    variant="contained"
                    fullWidth
                    size="medium"
                    disabled={loading}
                    sx={{ mb: 3, mt: 2.5 }}
                    onClick={() =>
                      handleLogin(username, password, urlParams.get("tenant"))
                    }
                    autoFocus
                  >
                    Log In
                    {loading && (
                      <RotatingLines
                        visible={true}
                        height="20"
                        width="20"
                        strokeWidth="5"
                      />
                    )}
                  </Button>
                </form>
                <Box sx={{ textAlign: "center" }}>
                  <IconButton
                    target="_blank"
                    href="https://greenwave.co.in/"
                    color="primary"
                  >
                    <FontAwesomeIcon icon="fa-solid fa-globe" />
                  </IconButton>
                </Box>
              </Card>
            </Grid>

            {!isMobile && (
              <Grid item xs={6}>
                <div
                  style={{
                    backgroundImage: `url(${loginImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    width: "100%",
                    height: "100%",
                    borderLeft: "1px solid #d6d6d6",
                  }}
                ></div>
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={handleClose}
        TransitionComponent={Slide}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbarText}
        </Alert>
      </Snackbar>
      {console.log("loggedInUser : ", loggedInUser)}
      {renderChangePassword(loggedInUser)}
    </Container>
  );
}

export default Login;
