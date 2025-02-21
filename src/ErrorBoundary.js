import React, { Component } from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { withNavigation } from "./withNavigation";  // Import the HOC
import AutorenewIcon from '@mui/icons-material/Autorenew';
import ReplyAllIcon from '@mui/icons-material/ReplyAll';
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

    handleGoHome = () => {
        this.setState({ hasError: false });
        this.props.navigate(-1);  // Navigate Back
        sessionStorage.removeItem("pathName");
      sessionStorage.removeItem("lastState");
        setTimeout(() => {
            window.location.reload();
        }, 10);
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
                        padding: "32px",
                        maxWidth: "420px",
                        textAlign: "center",
                        borderRadius: "16px",
                        backgroundColor: "white",
                    }}
                >
                    <ErrorOutlineIcon color="error" sx={{ fontSize: 70, mb: 2 }} />
                    
                    <Typography variant="h5" color="error" sx={{ fontWeight: "bold", mb: 1 }}>
                        Oops! Something went wrong.
                    </Typography>
                    
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                        We encountered an error. Please refresh the page or return to the homepage.
                    </Typography>
                    
                    <Box display="flex" flexDirection="column" gap={2}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={this.handleReload}
                            sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontWeight: "bold",
                                py: 1.2
                            }}
                            startIcon={<AutorenewIcon />}
                        >
                             Refresh Page
                        </Button>
                        
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={this.handleGoHome}
                            startIcon={<ReplyAllIcon />}
                            sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                fontWeight: "bold",
                                py: 1.2
                            }}
                        >
                             Go Back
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
