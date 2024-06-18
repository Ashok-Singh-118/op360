import { Grid, Paper } from "@mui/material";
import { Column } from "primereact/column";
import { styled } from "@mui/material/styles";
import { Tag } from "primereact/tag";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import ActivityDetails from "../taskmaster/ActivityDetails";
import { Button } from "primereact/button";
import { useRef } from "react";
import { Toast } from "primereact/toast";


export default function TaskDetailsDialog(props){

   const {task , visible , onHide} = props;
   const toast = useRef(null);


   const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: "center",
    color: theme.palette.text.secondary,
  }));


  const updateTaskStatus = (task) => {

       const options = {
      method: "PUT",
      headers: { "Content-Type": "application/json" ,
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`  
      },
    };

      const update = async () => {

        await fetch('http://localhost:8084/tasks/updateTaskStatus?taskId='+task.taskId+'&status='+task.status,options)
        .then(resp => resp.json())
        .then(data => {
          
       console.log(data.payload); 
       
          if(data.status_code === 200){

            if(task.status === 'Published'){

              if(toast && toast.current
              )
              toast.current.show({severity:'info', summary: 'Info', detail:'Task Published', life: 3000}); 
            }
            else if(task.status === 'Rejected'){

              if(toast && toast.current
              )
              toast.current.show({severity:'info', summary: 'Info', detail:'Task Rejected', life: 3000});
            }
              
          }
          else {

          }
      });

      } 

      update();
  }


  const renderAssets = (row) => {
    // console.log(row);

    return (row && row.assetNameList) ? row.assetNameList.map((assetName) => <Tag value={assetName} />) : null;
  };



   return  (visible ? <div>

            <Toast ref={toast}/>

            <h2 style={{textAlign : 'center'}}>Task Details</h2>
            <br />

   <Grid container spacing={2}>
          <Grid xs={6}>
            <Item>
              <h3>Task Name</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>{task ? task.taskName : ''}</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>Approver</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>{task ? task.reviewer : ''}</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>Description</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>{task ? task.description : ''}</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>Groups</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              {(task && task.userGroupsList)  ? task.userGroupsList.map((userGroup) => {
                return <Tag key={userGroup} value={userGroup} />;
              }) : ''}
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              <h3>Departments</h3>
            </Item>
          </Grid>

          <Grid xs={6}>
            <Item>
              {(task && task.userDeptsList) ? task.userDeptsList.map((userDept) => {
                return <Tag key={userDept} value={userDept} />;
              }) : ''}
            </Item>
          </Grid>

          <Grid xs={12}>
            <br />
            <h3 style={{textAlign : 'center'}}>Activities</h3>
            <br />


              <Button type="button" label='approve' onClick={() => {
                
                task.status = 'Published';

                updateTaskStatus(task);
                
              }}
              style={{position : 'relative',backgroundColor : 'green',left : '2rem',bottom : '2rem'}}/>
              
              <Button type="button" label='reject' onClick={() => {
                
                task.status = 'Rejected'; 

                updateTaskStatus(task);
                
              }}
              style={{position : 'relative',backgroundColor : 'red',left : '82rem',bottom : '2rem'}}/>

            <>
              <DataTable value={task && task.activityList} key="activityId">
                <Column
                  field="sequence"
                  header="Order"
                  headerStyle={{
                    backgroundColor: "black",
                    color: "white",
                  }}
                ></Column>
                <Column
                  field="activityName"
                  header="Activity Name"
                  headerStyle={{
                    backgroundColor: "black",
                    color: "white",
                  }}
                ></Column>
                <Column
                  field="logbook"
                  header="Logbook"
                  headerStyle={{
                    backgroundColor: "black",
                    color: "white",
                  }}
                ></Column>
                <Column
                  field="duration"
                  header="Duration"
                  headerStyle={{
                    backgroundColor: "black",
                    color: "white",
                  }}
                ></Column>
                <Column
                  header="Assets"
                  body={renderAssets}
                  headerStyle={{
                    backgroundColor: "black",
                    color: "white",
                  }}
                />
              </DataTable>
            </>

                  {/* <ActivityDetails task={task} activityConnections={activityConnections}/> */}

                  

          </Grid>
        </Grid>
</div> : null);
}