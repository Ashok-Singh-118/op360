import React, { useEffect } from "react";
import {
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  TextField,
  Checkbox,
  FormControlLabel,
  IconButton,
  Typography,
  Box,
  Divider,
  Alert,
  Snackbar,
  Slide,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  CircularProgress,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import GitHubIcon from "@mui/icons-material/GitHub";
import loginImage from "../Image/bg-login.png";
import Operations360logo from "../Image/logo.png";
import bgimage from "../Image/bgimage.jpg";
import { useState } from "react";
import {
  decryptTokenId,
  encryptTokenId,
  login,
  passwordUpdateHandler,
} from "../helper/AuthService";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  changeUserPassword,
  fetchAllPageDetails,
  updateLastLogin,
} from "../UserModuleUpdated/UsermoduleApi";
import { InputText } from "primereact/inputtext";
import { RotatingLines } from "react-loader-spinner";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  const [open, setOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isPasswordExpired, setIsPasswordExpired] = useState(false);
  const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
    useState(false);
  const navigate = useNavigate();

  const [loggedInUser, setLoggedInUser] = useState(null);
  const [newPassword, setNewPassword] = useState();
  const [confirmPassword, setConfirmPassword] = useState();
  const [remember, setRemember] = useState(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);

  useEffect(() => {
    const tenantId = urlParams.get("tenant");
    if (tenantId) {
      console.log("tenant : ", tenantId);
    } else {
      console.error("Tenant ID not found in URL");
    }
    if (sessionStorage.getItem(process.env.REACT_APP_PASSWORD)) {
      setUsername(
        decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_USERID))
      );
      setPassword(
        decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_PASSWORD))
      );
      // setRemember(true);
      // console.error(decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_USERID)));
      // console.error(decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_PASSWORD)));
      // handleLogin(
      //   decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_USERID)),
      //   decryptTokenId(sessionStorage.getItem(process.env.REACT_APP_PASSWORD)),
      //   tenantId
      // );
    }
  }, [location.search]);

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  const handleLogin = async (username, password, tenantId) => {
    // event.preventDefault();
    if (!username || !password) {
      handleClick();
      setSnackbarText("User ID and password are required.");
      setsnackbarSeverity("error");
      return;
    }
    setLoading(true);
    sessionStorage.clear();
    // const loggedIn = sessionStorage.getItem("password")
    //   ? await login(
    //       decryptTokenId(sessionStorage.getItem("username")),
    //       decryptTokenId(sessionStorage.getItem("password"))
    //     )
    //   : await login(username, password);
    const loggedIn = await login(username, password, tenantId);
    let token = "";
    if (loggedIn !== null) {
      setLoggedInUser(loggedIn);
      if (
        sessionStorage.getItem("token") !== null &&
        sessionStorage.getItem("token") !== ""
      ) {
        token = sessionStorage.getItem("token");

        const today = new Date();
        const yyyy = today.getFullYear();
        let mm = today.getMonth() + 1; // Months start at 0!
        let dd = today.getDate();
        if (dd < 10) dd = "0" + dd;
        if (mm < 10) mm = "0" + mm;
        const formattedToday = yyyy + "-" + mm + "-" + dd;

        const todayDate = new Date(formattedToday);
        const expiryDate = new Date(loggedIn.passwordExpiryDate);

        console.log("todayDate : ==> ", todayDate);
        console.log("expiryDate : ==> ", expiryDate);

        const isPasswordExpired =
          todayDate >= expiryDate || loggedIn.firstLoginRequired;
        setIsPasswordExpired(isPasswordExpired);

        if (isPasswordExpired) {
          setChangePasswordDialogOpen(true);
        } else {
          if (remember) {
            sessionStorage.setItem(
              process.env.REACT_APP_PASSWORD,
              encryptTokenId(password)
            );
          }
          const allPages = await fetchAllPageDetails();
          const requiredPage = allPages?.find(
            (data) =>
              data.aliasName.toLowerCase() ===
              loggedIn.workFlowHomePage.toLowerCase()
          )?.pageUrl;
          // console.log("required page::", requiredPage);
          // if (requiredPage) navigate(requiredPage);
          if (
            requiredPage !== undefined &&
            requiredPage &&
            requiredPage !== ""
          ) {
            navigate(requiredPage);
            await updateLastLogin(loggedIn);
          } else {
            // handleClick();
            // setSnackbarText("Error !");
            // setsnackbarSeverity("error");
            navigate("/workflow/userprofile");
          }
        }
      }
      const startTime = Date.now();

      while (token === null && Date.now() - startTime < 2000) {
        token = sessionStorage.getItem("token");
      }
      if (token !== null) {
        // console.log("Logged in");
      } else {
        handleClick();
        setSnackbarText("Failed to login. Check User ID and password");
        setsnackbarSeverity("error");
      }
    } else {
      handleClick();
      setSnackbarText("Failed to login. Check User ID and password");
      setsnackbarSeverity("error");
    }
    setLoading(false);
  };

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
      <DialogActions>
        <Button
          onClick={() => setChangePasswordDialogOpen(false)}
          color="primary"
        >
          Cancel
        </Button>
        <Button
          onClick={async () => {
            // const response = await passwordUpdateHandler(
            //   loggedInUser.userId,
            //   // loggedInUser.password,
            //   password,
            //   confirmPassword,
            //   loggedInUser.tenantId
            // );
            // console.log("response : : ", response);
            const updatedLoggedInUser = {
              ...loggedInUser,
              password: confirmPassword,
              // modifiedBy: loggedInUser.userID,
            };
            // updatedLoggedInUser.password = confirmPassword;
            const response = await changeUserPassword(updatedLoggedInUser);
            if (response) {
              navigate(`/?tenant=${updatedLoggedInUser.tenantId}`);
              // const allPages = await fetchAllPageDetails();
              // const requiredPage = allPages?.find(
              //   (data) =>
              //     data.aliasName.toLowerCase() ===
              //     loggedInUser.workFlowHomePage.toLowerCase()
              // )?.pageUrl;
              // // if (requiredPage) navigate(requiredPage);
              // if (requiredPage || requiredPage !== "") {
              //   navigate(requiredPage);
              // } else {
              //   handleClick();
              //   setSnackbarText("Error !");
              //   setsnackbarSeverity("error");
              // }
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

  return (
    <Container maxWidth="lg" sx={{ padding: "0" }}>
      <Box
      // sx={{
      //   width: "100vw",
      //   height: "100vh",
      //   backgroundSize: "cover",
      // }}
      >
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
                  {/* <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-start",
                      mb: 1,
                    }}
                  >
                     <FormControlLabel
                      control={
                        <Checkbox
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                      }
                      label="Remember me"
                    /> 
                  </Box> */}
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
