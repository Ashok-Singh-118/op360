import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Container, Typography, Paper, Box, Tooltip, Fab } from "@mui/material";
import { useMediaQuery } from "@mui/material";
import { InputText } from "primereact/inputtext";
import { InputSwitch } from "primereact/inputswitch";
import { Button } from "primereact/button";
import { getAllFormInfo } from "../Logbook/LogbookApi";
import { SpeedDial } from "primereact/speeddial";

import AddIcon from "@mui/icons-material/Add";
import ConfigureLogbook from "./ConfigureLogbook";
import { updateFormActiveStatus } from "./ConfigureLogbookAPI";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
const LogbookMaster = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const isMobile = useMediaQuery("(max-width:600px)");
  const [showCreation, setShowCreation] = useState(false);
  const [allForms, setAllForms] = useState([]);
  const [tableForm, setTableForm] = useState(null);
  const [snackbarText, setSnackbarText] = useState("Data saved !"); // Text for the snackbar notification
  const [snackbarSeverity, setsnackbarSeverity] = useState("success"); // Severity level for the snackbar (success, error, etc.)
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Boolean to control snackbar visibility

  useEffect(() => {
    getAllForms();
  }, []);

  const getAllForms = async () => {
    const allForms = await getAllFormInfo();
    if (allForms) {
      setAllForms(allForms);
    }
  };

  // Render the "Status" column with colored labels
  const activeStatusBodyTemplate = (rowData) => (
    <span
      style={{
        display: "inline-block",
        padding: "5px 10px",
        borderRadius: "10px",
        color: "white",
        backgroundColor: rowData.isActiveForm ? "#4caf50" : "#f44336",
      }}
    >
      {rowData.isActiveForm ? "Active" : "Inactive"}
    </span>
  );

  // Render the "View" column with an eye icon
  const viewBodyTemplate = (rowData) => (
    <Button
      icon="pi pi-eye"
      className="p-button-rounded p-button-info"
      onClick={() => {
        console.log("Form data : ", rowData);
        setTableForm(rowData);
        setShowCreation(true);
      }}
    />
  );

  // Render the "Action" column with an InputSwitch
  const actionBodyTemplate = (rowData) => {
    const handleToggle = async (checked) => {
      // If toggled to true, deactivate other versions of the same formName

      if (checked) {
        const updateResponse = await updateFormActiveStatus(rowData, checked);
        if (updateResponse?.status === 200) {
          setAllForms((prevData) =>
            prevData.map((item) =>
              item.formName === rowData.formName
                ? { ...item, isActiveForm: item.formID === rowData.formID }
                : item
            )
          );
          setsnackbarSeverity(); // Clear any previous snackbar severity (might need a value)
          setSnackbarText("Status Updated Successfully"); // Set success message for snackbar
          setSnackbarOpen(true);
        } else {
          setsnackbarSeverity("Error"); // Clear any previous snackbar severity (might need a value)
          setSnackbarText("Database Error"); // Set success message for snackbar
          setSnackbarOpen(true);
        }
      } else {
        // If toggled to false, simply update the current item
        console.log("Checked in else : ", checked);
        console.log("Rowdata in else : ", rowData);
        const updateResponse = await updateFormActiveStatus(rowData, checked);
        if (updateResponse?.status === 200) {
          setAllForms((prevData) =>
            prevData.map((item) =>
              item.formID === rowData.formID
                ? { ...item, isActiveForm: false }
                : item
            )
          );
          setsnackbarSeverity(); //reset to default snackbar severity (might need a value)
          setSnackbarText("Status Updated Successfully"); // Set success message for snackbar
          setSnackbarOpen(true);
        } else {
          setsnackbarSeverity("error"); // reset to default snackbar severity (might need a value)
          setSnackbarText("Database Error"); // Set success message for snackbar
          setSnackbarOpen(true);
        }
      }
    };

    return (
      <InputSwitch
        checked={rowData.isActiveForm}
        onChange={(e) => handleToggle(e.value)}
      />
    );
  };

  const header = (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 2,
      }}
    >
      <Typography variant="h6" component="div">
        Manage Logbooks
      </Typography>
      <span className="p-input-icon-left">
        <i className="pi pi-search" />
        <InputText
          type="search"
          className="p-inputtext-sm"
          onInput={(e) => setGlobalFilter(e.target.value)}
          placeholder="Keyword Search"
        />
      </span>
    </Box>
  );

  return (
    <>
      {!showCreation ? (
        <Container maxWidth="lg">
          <Paper elevation={3} sx={{ padding: 2 }}>
            <DataTable
              size="small"
              value={allForms}
              paginator
              rows={10}
              removableSort
              globalFilter={globalFilter}
              header={header}
              responsiveLayout="scroll"
              className="p-datatable-gridlines"
            >
              <Column
                field="formID"
                header="Form ID"
                sortable
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="formName"
                header="Form Name"
                sortable
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="documentId"
                header="Document ID"
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="department"
                header="Department"
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="versionNumber"
                header="Version"
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="isActiveForm"
                header="Status"
                body={activeStatusBodyTemplate}
                sortable
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                field="userId"
                header="Created By"
                headerStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                body={viewBodyTemplate}
                header="View"
                headerStyle={{ textAlign: "center" }}
                bodyStyle={{ textAlign: "center" }}
              ></Column>
              <Column
                body={actionBodyTemplate}
                header="Action"
                headerStyle={{ textAlign: "center" }}
                bodyStyle={{ textAlign: "center" }}
              ></Column>
            </DataTable>
          </Paper>
          <Tooltip title="Add Asset" placement="left">
            {/* Tooltip for the button */}
            <Fab
              color="primary" // Button color
              aria-label="add" // Accessibility label
              style={{
                // Inline styles for positioning
                position: "fixed", // Fixed position on the screen
                bottom: 50, // Distance from the bottom of the viewport
                right: 50, // Distance from the right of the viewport
                animation: "fadeIn 0.5s ease-in-out", // Animation effect for the button
              }}
              onClick={() => {
                // Function to handle button click
                // console.log("Suraj ", rowData.groupId); // (Optional) Log the group ID for debugging
                //   setAssetGroupId(null); // Reset asset group ID for new creation
                setShowCreation(true); // Show the asset creation dialog
              }}
            >
              <AddIcon /> {/* Icon for the add button */}
            </Fab>
          </Tooltip>
          <div>
            <SnackbarComponent
              openPopup={snackbarOpen} // State to control snackbar open/close
              setOpenPopup={setSnackbarOpen} // Function to update snackbar state
              dialogMessage={snackbarText} // Message to display in the snackbar
              snackbarSeverity={snackbarSeverity} // Severity level of the snackbar (e.g., success, error)
            />
          </div>
        </Container>
      ) : (
        <div>
          <ConfigureLogbook tableForm={tableForm} />
        </div>
      )}
    </>
  );
};

export default LogbookMaster;
