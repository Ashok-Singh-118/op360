import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { TextField } from '@mui/material';
export default function RemarksDialog(
{
    open, setOpen,proceedButtonClick,remarks,setRemarks,confirmLabel,handleClose
}
) {
//   const [open, setOpen] = React.useState(false);

//   const proceedButtonClick = () => {
//     setOpen(true);
//   };
  const handleButtonClick=()=>{
    setOpen(false)
    proceedButtonClick()
  }
  React.useEffect(()=>{console.log("Remarks",remarks)},[])

  return (
    <div >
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
            <TextField label={"Enter Remarks"} onChange={(event)=>setRemarks(event.target.value)} value={remarks}/>
          </div>
        </DialogTitle>
        <DialogActions>
          <Button disabled={remarks===null || remarks ===''|| remarks ===undefined} onClick={handleButtonClick} style={{fontWeight:'bold'}} color='info'>{confirmLabel}</Button>
          <Button onClick={handleClose} autoFocus color='error' style={{fontWeight:'bold'}}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
    </div>
    
  );
}