import { useEffect, useRef, useState } from "react";
import { Tag } from "primereact/tag";
import LogButton from "../components/shared/button/MyButton";
import { Chip, Grid, IconButton, TextField, Typography } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Button } from "primereact/button";
import LogButtonDashboard from "../components/shared/tag/LogButtonDashboard";
import dayjs from "dayjs";
import { getTransactionsDataByUserId, saveUser } from "../UserModuleUpdated/UsermoduleApi";
import { Column } from "primereact/column";
import { decryptTokenId } from "../helper/AuthService";
import RowExpansionTemplate from "../UserModuleUpdated/RowExpansionTemplate";
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { FloatLabel } from "primereact/floatlabel";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import HomeIcon from '@mui/icons-material/Home';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import GroupsIcon from '@mui/icons-material/Groups';
import WorkspacesIcon from '@mui/icons-material/Workspaces';
import PagesIcon from '@mui/icons-material/Pages';
import PhoneIcon from '@mui/icons-material/Phone';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';
import { formatDatetime } from "../JobAssign/helper";
export default function UserDetails({currentUser:user,setCurrentUser}) {
  // const [user, setUser] = useState(currentUser);
  // const [logDialogVisibile, setLogDialogVisibile] = useState(false);
  const [transactionsDialog, setTransactionsDialog] = useState(false);
  const [transactionsDialogData, setTransactionsDialogData] = useState({});
  const [expandedRows, setExpandedRows] = useState(null);
  const [editMode,setEditMode]=useState(false)
  const [newUserName, setNewUserName] = useState(user.userName);
  const toast = useRef(null);
  //   const [transactions,setTransactions] = useState(props.transactions);
  const getCurrentUser = () => {
    const env_userId = process.env.REACT_APP_USERID;

    const user = sessionStorage.getItem(env_userId);
    const current_Admin = decryptTokenId(user);
    return current_Admin;
  };
  const handleTransactions = async () => {
    // console.log(rowData); // This will log the entire row data related to the button
    const userTransactions = await getTransactionsDataByUserId(getCurrentUser());
    console.log(userTransactions);

    if (userTransactions) {
      const formattedTransactions = userTransactions.map((transaction) => {
        return {
          ...transaction,
          timestamp: formatDatetime(dayjs(transaction.timestamp)), // Formats the timestamp to AM/PM
        };
      });

      console.log("Transactions Data : ", formattedTransactions);
      setTransactionsDialogData(formattedTransactions);
      setTransactionsDialog(true);
    }
  };

  // const rowExpansionTemplate = (data) => {
  //   console.log("Current Transaction Data:", data);
  //   const oldData = data.userDetails;
  //   console.log("Old Transaction : ", oldData);
  //   const newData = data.newUserDetails;

  //   return (
  //     <div>
  //       <Grid sx={{ border: "1px solid #f5f5f5", boxShadow: 1 }} container>
  //         <Grid
  //           container
  //           sx={{
  //             justifyContent: "center",
  //             padding: "0.7rem 1rem",
  //             borderBottom: "1px solid #eeeeee",
  //             background: "#e0e0e0",
  //           }}
  //           item
  //           xs={12}
  //         >
  //           <Typography sx={{ fontWeight: "700" }}>OLD DATA</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>User ID</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>{oldData.userID}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>User Name</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>{oldData.userName}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Phone</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography> {oldData.phone}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Group</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <>
  //             {" "}
  //             {oldData.group
  //               ? oldData.group.map((gr) => (
  //                   <Tag
  //                     style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
  //                     rounded
  //                     value={gr.groupName}
  //                   ></Tag>
  //                 ))
  //               : ""}
  //           </>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Department</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {oldData?.department?.deptName}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>WorkFlow Home Page</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {oldData.workFlowHomePage}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>G360 Admin</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={oldData.g360Admin === true ? "Yes" : "No"}
  //             adminStatus={oldData.g360Admin}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Active</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={oldData.active === true ? "Yes" : "No"}
  //             adminStatus={oldData.active}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Modified On</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {dayjs(oldData?.modifiedOn).isValid() ? dayjs(oldData.modifiedOn).format("D MMM YY h:mm A") : ""}

  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Modified By</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {oldData.modifiedBy}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Password Required For First Login</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={oldData.firstLoginRequired === true ? "Yes" : "No"}
  //             adminStatus={oldData.firstLoginRequired}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Password Duration</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {oldData.passwordExpiryDuration}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Alloted pages</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {oldData.allotedPages
  //             ? oldData.allotedPages.map((page) => (
  //                 <Tag
  //                   rounded
  //                   severity="success"
  //                   style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
  //                   value={page.aliasName}
  //                 ></Tag>
  //               ))
  //             : ""}
  //         </Grid>
  //       </Grid>

  //       <br />
  //       <Grid sx={{ border: "1px solid #f5f5f5", boxShadow: 1 }} container>
  //         <Grid
  //           item
  //           xs={12}
  //           container
  //           sx={{
  //             justifyContent: "center",
  //             padding: "0.7rem 1rem",
  //             borderBottom: "1px solid #eeeeee",
  //             background: "#e0e0e0",
  //           }}
  //         >
  //           <Typography sx={{ fontWeight: "bold" }}>NEW DATA</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>User ID</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>{newData.userID}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>User Name</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>{newData.userName}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Phone</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography> {newData.phone}</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Group</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <>
  //             {" "}
  //             {newData.group
  //               ? newData.group.map((gr) => (
  //                   <Tag
  //                     style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
  //                     rounded
  //                     value={gr.groupName}
  //                   ></Tag>
  //                 ))
  //               : ""}
  //           </>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Department</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {newData?.department?.deptName}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>WorkFlow Home Page</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {newData.workFlowHomePage}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>G360 Admin</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={newData.g360Admin === true ? "Yes" : "No"}
  //             adminStatus={newData.g360Admin}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Active</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={newData.active === true ? "Yes" : "No"}
  //             adminStatus={newData.active}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Modified On</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {dayjs(newData?.modifiedOn).isValid() ? dayjs(newData.modifiedOn).format("D MMM YY h:mm A") : ""}

  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Modified By</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {newData.modifiedBy}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Password Required For First Login</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <LogButtonDashboard
  //             text={newData.firstLoginRequired === true ? "Yes" : "No"}
  //             adminStatus={newData.firstLoginRequired}
  //           ></LogButtonDashboard>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Password Duration</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {newData.passwordExpiryDuration}
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           <Typography>Alloted pages</Typography>
  //         </Grid>
  //         <Grid
  //           sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
  //           item
  //           xs={6}
  //         >
  //           {newData.allotedPages
  //             ? newData.allotedPages.map((page) => (
  //                 <Tag
  //                   rounded
  //                   severity="success"
  //                   style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
  //                   value={page.aliasName}
  //                 ></Tag>
  //               ))
  //             : ""}
  //         </Grid>
  //       </Grid>
  //     </div>
  //   );
  // };

  const rowExpansionTemplate = (data) => {
    return (
      <RowExpansionTemplate data={data} />
    );
  };

 const  handleSaveNewUserName=async()=>
 {
  console.log('handleSaveNewUserName() called')

  const userObject=JSON.parse(JSON.stringify(user))
  if(userObject.userName===newUserName)
  {
    setEditMode(false)
    
    setNewUserName(user.userName)
    return
  }
  const updatedUser={...userObject,userName:newUserName}

  const userUpdated=await saveUser(updatedUser);
  if(userUpdated)
  {
    toast.current.show({
      severity: "success",
      summary: "Success",
      life: 3000,
    });
    setEditMode(false)
    
    setNewUserName(user.userName)
    setCurrentUser({...user,userName:newUserName})
  }
  else
  {
    toast.current.show({
      severity: "error",
      summary: "Error",
      // detail: "Please check your old password ! ",

      life: 3000,
    });
  }
 }

  // console.log(currentUser);

  // useEffect(() => {
  //   console.log("User  : ",currentUser)
  //   setUser(currentUser);

  //   // setTransactions(props.transactions);

  //   // console.log("logs Info",props.transactions);
  // }, []);

  return (
    <>
     <Toast ref={toast} style={{ zIndex: "9999" }} />
      <Grid rowGap={0} container >
        
          <Grid
            sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" ,display:"grid",justifyContent:"start"}}
            item
            xs={3}
          >
            <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" ,alignItems:"center",display:"grid",justifyContent:"start"}}>
              <Chip label="User Name" icon={<AccountCircleIcon/>}></Chip>
             
            </Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" ,display:"flex",alignItems:"center"}}
            item
            xs={9}
          >

           {!editMode&& <Typography sx={{ fontSize: "0.9rem" }}>
              {user ? user.userName : ""}
            </Typography>
            }


          {!editMode && <IconButton  size="small" onClick={()=>
              {
                setNewUserName(user.userName)
                setEditMode(true)
              }
            }>
              <EditIcon color="info" fontSize="small" />
            </IconButton>}

          {
            editMode &&

           
//               <FloatLabel>
//     <InputText id="username" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} />
//     <label htmlFor="username">Username</label>
// </FloatLabel>

         
           
            
            <div>
             <TextField
  variant="outlined"
  size="small" // This makes the TextField smaller
  value={newUserName}
  onChange={(e) => setNewUserName(e.target.value)}
/>

 
              <IconButton  size="small"  onClick={()=>{
              // setEditMode(false)
              handleSaveNewUserName();
              }}>
              <SaveIcon  color="success" fontSize="small"/>
            </IconButton>


            <IconButton size="small"   onClick={()=>{
              setEditMode(false)
              setNewUserName(user.userName)
              }}>
              <CancelIcon color="error" fontSize="small" />
            </IconButton>

            </div>

          }



          </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Email" icon={<EmailIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.userID : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="OP360 Home Page" icon={<HomeIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.workFlowHomePage : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="G360 Home Page" icon={<HomeIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.g360HomePage : ""}
          </Typography>
        </Grid>



        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Department" icon={<WorkspacesIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user?.department?.deptName : ""}
          </Typography>
        </Grid>




        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Groups" icon={<GroupsIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user && user.group
              ? user?.group?.map((grp) => (
                  <Chip
                    rounded
                     color="info"
                    variant="outlined"
                    size="small"
                    style={{ marginRight: "0.2rem", marginBottom: "0.5rem" }}
                    label={grp?.groupName}
                  ></Chip>
                ))
              : ""}
          </Typography>
        </Grid>


        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Alloted Pages" icon={<PagesIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user && user.allotedPages
              ? user.allotedPages.map((page) => (
                  <Chip
                    rounded
                    size="small"
                    color="info"
                    variant="outlined"
                    style={{ marginRight: "0.2rem", marginBottom: "0.5rem" }}
                    label={page.page}
                  ></Chip>
                ))
              : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Phone Number" icon={<PhoneIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.phone : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Created On" icon={<CalendarMonthIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ?formatDatetime( dayjs( user.createdOn)): ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Modified On" icon={<CalendarMonthIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? formatDatetime(dayjs(user.modifiedOn)) : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Created By" icon={<AdminPanelSettingsIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.createdBy : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Modified By" icon={<AdminPanelSettingsIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.modifiedBy : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Last Login" icon={<AccessTimeFilledIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? formatDatetime(dayjs(user.lastLogIn)) : "NA"}
          </Typography>
        </Grid>
        {/* <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
            Last login
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.lastLogIn : "NA"}
          </Typography>
        </Grid> */}
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Password Expiry Date" icon={<CalendarMonthIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          <Typography sx={{ fontSize: "0.9rem" }}>
            {user ? user.passwordExpiryDate : ""}
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={3}
        >
          <Typography sx={{ fontWeight: "500", fontSize: "0.9rem" }}>
          <Chip label="Logs" icon={<ManageHistoryIcon/>}></Chip>
          </Typography>
        </Grid>
        <Grid
          sx={{ padding: "0.5rem 1rem", border: 1, borderColor: "divider" }}
          item
          xs={9}
        >
          {/* <LogButton
            // trData={props.transactions}
            label="Logs"
            size="small"
            icon="pi pi-history"
            text
            raised
            onClickHandler={() => setLogDialogVisibile(true)}
            onHideHandler={() => setLogDialogVisibile(false)}
            visible={logDialogVisibile}
          ></LogButton> */}
          <Button
        // label="Log"
        rounded
        icon="pi pi-file" // Add the PrimeIcon for a lock
        severity="info"
        onClick={() => handleTransactions()}
      />

        </Grid>
        <div>
        <Dialog
          visible={transactionsDialog}
          // style={{ width:isMobile?"95%" :"50vw" }}
          onHide={() => {
            if (!transactionsDialog) return;
            setTransactionsDialog(false);
          }}
        >
          <div>
            <DataTable
              className="UserInfoTableStyle dataTableStyle HeaderColor"
              value={transactionsDialogData}
              expandedRows={expandedRows}
              onRowToggle={(e) => setExpandedRows(e.data)}
              rowExpansionTemplate={rowExpansionTemplate}
              dataKey="transaction_id"
              header="Transactions"
              stripedRows
              	
            >
              <Column expander />
              <Column field="transaction_id" header="Transaction ID" sortable />
              <Column field="timestamp" header="Time" sortable />
              <Column field="modified_by" header="Modified By" sortable />
              <Column field="data" header="Information Modified" sortable />
            </DataTable>
          </div>
        </Dialog>
        </div>
      </Grid>

      {/* <div style={{ textAlign: "center" }}>
        <div className="grid">
          <div className="col-6">
            <div className="text-center p-3 border-round-sm bg-primary font-bold">
              <h3>Logs</h3>
            </div>
          </div>

          <div className="col-6">
            <div className="text-center p-3 border-round-sm bg-primary font-bold">
              <LogButton
                trData={props.transactions}
                onClickHandler={() => setLogDialogVisibile(true)}
                onHideHandler={() => setLogDialogVisibile(false)}
                visible={logDialogVisibile}
              ></LogButton>
            </div>
          </div>
        </div>
      </div> */}
    </>
  );
}
