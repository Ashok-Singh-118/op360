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
const LogbookMaster = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const isMobile = useMediaQuery("(max-width:600px)");
  const [showCreation, setShowCreation] = useState(false);
  const [allForms, setAllForms] = useState([]);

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
  const viewBodyTemplate = () => (
    <Button
      icon="pi pi-eye"
      className="p-button-rounded p-button-info"
      onClick={() => alert("View Logbook details")}
    />
  );

  // Render the "Action" column with an InputSwitch
  const actionBodyTemplate = (rowData) => {
    const handleToggle = (checked) => {
      // If toggled to true, deactivate other versions of the same formName
      if (checked) {
        setAllForms((prevData) =>
          prevData.map((item) =>
            item.formName === rowData.formName
              ? { ...item, isActiveForm: item.formID === rowData.formID }
              : item
          )
        );
      } else {
        // If toggled to false, simply update the current item
        setAllForms((prevData) =>
          prevData.map((item) =>
            item.formID === rowData.formID
              ? { ...item, isActiveForm: false }
              : item
          )
        );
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
        </Container>
      ) : (
        <div>
          <ConfigureLogbook
          //   assetGroupId={assetGroupId} // Pass asset group ID to AssetCreation
          //   assetGroupName={assetGroupName} // Pass asset group name to AssetCreation
          //   allAssetGroups={groups} // Pass all asset groups to AssetCreation
          />
        </div>
      )}
    </>
  );
};

export default LogbookMaster;
