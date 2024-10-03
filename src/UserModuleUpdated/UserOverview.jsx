import { useState, useEffect, useRef } from "react";
import "../Admin/css/Admin.css";
import AdminButton from "../components/shared/tag/AdminButton";
import ActiveStatus from "../components/shared/tag/ActiveStatus";
import ChangePassword from "../Admin/ChangePassword";
import { Button } from "primereact/button";
import AddUserDialog from "../Admin/AddUserDialog";
import UserDashboard from "../Admin/UserDashboard";
import LogButton from "../Admin/LogButton";
import { Toast } from "primereact/toast";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import CurrentUserStatus from "../Admin/CurrentUserStatus";
import { Tag } from "primereact/tag";
import MyContext from "../taskmaster/MyContext";
import { styled, useTheme } from "@mui/material/styles";
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import {
  AppBar,
  Avatar,
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Card,
  Chip,
  Container,
  Fab,
  Grid,
  IconButton,
  Tab,
  Typography,
  useMediaQuery,
} from "@mui/material";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { Checkbox } from "@mui/material";
import Tooltip, { tooltipClasses } from "@mui/material/Tooltip";
//Icon
import AddIcon from "@mui/icons-material/Add";
import { Skeleton } from "primereact/skeleton";
import EllipsisText from "../Dashboard/EllipsisText";

import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { useNavigate } from "react-router-dom";
import { ProgressBar } from "primereact/progressbar";

import { Dialog } from "primereact/dialog";
import { FloatLabel } from "primereact/floatlabel";
import { Password } from "primereact/password";
import LogButtonDashboard from "../components/shared/tag/LogButtonDashboard";
import dayjs from "dayjs";
import { InputText } from "primereact/inputtext";
import { changeUserPassword, fetchAllUsers, getTransactionsDataByUserId } from "./UsermoduleApi";
import RowExpansionTemplate from "./RowExpansionTemplate";
import { TabContext, TabList } from "@mui/lab";
import CircleIcon from '@mui/icons-material/Circle';
import { formatDatetime } from "../JobAssign/helper";

// const StyledTableCell = styled(TableCell)(({ theme }) => ({
//   [`&.${tableCellClasses.head}`]: {
//     backgroundColor: theme.palette.common.black,
//     color: theme.palette.common.white,
//   },
//   [`&.${tableCellClasses.body}`]: {
//     fontSize: 16,
//   },
// }));

// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//   '&:nth-of-type(odd)': {
//     backgroundColor: theme.palette.action.hover,
//   },
//   // hide last border
//   '&:last-child td, &:last-child th': {
//     border: 0,
//   },
// }));

