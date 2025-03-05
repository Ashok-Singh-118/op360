import React, { useEffect, useState } from "react"; // Importing React library and hooks for managing component lifecycle and state.
import { Dropdown } from "primereact/dropdown"; // Importing Dropdown component from PrimeReact for selecting options from a list.
import { Checkbox } from "primereact/checkbox"; // Importing Checkbox component from PrimeReact for creating checkable items.
import { Column } from "primereact/column"; // Importing Column component from PrimeReact for defining columns in a DataTable.
import { DataTable } from "primereact/datatable"; // Importing DataTable component from PrimeReact for displaying tabular data.
import { Button } from "primereact/button"; // Importing Button component from PrimeReact for creating buttons.
import { Dialog } from "primereact/dialog"; // Importing Dialog component from PrimeReact for creating modal dialogs.
import { Avatar } from "primereact/avatar"; // Importing Avatar component from PrimeReact for displaying user profile images.
import { InputText } from "primereact/inputtext"; // Importing InputText component from PrimeReact for text input fields.
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Chip,
  Container,
  Divider,
  IconButton,
  Slide,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material"; // Importing various components from Material-UI for UI elements like alerts, containers, and tooltips.
import {
  getActiveFormInfoApi,
  getEditableFormInfoApi,
  getUserWiseReportApi,
  getUserWiseReportInfoApi,
  saveLogbookConfigApi,
  updateSharedUserApi,
} from "./LogbookReportsApi"; // Importing API functions for fetching and updating logbook-related data.
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService"; // Importing helper functions for handling authentication tokens.
import { ProgressBar } from "primereact/progressbar"; // Importing ProgressBar component from PrimeReact for displaying progress indicators.
import { fetchAllUsers } from "../UserModuleUpdated/UsermoduleApi"; // Importing API function for fetching a list of all users.
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import HomeIcon from "@mui/icons-material/Home";
import { FloatLabel } from "primereact/floatlabel";
// This page helps user to create a coutomized repport using or selecting specific cells of a logbook and also shows tables of reports which the user created erlier.

