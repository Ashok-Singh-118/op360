import { Divider, Grid, Typography } from "@mui/material";
import { Form, Formik, useFormik } from "formik";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";

export default function AddDepartmentDialog(props) {
  const toast = useRef(null);
  const [allDepartments, setAllDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState({});
  const [deptClicked, setDeptClicked] = useState(false);
  const [oldDepartment, setOldDepartment] = useState({});
  const [allowEdit,setAllowEdit] = useState(true);

  let deptsForTable = allDepartments.map((dept) => {
    return { deptName: dept };
  });

  useEffect(() => {
    console.log(props);

    setAllDepartments(props.allDepartments);

    console.log(allDepartments);
  }, [props]);

  const formik = useFormik({
    initialValues: {
      values: {
        // groupName : ''
      },
      deptName: "",
      // groupActive: false
      // passwordDuration : user.
    },

    validate: (data) => {
      let errors = {};

      props.allDepartments.forEach((dept) => {
        if (data.deptName === dept) {
          errors.value = "department already exists";

          toast.current.show({
            severity: "error",
            summary: "Error",
            detail: errors.value,
            life: 3000,
          });
        }
      });

      if (!data.deptName) {
        errors.value = "name is required";
      }

      return errors;
    },

    onSubmit: (data) => {
      // data && show(data);
      formik.resetForm();

      console.log(data);

      // const group = {
      //     groupId : data.groupId,
      //     groupName : data.groupName,
      //     phoneNumber : data.phoneNumber,
      //     active :
      // }

      props.deptAddedController(data);
    },
  });

  return (
    <Dialog
      onHide={props.onAddDepartmentHideHandler}
      visible={props.visible}
      style={{
        position: "relative",
        backgroundColor: "red",
        height: 700,
        width: 1000,
        right: 10,
      }}
      header={
        <>
          <Typography sx={{ fontSize: "1rem" }} fontWeight={600}>
            Add New Department
          </Typography>
        </>
      }
    >
      <Formik>
        <Form onSubmit={formik.handleSubmit}>
          <Toast ref={toast} />
          <Grid
            container
            //rowSpacing={3}
            //columnSpacing={3}

            style={{ marginTop: "1rem" }}
          >
            <Grid
              sx={{
                border: "1px solid #f3f3f3",
                padding: "0.5rem",
                display: "grid",
                justifyItems: "center",
                alignItems: "center",
              }}
              xs={6}
            >
              <Typography style={{ textAlign: "left", fontWeight: "lighter" }}>
                Department Name
              </Typography>
            </Grid>
            <Grid
              sx={{
                border: "1px solid #f3f3f3",
                padding: "0.5rem",
                display: "grid",
                justifyItems: "center",
                alignItems: "center",
              }}
              xs={6}
            >
              <InputText
                className="p-inputtext-sm"
                id="deptName"
                name="deptName"
                value={formik.values.deptName}
                placeholder="Enter Department Name"
                onChange={(event) => {
                  formik.setFieldValue("deptName", event.target.value);
                  // console.log(formik.initialValues.value);
                  console.log(formik.values);
                }}
                required="true"
                // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
              />
            </Grid>
            <Grid
              sx={{
                display: "grid",
                justifyItems: "center",

                border: "1px solid #f3f3f3",
                padding: "0.5rem",
              }}
              xs={12}
            >
              <Button
                rounded
                size="small"
                icon="pi pi-plus"
                type="submit"
                label="Add Department"
              />
            </Grid>
          </Grid>
        </Form>
      </Formik>

      {!deptClicked ? (
        //   allDepartments ?  allDepartments.map((dept) => {

        //         return <div>
        //         <div style={{position : 'relative', top : 150 , textAlign :'center',margin : 0.7, border : '0.2px solid grey'}}>
        //             <h3>{dept} <Tag icon='pi pi-pencil' onClick={() => {setDeptClicked(!deptClicked)}}/></h3>
        //         </div>
        //         </div>
        //     }) : ''

        <DataTable
          header="Department Information"
          value={deptsForTable}
          stripedRows
          size="small"
          style={{ top: "2rem", border: "1px solid #f3f3f3" }}
          onRowClick={(e) => {
            setSelectedDepartment(e.data);

            let oldDepartment = e.data;

            setOldDepartment(oldDepartment);

            console.log(oldDepartment);

            if (toast && toast.current) {
              toast.current.show({
                severity: "info",
                summary: "Info",
                detail: `${oldDepartment.deptName} selected`,
                life: 3000,
              });
            }
          }}
        >
          <Toast ref={toast} />
          <Column field="deptName" style={{ textAlign: "center" }} />
          <Column
            body={() => (
              <Tag
              style={{background:"white",color:"blue",cursor:"pointer"}}
                icon="pi pi-pencil"
                onClick={() => setDeptClicked(!deptClicked)}
              />
            )}
          />
          <Column rowEditor={allowEdit} headerStyle={{ width: '10%', minWidth: '8rem' }} bodyStyle={{ textAlign: 'center' }}icon='pi pi-pencil'></Column>
           
        </DataTable>
      ) : (
        // allDepartments ?  allDepartments.map((dept) => {

        //     return <div>
        //     <div style={{position : 'relative', top : 150 , textAlign :'center',margin : 0.7, border : '0.2px solid grey'}}>
        //         <div><InputText defaultValue={dept}></InputText>
        //         <Tag icon='pi pi-check' onClick={() => {setDeptClicked(!deptClicked)}}/>
        //         </div>
        //     </div>
        //     </div>
        // }) : ''

        <DataTable
          value={deptsForTable}
          size="small"
          header="Department Information"
          style={{ top: "2rem", border: "1px solid #f3f3f3" }}
        >
          <Column
            field="deptName"
            style={{ textAlign: "center" }}
            body={(rowData) => (
              <InputText
                className="p-inputtext-sm"
                defaultValue={rowData.deptName}
                onChange={(e) => {
                  let dept = { ...selectedDepartment };

                  dept = { ...dept, deptName: e.target.value };

                  console.log(dept);

                  setSelectedDepartment(dept);
                }}
              />
            )}
          />
               
                <Column
            body={() => (
              <Tag
                icon="pi pi-check"
                style={{background:"white",color:"blue",cursor:"pointer",fontSize:"1rem"}}
                
                onClick={() => {
                  setDeptClicked(!deptClicked);

                  console.log(oldDepartment, selectedDepartment);

                  if (selectedDepartment && !selectedDepartment.deptName) {
                    if (toast && toast.current) {
                      toast.current.show({
                        severity: "error",
                        summary: "Error",
                        detail: `department name cannot be empty`,
                        life: 3000,
                      });
                    }

                    return;
                  }

                  if (selectedDepartment && selectedDepartment.deptName)
                    props.deptUpdateController(
                      oldDepartment,
                      selectedDepartment
                    );
                }}
              />
            )}
          />
        </DataTable>
      )}
    </Dialog>
  );
}
