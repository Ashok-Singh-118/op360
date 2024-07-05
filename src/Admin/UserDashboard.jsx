import React, { useEffect, useRef, useState } from "react";
import { Formik, useFormik } from "formik";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import { Card } from "@mui/material";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import MyButton from "../components/shared/button/MyButton";
import { Checkbox } from "primereact/checkbox";
import AddGroupDialog from "./AddGroupDialog";
import AddDepartmentDialog from "./AddDepartmentDialog";
// import MyCheckBoxList from "./MyCheckBoxList";
import Select from "react-select";
import { Box, Divider, Grid, Typography } from "@mui/material";
import MyCheckBoxList from "./components/MyCheckBoxList";
import { decryptTokenId } from "../helper/AuthService";

export default function UserDashboard(props) {
  const toast = useRef(null);

  const [user, setUser] = useState(props.user);
  const [allGroups, setAllUserGroups] = useState(props.allGroups);
  const [selectedGroups, setSelectedGroups] = useState(props.userGroups);
  const [userGroups, setUserGroups] = useState();
  const [allDepartments, setAllDepartments] = useState(props.allDepartments);
  const [selectedDepartment, setSelectedDepartment] = useState();
  const [allOp360Pages, setAllOp360Pages] = useState(props.allOp360Pages);
  const [allG360Pages, setAllG360Pages] = useState(props.allG360Pages);
  // <<<<<<< HEAD

  // const [checkedG360List,setCheckedG360List] = useState([]);

  // const [checkedOp360List,setCheckedOp360List] = useState([]);
  // =======
  // >>>>>>> 5a2a7b9578fdc789efcddc0a31513cea4968f614

  const [statusBackgroundColor, setStatusBackGroundColor] = useState(
    user.active === true ? "green" : "red"
  );

  const [statusLabel, setStatusLabel] = useState(
    user.active === true ? "Active" : "Inactive"
  );

  const [buttonBackgroundColor, setButtonBackgroundColor] = useState(
    user.g360Admin === true ? "green" : "red"
  );

  const [adminButtonLabel, setAdminButtonLabel] = useState(
    user.active === true ? "Yes" : "No"
  );

  const [submitUser, setSubmitUser] = useState({});

  // const [formik,setFormik] = useState();

  const [userGroupNames, setUserGroupNames] = useState([]);

  const [allGroupNames, setAllGroupNames] = useState([]);

  const [workflowAllotedPageList, setWorkflowAllotedPageList] = useState([]);

  const [g360AllotedPageList, setG360AllotedPages] = useState([]);

  const [allGroupIds, setAllGroupIds] = useState([]);

  useEffect(() => {
    const fetchUserFromProps = () => {
      setUser(props.user);
      // user =  props.user;

      console.log(user);

      setAllUserGroups(props.allGroups);

      // allGroups =  props.allGroups;

      console.log(allGroups);

      setAllGroupIds(allGroups ? allGroups.map((group) => group.groupId) : []);

      // console.log(selectedGroups);

      if (user) setSelectedGroups(user.group);

      // selectedGroups =  props.userGroups;

      console.log(selectedGroups);

      setAllDepartments(props.allDepartments);

      // allDepartments =  props.allDepartments;

      console.log("all departments", allDepartments);

      setSelectedDepartment(user.department);

      console.log(
        "selected department",
        selectedDepartment,
        typeof selectedDepartment
      );

      // selectedDepartment =  user.department;

      setStatusBackGroundColor(user.active === true ? "green" : "red");

      setStatusLabel(user.active === true ? "Active" : "Inactive");

      setButtonBackgroundColor(user.g360Admin === true ? "green" : "red");

      setAdminButtonLabel(user.g360Admin === true ? "Yes" : "No");

      setRequireLabel(user.firstLoginRequired === true ? "Yes" : "No");

      setRequireBackgroundColor(
        user.firstLoginRequired === true ? "green" : "red"
      );

      setAllOp360Pages(props.allOp360Pages);

      setAllG360Pages(props.allG360Pages);

      setSubmitUser(props.user);

      console.log("submitted User", submitUser);

      if (props.user.group)
        setUserGroupNames(props.user.group.map((group) => group.groupName));

      if (allGroups)
        setAllGroupNames(allGroups.map((group) => group.groupName));

      if (
        props.user.workflowAllottedPageList &&
        props.user.workflowAllottedPageList.length !== 0
      ) {
        // setWorkflowAllotedPageList(props.user.allo);
      }
    };

    fetchUserFromProps();
  }, [props]);

  // buttonColor = user.g360Admin ? 'green' : 'red';

  // let allOp360Pages = ;

  const show = () => {
    // toast.current.show({ severity: 'success', summary: 'Form Submitted', detail: formik.value.group });
  };

  let formik = useFormik({
    initialValues: {
      values: "",
      group: [],
    },

    validate: (data) => {
      let errors = {};

      // if (data.g360AllottedPageList) {
      //     errors.value = 'Name - Surname is required.';
      // }

      // if (!data.workFlowHomePage && !data.g360HomePage) {
      //   formik.setFieldError(
      //     "homePageNull",
      //     "please select at least one homepage"
      //   );

      //   toast.current.show({
      //     severity: "error",
      //     summary: "Error",
      //     detail: "Select at least one home page",
      //     life: 3000,
      //   });
      // }

      if (
        data &&
        ((data.workFlowHomePage && !data.workFlowHomePage.length) ||
          (data.g360HomePage && !data.g360HomePage.length))
      ) {
        errors.value = "Select at least one home page";

        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: errors.value,
          life: 3000,
        });
      }

      return errors;
    },

    onSubmit: (data) => {
      data && show(data);
      // formik.resetForm();

      console.log(formik.touched);

      console.log(data);

      console.log(submitUser);

      if (formik.touched.userName === true) {
        submitUser.userName = formik.values.userName;
      }

      if (formik.touched.phone) {
        submitUser.phone = Number.parseInt(formik.values.phone);
      }

      //Group is set in onChange event

      if (formik.touched.department === true) {
        submitUser.department = formik.values.department;
      }

      if (formik.touched.passwordExpiryDuration === true) {
        submitUser.passwordExpiryDuration = Number.parseInt(
          formik.values.passwordExpiryDuration
        );

        let date = new Date();

        date.setDate(date.getDate() + submitUser.passwordExpiryDuration);

        console.log(date, submitUser.passwordExpiryDuration);

        submitUser.passwordExpiryDate = date.toISOString();
      }

      //workflowAllottedPageList and g360AllotedPageList is set at their respective checkHandler

      if (
        formik.values.workflowAllottedPageList &&
        formik.values.g360AllottedPageList
      ) {
        submitUser.allotedPages = [
          ...new Set([
            ...submitUser.g360AllottedPageList,
            ...submitUser.workflowAllottedPageList,
          ]),
        ];
      }

      let modifiedOn = new Date();

      modifiedOn.setHours(modifiedOn.getHours() + 5);

      modifiedOn.setMinutes(modifiedOn.getMinutes() + 30);

      submitUser.modifiedOn = modifiedOn.toISOString();

      console.log("test", submitUser);

      submitUser.group = selectedGroups;

      //=================Tenant is fetched from session storage=============//
      submitUser.tenantId = decryptTokenId(sessionStorage.getItem("tenantId"));

      props.handleUpdateUser(submitUser);
    },
  });

  useEffect(() => {
    // formik.setFieldValue(
    //   "g360AllottedPageList",
    //   props.user.g360AllottedPageList

    // );

    let department = user.department;

    formik.values.department = department;

    // formik.values.group = formik.values.group.concat(user.group);

    // formik.values.g360AllottedPageList = props.users.g360AllottedPageList;
  }, [props]);

  // useEffect(() => {

  //     const initializeFormik = () => {

  //         formik.values.group = props.selectedGroups;

  //         formik.values.dept = props.selectedDepartment;

  //         // formik.setI

  //         console.log(formik.values.item);

  //     }

  //     initializeFormik();

  // }, []);

  const isFormFieldInvalid = (name) =>
    !!(formik.touched[name] && formik.errors[name]);

  const getFormErrorMessage = (name) => {
    return isFormFieldInvalid(name) ? (
      <small className="p-error">{formik.errors[name]}</small>
    ) : (
      <small className="p-error">&nbsp;</small>
    );
  };

  const dialogStyle = {
    position: "absolute",
    left: 550,
    backgroundColor: "white",
    border: "1px solid grey",
    width: 900,
    height: 600,
    color: "black",
    padding: 20,
    bottom: 200,
  };

  const formStyle = {
    fontSize: 18,
    color: "black",
  };

  const divStyle = {
    backgroundColor: "#98e2a9",
    color: "black",
    marginBottom: 10,
    height: "fit-content",
  };

  // buttonBackgroundColor = user.g360Admin === true ? 'green' : 'red';

  // adminButtonLabel = user.g360Admin === true ? 'Yes' : 'No'

  const adminClickHandler = () => {
    if (buttonBackgroundColor === "red") {
      setButtonBackgroundColor("green");
      setAdminButtonLabel("Yes");
    } else if (buttonBackgroundColor === "green") {
      setButtonBackgroundColor("red");
      setAdminButtonLabel("No");
    }

    if (user.g360Admin === true) {
      formik.setFieldValue("g360Admin", false);

      user.g360Admin = false;
    } else {
      formik.setFieldValue("g360Admin", true);

      user.g360Admin = true;
    }

    console.log(formik.values);

    console.log(user.g360Admin);
  };

  // statusBackgroundColor = user.active === true ? 'green' : 'red';

  // statusLabel = user.active === true ? 'Active' : 'Inactive';

  const statusClickHandler = () => {
    if (statusBackgroundColor === "red") {
      setStatusBackGroundColor("green");
      setStatusLabel("Active");
    } else {
      setStatusBackGroundColor("red");
      setStatusLabel("Inactive");
    }

    if (user.active === true) {
      formik.setFieldValue("active", false);

      user.active = false;
    } else {
      formik.setFieldValue("active", true);

      user.active = true;
    }

    console.log(user.active);
  };

  const [requireLabel, setRequireLabel] = useState();

  const [requireBackgroundColor, setRequireBackgroundColor] = useState(
    user.firstLoginRequired === true ? "green" : "red"
  );

  // requireLabel = user.firstLoginRequired === true ? 'Yes' : 'No';

  // requireBackgroundColor = user.firstLoginRequired === true ? 'green' : 'red'

  const requireClickHandler = () => {
    if (requireBackgroundColor === "red") {
      setRequireBackgroundColor("green");
      setRequireLabel("Yes");
    } else {
      setRequireBackgroundColor("red");
      setRequireLabel("No");
    }

    if (user.firstLoginRequired === true) {
      formik.setFieldValue("firstLoginRequired", false);
      user.firstLoginRequired = false;
    } else {
      formik.setFieldValue("firstLoginRequired", true);
      user.firstLoginRequired = true;
    }

    console.log(user.firstLoginRequired);
  };

  const onOp360PagesListChange = (event) => {
    let _allOp360Pages = [...allOp360Pages];

    if (event.checked) {
      _allOp360Pages.push(event.value);
    } else {
      _allOp360Pages.filter((page) => page !== event.value);
    }
  };

  const checkBoxHandlerOp360 = (data) => {
    console.log(data);

    formik.setFieldValue("workflowAllottedPageList", data);

    submitUser.workflowAllottedPageList = data;

    submitUser.allotedPages.push(data);
  };

  const checkBoxHandlerG360 = (data) => {
    // if (
    //   formik.values.g360AllottedPageList &&
    //   formik.values.g360AllottedPageList.includes(data[0]) === true
    // )

    formik.setFieldValue("g360AllottedPageList", data);

    console.log(data);

    submitUser.g360AllottedPageList = data;

    console.log(formik.values.g360AllottedPageList);

    // if(formik.values.g360AllottedPageList)
    // formik.values.g360AllottedPageList = formik.values.g360AllottedPageList.concat(new Set([...user.g360AllottedPageList]));

    submitUser.allotedPages = [...submitUser.g360AllottedPageList];
  };

  const [addGroupDialogVisible, setAddGroupDialogVisible] = useState(false);

  const [addDepartmentDialogVisible, setAddDepartmentDialogVisible] =
    useState(false);

  return (
    <Dialog
      visible={props.visible}
      style={{ width: "60vw" }}
      //breakpoints={{ "960px": "75vw", "641px": "100vw" }}
      header={
        <>
          <Typography sx={{ fontSize: "0.9rem" }} fontWeight={600}>
            User Dashboard
          </Typography>
        </>
      }
      onHide={props.onDashboardHideHandler}
      className="card flex justify-content-center"
    >
      {console.log("all groups", allGroups)}
      {console.log("user", user)}
      <div>
        <Formik
          enableReinitialize="true"
          onSubmit={() => console.log(formik.values)}
        >
          <form
            onSubmit={formik.handleSubmit}
            // className="flex flex-column gap-2"
            // style={formStyle}
          >
            <span>
              <Toast ref={toast} />
              <Card sx={{ boxShadow: 2, padding: "0.5rem 1rem" }}>
                <Grid
                  container
                  //rowSpacing={3}
                  //columnSpacing={3}
                  style={{ rowGap: "0.6rem" }}
                >
                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Email
                    </Typography>{" "}
                  </Grid>
                  <Grid xs={6}>
                    <Typography>{user.userId}</Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography sx={{ fontWeight: "lighter" }}>
                      User Name
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <InputText
                      id="value"
                      name="value"
                      value={formik.values.userName}
                      defaultValue={user.userName}
                      //style={{ position: "relative", left: 310, height: 35 }}
                      onChange={(event) => {
                        // console.log(formik.initialValues.value);
                        formik.setFieldValue("userName", event.target.value);
                        user.userName = event.target.value;
                        // console.log(user.userName);
                        console.log(formik.values);
                      }}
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
                      id="value"
                      name="value"
                      value={formik.values.phone}
                      defaultValue={Number.parseInt(user.phone)}
                      onChange={(event) => {
                        formik.setFieldValue("phone", event.target.value);
                        // console.log(formik.initialValues.value);
                        // formik.setFieldValue('value',user.userName)

                        // user.phone = event.target.value;
                        console.log(formik.values);
                      }}
                      // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                    />
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Group
                    </Typography>
                  </Grid>
                  <Grid xs={4}>
                    <MultiSelect
                      style={{ width: "15.5rem" }}
                      value={selectedGroups}
                      onChange={(e) => {
                        // formik.setFieldValue('group', e.value);

                        setSelectedGroups(e.value);

                        formik.setFieldValue("group", e.value);

                        submitUser.group = e.value;

                        console.log(submitUser);

                        // console.log(formik.values);

                        // user.group = e.value;

                        console.log(user.group);

                        setSelectedGroups(e.value);
                      }}
                      options={allGroupIds}
                      placeholder="User Groups"
                      maxSelectedLabels={99}
                      //className="w-full md:w-20rem"
                    />
                  </Grid>
                  <Grid xs={2} style={{ columnGap: "1rem" }}>
                    <Button
                      rounded
                      severity="info"
                      icon="pi pi-users"
                      size="small"
                      onClick={() => setAddGroupDialogVisible(true)}
                    />
                    {/* <i className="pi pi-users"></i> */}
                    {/* </Button> */}
                    <AddGroupDialog
                      groups={allGroups}
                      visible={addGroupDialogVisible}
                      onAddGroupHideHandler={() =>
                        setAddGroupDialogVisible(false)
                      }
                      groupAddedController={props.groupAddedController}
                    ></AddGroupDialog>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Department
                    </Typography>
                  </Grid>
                  <Grid xs={4}>
                    <Dropdown
                      value={selectedDepartment}
                      style={{ width: "15.5rem" }}
                      onChange={(e) => {
                        console.log("selected department", e.value);
                        formik.setFieldValue("department", e.value);

                        console.log(formik.values);

                        user.department = e.value;

                        // console.log(user.department);

                        setSelectedDepartment(e.value);
                      }}
                      options={allDepartments}
                      // style={{ position: "relative", height: 35 }}
                      placeholder="Department"
                      // className="w-full md:w-14rem"
                    />
                  </Grid>
                  <Grid xs={2}>
                    <Button
                      rounded
                      severity="info"
                      icon="pi pi-user"
                      size="small"
                      onClick={() => setAddDepartmentDialogVisible(true)}
                    />

                    <AddDepartmentDialog
                      visible={addDepartmentDialogVisible}
                      onAddDepartmentHideHandler={() =>
                        setAddDepartmentDialogVisible(false)
                      }
                      allDepartments={props.allDepartments}
                      deptAddedController={props.deptAddedController}
                      deptUpdateController={props.deptUpdateController}
                    ></AddDepartmentDialog>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Green360 Admin
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <MyButton
                      icon={
                        adminButtonLabel === "Yes"
                          ? "pi pi-check"
                          : "pi pi-times"
                      }
                      severity={
                        adminButtonLabel === "Yes" ? "success" : "danger"
                      }
                      label={adminButtonLabel}
                      clickHandler={adminClickHandler}
                    ></MyButton>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Active
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <MyButton
                      icon={
                        statusLabel === "Active" ? "pi pi-check" : "pi pi-times"
                      }
                      severity={statusLabel === "Active" ? "success" : "danger"}
                      label={statusLabel}
                      clickHandler={statusClickHandler}
                    ></MyButton>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Created On
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.createdOn}
                    </Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Created By
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.createdBy}
                    </Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Modified On
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.modifiedOn}
                    </Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Modified By
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.modifiedBy}
                    </Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Required Password Change On First Login
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <MyButton
                      label={requireLabel}
                      icon={
                        requireLabel === "Yes" ? "pi pi-check" : "pi pi-times"
                      }
                      severity={requireLabel === "Yes" ? "success" : "danger"}
                      // style={{
                      //   backgroundColor: requireBackgroundColor,
                      // }}
                      clickHandler={requireClickHandler}
                    ></MyButton>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Password Expiry Duration
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <InputText
                      id="value"
                      name="value"
                      value={formik.values.passwordExpiryDuration}
                      style={{
                        position: "relative",
                      }}
                      defaultValue={user.passwordExpiryDuration}
                      onChange={(event) => {
                        formik.setFieldValue(
                          "passwordExpiryDuration",
                          event.target.value
                        );

                        // console.log(formik.initialValues.value);

                        // formik.setFieldValue('value',user.userName);

                        console.log("user dashboard", user);

                        console.log(formik.values);
                      }}

                      // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                    />
                  </Grid>

                  <Grid xs={6} sx={{ height: "2rem" }}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Password Expiry Date
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.passwordExpiryDate}
                    </Typography>
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{
                        textAlign: "left",
                        fontSize: "1rem",
                        fontWeight: "lighter",
                      }}
                    >
                      Last login
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography style={{ position: "relative" }}>
                      {user.lastLogIn}
                    </Typography>
                  </Grid>
                  <br />
                  <br />

                  <Grid xs={12} style={{ columnGap: "1rem" }}>
                    <Card>
                      <Typography
                        style={{
                          textAlign: "left",
                          fontWeight: "lighter",
                          padding: "0.5rem",
                        }}
                      >
                        Operation 360 Pages
                      </Typography>
                      <Divider />
                      {console.log(allOp360Pages)}
                      {console.log("Alloted pages", user.allotedPages)}
                      <Box sx={{ padding: "0.5rem 1rem" }}>
                        <MyCheckBoxList
                          list={allOp360Pages}
                          page="user"
                          checkBoxHandler={checkBoxHandlerOp360}
                          checkedList={
                            user && user.allotedPages ? user.allotedPages : ""
                          }
                        ></MyCheckBoxList>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid xs={12}>
                    <Card>
                      <Typography
                        style={{ textAlign: "left", fontWeight: "bold" }}
                      >
                        G360 Pages
                      </Typography>
                      <MyCheckBoxList
                        list={allG360Pages}
                        page="user"
                        checkBoxHandler={checkBoxHandlerG360}
                        checkedList={
                          user && user.allotedPages ? user.allotedPages : ""
                        }
                      ></MyCheckBoxList>
                    </Card>
                  </Grid>
                  <Grid xs={12} sx={{ marginTop: "0.7rem" }}></Grid>
                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Select WorkFlow Home page
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Dropdown
                      placeholder="Select Your Home Page"
                      value={formik.values.workFlowHomePage}
                      onChange={(e) => {
                        formik.setFieldValue("workFlowHomePage", e.value);

                        submitUser.workFlowHomePage = e.value;

                        console.log(submitUser);
                      }}
                      options={
                        formik.values.workflowAllottedPageList
                          ? formik.values.workflowAllottedPageList
                          : user.workflowAllottedPageList
                      }

                      // className="w-full md:w-14rem"
                      //style={{ position: "relative" }}
                    />
                  </Grid>

                  <Grid xs={6}>
                    <Typography
                      style={{ textAlign: "left", fontWeight: "lighter" }}
                    >
                      Select G360 Home page
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Dropdown
                      value={formik.values.g360HomePage}
                      onChange={(e) => {
                        formik.setFieldValue("g360HomePage", e.value);

                        submitUser.g360HomePage = e.value;
                      }}
                      options={
                        formik.values.g360AllottedPageList
                          ? formik.values.g360AllottedPageList
                          : user.g360AllottedPageList
                      }
                      placeholder="Select Your Home Page"
                      //className="w-full md:w-14rem"
                      //style={{ position: "relative" }}
                    />
                  </Grid>

                  <Grid
                    xs={12}
                    container
                    //  direction="row"
                    justifyContent="center"
                    //alignItems="center"
                    sx={{ margin: "1rem 0rem" }}
                  >
                    {getFormErrorMessage("value")}
                    <Button
                      icon="pi pi-save"
                      severity="info"
                      size="small"
                      type="submit"
                      label="Update"
                    />
                  </Grid>
                </Grid>

                {/* <Box>
                  <span
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <strong style={{ textAlign: "left" }}>Department</strong>
                    {console.log(selectedDepartment, allDepartments)}
                    <Dropdown
                      value={selectedDepartment}
                      onChange={(e) => {
                        console.log("selected department", e.value);

                        formik.setFieldValue("department", e.value);

                        console.log(formik.values);

                        user.department = e.value;

                        // console.log(user.department);

                        setSelectedDepartment(e.value);
                      }}
                      options={allDepartments}
                      style={{ position: "relative", left: 302, height: 35 }}
                      placeholder="Department"
                      className="w-full md:w-14rem"
                    />

                    <Button
                      style={{
                        position: "absolute",
                        left: 700,
                        backgroundColor: "blue",
                        height: 10,
                        width: 20,
                        color: "white",
                      }}
                      onClick={() => setAddDepartmentDialogVisible(true)}
                    >
                      <i className="pi pi-user"></i>
                    </Button>

                    <AddDepartmentDialog
                      visible={addDepartmentDialogVisible}
                      onAddDepartmentHideHandler={() =>
                        setAddDepartmentDialogVisible(false)
                      }
                      allDepartments={props.allDepartments}
                      deptAddedController={props.deptAddedController}
                    ></AddDepartmentDialog>
                  </span>
                </Box> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 35 }}>
                    <strong style={{ textAlign: "left" }}>
                      Green360 Admin
                    </strong>

                    <MyButton
                      label={adminButtonLabel}
                      style={{
                        backgroundColor: buttonBackgroundColor,
                        position: "relative",
                        left: 300,
                        height: 30,
                      }}
                      clickHandler={adminClickHandler}
                    ></MyButton>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 35 }}>
                    <strong style={{ textAlign: "left" }}>Active</strong>

                    <MyButton
                      label={statusLabel}
                      style={{
                        backgroundColor: statusBackgroundColor,
                        position: "relative",
                        left: 370,
                        height: 30,
                      }}
                      clickHandler={statusClickHandler}
                    ></MyButton>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>Created On</strong>{" "}
                    <strong style={{ position: "relative", left: 350 }}>
                      {user.createdOn}
                    </strong>
                  </span>
                </Card> */}
                {/* 
                <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>Created By</strong>{" "}
                    <strong style={{ position: "relative", left: 350 }}>
                      {user.createdBy}
                    </strong>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>Modified On</strong>{" "}
                    <strong style={{ position: "relative", left: 350 }}>
                      {user.modifiedOn}
                    </strong>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>Modified By</strong>{" "}
                    <strong style={{ position: "relative", left: 350 }}>
                      {user.modifiedBy}
                    </strong>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 35 }}>
                    <strong style={{ textAlign: "left" }}>
                      Required password change on first login
                    </strong>

                    <MyButton
                      label={requireLabel}
                      style={{
                        backgroundColor: requireBackgroundColor,
                        position: "relative",
                        left: 115,
                        height: 30,
                      }}
                      clickHandler={requireClickHandler}
                    ></MyButton>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 35 }}>
                    <strong style={{ textAlign: "left" }}>
                      Password expiry duration
                    </strong>

                    <InputText
                      id="value"
                      name="value"
                      value={formik.values.passwordExpiryDuration}
                      style={{
                        position: "relative",
                        left: 190,
                        height: 35,
                        bottom: 2,
                      }}
                      defaultValue={user.passwordExpiryDuration}
                      onChange={(event) => {
                        formik.setFieldValue(
                          "passwordExpiryDuration",
                          event.target.value
                        );

                        

                        console.log("user dashboard", user);

                        console.log(formik.values);
                      }}

                      
                    />
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>
                      Password expiry date
                    </strong>{" "}
                    <strong style={{ position: "relative", left: 270 }}>
                      {user.passwordExpiryDate}
                    </strong>
                  </span>
                </Card> */}

                {/* <Card style={divStyle}>
                  <span style={{ position: "relative", bottom: 30 }}>
                    <strong style={{ textAlign: "left" }}>Last login</strong>{" "}
                    <strong style={{ position: "relative", left: 270 }}>
                      {user.lastLogIn}
                    </strong>
                  </span>
                </Card> */}

                {/* ========================ADD GROUP BUTTON AND ADD DEPARTMENT BUTTON======================================== */}

                {/* <Card style={divStyle}>
                  <strong
                    style={{
                      textAlign: "left",
                      position: "relative",
                      bottom: 30,
                    }}
                  >
                    Operation 360 Pages
                  </strong>
                  {console.log(allOp360Pages)}
                  {console.log("Alloted pages", user.allotedPages)}

                  <MyCheckBoxList
                    list={allOp360Pages}
                    page="user"
                    checkBoxHandler={checkBoxHandlerOp360}
                    checkedList={
                      user && user.allotedPages ? user.allotedPages : ""
                    }
                  ></MyCheckBoxList>
                </Card> */}

                {/* <Card style={divStyle}>
                  <strong
                    style={{
                      textAlign: "left",
                      position: "relative",
                      bottom: 30,
                    }}
                  >
                    G360 Pages
                  </strong>
                  {console.log(allG360Pages)}

                  <MyCheckBoxList
                    list={allG360Pages}
                    page="user"
                    checkBoxHandler={checkBoxHandlerG360}
                    checkedList={
                      user && user.allotedPages ? user.allotedPages : ""
                    }
                  ></MyCheckBoxList>
                </Card> */}

                {/* <Card style={divStyle}>
                  <strong style={{ textAlign: "left" }}>
                    Select WorkFlow Home page
                  </strong>

                  <Dropdown
                    value={formik.values.workFlowHomePage}
                    onChange={(e) => {
                      formik.setFieldValue("workFlowHomePage", e.value);

                      submitUser.workFlowHomePage = e.value;

                      console.log(submitUser);
                    }}
                    options={
                      formik.values.workflowAllottedPageList
                        ? formik.values.workflowAllottedPageList
                        : user.workflowAllottedPageList
                    }
                    placeholder="Select your operation360 home page"
                    className="w-full md:w-14rem"
                    style={{ position: "relative", left: 200 }}
                  />
                </Card> */}

                {/* <Card style={divStyle}>
                  <strong style={{ textAlign: "left" }}>
                    Select G360 Home page
                  </strong>

                  <Dropdown
                    value={formik.values.g360HomePage}
                    onChange={(e) => {
                      formik.setFieldValue("g360HomePage", e.value);

                      submitUser.g360HomePage = e.value;
                    }}
                    options={
                      formik.values.g360AllottedPageList
                        ? formik.values.g360AllottedPageList
                        : user.g360AllottedPageList
                    }
                    placeholder="Select your home page"
                    className="w-full md:w-14rem"
                    style={{ position: "relative", left: 235 }}
                  />
                </Card> */}
              </Card>
            </span>
          </form>
        </Formik>
      </div>
    </Dialog>
  );
}
