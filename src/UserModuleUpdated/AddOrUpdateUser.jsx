import * as React from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useState } from 'react';
import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { ToggleButton } from 'primereact/togglebutton';
import { Button, Chip } from '@mui/material';
import { InputNumber } from 'primereact/inputnumber';
import { ListBox } from 'primereact/listbox';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';


export default function AddOrUpdateUser() {
  const [tabValue, setTabValue] = React.useState('1');

  const handleChange = (event, newValue) => {
    const newTab=parseInt(tabValue)+1
    setTabValue(newTab.toString());
  };

function createUser(
    userId,
    userName,
    password,
    phone,
    g360HomePage,
    workFlowHomePage,
    g360Admin,
    active,
    createdOn,
    modifiedOn,
    createdBy,
    modifiedBy,
    department,
    firstLoginRequired,
    passwordExpiryDuration,
    passwordExpiryDate,
    lastLogIn,
    tenantId,
    aliasName,
    source,
    group ,
    allotedPages,
    g360AllottedPageList,
    workflowAllottedPageList ,
    allG360PageList ,
    allWorkflowPageList
) {
    return {
        userId: userId,
        userName: userName,
        password: password,
        phone: phone,
        g360HomePage: g360HomePage,
        workFlowHomePage: workFlowHomePage,
        g360Admin: g360Admin,
        active: active,
        createdOn: createdOn,
        modifiedOn: modifiedOn,
        createdBy: createdBy,
        modifiedBy: modifiedBy,
        department: department,
        firstLoginRequired: firstLoginRequired,
        passwordExpiryDuration: passwordExpiryDuration,
        passwordExpiryDate: passwordExpiryDate,
        lastLogIn: lastLogIn,
        tenantId: tenantId,
        aliasName: aliasName,
        source: source,
        group: group,
        allotedPages: allotedPages,
        g360AllottedPageList: g360AllottedPageList,
        workflowAllottedPageList: workflowAllottedPageList,
        allG360PageList: allG360PageList,
        allWorkflowPageList:allWorkflowPageList
    };
}


const [userDetails, setUserDetails] = useState(createUser(
    'user@gmail.com',
    'JohnDoe',
    'password123',
    '1234567890',
    'http://g360homepage.com',
    'http://workflowhomepage.com',
    true,
    true,
    '2024-07-05',
    '2024-07-05',
    'Admin',
    'Admin',
    'Software',
    true,
    30,
    '2024-08-05',
    '2024-08-05',
    'tenant123',
    'JDoe',
    'internal',
    ['Admin','Automation'],
    
    ['Admin'],
    [],
    ['Admin'],
    [],
    ['Activity Reviewer', 'Admin','Asset Master']
));


const handleInputChange = (e) => {
    const { value } = e.target;
    setUserDetails((prevState) => ({
        ...prevState,
        userId: value
    }));
};





const handleBack = () => {
    if (parseInt(tabValue) > 1) {
      setTabValue((parseInt(tabValue)  - 1).toString());
    }
  };
  const validateEmail = (email) => {
    // Regular expression for basic email validation
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };



  const inactiveStyle = !userDetails.active
  ? { backgroundColor: 'red', borderColor: 'red', color: 'white' }
  : {};
  return (
    <Box sx={{ width: "100%", typography: "body1" }}>
      <TabContext value={tabValue}>
        {tabValue}
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <TabList>
            <Tab label="User Information" value="1" />
            <Tab label="Authentication" value="2" />
            <Tab label="Page Allocation" value="3" />
            <Tab label="HomePage" value="4" />
            <Tab label="Review & Confirm" value="5" />
          </TabList>
        </Box>

        <TabPanel value="1">
          <br />
          <FloatLabel>
            <InputText
              id="userId"
              value={userDetails.userId}
              onChange={handleInputChange}
              invalid={!validateEmail(userDetails.userId)}
            />
            {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
            <label for="Email Id">Email Id</label>
            
          </FloatLabel>
          {!validateEmail(userDetails.userId) && (
        <small className="p-error">Please enter a valid email address</small>
      )}
 <br />
          <br />

          <FloatLabel>
            <InputText
              id="phone"
              value={userDetails.userName}
              onChange={(event) => {
                setUserDetails((prevState) => ({
                  ...prevState,
                  userName: event.target.value,
                }));
              }}
              //   invalid={true}
            />
            {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
            <label for="UserName">UserName</label>
          </FloatLabel>

          <br />

          <FloatLabel>
            <InputText
              id="phone"
              type="number"
     
              value={userDetails.phone}
              onChange={(event) => {
                const formattedValue = event.target.value.slice(0, 10); // Limit to 10 digits
                setUserDetails((prevState) => ({
                  ...prevState,
                  phone: formattedValue,
                }));
              }}
        
              //   invalid={true}
            />
            {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
            <label for="phone">Phone Number</label>
          </FloatLabel>

          <br />

          <div >
          
            <div >
            <div style={{ margin: 0, paddingBottom: '5px' ,fontSize:'.9rem' }}>Select Groups</div>
              <MultiSelect
              
               style={{
                 // maxWidth: '300px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
                value={userDetails.group}
                options={["Admin", "Automation", "Engineer"]}
                onChange={(e) => {
                  setUserDetails((prevState) => ({
                    ...prevState,
                    group: e.value,
                  }));
                }}
                placeholder="Select Groups"
                filter={true}
                display="chip"
                
              />
            </div>
          </div>

          <br />

          <div>
          <div style={{ margin: 0, paddingBottom: '5px',fontSize:'.9rem' }}>Select a Department</div>
            <Dropdown
              value={userDetails.department}
              onChange={(e) => {
                setUserDetails((prevState) => ({
                  ...prevState,
                  department: e.value,
                }));
              }}
              options={["Admin", "Administrator", "Software"]}
              placeholder="Select a department"
            />
          </div>

          <br />

          <div>
          <div style={{ margin: 0, paddingBottom: '5px',fontSize:'.9rem' }}>G360 Admin</div>
            <ToggleButton
              onLabel="Yes"
              offLabel="No"
              onIcon="pi pi-check"
              offIcon="pi pi-times"
              checked={userDetails.g360Admin}
              onChange={(e) => {
                setUserDetails((prevState) => ({
                  ...prevState,
                  g360Admin: e.value,
                }));
              }}
            />
          </div>

          <br />

          <div>
          <div style={{ margin: 0, paddingBottom: '5px',fontSize:'.9rem' }}>Status</div>
            <ToggleButton
            // style={!userDetails.active?{}:{ backgroundColor: 'red', borderColor: 'red', color: 'white' }}
            // style={{background:'red !important'}}
            // style={inactiveStyle}
              onLabel="Active"
              offLabel="Inactive"
              onIcon="pi pi-check"
              offIcon="pi pi-times"
              checked={userDetails.active}
              onChange={(e) => {
                setUserDetails((prevState) => ({
                  ...prevState,
                  active: e.value,
                }));
              }}
            />
          </div>

          {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
        </TabPanel>

        <TabPanel value="2">
  <div>
    <div style={{ marginBottom: '1rem',display:'flex',alignItems:'center' }}>
      <div style={{ marginRight: '1rem' }}>First Log in required password change</div>
      <div>
        <ToggleButton
          onLabel="Yes"
          offLabel="No"
          onIcon="pi pi-check"
          offIcon="pi pi-times"
          checked={userDetails.firstLoginRequired}
          onChange={(e) => {
            setUserDetails((prevState) => ({
              ...prevState,
              firstLoginRequired: e.value,
            }));
          }}
        />
      </div>

    </div>

    <div style={{ display: 'flex', alignItems: 'center', marginTop: '1rem' }}>
      <div style={{ marginRight: '1rem' }}>Password Expiry Duration (days)</div>
      <div>
        <InputNumber
         
          value={userDetails.passwordExpiryDuration}
          onValueChange={(e) => {
            setUserDetails((prevState) => ({
              ...prevState,
              passwordExpiryDuration: e.value,
            }));
          }}
          showButtons
          style={{ marginLeft: '0.5rem' }}
        />
       
      </div>
    </div>
  </div>
</TabPanel>


<TabPanel value="3">
  <div>
  <h3>OP360 Pages</h3>
    <ListBox 
      filter 
      multiple
      value={userDetails.workflowAllottedPageList} 
      onChange={(e) => {
        setUserDetails((prevState) => ({
          ...prevState,
          workflowAllottedPageList: e.value,
        }));
      }} 
      options={userDetails.allWorkflowPageList} 
      itemTemplate={(option) => (
        <div>
          <input 
            type="checkbox" 
            checked={userDetails.workflowAllottedPageList.includes(option)} 
            readOnly 
            style={{ marginRight: '0.5rem' }} 
          />
          {option}
        </div>
      )}
    />
  </div>

  <div>
  <h3>G360 Pages</h3>
    <ListBox 
      filter 
      multiple
      value={userDetails.g360AllottedPageList} 
      onChange={(e) => {
        setUserDetails((prevState) => ({
          ...prevState,
          g360AllottedPageList: e.value,
        }));
      }} 
      options={userDetails.allG360PageList} 
      itemTemplate={(option) => (
        <div>
          <input 
            type="checkbox" 
            checked={userDetails.g360AllottedPageList.includes(option)} 
            readOnly 
            style={{ marginRight: '0.5rem' }} 
          />
          {option}
        </div>
      )}
    />
  </div>
</TabPanel>


        <TabPanel value="4">
            <div>

            <h3>OP360 Homepage</h3>
            <Dropdown
              value={userDetails.workFlowHomePage}
              onChange={(e) => {
                setUserDetails((prevState) => ({
                  ...prevState,
                  workFlowHomePage: e.value,
                }));
              }}
              options={userDetails.workflowAllottedPageList}
              placeholder="Select an OP360 Homepage"
            />
            </div>


<div>

<h3>G360 Homepage</h3>
<Dropdown
  value={userDetails.g360HomePage}
  onChange={(e) => {
    setUserDetails((prevState) => ({
      ...prevState,
      g360HomePage: e.value,
    }));
  }}
  options={userDetails.g360AllottedPageList}
  placeholder="Select a G360 Homepage"
/>

            </div>
        </TabPanel>

        <TabPanel value="5">
  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>Email</div>
    <div>{userDetails.userId}</div>
  </div>

  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>UserName</div>
    <div>{userDetails.userName}</div>
  </div>

  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>Phone Number</div>
    <div>{userDetails.phone}</div>
  </div>

  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>User Department</div>
    <div>{userDetails.department}</div>
  </div>


<div style={{ display: 'flex', flexDirection: 'row',alignItems:'center' ,marginBottom:'20px' }}>
  <div style={{ minWidth: '170px', fontWeight: 'bold', marginBottom: '5px' }}>UserGroups</div>
  <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
    {userDetails.workflowAllottedPageList.map((group, index) => (
      <Chip key={index} label={group}/>
    ))}
  </div>
</div>


<div style={{ display: 'flex', flexDirection: 'row',alignItems:'center',marginBottom:'20px' }}>
  <div style={{ minWidth: '170px', fontWeight: 'bold', marginBottom: '5px' }}>Alloted Pages</div>
  <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
    {userDetails.allotedPages.map((group, index) => (
      <Chip key={index} label={group}/>
    ))}
  </div>
</div>


<div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>Green360 Homepage</div>
    <div>{userDetails.g360HomePage}</div>
  </div>

  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>OP360 Homepage</div>
    <div>{userDetails.workFlowHomePage}</div>
  </div>

  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
    <div style={{ minWidth: '170px', fontWeight: 'bold' }}>Green360 Admin</div>
    {userDetails.g360Admin ? (
    <CheckCircleOutlineIcon style={{ color: 'green' }} />
  ) : (
    <CancelIcon style={{ color: 'red' }} />
  )}
  </div>


  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
  <div style={{ minWidth: '170px', fontWeight: 'bold' }}>Status</div>
  {userDetails.active ? (
    <CheckCircleOutlineIcon style={{ color: 'green' }} />
  ) : (
    <CancelIcon style={{ color: 'red' }} />
  )}
</div>



</TabPanel>

      </TabContext>
      {/* <pre>{JSON.stringify(userDetails, null, 2)}</pre> */}
      <div
        style={{
          display: "flex",
          justifyContent: tabValue === "1" ? "flex-end" : "space-between",
          marginTop: "1rem",
        }}
      >
       {tabValue !== "1" && (
  <Button
    variant="contained"
    color="primary"
    onClick={handleBack}
    disabled={tabValue === "1"}
  >
    Back
  </Button>
)}
 {tabValue !== "5" && (
        <Button
          variant="contained"
          color="primary"
          onClick={handleChange}
          disabled={tabValue === "5"}
        >
          Next
        </Button>)}
      </div>
    </Box>
  );
}