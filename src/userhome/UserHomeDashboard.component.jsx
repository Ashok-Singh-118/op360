import { Dialog } from "primereact/dialog";
import { useEffect, useRef, useState } from "react";
import UserDetails from "./UserDetails";
//import PasswordChangeForm from "./PasswordChange"
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import Notification from "./Notification";
import { Box, Card, Container, Tab, Tabs } from "@mui/material";
//icon
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import LockResetIcon from "@mui/icons-material/LockReset";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";

export default function UserHomeDashboard() {
  const [currentUser, setCurrentUser] = useState({});
  const [content, setContent] = useState();
  const [transactions, setTransactions] = useState([]);
  let [password, setPassword] = useState("");
  const toast = useRef(null);

  const [userId,setUserId] = useState(sessionStorage.getItem("username"));
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
   
    // setCurrentUser({ userId: sessionStorage.getItem("username") });

    //================GET USER ID FROM SESSION STORAGE THEN PASS IT===================//

    if(sessionStorage)
    setUserId(sessionStorage.getItem("username"));

    const fetchUserDetailsByUserId = async () => {

      const options = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      };

      await fetch(
        "http://localhost:8082/usermodule/userbyuserid?userId=" + userId,
        options
      )
        .then((resp) => resp.json())
        .then((data) => {

          console.log("userbyuseri", data.payload);

          setCurrentUser(data.payload);

          console.log(currentUser);

          setContent(
            <UserDetails user={data.payload} transactions={transactions} />
          );
        });
    };

    fetchUserDetailsByUserId();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const getTransactions = async () => {
      await fetch(
        "http://localhost:8082/usermodule/gettransactionbyuserid?userId=" +
          userId,
        options
      )
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data.payload);

          setTransactions(data.payload);

          console.log(transactions);
        });
    };

    getTransactions();
  }, []);

  const passwordSubmitHandler = () => {
    console.log("setPassword", password);
    // toast.current.show({
    //   severity: "success",
    //   summary: "Password Change",
    //   detail: currentUser.userId,
    // });
    handlePasswordUpdate({ userId: currentUser.userId, password: password });
  };

  const handlePasswordUpdate = (user) => {
    const changePassword = async () => {
      const options = {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
        body: JSON.stringify(user),
      };

      await fetch("http://localhost:8082/usermodule/changepassword", options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log("changepassword", data.payload);
        });
    };
    changePassword();
  };

  const renderChangePassword = () => {
    return (
      <div>
        <div className="p-d-flex p-jc-center p-ai-center p-flex-column">
          <Toast ref={toast} />
          <form className="p-fluid">
            <div className="p-field">
              <label htmlFor="oldPassword">Old Password</label>
              <Password
                id="oldPassword"
                //value={oldPassword}
                //onChange={(e) => setOldPassword(e.target.value)}  
                toggleMask
              />
            </div>

            <div className="p-field">
              <label htmlFor="newPassword">New Password</label>
              <Password
                id="newPassword"
                //value={newPassword}
                // onChange={(e) => setNewPassword(e.target.value)}
                promptLabel="Enter a new password"
                weakLabel="Weak"
                mediumLabel="Medium"
                strongLabel="Strong"
                toggleMask
              />
            </div>

            <div className="p-field">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <Password
                id="confirmPassword"
                //value={confirmPassword}
                //onChange={(e) => setConfirmPassword(e.target.value)}
                feedback={false}
                toggleMask
              />
            </div>

            <Button
              style={{ marginTop: "1rem" }}
              type="submit"
              label="Change Password"
              className="p-mt-2"
            />
          </form>
        </div>

        <div>
          <label htmlFor="username" style={{ fontSize: "2rem" }}>
            Password
          </label>

          <InputText
            placeholder="enter new password"
            onChange={(event) => {

          //  setPassword(event.target.value);

              console.log(event.target.value);

              password = event.target.value;

              console.log(password);
              
            }}
          ></InputText>

          <Button label="Confirm" onClick={passwordSubmitHandler}></Button>
        </div>
      </div>
    );
  };

  return (
    <>
      <Container maxWidth="md">
        <Card sx={{ padding: "0.8rem" }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={value}
              onChange={handleChange}
              aria-label="icon position tabs example"
            >
              <Tab
                sx={{ textTransform: "capitalize", minHeight: "0" }}
                icon={<ManageAccountsIcon />}
                iconPosition="start"
                onClick={() =>
                  setContent(
                    <UserDetails
                      user={currentUser}
                      transactions={transactions}
                    />
                  )
                }
                label="Account Info"
              />
              <Tab
                sx={{ textTransform: "capitalize", minHeight: "0" }}
                icon={<LockResetIcon />}
                iconPosition="start"
                onClick={() => setContent(renderChangePassword)}
                label="Change Password"
              />
              <Tab
                sx={{ textTransform: "capitalize", minHeight: "0" }}
                icon={<NotificationsActiveIcon />}
                iconPosition="start"
                onClick={() => setContent(<Notification />)}
                label="Notifications"
              />
            </Tabs>
          </Box>

          {/* <Card
    onClick={() =>
      setContent(
        <UserDetails user={currentUser} transactions={transactions} />
      )
    }
    style={cardStyle}
  >
    <h2 style={{ position: "relative", bottom: 40, left: 150 }}>
      Account Info
    </h2>
    <i
      className="pi pi-user"
      style={{
        fontSize: "3rem",
        position: "relative",
        bottom: 90,
        left: 60,
      }}
    ></i>
    <p
      style={{
        position: "relative",
        bottom: 80,
        left: 150,
        fontWeight: 800,
      }}
    >
      View your account informations
    </p>
  </Card>

  <Card onClick={() => setContent(renderChangePassword)} style={cardStyle}>
    <h2 style={{ position: "relative", bottom: 40, left: 150 }}>
      Change Password
    </h2>

    <i
      className="pi pi-lock"
      style={{
        fontSize: "3rem",
        position: "relative",
        bottom: 90,
        left: 60,
      }}
    ></i>
    <p
      style={{
        position: "relative",
        bottom: 80,
        left: 150,
        fontWeight: 800,
      }}
    >
      Change your password and security key
    </p>
  </Card>

  <Card onClick={() => setContent(<Notification />)} style={cardStyle}>
    <h2 style={{ position: "relative", bottom: 40, left: 150 }}>
      Notifications
    </h2>

    <i
      className="pi pi-bell"
      style={{
        fontSize: "3rem",
        position: "relative",
        bottom: 90,
        left: 60,
      }}
    ></i>
    <p
      style={{
        position: "relative",
        bottom: 80,
        left: 150,
        fontWeight: 800,
      }}
    >
      Alerts and Notifications
    </p>
  </Card> */}

          <div>{content}</div>
        </Card>
      </Container>
    </>
  );
}
