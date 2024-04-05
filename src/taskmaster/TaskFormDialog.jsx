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
import { Router , useNavigate} from "react-router-dom";

export default function TaskFormDialog(props) {
  const [task, setTask] = useState({});
  const [formDialogVisible, setFormDialogVisible] = useState(false);
  const toast = useRef(null);
  const [selectedGroupList, setSelectedGroupList] = useState([]);
  const [selectedDepartmentList, setSelectedDepartmentList] = useState([]);
  const [assetGroup, setAssetGroup] = useState({});
  const [activityConnections, setActivityConnections] = useState([]);
  const [treeData,setTreeData] = useState({});
  const [selectedNode,setSelectedNode] = useState({});
  const [logbooks,setLogbooks] = useState([]);
  const [asset,setAsset] = useState({});
  const [activityDialogVisible,setActivityDialogVisible] = useState(false);
  
  

  const confirm1 = (event) => {
    confirmPopup({
      target: event.currentTarget,
      message: "Are you sure you want to proceed?",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
    });
  };

  const navigate = useNavigate();

  useEffect(() => {

    setTask(props.task);

    setFormDialogVisible(props.visible);

  }, [props]);

  const formik = useFormik({
    initialValues: {
      
    },

    onSubmit: (values) => {
      // alert(JSON.stringify(values, null, 2));

      console.log(selectedDepartmentList)
      
      if(task && task.userDeptsList)
      task.userDeptsList = selectedDepartmentList;

      if(task && task.userGroupsList)
      task.userGroupsList = selectedGroupList.map(group => group.groupName);

      if(task && task.assetGroup)
      task.assetGroup = assetGroup.GroupName;

      if(task && task.status)
      task.status = "Pending"

      console.log(task);

      props.updateTaskHandler(task);

      // formik.resetForm();

      setSelectedGroupList([]);
      setSelectedDepartmentList([]);
      setAssetGroup({})

    },
  });

  
  useEffect(() => {

    const fetchAssetTree = async () => {

      // await fetch('http://localhost:8084/tasks/getAssetTreebyAssetGroupId?assetGroupId='+assetGroup.GroupId)
      // .then(resp => resp.json())
      // .then(data => {
          
      //   setTreeData(data);

      //   console.log(data);  
        
      // });

    }

    fetchAssetTree();

  },[assetGroup]);



  useEffect(() => {

    const fetchLogbooks = async () => {

      // await fetch('http://localhost:8084/tasks/getLogbooksByAssetId?assetId='+asset.GroupId)
      // await fetch('http://localhost:8084/tasks/getLogbooksByAssetId?assetId=A12062023162246173')
      // .then(resp => resp.json())
      // .then(data => {
          
      //   setLogbooks(data);

      //   console.log(data);
        
      // });

    }

    fetchLogbooks();

  },[asset]);



  if (task && (task.status === "Published" || task.status === "Pending")) {
    return (
      <div>
        <Dialog
          visible={formDialogVisible}
          onHide={props.onHide}
          style={{ height: "40rem", width: "60rem", textAlign: "center" }}
        >
          <h1>Task Dialog <br /> {task && task.taskName}</h1>

          {/*<TaskForm task={task}></TaskForm>*/}

          <ActivityDetails task={task}/>

        </Dialog>
      </div>
    );
  }
   else if(task && (task.status === "Not Ready" || task.status === "Rejected")) {
    return (
      <Dialog
        visible={formDialogVisible}
        onHide={props.onHide}
        style={{ height: "40rem", width: "60rem", textAlign: "center" }}
      >
        <h1 style={{ position: "relative", bottom: 20 }}>Edit Task <br /> {task && task.taskName}</h1>

        {/*<TaskForm task={task}></TaskForm>*/}

        <Formik>
          <form onSubmit={formik.handleSubmit}>
            
            <Toast ref={toast}/>

            <span>
              <h3>Select groups</h3>
            </span>
                {console.log(props.groups)}
            <MultiSelect
              value={selectedGroupList}
              options={props.groups}
              optionLabel="groupName"
              required
              onChange={(e) => {

                setSelectedGroupList(e.value);

                console.log(e.value);

              }}
            />

            <span>
              <h3>Select depts</h3>
            </span>

            <MultiSelect
              value={selectedDepartmentList}
              options={props.depts}
              required
              onChange={(e) => {
               
                setSelectedDepartmentList(e.value);

                console.log(e.value)
              }}
            />

            <span>
              <h3>Select Asset group</h3>
            </span>
            {console.log(props.assetGroups)}
            <Dropdown
              value={assetGroup}
              options={props.assetGroups}
              optionLabel="groupName"
              onChange={(e) => {

                setAssetGroup(e.target.value);

                console.log(e.target.value);

              //   if (e.target.value.GroupName === "Default Asset Group") {
              //    return <ConfirmPopup />;

              //     // DELETE ALL THE ACTIVITIES RELATED TO DEFAULT ASSET GROUP
              //   }
              
              }}
            />

{/* 
            <AssetTree data={treeData} setSelectedNodeFn={(node) => {
              console.log("first",node)
              setSelectedNode(node)}}/> */}


            {/* <LogbookDropDown logbooks={logbooks}/>   */}


            <Button key='tr' type='button' onClick={() => setActivityDialogVisible(true)} label="add activity"
  style={{position : 'relative',top : 70, right : 110}}><i className="pi pi-plus"></i></Button> 
  <AddActivityDialog visible={activityDialogVisible} onHide={() => setActivityDialogVisible(false)} assetGroup={assetGroup}
  logbooks={props.logbooks}/>


            <span style={{ position: "relative", top: 100,height : '10rem' }}>
              <ActivityDetails task={task} activityConnections={props.activityConnections} activityNodePositions={props.activityNodePositions}/>
            </span>


            <Button onClick={confirm1} type="Submit" label="update"/>

          </form>
        </Formik>
      </Dialog>
    );
  }
}
