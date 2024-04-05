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
import TaskCreation from "./TaskCreation";
import GroupAndDepartment from "./GroupAndDepartment";
import AddAsset from "./AddAsset";
import ActivityCreation from "./ActivityCreation";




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
    const [taskAdded,setTaskAdded] = useState(false);
    const [description,setDescription] = useState('');
    const [logbooks,setLogbooks] = useState([]);
    const [asset,setAsset] = useState({});
   

      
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

            task.taskId = 'T'+ new Date().toISOString().replace(/-/g, '').replace(/:/g, '').replace(/\..+/, '');
            task.taskName = taskName;
            task.reviewer = reviewer.userId;
            task.description = description;

            task.userDeptsList = selectedDepartmentList;
            task.userGroupsList = selectedGroupList.map(group => group.groupName);
            task.assetGroup = assetGroup.GroupName;
            task.status = 'Pending';

            task.creator = 'subhajit.khasnobish@greenwave.co.in'
            task.creationTime = new Date().toISOString();
            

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

        const fetchAssetGroupByAssetId = async () => {
    
          if(asset)
          await fetch('http://localhost:8088/api/logbooks/nodeId?nodeId='+asset.nodeName)
          .then(resp => resp.json())
          .then(data => {
              
            // setLogbooks(data.logbooksList);
    
            // console.log('logbooks',data.logbooksList);
            
          });
    
        }
    
        fetchAssetGroupByAssetId();
    
      },[asset]);
    


      useEffect(() => {

        const fetchAssetTreeByAssetGroup = async () => {
        
        if(assetGroup)
        await fetch('http://localhost:8088/api/assetGroups/'+assetGroup.groupId)
          .then(resp => resp.json())
          .then(data => {
              
            setTreeData(data);
    
            console.log('tree',data[0]);
            
            setTreeData(data[0])

          }); 

        }

        fetchAssetTreeByAssetGroup();

      },[assetGroup]);



      const taskDraftHandler = () => {

          setTaskAdded(true);

          task.taskId = 'T'+ new Date().toISOString().replace(/-/g, '').replace(/:/g, '').replace(/\..+/, '');
          task.taskName = taskName;
          task.reviewer = reviewer.userId;
          
          task.status = 'Not Ready';

          // ==================FROM CONTEXT====================
          task.creator = 'subhajit.khasnobish@greenwave.co.in'

          task.creationTime = new Date().toISOString();

          console.log(task);

          props.addTaskHandler(task);
      }


      const items = [
        {
            label: 'Task Creation',
            component :  <TaskCreation taskName={taskName} setTaskName={setTaskName} reviewer={reviewer} setReviewer={setReviewer}
            users={props.users} setTaskAdded={setTaskAdded} taskDraftHandler={taskDraftHandler} description={description}
            setDescription={setDescription}/>
        },
        {
            label: 'Group and Department',
            component : <GroupAndDepartment groups={props.groups} selectedGroupList={props.selectedGroupList} selectedDepartmentList={props.selectedDepartmentList} depts={props.depts} />  
        },
        {
            label: 'Asset',
            component : <AddAsset assetGroup={assetGroup} assetGroups={props.assetGroups} setAssetGroup={setAssetGroup} /> 
        },
        {
            label: 'Activity',
            component : <AddActivity />
        },
        {
            label: 'Confirmation',
            component : <h1>Confirmation</h1>
        }];


    return <Dialog visible={props.visible} onHide={props.onHide} style={{position : 'absolute',height : '100rem',width : '60rem',textAlign : 'center'}} >

    {/* <Steps model={items} activeIndex={activeIndex} onSelect={(e) => setActiveIndex(e.index)} readOnly={false}/> */}


    <Formik>

<form onSubmit={formik.handleSubmit}>

   <Toast ref={toast}/>

      
     {/* <TaskCreation taskName={taskName} setTaskName={setTaskName} reviewer={reviewer} setReviewer={setReviewer}
     users={props.users} setTaskAdded={setTaskAdded} taskDraftHandler={taskDraftHandler} description={description}
     setDescription={setDescription}/> 
   
    
     <GroupAndDepartment groups={props.groups} selectedGroupList={props.selectedGroupList} selectedDepartmentList={props.selectedDepartmentList} depts={props.depts} />  */}
 

     <AddAsset assetGroup={assetGroup} assetGroups={props.assetGroups} setAssetGroup={setAssetGroup} treeData={treeData}
     setSelectedNode={setSelectedNode}/> 

     
     {/* <ActivityCreation setActivityDialogVisible={setActivityDialogVisible} activityDialogVisible={activityDialogVisible}
     assetGroup={assetGroup} logbooks={props.logbooks}/> */}
  
  
  <Button key='fd' label="add task" type="Submit"
   style={{position : 'relative',top : 70,right : 80}}/> 


</form>

</Formik>


    </Dialog>

    
}