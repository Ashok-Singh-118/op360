import { Dialog } from "primereact/dialog";
import { useEffect, useRef, useState } from "react";
// import TaskForm from "./TaskForm";
import ActivityDetails from "./ActivityDetails";
import { Formik, useFormik } from "formik";
import { Toast } from "primereact/toast";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";
import { Button } from "primereact/button";
import AssetTree from "../components/shared/tree/AssetTree.component";
import AddActivityDialog from "./AddActivityDialog";
import { Router, useNavigate,useLocation } from "react-router-dom";
import { Stepper } from 'primereact/stepper';
import { StepperPanel } from 'primereact/stepperpanel';
import AddAsset from "./AddAsset";
import LogbookSelectionDialog from "./LogbookSelectionDialog";



export default function TaskFormDialog(props,options) {
  const [task, setTask] = useState({});
  const [formDialogVisible, setFormDialogVisible] = useState(false);
  const toast = useRef(null);
  const [selectedGroupList, setSelectedGroupList] = useState([]);
  const [selectedDepartmentList, setSelectedDepartmentList] = useState([]);
  const [assetGroup, setAssetGroup] = useState({});
  const [assetGroups, setAssetGroups] = useState([]);
  const [activityConnections, setActivityConnections] = useState([]);
  const [treeData, setTreeData] = useState({});
  const [selectedNode, setSelectedNode] = useState({});
  const [logbooks, setLogbooks] = useState([]);
  const [asset, setAsset] = useState({});
  const [activityDialogVisible, setActivityDialogVisible] = useState(false);
  const [selectedLogbook,setSelectedLogbook] = useState([]);
  const [logbookDropdownVisible,setLogbookDropdownVisible] = useState(false);
  const [nodeChanged,setNodeChanged] = useState(false);
  const [groups,setGroups] = useState();
  const [depts, setDepts] = useState();

  const stepperRef = useRef(null);

  const confirm1 = (event) => {
    confirmPopup({
      target: event.currentTarget,
      message: "Are you sure you want to proceed?",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
    });
  };



  useEffect(() => {
    setTask(props.task);

    setFormDialogVisible(props.visible);
  }, [props]);



  const updateTask = () => {
    // alert(JSON.stringify(values, null, 2));

    console.log(selectedDepartmentList);

    if (task && task.userDeptsList) task.userDeptsList = selectedDepartmentList;

    if (task && task.userGroupsList)
      task.userGroupsList = selectedGroupList.map((group) => group.groupName);

    if (task && task.assetGroup) task.assetGroup = assetGroup.GroupName;

    if (task && task.status) task.status = "Pending";

    console.log(task);

    props.updateTaskHandler(task);

    // formik.resetForm();

    setSelectedGroupList([]);
    setSelectedDepartmentList([]);
    setAssetGroup({});
  };


  useEffect(() => {
    const fetchAssetTree = async () => {
      await fetch('http://localhost:8088/api/assetGroups/'+assetGroup.groupId)
      .then(resp => resp.json())
      .then(data => {

        if(data && data.length !== 0)
        setTreeData(data[0]);

        console.log(data[0]);

      });
    };

    fetchAssetTree();
  }, [assetGroup]);



  useEffect(() => {
    const fetchLogbooks = async () => {

      if(selectedNode){
      await fetch('http://localhost:8088/api/logbooks/nodeId?nodeName='+selectedNode.id)
      .then(resp => resp.json())
      .then(data => {
        setLogbooks('logbooks',data);
        console.log(data);
      });
    }
    };
  

    fetchLogbooks();
  }, [selectedNode]);


  // useEffect(() => {

  //     setLogbookDropdownVisible(false);

  // },[]);


  useEffect(() => {

      console.log(logbookDropdownVisible);

      

  },[logbookDropdownVisible]);




    const location = useLocation();

    console.log(location);

    useEffect(() => {

      setTask(location.state.task);

      setGroups(location.state.groups);

      console.log('Grps',location.state.groups);

      setDepts(location.state.depts);

      setAssetGroups(location.state.assetGroups);

    },location);

    
    useEffect(() => {

      if(task){

        console.log('TASKS GROUP',task.userGroupsList);

        // if(task.userGroupsList && task.userGroupsList.includes(',')){

        //    grps = task.userGroupsList.split(',');
           
        // }

        let groupIdList = [];

        if(task.userGroupsList){
        task.userGroupsList.forEach(userGroup => {

              groups.forEach(group => {

                  if(group.groupId === userGroup){

                        console.log(group.groupId,group.groupId === userGroup);

                      groupIdList.push(group);

                  }
              });
        });
      }

          
          console.log(groupIdList,groups);

          // console.log('GROUPS',grps);
        
        setSelectedGroupList(groupIdList);

      }

      console.log(depts,task.userDeptsList)

      if(task)
      setSelectedDepartmentList(task.userDeptsList);

    },[location]);



  if (task && (task.status === "Published" || task.status === "Pending")) {
    return (
      <div style={{ textAlign: "center"}}>
        {/* <Dialog
          visible={formDialogVisible}
          onHide={props.onHide}
          style={{ height: "40rem", width: "60rem", textAlign: "center" }}
        > */}
        <>
          <h1>
            Task Dialog <br /> {task && task.taskName}
          </h1>

          {/*<TaskForm task={task}></TaskForm>*/}

          <ActivityDetails task={task} />
        </>
      </div>
    );
  } else if (
    task &&
    (task.status === "Not Ready" || task.status === "Rejected")
  ) {
    return (
      // <Dialog
      //   visible={formDialogVisible}
      //   onHide={props.onHide}
      //   style={{ height: "90rem", width: "90rem", textAlign: "center" }}
      // >

      <>
        <h1 style={{ position: "relative", bottom: 20 }}>
          Edit Task <br /> {task && task.taskName}
        </h1>

        {/*<TaskForm task={task}></TaskForm>*/}

        <div className="card flex justify-content-center">
          <Stepper ref={stepperRef} style={{ flexBasis: "50rem" }}>
            <StepperPanel header="Groups and Depts">
              <div className="flex flex-column h-12rem">
                <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">
                
                
                  <Toast ref={toast} />

                  <span>
                    <h3>Select groups</h3>
                  </span>
                  {console.log(props.groups)}
                  <MultiSelect
                    value={selectedGroupList}
                    options={groups}
                    optionLabel="groupName"
                    // optionValue="groupId"
                    required
                    onChange={(e) => {
                      setSelectedGroupList(e.value);

                      console.log(e.value);

                    }}
                  />


                  <span>
                    <h3>Select depts</h3>
                  </span>
                    {console.log(selectedDepartmentList,depts)}  
                  <MultiSelect
                    value={selectedDepartmentList}
                    options={depts}
                    required
                    onChange={(e) => {

                      setSelectedDepartmentList(e.value);

                      console.log(e.value);
                    }}
                  />

                </div>
              </div>
              <div className="flex pt-4 justify-content-end">
                <Button
                  label="Next"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  onClick={() => stepperRef.current.nextCallback()}
                />
              </div>
            </StepperPanel>






            <StepperPanel header="Asset">
              <div className="flex flex-column h-12rem">
                <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">

        
                <AddAsset assetGroup={assetGroup} assetGroups={assetGroups} setAssetGroup={setAssetGroup} treeData={treeData}
                setSelectedNode={setSelectedNode}/>


                    {console.log('dialog visible ',logbookDropdownVisible)}
                 
                 <LogbookSelectionDialog logbooks={logbooks} selectedLogbook={selectedLogbook} setSelectedLogbook={setSelectedLogbook} visible={logbookDropdownVisible} onHide={() => setLogbookDropdownVisible(false)}/>   

                 {/* <Button label='Logbooks' type="button" onClick={() => setLogbookDropdownVisible(true)}/> */}
                 <Button label="click" onClick={() => setLogbookDropdownVisible(true)}/>

                </div>
              </div>
              <div className="flex pt-4 justify-content-between">
                <Button
                  label="Back"
                  severity="secondary"
                  icon="pi pi-arrow-left"
                  onClick={() => stepperRef.current.prevCallback()}
                />
                <Button
                  label="Next"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  onClick={() => stepperRef.current.nextCallback()}
                />
              </div>
            </StepperPanel>




            <StepperPanel header="Activity Details">
              <div className="flex flex-column h-12rem">
                <div className="border-2 border-dashed surface-border border-round surface-ground flex-auto flex justify-content-center align-items-center font-medium">



                <Button
          key="tr"
          type="button"
          onClick={() => setActivityDialogVisible(true)}
          label="add activity"
          style={{ position: "relative", top: 70, right: 110 }}
        >
          <i className="pi pi-plus"></i>
        </Button>

        <AddActivityDialog
          visible={activityDialogVisible}
          onHide={() => setActivityDialogVisible(false)}
          assetGroup={assetGroup}
          logbooks={props.logbooks}
        />

        <span style={{ position: "relative", top: 100, height: "10rem" }}>
          <ActivityDetails
            task={task}
            activityConnections={props.activityConnections}
            activityNodePositions={props.activityNodePositions}
          />
        </span>


                </div>
              </div>
              <div className="flex pt-4 justify-content-start">
                <Button
                  label="Back"
                  severity="secondary"
                  icon="pi pi-arrow-left"
                  onClick={() => stepperRef.current.prevCallback()}
                />
              </div>
            </StepperPanel>

          </Stepper>
        </div>

      

        {/* 
            <AssetTree data={treeData} setSelectedNodeFn={(node) => {
              console.log("first",node)
              setSelectedNode(node)}}/> */}

        {/* <LogbookDropDown logbooks={logbooks}/>   */}

        

        {/* <Button onClick={confirm1} type="Submit" label="update" /> */}
       {/* </Dialog> */}
       </>
    );
  }
}
