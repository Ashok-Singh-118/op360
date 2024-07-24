import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
// import "primereact/resources/themes/saga-blue/theme.css";
// import "primereact/resources/primereact.min.css";
// import "primeicons/primeicons.css";
import { Container, Fab } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Card, Chip } from "@mui/material";
import AssetCreation from "./AssetCreation";
import { Button } from "primereact/button";
import React, { useEffect, useState } from "react";
import {
  deleteAnAssetGroup,
  getAssetGroupsList,
} from "../Logbook Asset/LogbookAssetApi";
import CustomDialog from "../components/shared/dialog/dialog.component";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";

import "./assetStyle.css";

const AssetMasterTest = () => {
  const [snackbarText, setSnackbarText] = useState("Data saved !");
  const [snackbarSeverity, setsnackbarSeverity] = useState("success");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [showCreation, setShowCreation] = useState(false);
  const [assetGroupId, setAssetGroupId] = useState("");
  const [delOpen, setDelOpen] = useState(false);
  // const [groups, setGroups] = useState([
  //   {
  //     groupName: "Green Plant",
  //     groupId: "M08042024111547086",
  //     createdBy: "info@greenwave.co.in",
  //     createdOn: "2024-07-03 14:49:46.877",
  //   },
  //   {
  //     groupName: "Greenwave",
  //     groupId: "M20240628083051005",
  //     createdBy: "info@greenwave.co.in",
  //     createdOn: "2024-06-28 15:08:14.053",
  //   },
  //   {
  //     groupName: "Dream Plant",
  //     groupId: "M20240703091815404",
  //     createdBy: "info@greenwave.co.in",
  //     createdOn: "2024-07-03 15:46:39.25",
  //   },
  //   {
  //     groupName: "Hello",
  //     groupId: "M20240703111103693",
  //     createdBy: "info@greenwave.co.in",
  //     createdOn: "2024-07-03 16:44:39.487",
  //   },
  // ]);

  const [groups, setGroups] = useState([]);

  const [globalFilter, setGlobalFilter] = useState(null);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [dialogVisible, setDialogVisible] = useState(false);

  useEffect(() => {
    console.log("UseEffect Called");
    async function fetchAssetAllGroups() {
      let data = await getAssetGroupsList();
      setGroups(data);
      console.log("Asset Group data : ", data);
    }
    fetchAssetAllGroups();
  }, []);

  const renderHeader = () => {
    return (
      <div className="table-header">
        <h5 className="mx-0 my-1">Manage Groups</h5>
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            type="search"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Keyword Search"
          />
        </span>
      </div>
    );
  };

  const deleteGroup = async () => {
    const success = await deleteAnAssetGroup(assetGroupId);
    console.log("delete status ", success);
    if (success?.status === 200) {
      setsnackbarSeverity();
      setSnackbarText("Asset Deleted Successfully");
      setSnackbarOpen(true);

      setDelOpen(false);
      setGroups(groups.filter((group) => group.groupId !== assetGroupId));
    } else {
      setsnackbarSeverity("error");
      setSnackbarText("Failed To Delete");

      setSnackbarOpen(true);
    }
  };

  const groupIdTemplate = (rowData) => {
    return (
      <Chip
        style={{ cursor: "pointer" }}
        variant="outlined"
        color="info"
        onClick={() => {
          console.log("Suraj ", rowData.groupId);
          setAssetGroupId(rowData.groupId);
          setShowCreation(true);
        }}
        label={rowData.groupId}
      />
    );
  };
  const actionTemplate = (rowData) => {
    return (
      <Button
        icon="pi pi-trash"
        className="p-button-danger"
        onClick={() => {
          console.log("Suraj ", rowData.groupId);
          setAssetGroupId(rowData.groupId);
          setDelOpen(true);
        }}
      />
      // <Button
      //   label="Delete"
      //   icon="pi pi-times"
      //   className="p-button-danger"
      //   // onClick={() => deleteGroup(rowData.groupId)}
      // />
    );
  };

  const header = renderHeader();

  return (
    <>
      {!showCreation ? (
        <Container maxWidth="lg">
          <div>
            <DataTable
              removableSort
              // tableStyle={{ minWidth: "50rem" }}
              value={groups}
              header={header}
              globalFilter={globalFilter}
            >
              <Column
                field="groupName"
                header="Group Name"
                sortable
                // style={{ width: "25%" }}
              />
              <Column
                field="groupId"
                header="Group ID"
                body={groupIdTemplate}
                sortable
                // style={{ width: "25%" }}
              />
              <Column
                field="createdBy"
                header="Created By"
                sortable
                //style={{ width: "25%" }}
              />
              <Column
                field="createdOn"
                header="Created On"
                sortable
                //style={{ width: "25%" }}
              />
              <Column field="Action" header="Action" body={actionTemplate} />
            </DataTable>

            <Dialog
              header="Group ID"
              visible={dialogVisible}
              style={{ width: "50vw" }}
              modal
              onHide={() => setDialogVisible(false)}
            >
              <p>{selectedGroupId}</p>
            </Dialog>
            <Fab
              color="primary"
              aria-label="add"
              //className="fab-animation"
              style={{
                position: "fixed",
                bottom: 16,
                right: 16,
                animation: "fadeIn 0.5s ease-in-out",
              }}
              onClick={() => {
                //console.log("Suraj ", rowData.groupId);
                setAssetGroupId(null);
                setShowCreation(true);
              }}
            >
              <AddIcon />
            </Fab>

            <CustomDialog
              open={delOpen}
              setOpen={setDelOpen}
              proceedButtonText={"YES"}
              proceedButtonClick={deleteGroup}
              cancelButtonText={"NO"}
            ></CustomDialog>

            <SnackbarComponent
              openPopup={snackbarOpen}
              setOpenPopup={setSnackbarOpen}
              dialogMessage={snackbarText}
              snackbarSeverity={snackbarSeverity}
            ></SnackbarComponent>
          </div>
        </Container>
      ) : (
        <div>
          <AssetCreation assetGroupId={assetGroupId}></AssetCreation>
        </div>
      )}
    </>
  );
};

export default AssetMasterTest;
