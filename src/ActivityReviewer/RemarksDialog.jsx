import { TextField } from '@mui/material';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogTitle from '@mui/material/DialogTitle';
import * as React from 'react';
export default function RemarksDialog(
{
  // props to open dialog,function to handle submit, function to handle cancel,props to write remarks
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
 
  return (
    <div >
    <React.Fragment>
      {/* <Button variant="outlined" onClick={handleClickOpen}>
        Open alert dialog
      </Button> */}
     {/* Dialog to write remarks */}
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