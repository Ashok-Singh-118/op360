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
import LogbookSelectionDialog from "./LogbookSelectionDialog";
import { Stepper } from 'primereact/stepper';
import { StepperPanel } from 'primereact/stepperpanel';
import { Router, useNavigate,useLocation } from "react-router-dom";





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
    const [selectedLogbook,setSelectedLogbook] = useState([]);
    const [logbookDropdownVisible,setLogbookDropdownVisible] = useState(false);
    const [clicked,setClicked] = useState(false);
    const [groups,setGroups] = useState([]);
    const [depts, setDepts] = useState([]);
    const [assetGroups,setAssetGroups] = useState([]);
    const [users,setUsers] = useState([]);

    
    const stepperRef = useRef(null);
      
    const confirm1 = (event) => {
        confirmPopup({
            target: event.currentTarget,
            message: 'Are you sure you want to proceed?',
            icon: 'pi pi-exclamation-triangle',
            defaultFocus: 'accept',
        });
    };
  
    useEffect(() => {

        setSelectedNode(null);

    },[]);
    
    const updateTaskHandler = () => {
         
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
        }


      useEffect(() => {

        let fetchTreeDataByAssetId = async () => {
            
            let assetName = '';

            if(selectedNode)
           assetName = selectedNode.assetName + ''; 

          console.log(assetName)

if(toast && toast.current)
          toast.current.show({severity:'contrast', summary: assetName+' is selected', detail: '', life: 3000});


          //===============Query is wrong=================//

          if(selectedNode)
          await fetch('http://localhost:8088/api/logbooks/nodeId?nodeName='+selectedNode.id)
          .then(resp => resp.json())
          .then(data => {
              
            setLogbooks(data);
    
            console.log('logbooks',data);

            // if(data &&  data.logbooksList && data.logbooksList.length === 0)
            // toast.current.show({severity:'error', summary: 'Error', detail:'No logbooks found for this asset', life: 3000});


          });
    
        }
    
        fetchTreeDataByAssetId();
    
      },[selectedNode]);
    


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



        useEffect(() => {

          setLogbookDropdownVisible(true);

        },[selectedNode])


            const location = useLocation();

     
            useEffect(() => {

                setUsers(location.state.users);
          
                setGroups(location.state.groups);
          
                setDepts(location.state.depts);
          
                setAssetGroups(location.state.assetGroups);
          
              },[]);
          
        
              console.log(location)

return <>
{/* <Dialog visible={props.visible} onHide={props.onHide} style={{position : 'absolute',height : '100rem',width : '60rem',textAlign : 'center'}} > */}

<div className="card flex justify-content-center">
        <Stepper ref={stepperRef} style={{ flexBasis: '50rem' }}>
            
            <StepperPanel header="Task Creation">
              
                <div className="flex flex-column h-12rem">
                    <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">
                      
                    <TaskCreation taskName={taskName} setTaskName={setTaskName} reviewer={reviewer} setReviewer={setReviewer}
            users={users} setTaskAdded={setTaskAdded} taskDraftHandler={taskDraftHandler} description={description}
            setDescription={setDescription}/>

{/* <Button label="Add" type="button" onClick={taskDraftHandler} style={{position : 'relative',top : 15}}/> */}


                    </div>
                </div>
                <div className="flex pt-4 justify-content-end">
                    <Button label="Add Task" icon="pi pi-arrow-right" iconPos="right" onClick={() => {
                      
                      stepperRef.current.nextCallback();

                      taskDraftHandler();

                      setClicked(true);
                    
                    }}/>
                </div>
            </StepperPanel>


            
            <StepperPanel header="Groups And Depts">
                <div className="flex flex-column h-12rem">
                    <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">


                    <GroupAndDepartment groups={groups} selectedGroupList={selectedGroupList} selectedDepartmentList={selectedDepartmentList} depts={depts} task={task}/> 


                    </div>
                </div>
                <div className="flex pt-4 justify-content-between">
                    {/* <Button label="Back" severity="secondary" icon="pi pi-arrow-left" onClick={() => stepperRef.current.prevCallback()} /> */}
                    <Button label="Next" icon="pi pi-arrow-right" iconPos="right" onClick={() => stepperRef.current.nextCallback()} />
                </div>
            </StepperPanel>



            <StepperPanel header="Asset">
                <div className="flex flex-column h-12rem">
                    <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">


                    <AddAsset assetGroup={assetGroup} assetGroups={assetGroups} setAssetGroup={setAssetGroup} treeData={treeData}
                setSelectedNode={setSelectedNode}/> 


                    </div>
                </div>
                <div className="flex pt-4 justify-content-start">
                    <Button label="Back" severity="secondary" icon="pi pi-arrow-left" onClick={() => stepperRef.current.prevCallback()} />
                    <Button label="Next" icon="pi pi-arrow-right" iconPos="right" onClick={() => stepperRef.current.nextCallback()} />
                </div>
            </StepperPanel>


            <StepperPanel header="Activity">
                <div className="flex flex-column h-12rem">
                    <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">


                    <ActivityCreation setActivityDialogVisible={setActivityDialogVisible} activityDialogVisible={activityDialogVisible}
                assetGroup={assetGroup} logbooks={props.logbooks}/> 
                   

                    </div>
                </div>
                <div className="flex pt-4 justify-content-start">
                    <Button label="Back" severity="secondary" icon="pi pi-arrow-left" onClick={() => stepperRef.current.prevCallback()} />
                    <Button label="Next" icon="pi pi-arrow-right" iconPos="right" onClick={() => stepperRef.current.nextCallback()} />
                </div>
            </StepperPanel>

            <StepperPanel header="Confirm">
                <div className="flex flex-column h-12rem">
                    <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">

                        <Button label='send for apprioval' type='button' onClick={updateTaskHandler}/>
          
                    </div>
                </div>
                <div className="flex pt-4 justify-content-start">
                    <Button label="Back" severity="secondary" icon="pi pi-arrow-left" onClick={() => stepperRef.current.prevCallback()} />
                </div>
            </StepperPanel>
        </Stepper>
    </div>
    
{/* </Dialog> */}
    </>
}