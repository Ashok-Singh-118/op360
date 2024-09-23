import React, { useState, version } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  DialogTitle,
  IconButton,
  Modal,
  DialogContent,
  Chip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { getAssetGroupTree } from "../Logbook Asset/LogbookAssetApi";
import AssetTree from "../components/shared/tree/AssetTree.component";
import Divider from "@mui/material/Divider";
import {
  getAssetLogbooks,
  getpendingJobDetails,
  getPendingJobInfoforLogbook,
} from "./SelfJobCreationAPI";
import HelpIcon from "@mui/icons-material/Help";
import SendIcon from "@mui/icons-material/Send";
import InfoIcon from "@mui/icons-material/Info";
import { decryptTokenId } from "../helper/AuthService";
import { Dropdown as PrimeReactDropdown } from "primereact/dropdown";
const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  // width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  // p: 4,
  borderRadius: "10px",
  maxWidth: 900,
  maxHeight: 900,
};
export default function SelectAssetModal({
  openSelectAssetModal,
  setOpenSelectAssetModal,
  assetGroupList,
  selectedNode,
  setSelectedNode,
  setCurrentAssetInfo,
  currentAssetInfo,
  currentLogbookInfo,
  setCurrentLogbookInfo,
  setOpenPendingJobDlg,
  pendingJobDetailsForSelectedAsset,
  setPendingJobDetailsForSelectedAsset,
  allActiveFormsMap,
}) {
  const env_userId = process.env.REACT_APP_USERID;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [selectedAsset, setSelectedAsset] = useState("");
  const [assetTreeData, setAssetTreeData] = useState(null);
  const [selectedLogbook, setSelectedLogbook] = useState("");
  const [logbookDropdownList, setLogbookDropdownList] = useState([]);
  const [firstRender, setFirstRender] = useState(false);

  const handleSelectAssetchange = async (e) => {
    console.log("handleSelectAssetchange() called ", e.target.value);
    setSelectedAsset(e.target.value);
    let currentAssetValue = e.target.value.groupId;
    const treeData = await getAssetGroupTree(currentAssetValue);
    console.log("Tree data from API : ", treeData[0]);
    if (treeData) {
      setAssetTreeData(treeData[0]);
    }
  };
  const handleDialogClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setOpenSelectAssetModal(false);
    }
  };

  function formConstructor(formName, formId) {
    return {
      formName: formName,
      formId: formId,
    };
  }

  const handleNodeSelection = async (node) => {
    console.log("handleNodeSelection() called ", node);
    // const logbookAssetPropsValues=["aliasName","nodeName"]
    //aliasName is the node.assetName and nodeName is the node.id

    setFirstRender(true);
    const assetId = node.id;
    setSelectedLogbook("");
    // const scanStrAssetDetails = await getAssetLogbooks(assetId);
    // console.log("Selected Asset Details : ", scanStrAssetDetails);
    //*Selected node is the Asset itself
    const scanStrAssetDetails = node;
    if (scanStrAssetDetails) {
      setCurrentAssetInfo(scanStrAssetDetails);
    }
    const pendingJobDetails = await getpendingJobDetails(assetId);
    console.log("Pending Job Details : ", pendingJobDetails);

    //setAssetIdScanError(false)

    if (
      pendingJobDetails &&
      pendingJobDetails.assetid &&
      pendingJobDetails.jobid
    ) {
      //This is the moment the pending job Modal will be shown
      setPendingJobDetailsForSelectedAsset(pendingJobDetails);
      setOpenPendingJobDlg(true);
    } else if (
      scanStrAssetDetails.logbook &&
      scanStrAssetDetails.logbook.length > 0
    ) {
      //setOpenMultipleLogbookModal(true)
      if (scanStrAssetDetails.logbook.length === 1) {
        console.log("LogbookList Size is 1");
        const currentLogbook = scanStrAssetDetails.logbook[0];
        console.log("Current Logbook : ", currentLogbook);
        console.log("Current Active Forms Map : ", allActiveFormsMap);
        if (allActiveFormsMap.get(currentLogbook)) {
          console.log(
            "Form Id found in map : ",
            allActiveFormsMap.get(currentLogbook)
          );
          setCurrentLogbookInfo(allActiveFormsMap.get(currentLogbook));
          const formDetails = allActiveFormsMap.get(currentLogbook);
          const currentUser = decryptTokenId(
            sessionStorage.getItem(env_userId)
          );
          const pendingLogBookFormDetails = await getPendingJobInfoforLogbook(
            formDetails.formName,
            formDetails.formID,
            formDetails.versionNumber,
            currentUser
          );
          console.log(
            "pendingLogBookFormDetails : ",
            pendingLogBookFormDetails
          );
          if (pendingLogBookFormDetails && pendingLogBookFormDetails.jobid) {
            console.log("Pending Form Details : ", pendingLogBookFormDetails);
            setPendingJobDetailsForSelectedAsset(pendingLogBookFormDetails);
            setOpenSelectAssetModal(false);
            setOpenPendingJobDlg(true);
            return;
          }
          console.log("Selected Logbook : ", currentLogbook);
          setOpenSelectAssetModal(false);
          // setSelectedForm(allActiveFormsMap.get(currentLogbook))
        }
      } else {
        console.log("Logbook List size is greater than 1");
        console.log("allActiveFormsMap : ", allActiveFormsMap);
        let newDropdownList = [];
        scanStrAssetDetails.logbook.forEach((formId) => {
          console.log("Current formId : ", formId);
          console.log(
            "allActiveFormsMap?.has(formId): ",
            allActiveFormsMap?.has(formId)
          );

          if (allActiveFormsMap?.has(formId)) {
            let formName = allActiveFormsMap.get(formId).formName;
            newDropdownList.push(new formConstructor(formName, formId));
          }
        });

        console.log(
          "New Dropdown list for Multiple Logbooks => ",
          newDropdownList
        );
        console.log(allActiveFormsMap);
        if (newDropdownList) {
          setLogbookDropdownList(newDropdownList);
        }
        // console.log("****",allActiveFormsMap.get("86"))
      }
    }
  };

  const handleLogbookDropdwonChange = async (e) => {
    console.log("Current Event : ", e);
    console.log("handleLogbookDropdwonChange() called ", e.target.value);
    setSelectedLogbook(e.target.value);
    const key = e.target.value.formId;
    const formDetails = allActiveFormsMap.get(key);
    console.log("formDetails", formDetails);

    const currentUser = decryptTokenId(sessionStorage.getItem(env_userId));
    const pendingLogBookFormDetails = await getPendingJobInfoforLogbook(
      formDetails.formName,
      formDetails.formID,
      formDetails.versionNumber,
      currentUser
    );
    console.log("pendingLogBookFormDetails : ", pendingLogBookFormDetails);
    if (pendingLogBookFormDetails && pendingLogBookFormDetails.jobid) {
      console.log("Pending Form Details : ", pendingLogBookFormDetails);
      setPendingJobDetailsForSelectedAsset(pendingLogBookFormDetails);
      setOpenPendingJobDlg(true);
      return;
    }

    if (formDetails) {
      setCurrentLogbookInfo(formDetails);
    }
  };

  return (
    <div>
      <Modal
        open={openSelectAssetModal}
        onClose={(event, reason) => handleDialogClose(event, reason)}
        disableEscapeKeyDown
        disableScrollLock
        sx={{ zIndex: 500}}
      >
        <Box sx={style}>
          <Box
            maxWidth="xl"
            sx={{
              //   display: "flex",
              //   justifyContent: "space-between",
              maxHeight: "500px",
              width:isMobile?"100%":"800px",
              overflow: "auto",
              p: 1,
            }}
          >
            <IconButton
              aria-label="close"
              onClick={(event, reason) => handleDialogClose(event, reason)}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
            <DialogTitle
              sx={{
                m: 0,
                p: 2,
                fontSize: "1rem",
                textAlign: "left",
              }}
              id="customized-dialog-title"
            >
              Select Asset and Logbook :
            </DialogTitle>
            <Divider />

            <DialogContent>
              {/* <FormControl sx={{ paddingBottom: "10px" }}>
                <InputLabel id="Select-Asset">Select Asset</InputLabel>
                <Select
                  // labelId="demo-simple-select-label"
                  // id="demo-simple-select"
                  sx={{ minWidth: "300px" }}
                  value={selectedAsset}
                  label="Select Asset"
                  onChange={(e) => handleSelectAssetchange(e)} //will continue from this
                >
                  {assetGroupList &&
                    assetGroupList.map((data, index) => (
                      <MenuItem key={index} value={data.groupId}>
                        {data.groupName}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl> */}
              <PrimeReactDropdown
                value={selectedAsset}
                onChange={(e) => handleSelectAssetchange(e)}
                placeholder="Select Asset"
                filter
                optionLabel="groupName"
                options={assetGroupList}
              />
              <br />

              {assetTreeData && (
                <AssetTree
                  data={assetTreeData}
                  setSelectedNodeFn={async (node) => {
                    //setSelectedNode is a function right ...
                    console.log("selected node", node);
                    setLogbookDropdownList([]);
                    setSelectedNode(node);
                    handleNodeSelection(node);
                  }}
                />
              )}
              <br />
              <br />

              {logbookDropdownList && logbookDropdownList.length > 0 && (
                // <FormControl sx={{ paddingBottom: "30px" }}>
                //   <InputLabel id="Select-Logbook">Select Logbook</InputLabel>
                //   <Select
                //     // labelId="demo-simple-select-label"
                //     // id="demo-simple-select"
                //     sx={{ minWidth: "300px" }}
                //     value={selectedLogbook}
                //     label="Select Logbook"
                //     onChange={(e) => handleLogbookDropdwonChange(e)} //will continue from this
                //   >
                //     {logbookDropdownList &&
                //       logbookDropdownList.map((data, index) => (
                //         <MenuItem key={index} value={data.formId}>
                //           {data.formName}
                //         </MenuItem>
                //       ))}
                //   </Select>
                // </FormControl>
                <PrimeReactDropdown
                  value={selectedLogbook}
                  onChange={(e) => handleLogbookDropdwonChange(e)}
                  placeholder="Select Logbook"
                  filter
                  optionLabel="formName"
                  options={logbookDropdownList}
                />
              )}
              <br />

              {logbookDropdownList &&
                logbookDropdownList.length === 0 &&
                firstRender && (
                  <Chip
                    icon={<InfoIcon />}
                    label="No Logbook Found for Current Selection"
                  />
                )}
            </DialogContent>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}
