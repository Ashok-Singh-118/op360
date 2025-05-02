import React, { Component } from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { withNavigation } from "./withNavigation";  // Import the HOC
import AutorenewIcon from '@mui/icons-material/Autorenew';
import ReplyAllIcon from '@mui/icons-material/ReplyAll';
import LoginIcon from '@mui/icons-material/Login';
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Error caught by Error Boundary:", error, errorInfo);
    }

    handleReload = () => {
        this.setState({ hasError: false });
        window.location.reload();
        sessionStorage.removeItem("pathName");
      sessionStorage.removeItem("lastState");
        
    };

    handleGoBack = () => {
        this.setState({ hasError: false });
        this.props.navigate(-1);  // Navigate Back
        sessionStorage.removeItem("pathName");
      sessionStorage.removeItem("lastState");
        // setTimeout(() => {
        //     window.location.reload();
        // }, 5);
    };

    handleGoHome = () => {
        this.setState({ hasError: false });
        this.props.navigate("/");  // Navigate Back
        sessionStorage.removeItem("pathName");
      sessionStorage.removeItem("lastState");
    };

    render() {
        if (this.state.hasError) {
            return (
                <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="100vh"
                bgcolor="#f8f9fa"
                px={2}
            >
                <Paper
                    elevation={4}
                    sx={{
                        padding: "24px",
                        maxWidth: "380px",
                        textAlign: "center",
                        borderRadius: "12px",
                        backgroundColor: "white",
                    }}
                >
                    <ErrorOutlineIcon color="error" sx={{ fontSize: 50, mb: 1.5 }} />
                    
                    <Typography variant="h6" color="error" sx={{ fontWeight: "bold", mb: 1 }}>
                        Oops! Something went wrong.
                    </Typography>
                    
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        We encountered an error. Please refresh the page or return to the homepage.
                    </Typography>
                    
                    <Box display="flex" flexDirection="column" gap={1.5}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={this.handleReload}
                            sx={{
                                textTransform: "none",
                                borderRadius: "6px",
                                fontSize: "0.875rem",
                                fontWeight: "bold",
                                py: 1
                            }}
                            startIcon={<AutorenewIcon fontSize="small" />}
                        >
                             Refresh Page
                        </Button>
                        
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={this.handleGoBack}
                            startIcon={<ReplyAllIcon fontSize="small" />}
                            sx={{
                                textTransform: "none",
                                borderRadius: "6px",
                                fontSize: "0.875rem",
                                fontWeight: "bold",
                                py: 1
                            }}
                        >
                             Go Back
                        </Button>
            
                        <Button
                            variant="contained"
                            color="error"
                            onClick={this.handleGoHome}
                            startIcon={<LoginIcon fontSize="small" />}
                            sx={{
                                textTransform: "none",
                                borderRadius: "6px",
                                fontSize: "0.875rem",
                                fontWeight: "bold",
                                py: 1
                            }}
                        >
                            Back to Login
                        </Button>
                    </Box>
                </Paper>
            </Box>
            
            
            
            );
        }
        return this.props.children;
    }
}

export default withNavigation(ErrorBoundary);
