import React from "react";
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
} from "@mui/material";

import GoogleIcon from "@mui/icons-material/Google";
import GitHubIcon from "@mui/icons-material/GitHub";
import loginImage from "../Image/bg-login.png";
import Operations360logo from "../Image/logo.png";
import bgimage from "../Image/bgimage.jpg";
import { useState } from "react";
import { login } from "../helper/AuthService";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  const [open, setOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!username || !password) {
      handleClick();
      setSnackbarText("User ID and password are required.");
      setsnackbarSeverity("error");
      return;
    }
    setLoading(true);
    sessionStorage.clear();
    const loggedIn = await login(username, password);
    let token = "";
    if (loggedIn) {
      if (
        sessionStorage.getItem("token") !== null &&
        sessionStorage.getItem("token") !== ""
      ) {
        token = sessionStorage.getItem("token");
        navigate("/workflow/userprofile");
      }
      // let attempts = 0;
      const startTime = Date.now();
      while (token === null && Date.now() - startTime < 2000) {
        // while (token === null && attempts < 5) {
        // await new Promise((resolve) => setTimeout(resolve, 5000));
        token = sessionStorage.getItem("token");
        // attempts++;
      }
      if (token !== null) {
        // fetchUser();
        console.log("Logged in");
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

  return (
    <>
      <div
        className="minContainer"
        style={{
          // position: "absolute",
          // top: "50%",
          // left: "50%",
          // transform: "translate(-50%, -50%)",
          // backgroundImage: `url(${bgimage})`,
          backgroundSize: "cover",

          //filter: "blur(1.5rem)",
          // backgroundPosition: "center",
          // background: "green",
          width: "100vw",
          height: "100vh",
        }}
      >
        <div
          //container
          style={{
            // display: "flex",
            // justifyContent: "center",
            // alignItems: "center",
            // marginTop: "9%",
            //background: "red",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <Grid
            container
            sx={{
              //   display: "flex",
              //   justifyContent: "center",
              background: "white",
              boxShadow: 6,
              width: "55rem",
            }}
            xs={12}
          >
            <Grid container xs={12} spacing={0}>
              <Grid sx={{}} xs={6}>
                <Card sx={{ boxShadow: 0, p: 3 }} Content>
                  <Grid container>
                    <Grid sx={{ mb: 0.5, mt: 2 }} xs={12}>
                      <img
                        style={{ width: "40px", height: "40px" }}
                        src={Operations360logo}
                        alt=""
                        srcset=""
                      />
                    </Grid>
                    <Grid
                      sx={{ display: "grid", alignItems: "center" }}
                      xs={12}
                    >
                      <p
                        style={{
                          padding: 0,
                          margin: 0,
                        }}
                      >
                        Welcome Operations360™
                      </p>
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
                    />
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-start",
                        mb: 1,
                      }}
                    >
                      <FormControlLabel
                        control={<Checkbox />}
                        label="Remember me"
                      />
                    </Box>
                    <Button
                      variant="contained"
                      fullWidth
                      size="medium"
                      sx={{ mb: 3 }}
                      onClick={handleLogin}
                    >
                      Log In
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

              {/* <Divider orientation="vertical"></Divider> */}

              <Grid xs={6}>
                <div
                  style={{
                    backgroundImage: `url(${loginImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderLeft: "1px solid #d6d6d6",
                    padding: "1rem",
                    //marginLeft: "1rem",
                    // backgroundColor: "red",
                  }}
                ></div>
                {/* <img
                  style={{ width: "20rem", height: "20rem" }}
                  src={loginImage}
                  alt=""
                  srcset=""
                /> */}
              </Grid>
            </Grid>
          </Grid>
        </div>
      </div>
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
    </>
  );
}

export default Login;
