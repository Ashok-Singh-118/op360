import { Dialog } from "primereact/dialog";
import { Steps } from "primereact/steps";
import { useEffect, useRef, useState } from "react";
// import AddTaskForm from "./AddTaskForm";
import {AddActivity} from "./AddActivity";
import { Formik, useFormik } from "formik";
import ActivityDetails from "./ActivityDetails";
import { Dropdown } from "primereact/dropdown";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import AddActivityDialog from "./AddActivityDialog";
import AssetTree from '../components/shared/tree/AssetTree.component';
import { Toast } from "primereact/toast";
import { MultiSelect } from "primereact/multiselect";



export default function AddTaskFormDialog(props){

    const [activeIndex,setActiveIndex] = useState(1);
    const [task,setTask] = useState({});
    const [selectedDepartmentList,setSelectedDepartmentList] = useState([]);
    const [selectedGroupList,setSelectedGroupList] = useState([]);
    const [assetGroup,setAssetGroup] = useState('');
    const toast = useRef(null);
    const [taskName,setTaskName] = useState('');
    const [reviewer,setReviewer] = useState('');
    const [activityDialogVisible,setActivityDialogVisible] = useState(false);
    const [treeData,setTreeData] = useState({});
    const [selectedNode,setSelectedNode] = useState({});

    const items = [
    {
        label: 'Task Creation',
        component : <p></p>
    },
    {
        label: 'Group and Department',
        component : <h1>Group and Dept</h1>
    },
    {
        label: 'Asset',
        component : <h1>Asset</h1>
    },
    {
        label: 'Activity',
        component : <AddActivity/>
    },
    {
        label: 'Confirmation',
        component : <h1>Confirmation</h1>
    }];

      
    const confirm1 = (event) => {
        confirmPopup({
            target: event.currentTarget,
            message: 'Are you sure you want to proceed?',
            icon: 'pi pi-exclamation-triangle',
            defaultFocus: 'accept',
        });
    };
  
    
    const formik = useFormik({
        initialValues: {
          taskName: '',
          groupName: '',
          deptName: '',
        },
        onSubmit: values => {
         
            // alert(JSON.stringify(values, null, 2));

            
            task.taskName = taskName;
            task.reviewer = reviewer.userName;

            task.userDeptsList = selectedDepartmentList;
            task.userGroupsList = selectedGroupList.map(group => group.groupName);
            task.assetGroup = assetGroup.GroupName;

            task.creator = 'subhajit.khasnobish@greenwave.co.in'
            
            
            console.log(task);

            props.addTaskHandler(task);

            setTaskName('');
            setReviewer('');
            setSelectedGroupList([]);
            setSelectedGroupList([]);
            setAssetGroup({});

            // formik.resetForm();
        },
      });


      useEffect(() => {

        const fetchAssetTree = async () => {
    
          await fetch('http://localhost:8084/tasks/getAssetTreebyAssetGroupId?assetGroupId='+assetGroup.GroupId)
          .then(resp => resp.json())
          .then(data => {
              
            setTreeData(data);
    
            console.log('tree',data);
            
          });
    
        }
    
        fetchAssetTree();
    
      },[assetGroup]);
    


    return <Dialog visible={props.visible} onHide={props.onHide} style={{position : 'absolute',height : '100rem',width : '60rem',textAlign : 'center'}} >

    {/* <Steps model={items} activeIndex={activeIndex} onSelect={(e) => setActiveIndex(e.index)} readOnly={false}/> */}


    <Formik>

<form onSubmit={formik.handleSubmit}>

   <Toast ref={toast}/>

   <span><h3>Task Name</h3></span>   
   <InputText value={taskName} placeholder="Enter task name" onChange={e => {
    
    setTaskName(e.target.value);

    console.log(e.target.value);

   }} required/>


   <span><h3>Select Reviewer</h3></span>   
   <Dropdown value={reviewer} placeholder="Select reviewer" options={props.users} optionLabel="userName" required
    onChange={e => {
    
    setReviewer(e.value);

    console.log(e.value);

   }}/>



  <span><h3>Select groups</h3></span>

  <MultiSelect  value={selectedGroupList} options={props.groups} optionLabel="groupName" placeholder="Select groups" onChange={(e) => {
      setSelectedGroupList(e.value);  

      console.log(e.value);
  }}/>



<span><h3>Select depts</h3></span>

   <MultiSelect value={selectedDepartmentList} options={props.depts} placeholder="Select departments" onChange={(e) => {
      setSelectedDepartmentList(e.value);  
  }}/>

<span><h3>Select Asset group</h3></span>
 
  <Dropdown value={assetGroup} options={props.assetGroups} optionLabel="GroupName" style={{position : 'relative', left : 55}} placeholder="Select Asset group" onChange={(e) => {
    
    setAssetGroup(e.target.value);

    console.log(e.target.value.GroupId);
  
    if(e.target.value === 'Default Asset Group'){

      <ConfirmPopup/>

      // DELETE ALL THE ACTIVITIES RELATED TO DEFAULT ASSET GROUP

    }

  }}/>

    <AssetTree data={treeData} setSelectedNodeFn={(node) => {
              console.log("first",node)
              setSelectedNode(node)}}/>


  
  <Button key='tr' type='button' onClick={() => setActivityDialogVisible(true)} label="add activity"
  style={{position : 'relative',top : 70, right : 110}}><i className="pi pi-plus"></i></Button>
  <AddActivityDialog visible={activityDialogVisible} onHide={() => setActivityDialogVisible(false)} assetGroup={assetGroup}
  logbooks={props.logbooks}/>

 
  <span style={{position : 'relative',top : 100}}>

  
  <ActivityDetails task={task} activityConnections={props.activityConnections}/>


  </span>


  <Button key='fd' label="add task" type="Submit"
   style={{position : 'relative',top : 70,right : 80}}/> 


</form>

</Formik>


    </Dialog>

    
}