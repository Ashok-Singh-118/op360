import { useState, useEffect, useRef } from 'react';
import '../Admin/css/Admin.css';
import AdminButton from '../components/shared/tag/AdminButton';
import ActiveStatus from '../components/shared/tag/ActiveStatus';
import ChangePassword from '../Admin/ChangePassword';
import { Button } from 'primereact/button';
import AddUserDialog from '../Admin/AddUserDialog';
import UserDashboard from '../Admin/UserDashboard';
import LogButton from '../Admin/LogButton';
import { Toast } from 'primereact/toast';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import CurrentUserStatus from '../Admin/CurrentUserStatus';
import { Tag } from 'primereact/tag';
import MyContext from '../taskmaster/MyContext';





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


export default function Admin() {

  const [rows, setRows] = useState([]);
  const [visible, setVisible] = useState(false);
  const [dashBoardVisible, setDashBoardVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [logDialogVisibile,setLogDialogVisible] = useState(false);
  const [allGroups,setAllGroups] = useState([]);
  const [groupsByUserId,setGroupsByUserId] = useState();
  const[allDepartments,setAllDepartments] = useState([]);

  const toast = useRef(null);
  const [groupAdded,setGroupAdded] = useState(false);
  const [departmentAdded,setDepartmentAdded] = useState(false);
  const [allOp360Pages,setAllOp360Pages] = useState([]);
  const [allG360Pages,setAllG360Pages] = useState([]);
  const [userUpdated,setUserUpdated] = useState(false);

  // let clickedCellUser = {};

  const usersDataUrl = 'http://localhost:8082/usermodule/allusers';

  const getTransactionsByUserId = 'http://localhost:8082/usermodule/gettransactionbyuserid?userId=';

  useEffect(() => {

    const fetchData = async () => {

      const options =  {
        method : 'GET',
        headers: {'Content-Type': 'application/json'},
      }

      await fetch(usersDataUrl)
        .then((resp) => resp.json())
        .then(data => {

          console.log(data.payload);

          // data.payload.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));

          setRows(data.payload);

          // console.log(rows);

        });
    }

    fetchData();

  }, [userUpdated]);

  useEffect(() => {

      const fetchTransactions = async (user) => {

        user = selectedUser;

        const options =  {
          method : 'GET',
          headers: {'Content-Type': 'application/json'},
        }

        await fetch(getTransactionsByUserId+user.userId,options)
        .then(resp => resp.json())
        .then((data) => {
          
          setTransactions(data.payload);
          
          console.log('transactions',transactions);

        });
      }

      fetchTransactions();

  },[selectedUser]);

  // based on if it's a newly added group, it will fetch all group details

  useEffect(() => {


    const options =  {
      method : 'GET',
      headers: {'Content-Type': 'application/json'},
    }


    const fetchAllGroups = async () => {

      await fetch('http://localhost:8082/usermodule/getallgroupdetails',options)
      .then(resp => resp.json())
      .then(data => {

          setAllGroups(data.payload);

          console.log('userGroups',allGroups);

      }); 

    }

    fetchAllGroups();

  },[groupAdded]);

  // based on selected user it will get the user details
  useEffect(() => {

    const fetchGroupNamesByUserId = async () => {

        await fetch('http://localhost:8082/usermodule/getgroupnamesbyuserid?userId='+selectedUser.userId)
        .then(resp => resp.json())
        .then((data) => {

            console.log(data.status_code);

            setGroupsByUserId(data.payload);

        },() => console.log(groupsByUserId));
    }

    fetchGroupNamesByUserId();

  },[selectedUser]);

  
  useEffect(() => {


      const fetchAllDepartments = async () => {

          await fetch('http://localhost:8082/usermodule/getalldeptartments')
              .then((resp) => resp.json())
              .then(data => { 
                
                setAllDepartments(data.payload);

                console.log(data);

              });
        
      }
      
      fetchAllDepartments();

  },
  [departmentAdded]);


  useEffect(() => {

    const fetchAllWorkflowPageList = async () => {

        await fetch('http://localhost:8082/usermodule/getallpagemap')
        .then(resp => resp.json())
        .then(data => {

          console.log(data.payload);

          setAllOp360Pages(data.payload.Op360);

          setAllG360Pages(data.payload.G360);

        });
    }

    fetchAllWorkflowPageList();

  },[]);

  const groupAddedController = (data) => {

      console.log(data.groupName);

      // data.phoneNumber = Number.parseInt(data.phoneNumber);

      const addGroup = async () => {

          const options =  {
          method : 'POST',
          headers: {'Content-Type': 'application/json'},
          body : JSON.stringify(data)};

          await fetch('http://localhost:8082/usermodule/addgroup',options)
          .then(resp => resp.json())
          .then(data => console.log(data.payload));
    }

      addGroup();

      setGroupAdded(groupAdded === true ? false : true);
  }

  // let [style, setStyle] = useState();

  // const groupAddedController = (data) => {

  //     // setGroupAdded(true);

  //     // alert('group added');

  //     // alert(data.groupName);
  // }

  const deptAddedController = (data) => {

      const addDepartment = async () => {

        const options =  {
          method : 'POST',
          headers: {'Content-Type': 'application/json'}
        };

        await fetch('http://localhost:8082/usermodule/adddept?departmentId='+data.deptName+'&departmentName='+data.deptName,options)
        .then(resp => resp.json())
        .then(data => console.log(data.payload));
      }

      addDepartment();

      setDepartmentAdded(departmentAdded === true ? false : true);

  }

  
  const handleAddUser = (data) => {

      delete data.values;

      data.phone = Number.parseInt(data.phone);

      let groups = [];

      if(data.group){
      data.group.forEach((group) => {

          groups.push(group.groupId);

      });
    }

      data.group = groups;

      //=====================TAKE USER INFO FROM SESSION=====================//
      // data.createdBy = sessionStorage.getItem('userId');

      data.createdBy = 'info@greenwave.co.in';

      let createdOn = new Date();

      createdOn.setHours(createdOn.getHours() + 5);

      createdOn.setMinutes(createdOn.getMinutes() + 30);

      data.createdOn = createdOn.toISOString();

      let modifiedOn =  new Date();

      modifiedOn.setHours(modifiedOn.getHours() + 5);

      modifiedOn.setMinutes(modifiedOn.getMinutes() + 30);

      data.modifiedOn = modifiedOn.toISOString();

      let passwordExpiryDate = new Date();

      passwordExpiryDate.setHours(passwordExpiryDate.getHours() + 5);

      passwordExpiryDate.setMinutes(passwordExpiryDate.getMinutes() + 30);

      passwordExpiryDate.setDate(passwordExpiryDate.getDate() + data.passwordExpiryDuration);

      data.passwordExpiryDate = passwordExpiryDate.toISOString();

      console.log(data.passwordExpiryDate);

      const addUser = async () => {

        const options =  {
          method : 'POST',
          headers: {'Content-Type': 'application/json'},
          body : JSON.stringify(data)
        };

          console.log(options.body);

        await fetch('http://localhost:8082/usermodule/adduser',options)
        .then(resp => resp.json())
        .then(data => {

          console.log(data);
        
        });
        }

      addUser();  	

      setUserUpdated(userUpdated === true ? false : true);
      
  }


  const handleUpdateUser = (data) => {

      const updateUser = async () => {

        const options =  {
          method : 'POST',
          headers: {'Content-Type': 'application/json'},
          body : JSON.stringify(data)
        };

          console.log(options.body);

        await fetch('http://localhost:8082/usermodule/adduser',options)
        .then(resp => resp.json())
        .then(data => {
         
          data.status_code === 200 ?  console.log(data.payload) : console.log(data.error)
          
          console.log(data); 
        });
      }

      updateUser();

      setUserUpdated(true ? false : true);

      }

  let buttonStyle = {
    position: 'sticky',
    fontSize: '2rem',
    padding: 20,
    bottom: 500,
    left: 1900,
    opacity: 90,
    backgroundColor: 'red'
  };


  const onRowUnselect = (event) => {
    toast.current.show({ severity: 'warn', summary: 'Product Unselected', detail: `Name: ${event.data.name}`, life: 3000 });

  };

  const onRowSelect = (event) => {
    
    toast.current.show({ severity: 'info', summary: 'User Selected', detail: `Name: ${event.data.userName}`, life: 3000 });

    if(isLoginButtonClicked === false && isChangePasswordClicked === false){
      setDashBoardVisible(true);
    }
    else {
      
      isLoginButtonClicked = false;
      isChangePasswordClicked = false;

    }

    // alert('ss');  
    // console.log(toast);

    console.log(event); 
    
    // alert(event.data.userName);

    // alert(dashBoardVisible);

    setSelectedUser(event.data); 
 
  };

  const renderAdminButton = (rowData) => {

    // console.log(rowData);

    return <AdminButton text={rowData.g360Admin ? 'yes' : 'no'} adminStatus={rowData.g360Admin}></AdminButton>
  };

  const renderStatusButton = (rowData) => {

    return <ActiveStatus text={rowData.active ? 'Active' : 'Inactive'} status={rowData.active}></ActiveStatus>
  }

  const[changePassowordDialogvisible,setChangePassowordDialogVisible] = useState(false);

  const changePasswordClickHandler = () => {

    isChangePasswordClicked = true;

    setChangePassowordDialogVisible(true);

  }

  const onChangePasswordHideHandler = () => {

      setChangePassowordDialogVisible(false);
  }

  const [passwordChanged, setPasswordChanged] = useState(false);

  const passwordChangeHandler = (data) => {

      const changePassword = async () => {

          // user.password = data.password;

          console.log(data);

          const options =  {
            method : 'PUT',
            headers: {'Content-Type': 'application/json'},
            body : JSON.stringify(data)};
  
          await fetch('http://localhost:8082/usermodule/changepassword',options)
          .then(resp => resp.json())
          .then(data => {

              console.log(data.payload);

              if(data.payload.status_code === 200)
              toast.current.show({});

          });
      }

      changePassword();

      setPasswordChanged(true ? false : true);

  }

  const renderChangePassword = () => {

    return <ChangePassword passwordChanged={passwordChanged} user={selectedUser} visible={changePassowordDialogvisible} changePasswordClickHandler={changePasswordClickHandler} hideHandler={onChangePasswordHideHandler} passwordChangeHandler={passwordChangeHandler}></ChangePassword>
  }

  let isLoginButtonClicked = false;
  let isChangePasswordClicked = false;

  const onLogButtonHandler = (event) => {

      // setDashBoardVisible(false);

      setLogDialogVisible(true);  

      // alert(selectedUser.userID);

      console.log(event);

      isLoginButtonClicked = true;

  };

  const onLogbookHideHandler = () => {

      setLogDialogVisible(false);

     }

     useEffect(() => {

          const fetchTransactions = async () => {

            await fetch('http://localhost:8082/usermodule/gettransactionbyuserid?userId=' + selectedUser.userId)
            .then((resp) => resp.json())
            .then((data) => {
              console.log(data.payload)
    
              // transactions = [...data.payload];
    
              setTransactions(data.payload);
    
              // console.log(data.payload);
    
              // console.log(transactions);
              
            });
    
          }

          fetchTransactions();
     },[selectedUser])

  const renderLogButton = (rowData) => {

    const fetchTransactionsByUserId = async () => {

    }

    fetchTransactionsByUserId();

    console.log(transactions);

    return <LogButton trData={transactions} onClickHandler={onLogButtonHandler} isClicked={isLoginButtonClicked} onHideHandler={onLogbookHideHandler} visible={logDialogVisibile} ></LogButton>

  }

  
  const groupStyle = {
      position : 'relative',
      backgroundColor: 'grey',
      width: 250,
      height: 30,
      borderRadius: 100,
      border : '1px solid white',
      color : 'white',
      fontSize : 18,
      padding : 25,
      top : 15,
      right : 5,
      marginBottom : 25
  }

  const renderGroups = (rowData) => {

      const groups = rowData.group;

      return (<div className="card flex justify-content-center">
              {
                groups.map(group => {

                  return (<div>
                  <Tag key={group.GroupId} style={groupStyle} value={group}></Tag>
                  
                  </div>);
                })
              }
              <br></br>
  </div>);
  }


  return (<div className='Admin'>
   
    <Toast ref={toast} />

    <CurrentUserStatus className='currentUserStatus' usersCount={rows.length}></CurrentUserStatus>
   
    <DataTable value={rows} selectionMode="single" stripedRows='true' selection={selectedUser} onSelectionChange={(e) => setSelectedUser(e.value)} dataKey="userId"
     onRowClick={onRowSelect} onRowUnselect={onRowUnselect} metaKeySelection={true} tableStyle={{ minWidth: '5rem',fontSize : 20, fontWeight:500 }}>

      <Column field="userId" header="User ID"></Column>
      <Column field="userName" header="Name"></Column>
      <Column field="phone" header="Phone Number"></Column>
      <Column field="group" header="User Group" body={renderGroups}></Column>
      <Column field="g360Admin" header="G360Admin" body={renderAdminButton}></Column>
      <Column field="active" header="Status" body={renderStatusButton}></Column>
      <Column header="Change Password" body={renderChangePassword}></Column>
      <Column header="Logs" body={renderLogButton}></Column>

    </DataTable>

    <Button style={buttonStyle} label='' onClick={() => setVisible(true)}><i className="pi pi-user-plus"></i></Button>

    <AddUserDialog visible={visible} onHideHandler={() => setVisible(false)}
    user={selectedUser} allGroups={allGroups} allDepartments={allDepartments} allUsers={rows}
    groupAddedController={groupAddedController} deptAddedController={deptAddedController}
    allOp360Pages={allOp360Pages} allG360Pages={allG360Pages} handleAddUser={handleAddUser}></AddUserDialog>

    <UserDashboard
     user={selectedUser} allGroups={allGroups} allDepartments={allDepartments} userGroups={groupsByUserId} visible={dashBoardVisible} onDashboardHideHandler={() => setDashBoardVisible(false)} groupAddedController={groupAddedController} deptAddedController={deptAddedController} allOp360Pages={allOp360Pages} allG360Pages={allG360Pages} handleUpdateUser={handleUpdateUser}> 
    </UserDashboard>

    {/* <UserTable users={rows}></UserTable> */}

    <MyContext.Provider allUsers={rows}></MyContext.Provider>
  
  </div>
  );
}