// This is the main part of our app where we configure reports.
export default function ReportConfigurator() {
  // We get the creator's ID from session storage and decrypt it to use later.
  const creator = decryptTokenId(
    localStorage.getItem(process.env.REACT_APP_USERID)
  );

  // Here we set up different pieces of information that we will use in our app.
  const [selectedLogbookInfo, setSelectedLogbookInfo] = useState(null); // Information about the selected logbook
  const [selectedCells, setSelectedCells] = useState([]); // Cells that are selected for the report
  const [form, setForm] = useState(); // The form used for the report
  const [cellData, setCellData] = useState([]); // Data for the cells in the report
  const [dialogVisible, setDialogVisible] = useState(false); // To show or hide a dialog box
  const [selectedUsers, setSelectedUsers] = useState([]); // Users selected to share the report with
  const [user, setUser] = useState([]); // List of users
  const [availableReport, setAvailableReport] = useState([]); // Reports available to select
  const [loader, setLoader] = useState(); // Loader to show when data is being fetched
  const [showReportConfig, setShowReportConfig] = useState(false); // To show the report configuration
  const [showReportConfigWithData, setShowReportConfigWithData] =
    useState(false); // To show report config with data
  const [editedReportAliasIds, setEditedReportAliasIds] = useState([]); // IDs for edited report aliases
  const [reportName, setReportName] = useState(""); // Name of the report
  const [
    selectedAvailableReportSharedUser,
    setSelectedAvailableReportSharedUser,
  ] = useState([]); // Users selected to share the available report
  const [reportConfig, setReportConfig] = useState({
    // Configuration settings for the report
    formId: 0, // ID for the form
    reportName: "", // Name of the report
    formName: "", // Name of the form
    versionNumber: 0, // Version of the report
    creator: "", // Who created the report
    sharedUser: "", // Users with whom the report is shared
    cellId: "", // ID for the cell
    reportAliasId: "", // Alias ID for the report
    formAliasId: "", // Alias ID for the form
  });
  const [reportData, setReportData] = useState({
    // Data for the report
    cellId: "", // ID for the cell
    reportAliasId: "", // Alias ID for the report
    formAliasId: "", // Alias ID for the form
    fieldType: "", // Type of field
  });
  const [errorOpen, setErrorOpen] = useState(false); // To control error messages
  const [snackbarText, setSnackbarText] = useState(""); // Text for snackbar messages
  const [snackbarSeverity, setsnackbarSeverity] = useState(""); // Severity level of snackbar messages
  const [columnLoading, setColumnLoading] = useState(false); // To show loading state for columns
  const [hasEmptyFields, setHasEmptyFields] = useState(false); // To check for empty fields
  const [hasDuplicatePresent, setHasDuplicatePresent] = useState(false);
  const [
    inputDuplicateAndEmptyFieldErrors,
    setInputDuplicateAndEmptyFieldErrors,
  ] = useState([]); // To store any input errors

  const resetAllStates = () => {
    // This function resets all the information back to its starting state.
    setSelectedLogbookInfo(null); // Reset logbook info to nothing.
    setSelectedCells([]); // Reset selected cells to an empty list.
    setCellData([]); // Reset cell data to an empty list.
    setDialogVisible(false); // Hide the dialog box.
    setSelectedUsers([]); // Reset selected users to an empty list.
    setShowReportConfig(false); // Hide the report configuration.
    setShowReportConfigWithData(false); // Hide report config with data.
    setEditedReportAliasIds({}); // Reset edited report aliases to nothing.
    setReportName(""); // Reset the report name to empty.
    setSelectedAvailableReportSharedUser([]); // Reset selected shared users to empty.
    // Reset report configuration to its initial state.
    setReportConfig({
      formId: 0,
      reportName: "",
      formName: "",
      versionNumber: 0,
      creator: "",
      sharedUser: "",
      cellId: "",
      reportAliasId: "",
      formAliasId: "",
    });
    // Reset report data to its initial state.
    setReportData({
      cellId: "",
      reportAliasId: "",
      formAliasId: "",
      fieldType: "",
    });
  };

  const handleClose = (event, reason) => {
    // This function hides the (Snackbar) error message when we click on it.
    if (reason === "clickaway") {
      // If we clicked away, do nothing.
      return;
    }
    setErrorOpen(false); // Otherwise, hide the (Snackbar) error message.
  };

  const handleClick = () => {
    // This function shows the error message.
    setErrorOpen(true); // Set the error message to open.
  };

  useEffect(() => {
    extendTokenExpiration(); // This keeps our session alive.
    fetchData(); // Call the fetchData function to set the form info.
    fetchUser(); // Get the list of users.
    fetchUserWiseReport(); // Get reports based on the user.
  }, []); // This runs once when the component loads.

  // fetchData function to set the form info.
  const fetchData = async () => {
    const data = await getActiveFormInfoApi(); // Get information about the active form.
    if (data) {
      // If we got data,

      setForm(data); // Store the data in the form state.
    } else {
      setForm(); // If no data, reset the form.
    }
  };

  useEffect(() => {
    // This runs when we change the users we want to share the report with.
    if (
      selectedAvailableReportSharedUser &&
      selectedAvailableReportSharedUser.length > 0
    ) {
      setSelectedUsers(
        selectedAvailableReportSharedUser.map((user) => ({ userID: user })) // Make an array of user objects.
      );
    }
  }, [selectedAvailableReportSharedUser]); // Runs whenever selectedAvailableReportSharedUser changes.

  useEffect(() => {
    // This runs when we select a logbook.
    if (selectedLogbookInfo) {
      setColumnLoading(true); // Show loading animation.

      // fetchCellData function is to set the celldata by calling getEditableFormInfoApi.
      const fetchCellData = async () => {
        //     const data = await getEditableFormInfoApi(selectedLogbookInfo); // Get data for the selected logbook.
        //     setCellData(data); // Store the cell data we got.
        //     setColumnLoading(false); // Hide loading animation.
        //   };
        //   fetchCellData(); // Call the fetchCellData function.
        // } else {
        //   setCellData([]); // If no logbook is selected, reset cell data to empty.
        // }
        try {
          const data = await getEditableFormInfoApi(selectedLogbookInfo); // Get data for the selected logbook.
          // Check if data is undefined or empty
          if (!data || data.length === 0) {
            setsnackbarSeverity("error");
            setSnackbarText("No data found for the selected logbook.");
            setErrorOpen(true); // Show Snackbar
            setShowReportConfig(false);
            setShowReportConfigWithData(false);
          } else {
            setCellData(data); // Store the cell data we got.
          }
        } catch (error) {
          console.error("Error fetching cell data:", error);
          setsnackbarSeverity("error");
          setSnackbarText("Failed to load data for the selected logbook.");
          setErrorOpen(true); // Show Snackbar
          setShowReportConfig(false);
          setShowReportConfigWithData(false);
        } finally {
          setColumnLoading(false); // Hide loading animation.
        }
      };

      fetchCellData(); // Call the fetchCellData function.
    } else {
      setCellData([]); // If no logbook is selected, reset cell data to empty.
    }
  }, [selectedLogbookInfo]); // Runs whenever selectedLogbookInfo changes.

  const saveLogbookConfig = async () => {
    // This function saves the configuration for the logbook.
    // Check if report name is empty.
    if (!reportName || reportName.trim() === "") {
      handleClick(); // Show error message.
      setSnackbarText(`ReportName Cells must be selected !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if report data is selected.
    if (!reportData) {
      handleClick(); // Show error message.
      setSnackbarText(`ReportData must be selected !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if users are selected to share the report.
    if (!selectedUsers) {
      handleClick(); // Show error message.
      setSnackbarText(`Users must be selected !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if any cells are selected.
    if (selectedCells.length === 0) {
      handleClick(); // Show error message.
      setSnackbarText(`Cells must be selected !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if report configuration is filled.
    if (!reportConfig) {
      handleClick(); // Show error message.
      setSnackbarText(`ReportConfig must be filled !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if there are empty fields in the report.
    if (hasEmptyFields) {
      handleClick(); // Show error message.
      setSnackbarText(`All Report AliasId fields must be filled !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Check if there are duplicate column names in the report.
    if (hasDuplicatePresent) {
      handleClick(); // Show error message.
      setSnackbarText(`Duplicate values are not allowed !`); // Set the error message text.
      setsnackbarSeverity("error"); // Set severity to error.
      return; // Stop the function here.
    }

    // Prepare a list of users to share the report with.
    let sharedUserListString = "";
    if (Array.isArray(selectedUsers)) {
      // If selectedUsers is a list of users,
      const emailSet = new Set(); // Create a set to store unique emails
      emailSet.add(creator); // Add the creator's email
      selectedUsers.forEach((user) => {
        emailSet.add(user.userID); // Add selected users' emails
      });
      sharedUserListString = Array.from(emailSet).join(","); // Join emails into a single string
    } else if (
      selectedUsers &&
      typeof selectedUsers === "object" &&
      selectedUsers.userID
    ) {
      // If selectedUsers is a single user object,
      sharedUserListString = selectedUsers.userID + "," + creator; // Get the user ID by adding the creator email with user ID.
    } else {
      sharedUserListString = creator; // If none of the condition are meeting, then get the creator's email only.
    }

    // Check if there are any users in the sharedUserListString.
    if (!sharedUserListString) {
      handleClick(); // Show an error message.
      setSnackbarText(`Selected users must be filled`); // Tell the user they need to select users.
      setsnackbarSeverity("error"); // Set the message to show it’s an error.
      return; // Stop the function here because we need selected users.
    }

    // If everything is okay, we prepare to save the report.
    setReportConfig({ ...reportConfig, sharedUser: sharedUserListString }); // Add the users to the report configuration.

    // Log the important information to the console for checking.

    // Now we call an API to save the report with all its details.
    const data = await saveLogbookConfigApi(
      reportName.trim().replace(/\s+/g, " "), // Clean up the report name by removing extra spaces.
      reportConfig, // Pass in the report configuration.
      reportData, // Pass in the report data.
      creator, // Pass in who created the report.
      sharedUserListString // Pass in the list of shared users.
    );

    // Check the response from the API.

    if (!data || data.length === 0) {
      setsnackbarSeverity("error");
      setSnackbarText("Error ! Report configuration cannot be saved.");
      setErrorOpen(true); // Show Snackbar
      return;
    } else {
      if (data.status === 200) {
        // If the save was successful,
        handleClick(); // Show a success message.
        setSnackbarText(`${data.data}`); // Show the success message text.
        setsnackbarSeverity("success"); // Set the message to show it’s a success.
        setShowReportConfig(true); // Show the report configuration screen.
        fetchUserWiseReport(); // Get the reports for the user.
        await resetAllStates(); // Reset everything to start fresh.
      } else {
        // If there was an error saving,
        handleClick(); // Show an error message.
        setSnackbarText(`${data.data}`); // Show the error message text.
        setsnackbarSeverity("error"); // Set the message to show it’s an error.
      }
    }
  };

  // Function to get initials from an email address
  const getInitials = (email) => {
    if (!email) {
      // Check if email is not provided
      return "NA"; // Return 'NA' if no email
    }
    const namePart = email?.split("@")[0]; // Get the part of email before '@'
    const nameParts = namePart?.split("."); // Split the name part by '.'
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase()) // Get the first character of each part and convert to uppercase
      .join(""); // Join the initials together
    return initials; // Return the initials
  };

  // Function to update the users who can see the report
  const updateSharedUsers = async (reportName, sharedUsers) => {
    // Log the report name and the list of shared users for debugging.

    // Call the API to update the list of users who can see the report.
    const data = await updateSharedUserApi(reportName, sharedUsers);

    // Log the response from the API.

    // Refresh the user-wise report to get the latest information.
    fetchUserWiseReport();

    // If we are showing the report configuration with data,
    if (showReportConfigWithData) {
      // Reset all states to clear previous data.
      await resetAllStates();

      // Check if the update was successful.
      if (data.status === 200) {
        // If successful, show a success message.
        handleClick();
        setSnackbarText(`${data.data}`); // Display the success message text.
        setsnackbarSeverity("success"); // Set the message to show it’s a success.
        return; // End the function here.
      } else {
        // If there was an error, show an error message.
        handleClick();
        setSnackbarText(`${data.data}`); // Display the error message text.
        setsnackbarSeverity("error"); // Set the message to show it’s an error.
        return; // End the function here.
      }
    }
  };

  // Function to fetch all users from the database
  const fetchUser = async () => {
    // Call the API to get all users.
    const data = await fetchAllUsers();

    // Filter out the users who are active.
    const activeUsers = data.filter((user) => user.active === true);

    // Remove the creator from the list of active users.
    const activeUsersWithoutCreator = activeUsers.filter(
      (user) => user.userID !== creator
    );

    // Log the active users without the creator.

    // Set the list of users (excluding the creator) to the state.
    setUser(activeUsersWithoutCreator);
  };

  // Function to fetch reports specific to the creator
  const fetchUserWiseReport = async () => {
    setLoader(true); // Show a loading indicator.

    // Check if the creator is defined.
    if (creator) {
      // Call the API to get the reports for the creator.
      const data = await getUserWiseReportApi(creator);

      // Set the fetched reports to the state.
      setAvailableReport(data);
    } else {
      // If there's no creator, set the available reports to an empty array.
      setAvailableReport([]);
    }

    setLoader(false); // Hide the loading indicator.
  };

  // Function to fetch detailed information about a specific report
  const fetchUserWiseReportInfo = async (reportName) => {
    try {
      // Call the API to get information about the selected report.
      const data = await getUserWiseReportInfoApi(reportName);

      if (!data && data.length > 0) {
        setsnackbarSeverity("error");
        setSnackbarText("No data found for the specified report.");
        setErrorOpen(true); // Show Snackbar
        return; // Exit the function early if data is undefined
      }

      // Split the shared users string into an array.
      const sharedUsers = data[0]?.sharedUser.split(",");

      // Set the selected shared users to the state.
      setSelectedAvailableReportSharedUser(data[0]?.sharedUser.split(","));

      // Prepare an initial list of selected cells based on the report data.
      const initialSelectedCells = data.map((cell) => ({
        cellId: cell.cellId, // Get the cell ID.
        reportAliasId: cell.reportAliasId, // Get the report alias ID.
        aliasId: cell.formAliasId, // Get the form alias ID.
        fieldType: cell.fieldType,
      }));

      // Set the report name to the state.
      setReportName(reportName);

      // Set the initial selected cells to the state.
      setSelectedCells([
        {
          cellId: "timestamp", // Adding timestamp object
          reportAliasId: "Timestamp",
          aliasId: "timestamp",
          fieldType: "timeStamp",
        },
        ...initialSelectedCells,
      ]);
    } catch (error) {
      console.error("Error fetching report info: ", error); // Log the error

      // Show the snackbar with error information
      setSnackbarText("Failed to fetch report information."); // Set error message
      setsnackbarSeverity("error"); // Set severity as 'error'
      setErrorOpen(true); // Open the snackbar
    }
  };

  // Main component that renders the report configuration and data table
  return (
    <>
      {/* Create a container for the content with a maximum width of large */}
      <Container maxWidth="lg" sx={{ padding: "0" }}>
        {/* Create a box to hold the report section with a border */}
        <Box sx={{ padding: "0", boxShadow: 1 }}>
          {/* Show the report table only if report configuration is not visible */}
          {!showReportConfig && (
            <div style={{ border: " 1px solid #e5e7eb" }}>
              {/* Display the available reports in a table format */}
              <DataTable
                value={availableReport} // This is the data that will be shown in the table
                header={
                  <div style={{ padding: "0.5rem 0" }}>Available Reports</div> // Table header
                }
                dataKey="id" // The unique identifier for each report
                tableStyle={{ fontSize: "0.8rem" }} // Style the table font size
                className="UserInfoTableStyle HeaderColor" // Add custom styles from a CSS file
                stripedRows
                emptyMessage={
                  loader ? ( // Show a loading message if data is being fetched
                    <ProgressBar
                      mode="indeterminate" // Progress bar that shows loading
                      style={{ height: "6px" }}
                    ></ProgressBar>
                  ) : (
                    "No Data Available" // Message when there is no data
                  )
                }
                footer={
                  <Chip
                    icon={<InfoOutlinedIcon />}
                    size="small"
                    //color="secondary"
                    sx={{ opacity: "0.9" }}
                    label="Click the Report Name to View Details"
                  />
                }
              >
                {/* Define the columns of the table */}
                <Column
                  field="reportName" // This column shows the report name
                  header="Report Name" // Header text for this column
                  body={(
                    rowData // Customize how to display each row in this column
                  ) => (
                    <Chip
                      color="info" // Color of the chip
                      variant="outlined" // Style of the chip
                      style={{ cursor: "pointer" }} // Change the cursor to pointer when hovering
                      onClick={() => {
                        // When the chip is clicked, fetch the report info and update the configuration
                        fetchUserWiseReportInfo(rowData.reportName);
                        setShowReportConfig(true); // Show the report configuration
                        setShowReportConfigWithData(true); // Show report configuration with data
                        setSelectedLogbookInfo({
                          formName: rowData.formName, // Set the selected form name
                          versionNumber: rowData.versionNumber, // Set the version number
                          formID: rowData.formID, // Set the form ID
                        });
                        setReportConfig({
                          // Update the report configuration
                          ...reportConfig,
                          formId: rowData.formID, // Set the form ID
                          formName: rowData.formName, // Set the form name
                          versionNumber: rowData.versionNumber, // Set the version number
                          creator: creator, // Set the creator
                        });
                      }}
                      label={rowData.reportName} // Display the report name as the label
                    />
                  )}
                />
                <Column field="formName" header="Form Name" />
                {/* Column for form name */}
                <Column
                  field="versionNumber"
                  header="Form Version"
                  body={(rowData) => (
                    <Chip
                      //color="" // Color of the chip
                      //variant="outlined" // Style of the chip
                      label={rowData.versionNumber}
                    />
                  )}
                />
                <Column field="creator" header="Creator" />
                {/* Column for form version */}
                <Column
                  field="sharedUser" // This column shows the users who share the report
                  header="Shared User" // Header text for this column
                  body={(rowData) => {
                    // Customize how to display the shared users for each row
                    const names = rowData.sharedUser.split(",").map((email) => {
                      // Split the email addresses and create user names
                      const nameParts = email.split("@")[0].trim().split(".");
                      const initials = nameParts
                        .map((part) => part.charAt(0).toUpperCase()) // Get the initials of the user
                        .join(""); // Join the initials together
                      return {
                        initials,
                        fullName: nameParts
                          .map(
                            (part) =>
                              part.charAt(0).toUpperCase() + part.slice(1) // Capitalize the first letter of each name part
                          )
                          .join(" "), // Join the name parts into a full name
                      };
                    });

                    // Determine if there are more than 2 users
                    const maxVisibleAvatars = 2;
                    const visibleNames = names.slice(0, maxVisibleAvatars); // Show only the first two users
                    const remainingNames = names.slice(maxVisibleAvatars); // Remaining users

                    // Prepare a string with all remaining user names
                    const remainingUserNames = remainingNames
                      .map((name) => name.fullName)
                      .join(", ");

                    return (
                      <div
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        {visibleNames.map((name, index) => (
                          // For each visible name, create an avatar and tooltip
                          <Tooltip
                            title={name.fullName}
                            key={`${index}_tooltip${name.fullName}`}
                          >
                            <div style={{ display: "flex" }}>
                              <Avatar
                                style={{
                                  backgroundColor: "#26a69a", // Background color of the avatar
                                  color: "#ffffff", // Text color in the avatar
                                  marginLeft: "0.3rem", // Space between avatars
                                }}
                                key={`${index}_avatar${name.fullName}`} // Unique key for React
                                label={name.initials} // Show initials in the avatar
                                className={name.initials} // Class name for styling
                                shape="circle" // Shape of the avatar
                                onClick={(e) => {
                                  // Log the full name when the avatar is clicked
                                }}
                              />
                            </div>
                          </Tooltip>
                        ))}

                        {/* If there are remaining users, show their count in an avatar */}
                        {remainingNames.length > 0 && (
                          <Tooltip title={remainingUserNames}>
                            {" "}
                            {/* Show all remaining user names in the tooltip */}
                            <Avatar
                              shape="circle"
                              style={{
                                backgroundColor: "#26a69a", // Background color of the avatar
                                color: "#ffffff", // Text color in the avatar
                                marginLeft: "0.3rem", // Space between avatars
                              }}
                              label={`+${remainingNames.length}`} // Display the count of remaining users
                            />
                          </Tooltip>
                        )}
                      </div>
                    );
                  }}
                />
              </DataTable>
              {/* Button to add a new report */}
              <div style={{ position: "absolute", right: "5%", bottom: "5%" }}>
                <Button
                  icon="pi pi-plus" // Icon for the button
                  rounded // Makes the button rounded
                  severity="info" // Color of the button
                  aria-label="Add" // Accessibility label
                  onClick={() => {
                    // When the button is clicked, show the report configuration
                    setShowReportConfig(true);
                  }}
                />
              </div>
            </div>
          )}
          {/* Check if we should show the report configuration section */}
          {showReportConfig && (
            // Create a container with a maximum width of large
            <Container
              maxWidth="lg"
              sx={{
                padding: "0 !important",
                background: "white",
                boxShadow: 1,
              }}
            >
              <div
                style={{
                  display: "flex", // Arrange items in a flexible layout
                  justifyContent: "space-between", // Evenly space the items
                  alignItems: "center", // Center the items vertically
                  alignContent: "center",
                  //flexDirection: "column", // Stack items vertically
                  padding: "0.5rem 0.5rem", // Add some space inside the box
                  // background:"red"
                }}
              >
                <div
                  style={{
                    display: "flex", // Arrange items in a flexible layout
                    //justifyContent: "space-evenly", // Evenly space the items
                    alignItems: "center", // Center the items vertically
                  }}
                >
                  {/* Home button */}
                  <IconButton
                    aria-label="home"
                    onClick={() => {
                      setShowReportConfig(false); // Hide report configuration
                      fetchUserWiseReport(); // Fetch the user-wise report
                      resetAllStates(); // Reset all states
                    }}
                  >
                    <HomeIcon color="primary" />
                  </IconButton>
                  {/* Title for selecting an active logbook */}
                  <Typography
                    sx={{
                      padding: "0.2rem 0.2rem",
                      fontWeight: "600",
                      fontSize: "0.9rem",
                    }}
                  >
                    Select Active Logbook
                  </Typography>
                  {/* A line that separates sections */}
                </div>
                <div>
                  <div
                    style={{
                      display: "flex", // Arrange items in a flexible layout
                      justifyContent: "space-evenly", // Evenly space the items
                      alignItems: "center", // Center the items vertically
                    }}
                  >
                    {/* If a logbook is selected, display its name and version */}
                    {!showReportConfigWithData && (
                      <Dropdown
                        variant="filled"
                        value={selectedLogbookInfo} // Current selected logbook
                        filter // Allow users to filter options
                        onChange={(e) => {
                          // When the selected logbook changes
                          setSelectedCells([]); // Clear any selected cells
                          setSelectedLogbookInfo(e.value); // Set the new selected logbook
                          setReportConfig({
                            // Update report configuration with selected logbook details
                            ...reportConfig,
                            formId: e.value.formID,
                            formName: e.value.formName,
                            versionNumber: e.value.versionNumber,
                            creator: creator,
                          });
                        }}
                        options={form} // Options to choose from
                        optionLabel="formName" // What to display for each option
                        placeholder="Select Active Logbook" // Placeholder text when no selection is made
                      />
                    )}
                  </div>
                </div>
              </div>
              <Divider />
              <div
                style={{
                  display: "flex", // Arrange items in a flexible layout
                  justifyContent: "space-between", // Evenly space the items
                  alignItems: "center", // Center the items vertically
                  padding: "0.5rem 0.7rem",
                }}
              >
                {selectedLogbookInfo && (
                  <>
                    <Chip // A small box that displays information
                      sx={{ marginRight: "0.7rem" }}
                      //size="medium"

                      label={`Logbook Name: ${selectedLogbookInfo.formName}`} // Show logbook name
                    />
                    <Chip
                      size="medium"
                      label={`Logbook Version: ${selectedLogbookInfo.versionNumber}`} // Show logbook version
                    />
                  </>
                )}
              </div>
              {/* If there's no report configuration data, show a dropdown to select a logbook */}

              <div>
                {/* Section for selecting columns */}
                <Accordion defaultExpanded disableGutters>
                  <AccordionSummary
                    expandIcon={
                      <ArrowDownwardIcon
                        sx={{
                          background: "#7f939c",
                          borderRadius: "50%",
                          padding: "3px",
                          color: "white",
                        }}
                      />
                    }
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                      background: "#DBE0E9",
                      margin: "0 !important",
                      boxShadow: 0,
                    }}
                  >
                    <Typography sx={{ fontWeight: "600" }}>
                      Select Columns
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: 0 }}>
                    {/* Show a loading indicator if data is being loaded */}
                    {columnLoading ? (
                      <ProgressBar
                        mode="indeterminate" // Loading style
                        style={{ height: "6px" }} // Height of the loading bar
                      ></ProgressBar> // Show loading indicator
                    ) : (
                      // If data is loaded, show checkboxes for each cell
                      <div
                        className="grid-container" // Style for grid layout
                        style={{
                          display: "grid", // Use grid layout
                          gridTemplateColumns: "auto auto", // Two columns
                          padding: "0.8rem 1rem", // Add some space inside
                        }}
                      >
                        {/* Create a checkbox for each cell in cellData */}
                        {cellData.map((cell, index) => (
                          <div key={index} style={{ paddingBottom: "10px" }}>
                            {showReportConfigWithData ? ( // If report data is being shown
                              <Checkbox
                                inputId={cell.cellId} // Unique identifier for the checkbox
                                checked={selectedCells.some(
                                  (cel) => cel.cellId === cell.cellId // Check if this cell is selected
                                )}
                                disabled // Make it read-only
                              />
                            ) : (
                              // Otherwise, allow selection
                              <Checkbox
                                inputId={cell.cellId} // Unique identifier for the checkbox
                                checked={selectedCells.includes(cell)} // Check if this cell is selected
                                onChange={(e) => {
                                  // // When the checkbox is changed
                                  // const checkedCells = [
                                  //   // {
                                  //   //   cellId: "timestamp", // Adding timestamp object
                                  //   //   reportAliasId: "Timestamp",
                                  //   //   aliasId: "timestamp",
                                  //   //   fieldType: "timeStamp",
                                  //   // },
                                  //   ...selectedCells,
                                  // ]; // Copy selected cells
                                  // if (e.checked) {
                                  //   checkedCells.push(cell); // Add cell if checked
                                  // } else {
                                  //   const index = checkedCells.indexOf(cell);
                                  //   if (index !== -1) {
                                  //     checkedCells.splice(index, 1); // Remove cell if unchecked
                                  //   }
                                  // }
                                  // let checkedCellsWithTimeStamp = [
                                  //   {
                                  //     cellId: "timestamp", // Adding timestamp object
                                  //     reportAliasId: "Timestamp",
                                  //     aliasId: "timestamp",
                                  //     fieldType: "timeStamp",
                                  //   },
                                  //   ...checkedCells,
                                  // ];

                                  // Timestamp object
                                  const timestampObject = {
                                    cellId: "timestamp", // Adding timestamp object
                                    reportAliasId: "Timestamp",
                                    aliasId: "timestamp",
                                    fieldType: "timeStamp",
                                  };

                                  // Start with the selected cells
                                  let updatedCells = [...selectedCells];

                                  if (e.checked) {
                                    // Add cell to the updated list if checked
                                    updatedCells.push(cell);
                                  } else {
                                    // Remove cell from the updated list if unchecked
                                    updatedCells = updatedCells.filter(
                                      (selectedCell) =>
                                        selectedCell.cellId !== cell.cellId
                                    );
                                  }

                                  // Ensure the timestamp object is only included once
                                  const checkedCellsWithTimeStamp = [
                                    timestampObject,
                                    ...updatedCells.filter(
                                      (selectedCell) =>
                                        selectedCell.cellId !== "timestamp"
                                    ),
                                  ];

                                  // Update selected cells
                                  if (checkedCellsWithTimeStamp.length > 1) {
                                    setSelectedCells(checkedCellsWithTimeStamp); // Update selected cells
                                  } else {
                                    setSelectedCells([]); // Reset selected cells
                                  }

                                  const reportDataList =
                                    checkedCellsWithTimeStamp
                                      .filter(
                                        (cell) => cell.cellId !== "timestamp"
                                      ) // Filter out the timestamp object
                                      .map((cell) => ({
                                        cellId: cell.cellId,
                                        reportAliasId:
                                          editedReportAliasIds[cell.cellId] ||
                                          cell.aliasId, // Use edited alias if available
                                        formAliasId: cell.aliasId,
                                        fieldType: cell.fieldType,
                                      }));
                                  setReportData(reportDataList); // Update the report data state
                                }}
                              />
                            )}
                            <label htmlFor={cell.cellId}>
                              {" "}
                              {/* Label for the checkbox */}
                              {cell.aliasId}, {cell.cellId}{" "}
                              {/* Show cell alias and ID */}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </AccordionDetails>
                </Accordion>
              </div>
              {selectedCells.length > 0 && ( // If there are selected cells
                <>
                  <Accordion defaultExpanded disableGutters>
                    <AccordionSummary
                      expandIcon={
                        <ArrowDownwardIcon
                          sx={{
                            background: "#7f939c",
                            borderRadius: "50%",
                            padding: "3px",
                            color: "white",
                          }}
                        />
                      }
                      aria-controls="panel1-content"
                      id="panel1-header"
                      sx={{
                        background: "#DBE0E9",
                        margin: "0 !important",
                        boxShadow: 0,
                      }}
                    >
                      <Typography sx={{ fontWeight: "600" }}>
                        Selected Cells
                      </Typography>
                    </AccordionSummary>

                    {/* Display selected cells in a table */}
                    <AccordionDetails sx={{ padding: 0 }}>
                      <DataTable
                        value={selectedCells.filter(
                          (selectedCell) => selectedCell.cellId !== "timestamp"
                        )} // Data for the table
                        tableStyle={{ fontSize: "0.8rem" }} // Style for the table
                        className="UserInfoTableStyle" // Custom style class
                      >
                        <Column field="cellId" header="CellId" />{" "}
                        {/* Column for CellId */}
                        <Column field="aliasId" header="Form AliasId" />{" "}
                        {/* Column for Form AliasId */}
                        {showReportConfigWithData ? ( // If report configuration is shown
                          <Column
                            field="reportAliasId"
                            header="Report AliasId"
                          /> // Column for Report AliasId
                        ) : (
                          // Otherwise, allow editing
                          <Column
                            field="reportAliasId"
                            header="Report AliasId"
                            body={(
                              rowData // Custom body rendering for the column
                            ) => (
                              <InputText
                                key={rowData.cellId}
                                // invalid={hasDuplicatePresent}
                                type="text"
                                value={
                                  editedReportAliasIds[rowData.cellId] !==
                                  undefined
                                    ? editedReportAliasIds[rowData.cellId] // Show edited value if available
                                    : `${rowData.aliasId}(${rowData.cellId})` // Otherwise, show alias
                                }
                                onChange={(e) => {
                                  // When the input changes
                                  const newValue = e.target.value; // Get new value
                                  const updatedEditedReportAliasIds = {
                                    ...editedReportAliasIds,
                                    [rowData.cellId]: newValue, // Apply the new value directly
                                  };

                                  const allValues = Object.values(
                                    updatedEditedReportAliasIds
                                  );
                                  const isDuplicate =
                                    allValues.filter((val) => val === newValue)
                                      .length > 1;

                                  setHasDuplicatePresent(isDuplicate);

                                  // Update the state with the new value
                                  setEditedReportAliasIds(
                                    updatedEditedReportAliasIds
                                  );
                                  // setEditedReportAliasIds({
                                  //   // Update edited report alias IDs
                                  //   ...editedReportAliasIds,
                                  //   [rowData.cellId]: newValue, // Set new value for this cell
                                  // });
                                  const reportDataList = selectedCells.map(
                                    (cell) => ({
                                      cellId: cell.cellId,
                                      reportAliasId:
                                        updatedEditedReportAliasIds[
                                          cell.cellId
                                        ] || cell.aliasId,
                                      formAliasId: cell.aliasId,
                                      fieldType: cell.fieldType,
                                    })
                                  );
                                  setReportData(reportDataList); // Update report data

                                  // Check if any fields are empty and update hasEmptyFields
                                  const isAnyFieldEmpty = selectedCells.some(
                                    (cell) => {
                                      if (
                                        !updatedEditedReportAliasIds.hasOwnProperty(
                                          cell.cellId
                                        )
                                      ) {
                                        return false; // Skip cells not in updatedEditedReportAliasIds
                                      }
                                      const value =
                                        updatedEditedReportAliasIds[
                                          cell.cellId
                                        ];
                                      return (
                                        value === "" || value === undefined
                                      );
                                    }
                                  );

                                  setHasEmptyFields(isAnyFieldEmpty); // Update hasEmptyFields state

                                  // const isFieldEmpty = newValue.trim() === "";
                                  // setHasEmptyFields(isFieldEmpty);

                                  //   setInputErrors(
                                  //     (prevErrors) =>
                                  //       prevErrors.filter(
                                  //         (id) => id !== rowData.cellId
                                  //       ) // Remove errors for this cell
                                  //   );
                                  //   console.error("inputErrors : ", inputErrors); // Log input errors
                                  // }}

                                  setInputDuplicateAndEmptyFieldErrors(
                                    (prevErrors) => {
                                      let updatedErrors = prevErrors;
                                      if (isDuplicate || isAnyFieldEmpty) {
                                        updatedErrors = [
                                          ...new Set([
                                            ...prevErrors,
                                            rowData.cellId,
                                          ]),
                                        ];
                                      } else {
                                        updatedErrors = prevErrors.filter(
                                          (id) => id !== rowData.cellId
                                        );
                                      }
                                      return updatedErrors;
                                    }
                                  );
                                }}
                                // tooltip={
                                //   inputDuplicateAndEmptyFieldErrors.includes(
                                //     rowData.cellId
                                //   )
                                //     ? "The field should not be empty"
                                //     : inputDuplicateErrors.includes(
                                //         rowData.cellId
                                //       )
                                //     ? "Alias Name should not be same"
                                //     : ""
                                // }
                                // tooltipOptions={{
                                //   position: "right",
                                //   event: "focus",
                                //   style: {
                                //     fontSize: "0.7rem",
                                //   }, // Adjust size
                                // }}
                                style={{
                                  border:
                                    inputDuplicateAndEmptyFieldErrors.includes(
                                      rowData.cellId
                                    )
                                      ? "1px solid red"
                                      : "1px solid #ccc",
                                  backgroundColor:
                                    inputDuplicateAndEmptyFieldErrors.includes(
                                      rowData.cellId
                                    )
                                      ? "#ffe6e6"
                                      : "white",
                                  width: "100%",
                                  fontSize: "0.8rem",
                                }}
                              />
                            )}
                          />
                        )}
                      </DataTable>
                    </AccordionDetails>
                  </Accordion>
                </>
              )}

              {/* This is a container for our report preview section */}
              <Accordion defaultExpanded disableGutters>
                <AccordionSummary
                  expandIcon={
                    <ArrowDownwardIcon
                      sx={{
                        background: "#7f939c",
                        borderRadius: "50%",
                        padding: "3px",
                        color: "white",
                      }}
                    />
                  }
                  aria-controls="panel1-content"
                  id="panel1-header"
                  sx={{
                    background: "#DBE0E9",
                    margin: "0 !important",
                    boxShadow: 0,
                  }}
                >
                  {/* This shows the title of the section */}
                  <Typography
                    sx={{ fontWeight: "600" }} // Padding and bold text
                  >
                    Report Preview
                  </Typography>
                </AccordionSummary>
                {/* This part lets the user enter the report name */}

                {/* If we have report data to show, display the detailed DataTable */}
                <AccordionDetails sx={{ padding: 0 }}>
                  {showReportConfigWithData ? (
                    <DataTable
                      value={[selectedCells]}
                      tableStyle={{ fontSize: "0.8rem" }}
                      className="UserInfoTableStyle"
                    >
                      {selectedCells.length > 0 &&
                        selectedCells.map((key, index) => (
                          <Column
                            key={index}
                            field={key.aliasId}
                            // header={key.aliasId}
                            header={key.reportAliasId}
                            body={(rowData) => {
                              //
                              //     "rowData.fieldType : ",
                              //     rowData[index].fieldType
                              //   );
                              //
                              //   return rowData[index].fieldType === "timeStamp"
                              //     ? new Date()
                              //         .toISOString()
                              //         .slice(0, 19)
                              //         .replace("T", " ") // Format current datetime as "YYYY-MM-DD HH:MM:SS"
                              //     : rowData[index].fieldType === "DateTime"
                              //     ? "2023-01-01 00:00:00"
                              //     : rowData[index].fieldType === "Date"
                              //     ? "2023-01-01"
                              //     : rowData[index].fieldType === "Text"
                              //     ? "abc xyz"
                              //     : rowData[index].fieldType === "Boolean"
                              //     ? "true"
                              //     : rowData[index].fieldType === "API"
                              //     ? "api"
                              //     : rowData[index].fieldType === "Number"
                              //     ? Math.random()
                              //     : "abc xyz";
                              // }}
                              const renderCellValue = () => {
                                return rowData[index].fieldType === "timeStamp"
                                  ? new Date()
                                      .toISOString()
                                      .slice(0, 19)
                                      .replace("T", " ") // Format current datetime as "YYYY-MM-DD HH:MM:SS"
                                  : rowData[index].fieldType === "DateTime"
                                  ? "2023-01-01 00:00:00"
                                  : rowData[index].fieldType === "Date"
                                  ? "2023-01-01"
                                  : rowData[index].fieldType === "Text"
                                  ? "abc xyz"
                                  : rowData[index].fieldType === "Boolean"
                                  ? "true"
                                  : rowData[index].fieldType === "API"
                                  ? "api"
                                  : rowData[index].fieldType === "Number"
                                  ? Math.random()
                                  : "abc xyz";
                              };

                              // Repeat the body rendering 5 times
                              return (
                                <>
                                  {Array.from({ length: 5 }).map(
                                    (_, repeatIndex) => (
                                      <div key={repeatIndex}>
                                        {renderCellValue(rowData, repeatIndex)}
                                      </div>
                                    )
                                  )}
                                </>
                              );
                            }}
                          />
                        ))}
                    </DataTable>
                  ) : (
                    <DataTable
                      value={[selectedCells]}
                      tableStyle={{ fontSize: "0.8rem" }}
                      className="UserInfoTableStyle"
                    >
                      {selectedCells.length > 0 &&
                        selectedCells.map((key, index) => (
                          <Column
                            key={index}
                            field={key.aliasId}
                            // header={key.aliasId}
                            header={
                              editedReportAliasIds[key.cellId] || key.aliasId
                            }
                            body={(rowData) => {
                              //
                              //     "rowData.fieldType : ",
                              //     rowData[index].fieldType
                              //   );
                              //
                              //   return rowData[index].fieldType === "timeStamp"
                              //     ? new Date()
                              //         .toISOString()
                              //         .slice(0, 19)
                              //         .replace("T", " ") // Format current datetime as "YYYY-MM-DD HH:MM:SS"
                              //     : rowData[index].fieldType === "DateTime"
                              //     ? "2023-01-01 00:00:00"
                              //     : rowData[index].fieldType === "Date"
                              //     ? "2023-01-01"
                              //     : rowData[index].fieldType === "Text"
                              //     ? "abc xyz"
                              //     : rowData[index].fieldType === "Boolean"
                              //     ? "true"
                              //     : rowData[index].fieldType === "API"
                              //     ? "api"
                              //     : rowData[index].fieldType === "Number"
                              //     ? Math.random()
                              //     : "abc xyz";
                              // }}
                              const renderCellValue = () => {
                                return rowData[index].fieldType === "timeStamp"
                                  ? new Date()
                                      .toISOString()
                                      .slice(0, 19)
                                      .replace("T", " ") // Format current datetime as "YYYY-MM-DD HH:MM:SS"
                                  : rowData[index].fieldType === "DateTime"
                                  ? "2023-01-01 00:00:00"
                                  : rowData[index].fieldType === "Date"
                                  ? "2023-01-01"
                                  : rowData[index].fieldType === "Text"
                                  ? "abc xyz"
                                  : rowData[index].fieldType === "Boolean"
                                  ? "true"
                                  : rowData[index].fieldType === "API"
                                  ? "api"
                                  : rowData[index].fieldType === "Number"
                                  ? Math.random()
                                  : "abc xyz";
                              };

                              // Repeat the body rendering 5 times
                              return (
                                <>
                                  {Array.from({ length: 5 }).map(
                                    (_, repeatIndex) => (
                                      <div key={repeatIndex}>
                                        {renderCellValue(rowData, repeatIndex)}
                                      </div>
                                    )
                                  )}
                                </>
                              );
                            }}
                          />
                        ))}
                    </DataTable>
                  )}
                </AccordionDetails>
              </Accordion>
              {/* This dialog box shows user information */}
              <Dialog
                header="User Information" // Title of the dialog
                visible={dialogVisible} // Show or hide the dialog
                // style={{ width: "45vw" }} // Width of the dialog
                maximizable // Allow maximizing the dialog
                modal // Make it modal
                // contentStyle={{ height: "300px" }} // Height of the content inside
                onHide={() => setDialogVisible(false)} // Function to close the dialog
                footer={() => {
                  return (
                    <div style={{ alignItems: "center" }}>
                      <Button
                        label="Ok" // Button label
                        size="small"
                        raised
                        rounded
                        icon="pi pi-check" // Check icon for the button
                        onClick={() => {
                          // When button is clicked, check if any user is selected
                          if (selectedUsers && selectedUsers.length > 0) {
                            setDialogVisible(false); // Close the dialog
                            const emailSet = new Set(); // Create a set to store unique emails
                            emailSet.add(creator); // Add the creator's email
                            selectedUsers.forEach((user) => {
                              emailSet.add(user.userID); // Add selected users' emails
                            });
                            const selectedUserEmails =
                              Array.from(emailSet).join(","); // Join emails into a single string
                            updateSharedUsers(reportName, selectedUserEmails); // Update shared users with the report
                            console.error(
                              "selectedUserEmails : : ===>> ",
                              selectedUserEmails
                            );
                          } else {
                            // If no user is selected, show an alert

                            handleClick(); // Trigger some alert function
                            setSnackbarText("No user selected"); // Set the message for the alert
                            setsnackbarSeverity("error"); // Set the alert type to error
                            updateSharedUsers(reportName, creator); // Update with just the creator
                            setDialogVisible(false); // Close the dialog
                          }
                        }}
                      />
                    </div>
                  );
                }}
              >
                {/* DataTable inside the dialog for selecting users */}
                <DataTable
                  value={user} // Data for users
                  selectionMode={"checkbox"} // Allow checkbox selection
                  selection={selectedUsers} // Keep track of selected users
                  onSelectionChange={(e) => {
                    setSelectedUsers(e.value); // Update selected users
                  }}
                  dataKey="userID" // Key for user identification
                  tableStyle={{ fontSize: "0.8rem" }} // Small font for the table
                  stripedRows
                  className="UserInfoTableStyle HeaderColor" // Custom styles for the table
                  defaultValue={selectedAvailableReportSharedUser} // Default selected users
                  // disabled // Disable user interaction
                >
                  {/* This column is for selecting users with checkboxes */}
                  <Column
                    key="selectionColumn"
                    selectionMode="multiple" // Allow multiple selections
                    headerStyle={{ width: "3rem" }} // Set width for the header
                  ></Column>
                  {/* Column for searching users by name */}
                  <Column
                    filter // Enable filtering
                    filterPlaceholder="Search by name" // Placeholder for the search box
                    style={{ minWidth: "12rem" }} // Minimum width for the column
                    //field="userID" // Field to display
                    body={(rowData) => (
                      <div
                        style={{
                          display: "flex",
                          justifyItems: "start",
                          columnGap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Avatar
                          style={{
                            backgroundColor: "#546e7a", // Avatar background color
                            color: "#ffffff", // Avatar text color
                            width: 30, // Avatar width
                            height: 30, // Avatar height
                            fontSize: "0.7rem", // Avatar font size
                          }}
                          shape="circle" // Making avatar circular
                        >
                          {getInitials(rowData.userID)}{" "}
                          {/*Function to get initials from creatorName */}
                        </Avatar>
                        {rowData.userID}
                      </div>
                    )}
                    header="User ID" // Column header
                  />
                </DataTable>
              </Dialog>

              {/* This section contains buttons for actions */}
              <div
                style={{
                  padding: "0.5rem", // Padding around this section
                  display: "flex", // Arrange items in a row
                  //alignItems: "stretch", // Center and stretch items vertically
                  justifyContent: "space-between", // Space items evenly
                  columnGap: "0.5rem",
                  alignItems: "center",
                  marginTop: "1rem",
                }}
              >
                {/* Share button */}

                {/* Save Report button, only shows if there's no report data */}
                <div
                  style={{
                    padding: "0.5rem", // Padding around this section
                    display: "flex", // Arrange items in a row
                    //alignItems: "stretch", // Center and stretch items vertically
                    //justifyContent: "space-between", // Space items evenly
                    columnGap: "0.5rem",
                  }}
                >
                  <FloatLabel>
                    <InputText
                      className="p-inputtext-sm"
                      id="reportName" // Unique ID for this input
                      disabled={showReportConfigWithData} // Disable if there's existing report data
                      value={reportName} // Current value of the report name
                      // placeholder="Report Name"
                      onChange={(e) => {
                        const newValue = e.target.value; // Get the new value from the input
                        setReportName(newValue); // Update the report name in state
                        setReportConfig({
                          ...reportConfig, // Keep the previous config values
                          reportName: newValue, // Update the report name in the config
                        });
                      }}
                    />
                    <label htmlFor="reportName">Report Name</label>
                  </FloatLabel>
                  <Button
                    id="reportName"
                    label="Share" // Button label
                    aria-label="Share" // Accessibility label
                    size="small" // Small button size
                    // style={{ margin: "0 1rem" }} // Margin for spacing
                    rounded // Round the button edges
                    icon="pi pi-share-alt" // Share icon
                    onClick={() => {
                      setDialogVisible(true); // Show the dialog for sharing
                    }}
                  />
                </div>

                <div>
                  {!showReportConfigWithData && (
                    <div>
                      <Button
                        label="Save Report" // Button label
                        aria-label="Save Report" // Accessibility label
                        size="small" // Small button size
                        severity="success" // Color of the button
                        rounded // Round the button edges
                        icon="pi pi-save" // Send icon
                        onClick={() => {
                          saveLogbookConfig(); // Function to save the report configuration
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </Container>
          )}
          {/* Snackbar for showing error messages */}
          <Snackbar
            open={errorOpen} // Open state of the snackbar
            autoHideDuration={3000} // Time to hide automatically
            onClose={handleClose} // Function to call on close
            TransitionComponent={Slide} // Transition effect
            anchorOrigin={{ vertical: "top", horizontal: "right" }} // Position of the snackbar
          >
            <Alert
              onClose={handleClose} // Function to call on close
              severity={snackbarSeverity} // Type of alert (error, success, etc.)
              variant="filled" // Filled variant of the alert
              sx={{ width: "100%" }} // Full width of the alert
            >
              {snackbarText}
              {/* Message to display */}
            </Alert>
          </Snackbar>
        </Box>
      </Container>
      <br />
    </>
  );
}
