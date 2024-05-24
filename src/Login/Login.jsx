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
} from "@mui/material";

import GoogleIcon from "@mui/icons-material/Google";
import GitHubIcon from "@mui/icons-material/GitHub";
import loginImage from "../Image/login.jpg";
import Operations360logo from "../Image/logo.png";
import bgimage from "../Image/bgimage.jpg";

function Login() {
  return (
    <>
      <div
        className="minContainer"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundImage: `url(${bgimage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "absolute",
          width: "100%",
          height: "100%",
        }}
      >
        <Grid
          container
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "9%",
          }}
        >
          <Grid
            container
            sx={{
              //   display: "flex",
              //   justifyContent: "center",
              background: "rgba(255, 255, 255, 0.7)",
              boxShadow: 2,
              width: "50rem",
            }}
            xs={8}
          >
            <Grid container xs={12} sx={{ boxShadow: 2 }} spacing={0}>
              <Grid sx={{}} xs={5.8}>
                <Card sx={{ boxShadow: 0, p: 3 }} Content>
                  <Grid container>
                    <Grid sx={{ mb: 0.5 }} xs={12}>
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
                  <TextField
                    fullWidth
                    label="Email"
                    variant="outlined"
                    margin="normal"
                    size="small"
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    variant="outlined"
                    margin="normal"
                    size="small"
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
                  >
                    Log In
                  </Button>
                  <Box sx={{ textAlign: "center" }}>
                    <IconButton color="primary">
                      <GoogleIcon />
                    </IconButton>
                    <IconButton color="primary">
                      <GitHubIcon />
                    </IconButton>
                  </Box>
                </Card>
              </Grid>

              <Divider orientation="vertical"></Divider>

              <Grid
                sx={{
                  backgroundImage: `url(${loginImage})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  marginLeft: "1rem",
                  backgroundColor: "red",
                }}
                xs={5.9}
              >
                {/* <img
                  style={{ width: "20rem", height: "20rem" }}
                  src={loginImage}
                  alt=""
                  srcset=""
                /> */}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </div>
    </>
  );
}

export default Login;
