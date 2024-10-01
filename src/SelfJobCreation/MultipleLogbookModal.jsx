import React from 'react'

import CloseIcon from "@mui/icons-material/Close";
import {
    Box,
    DialogTitle,
    IconButton,
    Modal,DialogContent
} from "@mui/material";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { decryptTokenId } from '../helper/AuthService';
import { getPendingJobInfoforLogbook } from './SelfJobCreationAPI';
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
    maxWidth:600,
    maxHeight:900
  };
export default function MultipleLogbookModal({
  openMultipleLogbookModal,
  setOpenMultipleLogbookModal,
  currentLogbookInfo,
  setCurrentLogbookInfo,
  multipleLogbooksDropdown,
  selectedLogbook,
  setSelectedLogbook,
  allActiveFormsMap,
  setPendingJobDetailsForSelectedAsset,
  setOpenPendingJobDlg
}) {
  const env_userId=process.env.REACT_APP_USERID;
    const handleDialogClose = (event, reason) => {
        if (reason !== "backdropClick") {
            setOpenMultipleLogbookModal(false);
            setSelectedLogbook('')
        //   handleReset()
        }
      };

      const handleLogbookChange=async(e)=>
      {
        console.log('handleLogbookChange() called')
        setSelectedLogbook(e.target.value)
        const key=e.target.value
        // const formDetails=allActiveFormsMap.get(key)
        const formDetails=e.target.value
        console.log('formDetails',formDetails)
        if(formDetails)
        {
          //Check for any pending job exists for this logbook or not ! 

          setCurrentLogbookInfo(formDetails);

          // const currentUser=decryptTokenId(sessionStorage.getItem(env_userId))
    const pendingLogBookFormDetails=await getPendingJobInfoforLogbook(formDetails.formName,formDetails.formID,formDetails.versionNumber)
    console.log('pendingLogBookFormDetails : ',pendingLogBookFormDetails )
    if(pendingLogBookFormDetails && pendingLogBookFormDetails.jobid)
    {
      console.log("Pending Form Details : ",pendingLogBookFormDetails)
      setPendingJobDetailsForSelectedAsset(pendingLogBookFormDetails)
      setOpenPendingJobDlg(true)
      return;

    }

        }
      }

  return (
    <div>
      <Modal
        open={openMultipleLogbookModal}
        onClose={(event, reason) => handleDialogClose(event, reason)}
        // aria-labelledby="modal-title"
        // aria-describedby="modal-description"
        disableEscapeKeyDown
        disableScrollLock
        sx={{ zIndex: 500 }}
      >
        <Box sx={style}>
          <Box
            maxWidth="xl"
            sx={{
              //   display: "flex",
              //   justifyContent: "space-between",
              maxHeight: "500px",
              width: "1000px",
              overflow: "auto",
              p: 2,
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
                fontWeight: "bold",
                color: "blue",
                textAlign: "left",
              }}
              id="customized-dialog-title"
            >
              Multiple Logbook found for Scanned Asset :
            </DialogTitle>
            <br/>
            <DialogContent>
              {/* <FormControl >
                <InputLabel id="Select Logbook">Select Logbook</InputLabel>
                <Select
                  // labelId="demo-simple-select-label"
                  // id="demo-simple-select"
                  sx={{minWidth:'300px'}}
                  value={selectedLogbook}
                  label="Select Logbook"
                 onChange={(e)=>handleLogbookChange(e)}//will continue from this 
                >
                  {multipleLogbooksDropdown&&multipleLogbooksDropdown.map((data, index) => (
                    <MenuItem key={data.formId} value={data.formId}>
                      {data.formName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl> */}
              <PrimeReactDropdown
              value={selectedLogbook} onChange={(e) => handleLogbookChange(e)} 
              placeholder="Select Logbook" filter optionLabel="formName" options={multipleLogbooksDropdown}
              
              />

              {/* {selectedLogbook} */}
            </DialogContent>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

 


