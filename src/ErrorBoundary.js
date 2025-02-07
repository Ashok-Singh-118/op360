import React, { Component } from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";



class ErrorBoundary extends React.Component {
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
                >
                    <Paper
                        elevation={3}
                        sx={{
                            padding: "30px",
                            maxWidth: "400px",
                            textAlign: "center",
                            borderRadius: "12px",
                        }}
                    >
                        <ErrorOutlineIcon color="error" sx={{ fontSize: 60 }} />
                        <Typography variant="h5" color="error" sx={{ fontWeight: "bold", mt: 2 }}>
                            Oops! Something went wrong.
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                            Please try refreshing the page or come back later.
                        </Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={this.handleReload}
                            sx={{ mt: 3, textTransform: "none", borderRadius: "8px" }}
                        >
                            Refresh Page
                        </Button>
                    </Paper>
                </Box>
            );
        }
        return this.props.children;
    }
}


export default ErrorBoundary;
