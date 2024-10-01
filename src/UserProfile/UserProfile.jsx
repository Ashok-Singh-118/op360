import React from 'react'
import { Dialog } from "primereact/dialog";
import { useEffect, useRef, useState } from "react";
import UserDetails from "./UserDetails";
//import PasswordChangeForm from "./PasswordChange"
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

import { Box, Card, Container, Tab, Tabs } from "@mui/material";
//icon
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import LockResetIcon from "@mui/icons-material/LockReset";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";
import { Message } from "primereact/message";
import { useNavigate } from "react-router-dom";
import { decryptTokenId } from "../helper/AuthService";
import { changeUserPassword, checkOldPassword, getTenantID, getUserDetailsByUserID } from "../UserModuleUpdated/UsermoduleApi";
import { createUser, getCurrentUser } from "../UserModuleUpdated/helper";
import { FloatLabel } from "primereact/floatlabel";
import { TabContext, TabPanel } from '@mui/lab';


export default function UserProfile() {
  const [currentUser, setCurrentUser] = useState({});
  // const [content, setContent] = useState();
  // const [transactions, setTransactions] = useState([]);
  // let [password, setPassword] = useState("");
  const toast = useRef(null);

  // const [userId, setUserId] = useState(sessionStorage.getItem("username"));
  const [value, setValue] = useState("1");
  const [userPassword,setUserPassword]=useState({oldPassword:"",newPassword:"",confirmPassword:""});
  const [oldPswdVerified,setOldPswdVerified]=useState(false)

  const navigate=useNavigate();

  // const [oldPassword, setOldPassword] = useState('');
  // const [newPassword, setNewPassword] = useState('');
  // const [confirmPassword, setConfirmPassword] = useState('');
  // const REACT_APP_USERMODULE=process.env.REACT_APP_USERMODULE
  // const env_userId = process.env.REACT_APP_USERID;
  // const env_tenantId = process.env.REACT_APP_TENANTID;
  // const user = sessionStorage.getItem(env_userId);
  // const current_Admin = decryptTokenId(user);

  useEffect(() => {
    console.log("UseEffect() called for UserHomeDashboard  ");
    fetchUserDetails();
  }, []);

 

  const fetchUserDetails = async () => {
    const userData = await getUserDetailsByUserID(getCurrentUser());
    console.log("User Details from API ", userData);
    if (userData) {
      setCurrentUser(userData);
    }
  };

  const handleChange = (event, newValue) => {
    console.log("New Value : ", newValue);
    setValue(newValue);
  };

//   const getCurrentUser = () => {
//     const env_userId = process.env.REACT_APP_USERID;

//     const user = sessionStorage.getItem(env_userId);
//     const current_Admin = decryptTokenId(user);
//     return current_Admin;
//   };


  const handleCheckPassword=async()=>
  {
    const isOldPasswordVerified= await checkOldPassword(userPassword.oldPassword);
    console.log("isOldPasswordVerified",isOldPasswordVerified);
    if(isOldPasswordVerified)
    {
      console.log("Old Password is verified now the new Password Change will get invoked")
      
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Old Password verified !",
        life: 3000,
      });

      setOldPswdVerified(true)
    }
    else{
        toast.current.show({
            severity: "error",
            summary: "Error",
            detail: "Please check your old password ! ",

            life: 3000,
          });
    }
  }

  const handleSubmitChangePassowrd=async()=>
  {
    console.log('handleSubmitChangePassowrd() called')
    const user=await getUserDetailsByUserID(getCurrentUser());
    console.log("User Fetched before Resetting the password : ",user)
    const isPasswordChanged=await changeUserPassword({...user,password:userPassword.newPassword});
    console.log("Response from isPasswordChange : ",isPasswordChanged)
    if(isPasswordChanged)
    {
      toast.current.show({
                    severity: "success",
                    summary: "Success",
                    detail: "Password updated successfully",
                    life: 3000,
                  });
                  handleReset();
                  
                  setTimeout(()=>
                  {
                    navigate(`/?tenant=${getTenantID()}`)
                    setValue("1")
                  },1000)
                  
                }
                else{
                    toast.current.show({
                        severity: "error",
                        summary: "Error",
                        detail: "Error ! ",
            
                        life: 3000,
                      });   
                }
               
  }

  const handleReset=()=>
  {
    setUserPassword({...userPassword,oldPassword:"",newPassword:"",confirmPassword:""});
    setOldPswdVerified(false)
  }

  
  

  // const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      <Card sx={{ padding: "0.8rem" }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Toast ref={toast} style={{ zIndex: "9999" }} />
          {/* Ensure value is set for TabContext */}
          <TabContext value={value}>
            <Tabs
              value={value}
              onChange={handleChange}
              aria-label="icon position tabs example"
              sx={{ borderBottom: 1, borderColor: "divider" }}
            >
              <Tab
                value="1"
                sx={{ textTransform: "capitalize", minHeight: "0" }}
                icon={<ManageAccountsIcon />}
                iconPosition="start"
                label="Account Info"
              />
              <Tab
                value="2"
                sx={{ textTransform: "capitalize", minHeight: "0" }}
                icon={<LockResetIcon />}
                iconPosition="start"
                label="Change Password"
              />
            </Tabs>

            <TabPanel value="1">
              {currentUser.userID ? (
                <UserDetails currentUser={currentUser}  setCurrentUser={setCurrentUser}/>
              ) : (
                "Loading user details..."
              )}
            </TabPanel>
            <TabPanel value="2">
                {/* {userPassword.oldPassword} */}
          {!oldPswdVerified && <div className="card flex justify-content-center">
            <Password variant="filled" value={userPassword.oldPassword} onChange={(e) => setUserPassword(
                {...userPassword,oldPassword:e.target.value}
                
                )} feedback={false} tabIndex={1} toggleMask placeholder='Old Password' />
                &nbsp;
                <Button label="Check" severity="success" icon="pi pi-check-circle" size="small" onClick={handleCheckPassword} disabled={userPassword.oldPassword===''}/>
            </div>}

{oldPswdVerified && <div>
        <div className="card flex justify-content-center">
            <Password variant="filled" value={userPassword.newPassword} onChange={(e) => setUserPassword(
                {...userPassword,newPassword:e.target.value}
                
                )} feedback={false} tabIndex={2} toggleMask  placeholder='New Password'/>
                &nbsp;
                <Password variant="filled" value={userPassword.confirmPassword} onChange={(e) => setUserPassword(
                {...userPassword,confirmPassword:e.target.value}
                
                )} feedback={false} tabIndex={3}  toggleMask placeholder='Confirm Password'/>
                &nbsp;
               
        </div>
        <br/>
        <div className="card flex justify-content-center">
        <Button label="Submit" severity="success" icon="pi pi-check-circle" size="small" onClick={handleSubmitChangePassowrd}  disabled={
            userPassword.newPassword.length===0 ||
            userPassword.confirmPassword.length===0 ||
            (userPassword.newPassword !== userPassword.confirmPassword)
            }/> &nbsp;
        <Button  severity="info" icon="pi pi-history" size="small" onClick={handleReset} />
        </div>
        </div>}
                </TabPanel>
          </TabContext>
        </Box>
      </Card>
    </Container>
  );
};