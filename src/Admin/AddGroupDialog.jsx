import { Card, Divider, Grid, Typography } from "@mui/material";
import { Form, Formik, useFormik } from "formik";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { ToggleButton } from "primereact/togglebutton";
import { useRef, useState } from "react";

import Chip from "@mui/material/Chip";

export default function AddGroupDialog(props) {
  const toast = useRef(null);

  let [checked, setChecked] = useState(false);

  const formik = useFormik({
    initialValues: {
      values: {
        // groupName : ''
      },
      groupId: "",
      groupName: "",
      phoneNumber: "",
      active: false,
      // groupActive: false
      // passwordDuration : user.
    },

    validate: (data) => {
      let errors = {};

      props.groups.forEach((group) => {
        if (group.groupId === data.groupId) {
          errors.value = "group id already exists";

          toast.current.show({
            severity: "error",
            summary: "Error",
            detail: errors.value,
            life: 3000,
          });

          // alert(errors.value);
        }
      });

      if (!data.groupId) {
        errors.value = "group id is required.";
      } else if (!data.groupName) {
        errors.value = "group name is required";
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

      props.groupAddedController(data);
    },
  });

  const checkHandler = (event) => {
    setChecked(true ? false : true);

    console.log(event);

    formik.setFieldValue("active", event.target.value);
  };

  const renderActiveCheckBox = (groupData) => {
    return (
      <Checkbox
        onChange={(e) => setChecked(e.checked)}
        checked={groupData.active}
        disabled
      ></Checkbox>
    );
  };

  const rendergroupName = (rowData) => {
    return (
      <Chip variant="outlined" color="info" label={rowData.groupName}></Chip>
    );
  };

  const renderEditButton = () => {
    return (
      <Button
        icon="pi pi-pencil"
        size="small"
        rounded
        onClick={() => {
          alert("");
        }}
      />
    );
  };

  // const phoneNumberValidation = (event) => {

  //     const phoneNumberRegex = /^\d{10}$/;

  //     const inputValue = event.target.value;

  //     if(inputValue === '' || phoneNumberRegex.test(inputValue)){

  //         formik.setFieldValue('phoneNumber',inputValue);

  //     }
  //     else formik.setFieldValue('phoneNumber','');

  //     console.log(formik.values);

  // }

  return (
    <Dialog
      onHide={props.onAddGroupHideHandler}
      visible={props.visible}
      style={{
        // position: "relative",
        //backgroundColor: "red",
        height: 800,
        width: 1000,
        //right: 10,
      }}
      header={
        <>
          <Typography sx={{ fontSize: "0.9rem" }} fontWeight={600}>
            Create New User Group
          </Typography>
        </>
      }
    >
      {/* <Divider /> */}
      <Formik>
        <form onSubmit={formik.handleSubmit}>
          <Toast ref={toast} />

          <Card sx={{ boxShadow: 1, padding: "0.5rem 1rem" }}>
            <Grid container style={{ rowGap: "0.6rem" }}>
              <Grid xs={6}>
                <Typography
                  style={{ textAlign: "left", fontWeight: "lighter" }}
                >
                  Group Id
                </Typography>
              </Grid>
              <Grid xs={6}>
                <Typography>
                  {" "}
                  <InputText
                    id="groupId"
                    name="groupId"
                    value={formik.values.groupId}
                    placeholder="Enter Group ID"
                    onChange={(event) => {
                      formik.setFieldValue("groupId", event.target.value);

                      // console.log(formik.initialValues.value);

                      console.log(formik.values);
                    }}
                    required="true"
                    // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                  />
                </Typography>
              </Grid>

              <Grid xs={6}>
                <Typography
                  style={{ textAlign: "left", fontWeight: "lighter" }}
                >
                  Group Name
                </Typography>
              </Grid>
              <Grid xs={6}>
                <InputText
                  id="groupName"
                  name="groupname"
                  value={formik.values.groupName}
                  placeholder="Enter Group Name"
                  onChange={(event) => {
                    formik.setFieldValue("groupName", event.target.value);

                    // console.log(formik.initialValues.value);

                    console.log(formik.values);
                  }}
                  required="true"
                  // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                />
              </Grid>

              <Grid xs={6}>
                <Typography
                  style={{ textAlign: "left", fontWeight: "lighter" }}
                >
                  Phone Number
                </Typography>
              </Grid>
              <Grid xs={6}>
                <InputText
                  id="phoneNumber"
                  name="phoneNumber"
                  placeholder="Enter Phone Number"
                  value={formik.values.phoneNumber}
                  // keyfilter={/^\d{10}$/}
                  onChange={(event) => {
                    formik.setFieldValue("phoneNumber", event.target.value);

                    console.log(formik.values);
                  }}

                  // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                />
              </Grid>

              <Grid xs={6}>
                <Typography
                  style={{ textAlign: "left", fontWeight: "lighter" }}
                >
                  Group Active
                </Typography>
              </Grid>
              <Grid xs={6}>
                <ToggleButton
                  onLabel="Active"
                  offLabel="Inactive"
                  onIcon="pi pi-check"
                  offIcon="pi pi-times"
                  checked={checked}
                  onChange={checkHandler}
                  className="w-9rem"
                  // style={{ position: "relative", top: 120, right: 200 }}
                />
              </Grid>
              <Grid container xs={12}>
                <Button
                  icon="pi pi-plus"
                  size="small"
                  type="submit"
                  label="Add Group"
                />
              </Grid>
            </Grid>
          </Card>
        </form>
      </Formik>
      <Card sx={{ boxShadow: 1, padding: "0.5rem 1rem", marginTop: "1rem" }}>
        <DataTable
          value={props.groups}
          //tableStyle={{ minWidth: "50rem", position: "absolute" }}
        >
          <Column field="groupId" header="Group Id"></Column>
          <Column header="Group Name" body={rendergroupName}></Column>
          <Column field="phoneNumber" header="Phone Number"></Column>
          <Column header="Active" body={renderActiveCheckBox}></Column>
          <Column body={renderEditButton}></Column>
        </DataTable>
      </Card>
    </Dialog>
  );
}