export default function UserOverview() {
  const [rows, setRows] = useState([]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  // let [visible, setVisible] = useState(false);
  // let [dashBoardVisible, setDashBoardVisible] = useState(false);
  // let [selectedUser, setSelectedUser] = useState({});
  // let [transactions, setTransactions] = useState([]);
  // let [logDialogVisibile, setLogDialogVisible] = useState(false);
  // let [allGroups, setAllGroups] = useState([]);
  // let [groupsByUserId, setGroupsByUserId] = useState();
  // let [allDepartments, setAllDepartments] = useState([]);
  const [loader, setLoader] = useState();
  const toast = useRef(null);
  // const [groupAdded, setGroupAdded] = useState(false);
  // const [departmentAdded, setDepartmentAdded] = useState(false);
  // const [allOp360Pages, setAllOp360Pages] = useState([]);
  // const [allG360Pages, setAllG360Pages] = useState([]);
  // const [userUpdated, setUserUpdated] = useState(false);

  const newColors = ["#ff6f00", "#0097a7"];
  // const [rowSelectionMode, setRowSelectionMode] = useState("single");

  //added by Suraj
  const navigate = useNavigate();

  // useEffect(() => {
  //   if (logDialogVisibile) setRowSelectionMode("none");
  //   else setRowSelectionMode("single");
  // }, [logDialogVisibile]);

  // let clickedCellUser = {};

  // const usersDataUrl = "http://localhost:8082/usermodule/allusersbytenantid";

  // const getTransactionsByUserId =
  //   "http://localhost:8082/usermodule/gettransactionbyuseridandtenantid?userId=";

  // const [changePasswordDialog,setChangePaswordDialog]=useState(false)
  const [changePassowordDialogvisible, setChangePassowordDialogVisible] =
    useState(false);
  const [changePasswordData, setChangePasswordData] = useState({
    userData: {},
    passwordData: "",
    confirmPasswordData: "",
  });
  // const [changePasswordDialogData,setChangePasswordDialogData]=useState({})
  const [transactionsDialog, setTransactionsDialog] = useState(false);
  const [transactionsDialogData, setTransactionsDialogData] = useState({});
  const [expandedRows, setExpandedRows] = useState(null);
  const [globalFilter, setGlobalFilter] = useState(null);

  const [filteredRows,setFilteredRows]=useState([]);
  const [currentTab,setCurrentTab]=useState("1");
  const env_userId = process.env.REACT_APP_USERID;

  useEffect(() => {
    const fetchData = async () => {
      setLoader(true);

      const currentUser = decryptTokenId(sessionStorage.getItem(env_userId));
      const responseData = await fetchAllUsers();
      if (!responseData) {
        toast.current.show({ severity: "error", summary: "Error", life: 3000 });
        setLoader(false);
        return;
      }
      const modifiedPayload = responseData.map((row, idx) => {
        row = { ...row, avatarBgColor: newColors[idx % 2] };
        return row;
      });
      
      console.log("Modified Rows : ", modifiedPayload);
      setRows(modifiedPayload);
      const activeUsers=modifiedPayload.filter(user=>user.active)
      setFilteredRows(activeUsers)
      // console.log("userDate", responseData);
      setLoader(false);

      // const options = {
      //   method: "GET",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      //   },
      // };

      // await fetch(
      //   usersDataUrl + "/" + decryptTokenId(sessionStorage.getItem("tenantId")),
      //   options
      // )
      //   .then((resp) => resp.json())
      //   .then((data) => {
      //     let userDataPayload = data;
      //     // console.log("userDataPayload", userDataPayload);
      //     // data.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));
      //     let modifiedPayload = userDataPayload.map((row, idx) => {
      //       row = { ...row, avatarBgColor: newColors[idx % 2] };
      //       return row;
      //     });

      //     setRows(modifiedPayload);
      //     console.log("userDate", userDataPayload);
      //     setLoader(false);
      //   });
    };
    extendTokenExpiration();
    fetchData();
  }, []);

  // console.log("modified", rows);

  // useEffect(() => {
  //   const fetchTransactions = async (user) => {
  //     user = selectedUser;

  //     const options = {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     };

  //     await fetch(
  //       getTransactionsByUserId +
  //         user.userId +
  //         "&tenantId=" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         setTransactions(data);

  //         console.log("transactions", transactions);
  //       });
  //   };

  //   fetchTransactions();
  // }, [selectedUser]);

  // based on if it's a newly added group, it will fetch all group details

  // useEffect(() => {
  //   const fetchAllGroups = async () => {
  //     const options = {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     };

  //     await fetch(
  //       "http://localhost:8082/usermodule/getallgroupdetails/" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         setAllGroups(data);

  //         console.log("userGroups", allGroups);
  //       });
  //   };

  //   fetchAllGroups();
  // }, [groupAdded]);

  // based on selected user it will get the user details
  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchGroupNamesByUserId = async () => {
  //     await fetch(
  //       "http://localhost:8082/usermodule/getgroupnamesbyuseridandtenantid?userId=" +
  //         selectedUser.userId +
  //         "&tenantId=" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then(
  //         (data) => {
  //           console.log(data.status_code);

  //           setGroupsByUserId(data);
  //         },
  //         () => console.log(groupsByUserId)
  //       );
  //   };

  //   fetchGroupNamesByUserId();
  // }, [selectedUser]);

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchAllDepartments = async () => {
  //     await fetch(
  //       "http://localhost:8082/usermodule/getalldeptartmentsbytenantid/" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         setAllDepartments(data);

  //         console.log(data);
  //       });
  //   };

  //   fetchAllDepartments();
  // }, [departmentAdded]);

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchAllWorkflowPageList = async () => {
  //     await fetch(
  //       "http://localhost:8082/usermodule/getallpagemap?tenantId=" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         console.log(data);

  //         setAllOp360Pages(data.Op360);

  //         setAllG360Pages(data.G360);
  //       });
  //   };

  //   fetchAllWorkflowPageList();
  // }, []);

  // const groupAddedController = (data) => {
  //   console.log(data.groupName);

  //   data.tenantId = decryptTokenId(sessionStorage.getItem("tenantId"));

  //   // data.phoneNumber = Number.parseInt(data.phoneNumber);

  //   const addGroup = async () => {
  //     const options = {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(data),
  //     };

  //     await fetch("http://localhost:8082/usermodule/addgroup", options)
  //       .then((resp) => resp.json())
  //       .then((data) => console.log(data));
  //   };

  //   addGroup();

  //   setGroupAdded(!groupAdded);
  // };

  // let [style, setStyle] = useState();

  // const groupAddedController = (data) => {

  //     // setGroupAdded(true);

  //     // alert('group added');

  //     // alert(data.groupName);
  // }

  // const deptAddedController = (data) => {
  //   const addDepartment = async () => {
  //     const options = {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     };

  //     await fetch(
  //       "http://localhost:8082/usermodule/adddept?departmentId=" +
  //         data.deptName +
  //         "&departmentName=" +
  //         data.deptName +
  //         "&tenantId=" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => console.log(data));
  //   };

  //   addDepartment();

  //   setDepartmentAdded(!departmentAdded);
  // };

  // const deptUpdateController = (oldName, newName) => {
  //   const addDepartment = async () => {
  //     const options = {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //     };

  //     await fetch(
  //       "http://localhost:8082/usermodule/updatedept?departmentId=" +
  //         oldName.deptName +
  //         "&departmentName=" +
  //         newName.deptName +
  //         "&tenantId=" +
  //         decryptTokenId(sessionStorage.getItem("tenantId")),
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => console.log(data));
  //   };

  //   addDepartment();

  //   setDepartmentAdded(!departmentAdded);
  // };

  // const handleAddUser = (data) => {
  //   // delete data.values;

  //   data.phone = Number.parseInt(data.phone);

  //   let groups = [];

  //   if (data.group) {
  //     data.group.forEach((group) => {
  //       groups.push(group.groupId);
  //     });
  //   }

  //   data.group = groups;

  //   //=====================TAKE USER INFO FROM SESSION=====================//
  //   data.createdBy = sessionStorage.getItem("username");

  //   data.tenantId = decryptTokenId(sessionStorage.getItem("tenantId"));

  //   // data.createdBy = "info@greenwave.co.in";

  //   let createdOn = new Date();

  //   createdOn.setHours(createdOn.getHours() + 5);

  //   createdOn.setMinutes(createdOn.getMinutes() + 30);

  //   data.createdOn = createdOn.toISOString();

  //   let modifiedOn = new Date();

  //   modifiedOn.setHours(modifiedOn.getHours() + 5);

  //   modifiedOn.setMinutes(modifiedOn.getMinutes() + 30);

  //   data.modifiedOn = modifiedOn.toISOString();

  //   let passwordExpiryDate = new Date();

  //   passwordExpiryDate.setHours(passwordExpiryDate.getHours() + 5);

  //   passwordExpiryDate.setMinutes(passwordExpiryDate.getMinutes() + 30);

  //   passwordExpiryDate.setDate(
  //     passwordExpiryDate.getDate() + data.passwordExpiryDuration
  //   );

  //   data.passwordExpiryDate = passwordExpiryDate.toISOString();

  //   console.log(data.passwordExpiryDate);

  //   const addUser = async () => {
  //     const options = {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(data),
  //     };

  //     console.log(options.body);

  //     await fetch("http://localhost:8082/usermodule/adduser", options)
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         console.log(data);
  //       });
  //   };

  //   addUser();

  //   setUserUpdated(!userUpdated);
  // };

  // const handleUpdateUser = (data) => {
  //   data.tenantId = decryptTokenId(sessionStorage.getItem("tenantId"));

  //   const updateUser = async () => {
  //     const options = {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(data),
  //     };

  //     console.log(options.body);

  //     await fetch("http://localhost:8082/usermodule/adduser", options)
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         data.status_code === 200
  //           ? console.log(data)
  //           : console.log(data.error);

  //         console.log(data);
  //       });
  //   };

  //   updateUser();

  //   setDashBoardVisible(!dashBoardVisible);
  //   setUserUpdated(!userUpdated);
  // };

  // let buttonStyle = {
  //   position: "sticky",
  //   fontSize: "2rem",
  //   padding: 20,
  //   bottom: 500,
  //   left: 1900,
  //   opacity: 90,
  //   backgroundColor: "red",
  // };

  const renderHeader = () => {
    return (
      <div
        className="table-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          margin: "0rem 0.8rem",
        }}
      >
        {/* <h4 className="mx-0 my-1">Manage Asset Groups</h4> */}
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            type="search"
            className="p-inputtext-sm"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Keyword Search"
          />
        </span>
      </div>
    );
  };

  const header = renderHeader();

  const onRowUnselect = (event) => {
    toast.current.show({
      severity: "warn",
      summary: "User Unselected",
      detail: `Name: ${event.data.name}`,
      life: 3000,
    });
  };

  const onRowSelect = (event) => {
    toast.current.show({
      severity: "info",
      summary: "User Selected",
      detail: `Name: ${event.data.userName}`,
      life: 3000,
    });
    console.log("Current Event : ", event);
    navigate("/workflow/userDetails", { state: event.data });

    // if (isLoginButtonClicked === false && isChangePasswordClicked === false) {
    //   setDashBoardVisible(true);
    // } else {
    //   isLoginButtonClicked = false;
    //   isChangePasswordClicked = false;
    // }

    // alert('ss');
    // console.log(toast);

    // console.log(event);

    // alert(event.data.userName);

    // alert(dashBoardVisible);

    // setSelectedUser(event.data);
  };

  const renderAdminButton = (rowData) => {
    // console.log(rowData);

    return (
      <AdminButton
        text={rowData.g360Admin ? "G360 Admin" : null}
        adminStatus={rowData.g360Admin}
      ></AdminButton>
    );
  };

  // const renderStatusButton = (rowData) => {
  //   return (
  //     <ActiveStatus
  //       text={rowData.active ? "Active" : "Inactive"}
  //       status={rowData.active}
  //     ></ActiveStatus>
  //   );
  // };

  // const changePasswordClickHandler = () => {
  //   isChangePasswordClicked = true;

  //   setChangePassowordDialogVisible(true);
  // };

  // const onChangePasswordHideHandler = () => {
  //   setChangePassowordDialogVisible(false);
  // };

  // const [passwordChanged, setPasswordChanged] = useState(false);

  // const passwordChangeHandler = (data) => {
  //   const changePassword = async () => {
  //     // user.password = data.password;

  //     console.log(data);

  //     const options = {
  //       method: "PUT",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(data),
  //     };

  //     await fetch("http://localhost:8082/usermodule/changepassword", options)
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         console.log(data);

  //         if (data.status_code === 200) toast.current.show({});
  //       });
  //   };

  //   changePassword();

  //   setPasswordChanged(true ? false : true);
  // };

  // const renderChangePassword = () => {
  //   return (
  //     // <ChangePassword
  //     //   passwordChanged={passwordChanged}
  //     //   user={selectedUser}
  //     //   visible={changePassowordDialogvisible}
  //     //   changePasswordClickHandler={changePasswordClickHandler}
  //     //   hideHandler={onChangePasswordHideHandler}
  //     //   passwordChangeHandler={passwordChangeHandler}
  //     // ></ChangePassword>
  //     <Button>
  //       Change Password
  //     </Button>
  //   );
  // };

  // const userNameWithAvater = () => {
  //   return (
  //     <>
  //       <p>{userName}</p>
  //     </>
  //   );
  // };

  let isLoginButtonClicked = false;
  let isChangePasswordClicked = false;

  // const onLogButtonHandler = (event) => {
  //   // setDashBoardVisible(false);

  //   setLogDialogVisible(true);

  //   // alert(selectedUser.userID);

  //   console.log(event);

  //   isLoginButtonClicked = true;
  // };

  // const onLogbookHideHandler = () => {
  //   setLogDialogVisible(false);
  // };

  // useEffect(() => {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  //     },
  //   };

  //   const fetchTransactions = async () => {
  //     await fetch(
  //       "http://localhost:8082/usermodule/gettransactionbyuserid?userId=" +
  //         selectedUser.userId,
  //       options
  //     )
  //       .then((resp) => resp.json())
  //       .then((data) => {
  //         console.log(data);

  //         transactions = [...data];

  //         setTransactions(data);

  //         // console.log(data);

  //         // console.log(transactions);
  //       });
  //   };

  //   fetchTransactions();
  // }, [selectedUser]);

  // const renderLogButton = (rowData) => {
  //   const fetchTransactionsByUserId = async () => {};

  //   fetchTransactionsByUserId();

  //   console.log(transactions);

  //   return (
  //     <LogButton
  //       trData={transactions}
  //       onClickHandler={onLogButtonHandler}
  //       isClicked={isLoginButtonClicked}
  //       onHideHandler={onLogbookHideHandler}
  //       visible={logDialogVisibile}
  //     ></LogButton>
  //   );
  // };

  //*For  Logs of the user i.e transactionData
  const renderTransactionLogButton = (rowData) => {
    return (
      <Button
        // label="Log"
        rounded
        icon="pi pi-file" // Add the PrimeIcon for a lock
        severity="info"
        onClick={() => handleTransactions(rowData)}
      />
    );
  };

  const handleTransactions = async (rowData) => {
    console.log(rowData); // This will log the entire row data related to the button
    const userTransactions = await getTransactionsDataByUserId(rowData.userID);
    console.log(userTransactions);

    if (userTransactions) {
      const formattedTransactions = userTransactions.map((transaction) => {
        return {
          ...transaction,
          // timestamp: dayjs(transaction.timestamp).format("D MMM YY h:mm A"), // Formats the timestamp to AM/PM
          timestamp: formatDatetime(dayjs(transaction.timestamp)),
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
  

  const allowExpansion = (rowData) => {
    return rowData.orders?.length > 0;
  };

  //*for change password
  const renderChangePassword = (rowData) => {
    return (
      <Button
        rounded
        // label="Change Password"
        icon="pi pi-key" // Add the PrimeIcon for a lock
        severity="warning"
        onClick={() => changePasswordClickHandler(rowData)} // Handle the click event
        // className="p-button-primary" // Optional: Add your desired button style
      />
    );
  };
  const changePasswordClickHandler = (rowData) => {
    console.log("change password clicked : ", rowData);
    setChangePasswordData({ ...changePasswordData, userData: rowData });
    setChangePassowordDialogVisible(true);
  };

  const handlePasswordChange = async () => {
    console.log("handlePasswordChange() called : ", changePasswordData);
    if (
      changePasswordData.passwordData === "" ||
      changePasswordData.confirmPasswordData === ""
    ) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Fill the required data !",
        life: 3000,
      });
      return;
    }
    if (
      changePasswordData.passwordData !== changePasswordData.confirmPasswordData
    ) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Password does not match !",
        life: 3000,
      });
      return;
    }
    const updatedpassword = changePasswordData.passwordData;
    const updatedUser = {
      ...changePasswordData.userData,
      password: updatedpassword,
    };
    console.log("Final Updated User : ", updatedUser);
    const userData = await changeUserPassword(updatedUser);
    if (userData) {
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Password changed successfully!",
        life: 3000,
      });
      setChangePassowordDialogVisible(false);
      setChangePasswordData({
        userData: {},
        passwordData: "",
        confirmPasswordData: "",
      });
    } else {
      toast.current.show({ severity: "error", summary: "Error", life: 3000 });
    }
  };

  const renderGroups = (rowData) => {
    const groups = rowData?.group[0]?.groupName;
    const fullGroupDate = rowData.group?.map((group) => group.groupName);
    let groupsStr = fullGroupDate.join(",");
    let groupArray = fullGroupDate.length;
    console.log(`arrayLength${groupArray}`);
    return (
      <>
        <Tooltip
          title={groupsStr}
          slotProps={{
            popper: {
              sx: {
                [`&.${tooltipClasses.popper}[data-popper-placement*="bottom"] .${tooltipClasses.tooltip}`]:
                  {
                    marginTop: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="top"] .${tooltipClasses.tooltip}`]:
                  {
                    marginBottom: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="right"] .${tooltipClasses.tooltip}`]:
                  {
                    marginLeft: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="left"] .${tooltipClasses.tooltip}`]:
                  {
                    marginRight: "0px",
                  },
              },
            },
          }}
          placement="right"
        >
          {groupArray > 1 ? (
            <div>
              <IconButton sx={{ padding: 0 }}>
                <Badge
                  anchorOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  badgeContent={groupArray}
                  color="secondary"
                >
                  <Chip label={groups} />
                </Badge>
              </IconButton>
            </div>
          ) : (
            <Chip label={groups} />
          )}
        </Tooltip>
      </>
    );
  };

  const StyledBadge = styled(Badge)(({ theme, active }) => ({
    "& .MuiBadge-badge": {
      backgroundColor: active ? "#059212" : "red",
      //color: "#44b700",
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
      "&::after": {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        //animation: "ripple 1.2s infinite ease-in-out",
        // border: "1px solid currentColor",
        content: '""',
      },
    },
  }));

  const convertToInitials = (name) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (
        parts[0].charAt(0).toUpperCase() + parts[1].charAt(0).toUpperCase()
      );
    } else if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    } else {
      return "";
    }
  };

  const userInfo = (rowData) => {
    const backgroundColor = newColors[0];
    console.log(`checkColor ${backgroundColor}`);

    // newColors.forEach((itm, idx) => console.log("SERESRES",itm));

    return (
      <>
        <div
          style={{
            display: "flex",
            columnGap: "1rem",
            alignItems: "center",
            marginLeft: "2rem",
          }}
        >
          <>
            <Tooltip placement="bottom">
              <StyledBadge
                overlap="circular"
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                variant="dot"
                active={rowData.active}
              >
                <Avatar
                  sizes=""
                  sx={{
                    marginLeft: "auto",
                    bgcolor: rowData.avatarBgColor,
                    fontSize: "0.95rem",
                    width: 32,
                    height: 32,
                  }}
                >
                  {convertToInitials(rowData.userName)}
                </Avatar>
              </StyledBadge>
            </Tooltip>
          </>
          <div style={{ display: "grid", justifyItems: "start" }}>
            <Typography sx={{fontSize:"0.9rem"}}>{rowData.userName}</Typography>
            {renderAdminButton(rowData)}
          </div>
        </div>
      </>
    );
  };


  const handleTabChange=(event,newValue)=>
  {
    console.log('handleTabChange')
    setLoader(true)
    if(newValue=== "2")
    {
      console.log("Current Tab is Inactive Users")
      const inactiveUsers=rows.filter(user=>!user.active)
      setFilteredRows(inactiveUsers)
      setCurrentTab(newValue)
      setLoader(false)
      return;
    }

    
    const activeUsers=rows.filter(user=>user.active)
    setFilteredRows(activeUsers)
    setCurrentTab(newValue)
    setLoader(false)


  }

  return (
    <>
    <Container maxWidth="lg" sx={{ padding: "0 !important" }}>
      <div className="Admin">
     
        <Toast ref={toast} style={{ zIndex: "9999" }} />
        {/* <Card>
          <CurrentUserStatus
            className="currentUserStatus"
            usersCount={rows.length}
          ></CurrentUserStatus>
        </Card> */}

        <Card>
       
          <DataTable
            value={filteredRows}
            paginator
            stripedRows
            showGridlines={isMobile?true:false}
            rows={10}
            rowsPerPageOptions={[10, 15, 25, 50]}
            emptyMessage={
              loader ? (
                <ProgressBar
                  mode="indeterminate"
                  style={{ height: "6px" }}
                ></ProgressBar>
              ) : (
                "No Data Available"
              )
            }
            globalFilter={globalFilter}
            header={
              <>
                <div
                  style={{
                    display: isMobile ? "" : "flex",
                    alignItems: "center",
                    // justifyContent: "flex-end",
                    justifyContent:"space-between"
                  }}
                >
                  {/* <Typography
                    sx={{ fontWeight: 600, fontSize: isMobile ? "0.8rem" : "" }}
                  >
                    Edit Existing User
                  </Typography> */}

                   <TabContext value={currentTab}>
    <TabList onChange={handleTabChange} centered>
    <Tab
  label={
    <Badge
      badgeContent={rows.filter((user) => user.active).length}
      color="success"
      sx={{ '.MuiBadge-badge': { fontSize: '0.5rem' } }} // Adjust badge font size
    >
      <div style={{ display: 'flex', alignItems: 'center', marginRight: ".9rem" }}>
        <StyledBadge
          overlap="circular"
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          variant="dot"
          active={true}
        />
        <span style={{ marginLeft: '.7rem' }}>Active Users</span>
      </div>
    </Badge>
  }
  value="1"
  sx={{ textTransform: 'none', fontWeight: 600 }} // Custom styling for the tab
/>

<Tab
  label={
    <Badge
      badgeContent={rows.filter((user) =>!user.active).length}
      color="error"
      sx={{ '.MuiBadge-badge': { fontSize: '0.5rem' } }} // Adjust badge font size
    >
      <div style={{ display: 'flex', alignItems: 'center', marginRight: ".9rem" }}>
        <StyledBadge
          overlap="circular"
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          variant="dot"
          active={false}
        />
        <span style={{ marginLeft: '.7rem' }}>Inactive Users</span>
      </div>
    </Badge>
  }
  value="2"
  sx={{ textTransform: 'none', fontWeight: 600 }} // Custom styling for the tab
/>
    </TabList>
  </TabContext>
                  <div
                    style={{
                      display: isMobile ? "grid" : "flex",
                      alignItems: "center",
                      justifyItems:"center"
                    }}
                  >
                    {/* <CurrentUserStatus
                      className="currentUserStatus"
                      usersCount={rows.filter((user) => user.active).length}
                    ></CurrentUserStatus> */}
                    <div>
                      <span className="p-input-icon-left">
                        <i className="pi pi-search" />
                        <InputText
                          type="search"
                          size=""
                          className="p-inputtext-sm"
                          onInput={(e) => setGlobalFilter(e.target.value)}
                          placeholder="Keyword Search"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </>
            }
            // selectionMode={rowSelectionMode}
            selectionMode={"single"}
            // stripedRows="true"
            // selection={selectedUser}
            // onSelectionChange={(e) => setSelectedUser(e.value)}
            // dataKey="userId"
            onRowClick={onRowSelect}
            onRowUnselect={onRowUnselect}
            metaKeySelection={true}
            size={"small"}
            className="UserInfoTableStyle"
            tableStyle={{ fontSize: "0.9rem" }}
          >
            <Column
              sortable
              header="User Name"
              body={userInfo}
              headerStyle={{
                fontSize: "0.8rem",
                width: "20rem",
              }}
              field="userName"
              bodyStyle={{ textAlign: "center" }}
            ></Column>
            <Column
              //headerStyle={{ fontSize: "0.8rem", width: "20rem" }}
              sortable
              field="userID"
              header="Email ID"
              bodyStyle={{ textAlign: "center" }}
            ></Column>
            {/* <Column
              headerStyle={{ fontSize: "0.8rem" }}
              field="userName"
              header="Name"
              
              bodyStyle={{ textAlign: "center" }}
            ></Column> */}
            <Column
              headerStyle={{
                fontSize: "0.8rem",
                width: "20rem",
              }}
              sortable
              field="phone"
              header="Phone Number"
              bodyStyle={{ textAlign: "center" }}
            ></Column>
            <Column
              headerStyle={{
                fontSize: "0.75rem",
                width: "12rem",
              }}
              field="group"
              header="User Group"
              body={renderGroups}
              bodyStyle={{ textAlign: "center" }}
              sortable
            ></Column>
            {/* <Column
              headerStyle={{ fontSize: "0.8rem" }}
              field="g360Admin"
              header="G360Admin"
              bodyStyle={{ textAlign: "center" }}
              body={renderAdminButton}
            ></Column> */}
            {/* <Column
              headerStyle={{ fontSize: "0.8rem" }}
              field="active"
              header="Status"
              bodyStyle={{ textAlign: "center" }}
              body={renderStatusButton}
            ></Column> */}

            <Column
              headerStyle={{
                fontSize: "0.75rem",
                width: "12rem",
              }}
              header="Reset Password"
              bodyStyle={{ textAlign: "center" }}
              body={renderChangePassword}
            ></Column>

            <Column
              headerStyle={{
                fontSize: "0.8rem",
                width: "8rem",
              }}
              header="Logs"
              bodyStyle={{ textAlign: "center" }}
              body={renderTransactionLogButton}
            ></Column>
          </DataTable>
        </Card>

        {/* <Button style={buttonStyle} label="" onClick={() => setVisible(true)}>
          <i className="pi pi-user-plus"></i>
        </Button> */}
        {isMobile ||
        <Tooltip title="Add User" placement="top">
          <Fab
            size="large"
            variant="extended"
            color="secondary"
            aria-label="add"
            sx={{ position: "fixed", left: "94%", bottom: "5%" }}
            onClick={() => navigate("/workflow/userDetails")}
          >
            {/* <AddIcon /> */}
            <i className="pi pi-user-plus"></i>

            <Badge
              //badgeContent={overviewTableData.length}
              color="primary"
            ></Badge>
          </Fab>
        </Tooltip>
        }
        {/* <AddUserDialog
          visible={visible}
          onHideHandler={() => setVisible(false)}
          user={selectedUser}
          allGroups={allGroups}
          allDepartments={allDepartments}
          allUsers={rows}
          groupAddedController={groupAddedController}
          deptAddedController={deptAddedController}
          deptUpdateController={deptUpdateController}
          allOp360Pages={allOp360Pages}
          allG360Pages={allG360Pages}
          handleAddUser={handleAddUser}
        ></AddUserDialog>

        <UserDashboard
          user={selectedUser}
          allGroups={allGroups}
          allDepartments={allDepartments}
          userGroups={groupsByUserId}
          visible={dashBoardVisible}
          onDashboardHideHandler={() => setDashBoardVisible(false)}
          groupAddedController={groupAddedController}
          deptAddedController={deptAddedController}
          deptUpdateController={deptUpdateController}
          allOp360Pages={allOp360Pages}
          allG360Pages={allG360Pages}
          handleUpdateUser={handleUpdateUser}
        ></UserDashboard> */}

        {/* <UserTable users={rows}></UserTable> */}

        {/* <MyContext.Provider allUsers={rows}></MyContext.Provider> */}

        {/* Change Password Dialog */}

        <Dialog
       header={(
        <>
            Change Password: 
            <Chip 
                label={changePasswordData.userData.userName+" ( "+changePasswordData.userData.userID+" )"} 
                variant="filled" 
                color="primary" 
                size="small" 
                style={{ marginLeft: 8 }}
            />
        </>
    )}
          visible={changePassowordDialogvisible}
          style={{ width:isMobile?"95%" :"50vw" }}
          onHide={() => {
            if (!changePassowordDialogvisible) return;
            setChangePasswordData({
              userData: {},
              passwordData: "",
              confirmPasswordData: "",
            });
            setChangePassowordDialogVisible(false);
          }}
        >
          <div>
            <br />
            <FloatLabel>
              <Password
                value={changePasswordData.passwordData}
                invalid={changePasswordData.passwordData === ""}
                onChange={(e) =>
                  setChangePasswordData({
                    ...changePasswordData,
                    passwordData: e.target.value,
                  })
                }
                toggleMask
              />
              <label htmlFor="passwordData"> Old Password</label>
            </FloatLabel>
            <br />
            <FloatLabel>
              <Password
                invalid={
                  changePasswordData.passwordData === "" ||
                  changePasswordData.passwordData !==
                    changePasswordData.confirmPasswordData
                }
                value={changePasswordData.confirmPasswordData}
                onChange={(e) =>
                  setChangePasswordData({
                    ...changePasswordData,
                    confirmPasswordData: e.target.value,
                  })
                }
                toggleMask
              />
              <label htmlFor="confirmPasswordData">Confirm Password</label>
            </FloatLabel>
            <br />
            <Button
              label="Save"
              severity="success"
              icon="pi pi-save"
              onClick={handlePasswordChange}
            />
          </div>
        </Dialog>

        {/* TransactionsDialog */}
        <Dialog
          visible={transactionsDialog}
          style={{ width:isMobile?"95%" :"50vw" }}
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
     
    </Container>
    {isMobile &&
    <AppBar position="fixed" color="primary" sx={{ top: 'auto', bottom: 0 }}>
    <BottomNavigation showLabels >
        <BottomNavigationAction label="Add User" onClick={() => navigate("/workflow/userDetails")} icon={<PersonAddIcon color="primary"/>} />
      </BottomNavigation>
      </AppBar>
    }
    </>
  );
}
