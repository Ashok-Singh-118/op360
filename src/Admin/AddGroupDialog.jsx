import { Divider, Grid, Typography } from "@mui/material";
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
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import { InputNumber } from "primereact/inputnumber";

export default function AddGroupDialog(props) {
  const toast = useRef(null);

  let [checked, setChecked] = useState(false);
  const [editButtonClicked, setEditButtonClicked] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState({});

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
    setChecked(!checked);

    console.log(event);

    formik.setFieldValue("active", event.target.value);
  };

  const renderActiveCheckBox = (groupData) => {
    return (
      <Checkbox
        onChange={(e) => setChecked(e.checked)}
        checked={groupData.active}
        // disabled
      ></Checkbox>
    );
  };

  // const renderEditButton = () => {
  //   return (
  //     <Card
  //       icon="pi pi-pencil"
  //       size="small"
  //       rounded
  //       onClick={() => {

  //           setEditButtonClicked(!editButtonClicked);
  //       }}
  //     />
  //   );
  // };

  // const phoneNumberValidation = (event) => {

  //     const phoneNumberRegex = /^\d{10}$/;

  //     const inputValue = event.target.value;

  //     if(inputValue === '' || phoneNumberRegex.test(inputValue)){

  //         formik.setFieldValue('phoneNumber',inputValue);

  //     }
  //     else formik.setFieldValue('phoneNumber','');

  //     console.log(formik.values);

  // }

  const rendergroupName = (rowData) => {};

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

          <Card sx={{ boxShadow: 1, padding: "0.5rem 0.5rem" }}>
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
                  <InputText
                    id="groupId"
                    name="groupId"
                    value={formik.values.groupId}
                    className="p-inputtext-sm"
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
                  className="p-inputtext-sm"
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
                  className="p-inputtext-sm"
                  value={formik.values.phoneNumber}
                  // style={{ position: "relative", left: 125, top: 95, height: 35 }}
                  // keyfilter={/^\d{10}$/}
                  onChange={(event) => {
                    formik.setFieldValue("phoneNumber", event.target.value);

                    console.log(formik.values);
                  }}
                  placeholder="Enter Phone Number"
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
                  //className="w-9rem"
                  //style={{ position: "relative", top: 120, right: 200 }}
                />
              </Grid>
              <Grid xs={12}>
                <Button
                  size="small"
                  icon="pi pi-plus"
                  type="submit"
                  label="Add Group"
                  //style={{ position: "relative", top: 130 }}
                />
              </Grid>
            </Grid>
          </Card>
        </form>
      </Formik>
      {!editButtonClicked ? (
        <Card sx={{ boxShadow: 1, padding: "0.5rem 1rem", marginTop: "1rem" }}>
          <DataTable
            value={props.groups}
            //tableStyle={{ minWidth: "50rem", position: "absolute" }}
            onRowClick={(event) => setSelectedGroup(event.data)}
          >
            <Column field="groupId" header="Group Id"></Column>
            {/* <Column header="Group Name" body={rendergroupName}></Column> */}
            <Column header="Group Name" field="groupName"></Column>
            <Column field="phoneNumber" header="Phone Number"></Column>
            <Column header="Active" body={renderActiveCheckBox}></Column>
            <Column
              body={() => (
                <Tag
                  value=""
                  icon="pi pi-pencil"
                  onClick={() => setEditButtonClicked(!editButtonClicked)}
                />
              )}
            ></Column>
          </DataTable>
        </Card>
      ) : (
        <Card sx={{ boxShadow: 1, padding: "0.5rem 1rem", marginTop: "1rem" }}>
          <DataTable
            value={props.groups}
            //tableStyle={{ minWidth: "50rem", position: "absolute" }}
          >
            <Column field="groupId" header="Group Id"></Column>
            <Column
              header="Group Name"
              body={(rowData) => (
                <InputText
                  defaultValue={rowData.groupName}
                  onChange={(e) => {
                    let group = { ...selectedGroup };

                    group = { ...group, groupName: e.target.value };

                    console.log(group);

                    setSelectedGroup(group);
                  }}
                />
              )}
            ></Column>
            <Column
              field="phoneNumber"
              header="Phone Number"
              body={(rowData) => (
                <InputText
                  type="phone"
                  defaultValue={rowData.phoneNumber}
                  onChange={(e) => {
                    let group = { ...selectedGroup };

                    group = { ...group, phoneNumber: e.target.value };

                    console.log(group);

                    setSelectedGroup(group);
                  }}
                />
              )}
            ></Column>
            <Column
              header="Active"
              body={(rowData) => (
                <Checkbox
                  defaultChecked={rowData.active}
                  checked={checked}
                  onChange={(e) => {
                    let group = { ...selectedGroup };

                    group = { ...group, active: e.checked };

                    setSelectedGroup(group);
                  }}
                />
              )}
            ></Column>
            {/* <Column body={renderEditButton}></Column> */}
            <Column
              body={() => (
                <Tag
                  value="Update"
                  onClick={() => {
                    setEditButtonClicked(!editButtonClicked);

                    console.log(selectedGroup);

                    if (!selectedGroup.groupId) {
                      // errors.value = "group id is required.";
                      toast.current.show({
                        severity: "error",
                        summary: "Error",
                        detail: "group id is required.",
                        life: 3000,
                      });

                      return;
                    } else if (!selectedGroup.groupName) {
                      // errors.value = "group name is required";

                      toast.current.show({
                        severity: "error",
                        summary: "Error",
                        detail: "group name is required",
                        life: 3000,
                      });

                      return;
                    }

                    props.groupAddedController(selectedGroup);
                  }}
                />
              )}
            ></Column>
          </DataTable>
        </Card>
      )}
    </Dialog>
  );
  {
    // console.log(selectedGroup);
  }
}
