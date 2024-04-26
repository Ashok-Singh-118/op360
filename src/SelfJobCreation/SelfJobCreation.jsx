import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import scanImg from "./resources/scan.jpg";
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import * as React from "react";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import CardHeader from '@mui/material/CardHeader';
import "./SelfJob.css"
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: theme.palette.text.secondary,
}));

export default function SelfJobCreation() {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <Card
        sx={{ width: "650px", minHeight: "500px", marginLeft: "70px" }}
        elevation={24}
      >
        <CardMedia
          sx={{
            height: 200,
            width: 200,
            marginTop: "50px",
            objectFit: "contain",
            marginLeft: "170px",
          }}
          image={scanImg}
          title="scanner"
        />
        <CardContent
          sx={{ textAlign: "center", width: "300px", marginLeft: "120px" }}
        >
          <Stack direction="column" spacing={2}>
            <TextField variant="outlined" label="Asset-Name"></TextField>
            <Chip label="Or Select Logbook" variant="outlined" />

            <FormControl fullWidth>
              <InputLabel id="Select Logbook">Select Logbook</InputLabel>
              <Select
                // labelId="demo-simple-select-label"
                // id="demo-simple-select"
                // value={age}
                label="Select Logbook"
                // onChange={handleChange}
              >
                <MenuItem value={10}>Ten</MenuItem>
                <MenuItem value={20}>Twenty</MenuItem>
                <MenuItem value={30}>Thirty</MenuItem>
              </Select>
            </FormControl>
            <Chip label="Or Select Asset" variant="outlined" />
          </Stack>
        </CardContent>
      </Card>

      <Card
        sx={{
          width: "650px",
          height: "600px",
          marginLeft: "70px",
          marginRight: "70px",
          // overflow:'auto'
        }}
        elevation={24}
      >
        <CardHeader
          title="Select Logbook Info  "
          sx={{ textAlign: "center" }}
        />
        <CardContent>
          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Asset Name</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>Line 1</div>
            </Stack>
          </Stack>
           <br/>
      
          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Asset Id</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>Line 1</div>
            </Stack>
          </Stack>
          <br/>

          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Logbook Name</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>F1-Cleaning</div>
            </Stack>
          </Stack>
          <br/>

          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Logbook Id</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>320</div>
            </Stack>
          </Stack>
          <br/>

          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Logbook Version</Item>
            </Stack>
            <Stack direction="column" spacing={4}  >
              <div style={{marginTop:'10px'}}>1</div>
            </Stack>
          </Stack>
          <br/>

          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Select Approver</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>

              <FormControl variant="standard" >
              <Select
                // labelId="demo-simple-select-label"
                // id="demo-simple-select"
                // value={age}
                sx={{height:'30px',width:'150px'}}
                label="Select Approver"
                // onChange={handleChange}
              >
                <MenuItem value={10}>Ten</MenuItem>
                <MenuItem value={20}>Twenty</MenuItem>
                <MenuItem value={30}>Thirty</MenuItem>
              </Select>
            </FormControl>

              </div>
            </Stack>
          </Stack>
          <br/>

          
          <Stack direction="row" spacing={4}>
            <Stack direction="column" spacing={4} width={"150px"}>
              <Item>Self Approved</Item>
            </Stack>
            <Stack direction="column" spacing={4} >
              <div style={{marginTop:'10px'}}>

              <FormControlLabel control={<Checkbox sx={{height:'30px'}} defaultChecked />} />

              </div>
            </Stack>
          </Stack>
          <br/> 
          <Button variant="contained" color="success">Proceed</Button>
          <br/>
          
        </CardContent>
      </Card>
    </div>
  );
}
