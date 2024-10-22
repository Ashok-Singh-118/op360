
import * as React from 'react';
import Button from '@mui/material/Button';
import { Dialog, DialogActions, DialogTitle } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  pt: 2,
  px: 4,
  pb: 3,
};

/**
 * A confirmation dialog that is displayed when the user wishes to stop an activity
 * that was started by another user in the same group.
 * 
 * @param {bool} open - Whether the dialog is open or not
 * @param {function} setOpen - Function to set the state of the dialog
 * @param {function} handleConfirm - Function to call when the user clicks on "Confirm"
 */
export default function ConfirmationDialog({open,setOpen,handleConfirm}) {
  
  /**
   * Function to close the dialog
   */
  const handleClose = () => {
    setOpen(false);
  };

  return (
    <React.Fragment>
      {/* <Button variant="outlined" onClick={handleClickOpen}>
        Open alert dialog
      </Button> */}
     
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
        <div style={{display:'flex'}}>
          <WarningAmberIcon  sx={{color:'#FFC700'}}/>&nbsp;
          <span style={{fontSize:"17px"}}>
              Are you sure you want to proceed ?
          </span>
          </div>
        </DialogTitle>
        <DialogActions>
          <Button onClick={handleConfirm} style={{color:'red',fontWeight:'bold'}}>Confirm</Button>
          <Button onClick={handleClose} autoFocus style={{fontWeight:'bold'}}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}

