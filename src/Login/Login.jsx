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
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { fetchAllPageDetails } from "../Admin/UserModuleAPi";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  const [open, setOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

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
    if (loggedIn !== null) {
      if (
        sessionStorage.getItem("token") !== null &&
        sessionStorage.getItem("token") !== ""
      ) {
        token = sessionStorage.getItem("token");
        // navigate(`/workflow/${loggedIn}`);

        const allPages = await fetchAllPageDetails();
        console.log("allPages : ", allPages);
        console.log("User page name : ", loggedIn.workFlowHomePage);
        const requiredPage = allPages.find(
          (data) => data.page.toLowerCase() === loggedIn.workFlowHomePage
        ).pageUrl;
        console.log("requiredPage : ", requiredPage);
        if (requiredPage) navigate(requiredPage);
      }
      const startTime = Date.now();
      while (token === null && Date.now() - startTime < 2000) {
        token = sessionStorage.getItem("token");
      }
      if (token !== null) {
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
    <Container maxWidth="lg" sx={{ padding: "0" }}>
      <Box
        sx={{
          width: "100vw",
          height: "100vh",
          backgroundSize: "cover",
        }}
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
                    autoFocus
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
    </Container>
  );
}

export default Login;
