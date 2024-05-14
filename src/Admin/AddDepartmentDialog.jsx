import { Card, Grid, Typography } from "@mui/material";
import { Form, Formik, useFormik } from "formik";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";

export default function AddDepartmentDialog(props) {
  const toast = useRef(null);
  const [allDepartments, setAllDepartments] = useState([]);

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
      style={{
        // position: "relative",
        //backgroundColor: "red",
        height: 800,
        width: 1000,
        //right: 10,
      }}
      visible={props.visible}
      header={
        <>
          <Typography sx={{ fontSize: "0.9rem" }} fontWeight={600}>
            Create New User Department
          </Typography>
        </>
      }
    >
      <Formik>
        <Form onSubmit={formik.handleSubmit}>
          <Toast ref={toast} />
          <Card sx={{ boxShadow: 1, padding: "0.5rem 1rem" }}>
            <Grid container style={{ rowGap: "0.6rem" }}>
              <Grid xs={6}>
                <Typography
                  style={{ textAlign: "left", fontWeight: "lighter" }}
                >
                  Department Name
                </Typography>
              </Grid>
              <Grid xs={6}>
                <InputText
                  id="deptName"
                  name="deptName"
                  placeholder="Enter Department Name"
                  value={formik.values.deptName}
                  onChange={(event) => {
                    formik.setFieldValue("deptName", event.target.value);

                    // console.log(formik.initialValues.value);

                    console.log(formik.values);
                  }}
                  required="true"
                  // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                />
              </Grid>
              <Grid xs={12}>
                <Button
                  icon="pi pi-plus"
                  type="submit"
                  label="Add Department"
                />
              </Grid>
            </Grid>
          </Card>
        </Form>
      </Formik>

      {allDepartments
        ? allDepartments.map((dept) => {
            return (
              <div>
                <div
                  style={{
                    position: "relative",
                    top: 150,
                    textAlign: "center",
                    margin: 0.7,
                    border: "0.2px solid grey",
                  }}
                >
                  <h3>{dept}</h3>
                </div>
              </div>
            );
          })
        : ""}
    </Dialog>
  );
}
