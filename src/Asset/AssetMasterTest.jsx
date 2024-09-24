import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
// import "primereact/resources/themes/saga-blue/theme.css";
// import "primereact/resources/primereact.min.css";
// import "primeicons/primeicons.css";
import { Badge, Container, Fab, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Card, Chip } from "@mui/material";
import AssetCreation from "./AssetCreation";
import { Button } from "primereact/button";
import React, { useEffect, useState } from "react";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  CheckAssetGroupExists,
  deleteAnAssetGroup,
  getAssetGroupsList,
} from "../Logbook Asset/LogbookAssetApi";
import CustomDialog from "../components/shared/dialog/dialog.component";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import { fetchAllotedPagesByUserId } from "../CommonAPI";
import { useLocation, useNavigate } from "react-router-dom";

import "./assetStyle.css";
import { ProgressBar } from "primereact/progressbar";

const AssetMasterTest = () => {
  const [snackbarText, setSnackbarText] = useState("Data saved !");
  const [snackbarSeverity, setsnackbarSeverity] = useState("success");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [showCreation, setShowCreation] = useState(false);
  const [assetGroupId, setAssetGroupId] = useState("");
  const [assetGroupName, setAssetGroupName] = useState("");
  const [delOpen, setDelOpen] = useState(false);
  const currentPathName = useLocation().pathname;
  const navigate = useNavigate();
  const [isAssetAssociatedWithTask, setIsAssetAssociatedWithTask] =
    useState(false);
  const [groups, setGroups] = useState([]);
  const [loader, setLoader] = useState();
  const [globalFilter, setGlobalFilter] = useState(null);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  useEffect(() => {
    console.log("UseEffect Called");
    async function fetchAssetAllGroups() {
      setLoader(true);
      let data = await getAssetGroupsList();
      setGroups(data);
      setLoader(false);
      console.log("Asset Group data : ", data);
    }
    fetchAssetAllGroups();
    fetchAllotedPages();
  }, []);

  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages?.includes(currentPathName)) navigate("/restricted");
  };

  const renderHeader = () => {
    return (
      <div
        className="table-header"
        style={{
          display:isMobile?"grid":"flex",
          justifyContent: "space-between",
          alignItems: "center",
          margin: "0rem 0.8rem",
        }}
      >
        <h4 className="mx-0 my-1">Manage Asset Groups</h4>
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            type="search"
            className="p-inputtext-sm"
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
          // console.log("Suraj ", rowData.groupId);
          setAssetGroupId(rowData.groupId);
          setAssetGroupName(rowData.groupName);
          setShowCreation(true);
        }}
        label={rowData.groupId}
      />
    );
  };

  const ActionButton = ({ rowData }) => {
    // console.log("rowData?.groupName : ::: ", rowData);
    const [isAssetAssociated, setIsAssetAssociated] = useState(true);

    useEffect(() => {
      const fetchData = async () => {
        // console.log("rowData?.groupName ->  ", rowData?.groupName);
        const result = await CheckAssetGroupExists(rowData?.groupName);
        // console.log("setIsAssetAssociated ", result);
        setIsAssetAssociated(result);
      };

      fetchData();
    }, [rowData?.groupName]);

    if (isAssetAssociated === null) {
      return null; // While loading, return nothing or a loader if you prefer
    }

    return !isAssetAssociated ? (
      <Tooltip title="Delete Asset">
        <Button
          icon="pi pi-trash"
          className="p-button-danger disabledFocus"
          rounded
          text
          raised
          onClick={() => {
            console.log("Suraj ", rowData.groupId);
            setAssetGroupId(rowData.groupId);
            setDelOpen(true);
          }}
        />
      </Tooltip>
    ) : (
      <Tooltip title="The Asset Is Already Associated With The Task">
        <Badge badgeContent=" " variant={<></>}>
          <Button
            icon="pi pi-trash"
            className="p-button-secondary disabledFocus"
            rounded
            text
            raised
            disabled={true}
            // onClick={() => {
            //   setAssetGroupId(rowData.groupId);
            //   setAssetGroupName(rowData.groupName);
            //   setShowCreation(true);
            // }}
          />
        </Badge>
      </Tooltip>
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
              stripedRows
              size="normal"
              emptyMessage={
                loader ? (
                  <ProgressBar
                    mode="indeterminate"
                    style={{ height: "6px" }}
                  ></ProgressBar>
                ) : (
                  "No Data Available"
                )
              }
              // tableStyle={{ minWidth: "50rem" }}
              value={groups}
              header={header}
              footer={
                <Chip
                  icon=<InfoOutlinedIcon />
                  size="small"
                  label="Click on Group ID to View/Modify Asset"
                />
              }
              className="UserInfoTableStyle dataTableStyle"
              globalFilter={globalFilter}
              // paginator
              rows={10}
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
              <Column
                field="Action"
                header="Action"
                body={(rowData) => <ActionButton rowData={rowData} />}
              />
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
            <Tooltip title="Add Asset" placement="top">
              <Fab
                color="primary"
                aria-label="add"
                //className="fab-animation"
                style={{
                  position: "fixed",
                  bottom: 50,
                  right: 50,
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
            </Tooltip>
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
          <AssetCreation
            assetGroupId={assetGroupId}
            assetGroupName={assetGroupName}
            allAssetGroups={groups}
          ></AssetCreation>
        </div>
      )}
    </>
  );
};

export default AssetMasterTest;
