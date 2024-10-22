import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import * as React from 'react';

/**
 * A confirmation dialog that is displayed when the user wishes to stop an activity
 * that was started by another user in the same group.
 * 
 * @param {bool} open - Whether the dialog is open or not
 * @param {function} setOpen - Function to set the state of the dialog
 * @param {function} handleProceed - Function to call when the user clicks on "Proceed"
 */
export default function ConfirmationDialog({open,setOpen, handleProceed}) {
  
  /**
   * Function to open the dialog
   * 
   */
  const handleClickOpen = () => {
    /**
     * Set the state of the dialog to true
     * This will display the dialog
     */
    setOpen(true);
  };

  /**
   * Function to close the dialog
   */
  const handleClose = () => {
    setOpen(false);
  };

  return (
    <React.Fragment>
      {/* This dialog is displayed when the user wishes to stop an activity
       * that was started by another user in the same group. The user is
       * asked to confirm that they wish to proceed with stopping the
       * activity. */}
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        {/* <DialogTitle id="alert-dialog-title">
          {"Use Google's location service?"}
        </DialogTitle> */}
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            This particular activity was started by someone in the group. Are you sure you wish to stop this activity?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleProceed} autoFocus>
            Proceed
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
