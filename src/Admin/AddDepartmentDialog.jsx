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
    >
      <h1 style={{ textAlign: "center", position: "relative", bottom: 25 }}>
        Add New Department
      </h1>

      <Formik>
        <Form onSubmit={formik.handleSubmit}>
          <Toast ref={toast} />

          <label htmlFor="groupId" style={{ position: "relative", left: 0 }}>
            Department Name
          </label>

          <InputText
            id="deptName"
            name="deptName"
            value={formik.values.deptName}
            style={{ position: "relative", left: 60, height: 35 }}
            placeholder="enter dept name"
            onChange={(event) => {
              formik.setFieldValue("deptName", event.target.value);

              // console.log(formik.initialValues.value);

              console.log(formik.values);
            }}
            required="true"
            // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
          />

          <Button
            type="submit"
            label="Add Department"
            style={{ position: "relative", top: 100, right: 182 }}
          />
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
          value={deptsForTable}
          stripedRows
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
          style={{ position: "relative", top: "10rem" }}
        >
          <Toast ref={toast} />
          <Column field="deptName" style={{ textAlign: "center" }} />
          <Column
            body={() => (
              <Tag
                icon="pi pi-pencil"
                onClick={() => setDeptClicked(!deptClicked)}
              />
            )}
          />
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

        <DataTable value={deptsForTable}>
          <Column
            field="deptName"
            style={{ textAlign: "center" }}
            body={(rowData) => (
              <InputText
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
