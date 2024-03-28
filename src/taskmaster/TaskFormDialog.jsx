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

export default function TaskFormDialog(props) {
  const [task, setTask] = useState({});
  const [formDialogVisible, setFormDialogVisible] = useState(false);
  const toast = useRef(null);
  const [selectedGroupList, setSelectedGroupList] = useState([]);
  const [selectedDepartmentList, setSelectedDepartmentList] = useState([]);
  const [assetGroup, setAssetGroup] = useState({});
  const [activityConnections, setActivityConnections] = useState([]);
  const [treeData,setTreeData] = useState({});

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

  const formik = useFormik({
    initialValues: {
      taskName: "",
      groupName: "",
      deptName: "",
    },

    onSubmit: (values) => {
      // alert(JSON.stringify(values, null, 2));

      formik.resetForm();

      task.userDeptsList = selectedDepartmentList;
      task.userGroupsList = selectedGroupList;
      task.assetGroup = assetGroup;

      console.log(task);
    },
  });

  const findAndAddChildNode = (node, targetNodeId, childNode) => {
    if (node.id === targetNodeId) {
      node.children.push(childNode);
    } else if (Array.isArray(node.children)) {
      node.children.forEach((child) =>
        findAndAddChildNode(child, targetNodeId, childNode)
      );
    }
  };
  



  if (task && (task.status === "Published" || task.status === "Pending")) {
    return (
      <div>
        <Dialog
          visible={formDialogVisible}
          onHide={props.onHide}
          style={{ height: "40rem", width: "60rem", textAlign: "center" }}
        >
          <h1>Task Dialog</h1>

          {/*<TaskForm task={task}></TaskForm>*/}

          <ActivityDetails task={task} />
        </Dialog>
      </div>
    );
  } else {
    return (
      <Dialog
        visible={formDialogVisible}
        onHide={props.onHide}
        style={{ height: "40rem", width: "60rem", textAlign: "center" }}
      >
        <h1 style={{ position: "relative", bottom: 20 }}>Edit Task</h1>

        {/*<TaskForm task={task}></TaskForm>*/}

        <Formik>
          <form onSubmit={formik.handleSubmit}>
            <Toast ref={toast} />

            <span>
              <h3>Select groups</h3>
            </span>

            <MultiSelect
              value={selectedGroupList}
              options={props.groups}
              optionLabel="groupName"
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
              onChange={(e) => {
                setSelectedDepartmentList(e.value);
              }}
            />

            <span>
              <h3>Select Asset group</h3>
            </span>
            <Dropdown
              value={assetGroup}
              options={props.assetGroups}
              optionLabel="GroupName"
              onChange={(e) => {

                setAssetGroup(e.target.value);

                console.log(e.target.value);

                if (e.target.value === "Default Asset Group") {
                  <ConfirmPopup />;

                  // DELETE ALL THE ACTIVITIES RELATED TO DEFAULT ASSET GROUP
                }
              }}
            />

            <span style={{ position: "relative", top: 100 }}>
              <ActivityDetails task={task} activityConnections={props.activityConnections}/>
            </span>


            <Button onClick={confirm1} type="Submit"/>

          </form>
        </Formik>
      </Dialog>
    );
  }
}
