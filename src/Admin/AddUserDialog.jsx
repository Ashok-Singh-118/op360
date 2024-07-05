import { Form, Formik, useFormik } from "formik";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Steps } from "primereact/steps";
import { useEffect, useRef, useState } from "react";
import { Toast } from "primereact/toast";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import AddDepartmentDialog from "./AddDepartmentDialog";
import AddGroupDialog from "./AddGroupDialog";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import MyButton from "../components/shared/button/MyButton";
import { MultiSelect } from "primereact/multiselect";
import AdminButton from "../components/shared/tag/AdminButton";
import MyCheckBoxList from "./components/MyCheckBoxList";
import { Box, Divider, Grid, Typography } from "@mui/material";

export default function AddUserDialog(props) {
  let dialogStyle = {
    position: "absolute",
    left: 300,
    backgroundColor: "white",
    border: "1px solid grey",
    width: 900,
    height: 600,
    color: "black",
    padding: 20,
  };

  const [activeIndex, setActiveIndex] = useState(0);

  const toast = useRef(null);

  const [user, setUser] = useState(props.user);

  const [allGroups, setAllGroups] = useState([]);

  const [allDepartments, setAllDepartments] = useState([]);

  const [addGroupDialogVisible, setAddGroupDialogVisible] = useState(false);

  const [addDepartmentDialogVisible, setAddDepartmentDialogVisible] =
    useState(false);

  const [statusBackgroundColor, setStatusBackGroundColor] = useState("green");

  const [statusLabel, setStatusLabel] = useState("Active");

  const [buttonBackgroundColor, setButtonBackgroundColor] = useState("red");

  const [adminButtonLabel, setAdminButtonLabel] = useState("No");

  const [requireLabel, setRequireLabel] = useState("No");

  const [requireBackgroundColor, setRequireBackgroundColor] = useState("red");

  const [allOp360Pages, setAllOp360Pages] = useState([]);

  const [allG360Pages, setAllG360Pages] = useState([]);

  const [allotedPages, setAllotedPages] = useState([]);

  const [allUserIds, setAllUserIds] = useState([]);

  useEffect(() => {
    setAllGroups(props.allGroups);

    setAllDepartments(props.allDepartments);

    setAllOp360Pages(props.allOp360Pages);

    setAllG360Pages(props.allG360Pages);

    setAllUserIds(props.allUsers.map((user) => user.userId));

    console.log(allUserIds);

  }, [props]);

  let formik = useFormik({
    initialValues: {
      values: "",
      // passwordDuration : user.
    },

    validate: (data) => {
      let errors = {};

      if (data.userId === "") {
        errors.value = "Email is required.";

        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: errors.value,
          life: 3000,
        });
      }

      console.log(allUserIds.indexOf(formik.values.userId) !== -1);

      console.log(data.userId);

      if (data.userId && allUserIds.indexOf(formik.values.userId) !== -1) {
        errors.value = "Email already exists";

        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: errors.value,
          life: 3000,
        });
      }

      if (data.userName === "") {
        errors.value = "Name is required.";

        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: errors.value,
          life: 3000,
        });
      }

      // if (data.workFlowHomePage === "") {
      //   errors.value = "WORKFLOW Home Page is required.";

      //   toast.current.show({
      //     severity: "error",
      //     summary: "Error",
      //     detail: errors.value,
      //     life: 3000,
      //   });
      // }

      return errors;
    },

    onSubmit: (data) => {
      // data && show(data);

      console.log(formik);

      let pages = [];

      if (data.workflowAllottedPageList)
        pages = pages.concat(data.workflowAllottedPageList);

      if (data.g360AllottedPageList)
        pages = pages.concat(data.g360AllottedPageList);

      console.log(data.workflowAllottedPageList);

      console.log(pages);

      console.log(data);  

      

      //  if(data.g360AllottedPageList.length === 0 && data.workflowAllottedPageList.length === 0){

      //   formik.setFieldError('homePageNull','Select at least one page');

      //     toast.current.show({
      //       severity: "error",
      //       summary: "Error",
      //       detail: 'Select at least one page',
      //       life: 3000,
      //     });

      //   }

      //   setAllotedPages(pages);

      //   formik.setFieldValue('allotedPages',allotedPages);

      data.allotedPages = pages;

      // if(!data.g360HomePage || !data.workFlowHomePage){

      //     formik.setFieldError('homePageNull','please select at least one homepage');

      //     toast.current.show({
      //             severity: "error",
      //             summary: "Error",
      //             detail: 'Select at least one page',
      //             life: 3000,
      //           });
      // }

      console.log(data);

      //   console.log(formik.values);

      console.log(formik);

      // if(formik.isValid === true){

      props.handleAddUser(data);


      // }

      formik.resetForm();
    },
  });

  useEffect(() => {
    formik.setFieldValue("g360Admin", false);
    formik.setFieldValue("active", true);
    formik.setFieldValue("firstLoginRequired", false);
    formik.setFieldValue("passwordExpiryDuration", 90);
    formik.setFieldValue("password", "user_123");
  }, []);

console.log(formik);

  const adminClickHandler = () => {
    if (buttonBackgroundColor === "red") {
      setButtonBackgroundColor("green");
      setAdminButtonLabel("Yes");

      formik.setFieldValue("g360Admin", true);
    } else if (buttonBackgroundColor === "green") {
      setButtonBackgroundColor("red");
      setAdminButtonLabel("No");

      formik.setFieldValue("g360Admin", false);
    }
  };

  const statusClickHandler = () => {
    if (statusBackgroundColor === "red") {
      setStatusBackGroundColor("green");
      setStatusLabel("Active");

      formik.setFieldValue("active", true);
    } else {
      setStatusBackGroundColor("red");
      setStatusLabel("Inactive");

      formik.setFieldValue("active", false);
    }
  };

  const requireClickHandler = () => {
    if (requireBackgroundColor === "red") {
      setRequireBackgroundColor("green");
      setRequireLabel("Yes");

      formik.setFieldValue("firstLoginRequired", true);
    } else {
      setRequireBackgroundColor("red");
      setRequireLabel("No");

      formik.setFieldValue("firstLoginRequired", false);
    }
  };

  const formStyle = {
    fontSize: 18,
    color: "black",
  };

  const divStyle = {
    backgroundColor: "#98e2a9",
    color: "black",
    height: "fit-content",
    marginBottom: 10,
  };

  function containsAll(mainArray, subArray) {
    // Check if every element of subArray is included in mainArray
    return subArray.every((element) => mainArray.includes(element));
  }

  const checkBoxHandlerOp360 = (data) => {
    // if (
    //   formik.values.workflowAllottedPageList &&
    //   formik.values.workflowAllottedPageList.includes(data[0]) === true
    // )

    console.log(data);

    formik.setFieldValue("workflowAllottedPageList", data);
  };

  const checkBoxHandlerG360 = (data) => {
    // if (
    //   formik.values.g360AllottedPageList &&
    //   formik.values.g360AllottedPageList.includes(data[0]) === true
    // )
    formik.setFieldValue("g360AllottedPageList", data);

    console.log(data);

    console.log(formik.values.g360AllottedPageList);
  };

  return (
    <Dialog
      //style={dialogStyle}
      style={{ width: "60vw" }}
      visible={props.visible}
      onHide={props.onHideHandler}
      header={
        <>
          <Typography sx={{ fontSize: "0.9rem" }} fontWeight={600}>
            Add User
          </Typography>
        </>
      }
    >
      <Formik enableReinitialize="true"
      onSubmit={() => console.log(formik.values)}
      >
        <form
          onSubmit={formik.handleSubmit}
          // className="flex flex-column gap-2"
          // style={formStyle}
        >
          <span className="p-float-label">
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
                  </Typography>
                </Grid>
                <Grid xs={6}>
                  <InputText
                    id="value"
                    name="value"
                    value={formik.values.userId}
                    // style={{ position: "relative", left: 310, height: 35 }}
                    type="email"
                    placeholder="Enter Email"
                    onChange={(event) => {
                      // console.log(formik.initialValues.value);

                      formik.setFieldValue("userId", event.target.value);

                      // console.log('user dashboard', user);
                    }}

                    // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                  />
                </Grid>

                <Grid xs={6}>
                  <Typography
                    style={{ textAlign: "left", fontWeight: "lighter" }}
                  >
                    User Name
                  </Typography>
                </Grid>
                <Grid xs={6}>
                  <InputText
                    id="value"
                    name="value"
                    value={formik.values.userName}
                    required
                    onChange={(event) => {
                      // console.log(formik.initialValues.value);

                      formik.setFieldValue("userName", event.target.value);

                      // console.log('user dashboard', user);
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
                    onChange={(event) => {
                      formik.setFieldValue("phone", event.target.value);

                      // console.log(formik.initialValues.value);

                      // formik.setFieldValue('value',user.userName)

                      console.log("user dashboard", user);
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
                    defaultValue={["Admin"]}
                    value={formik.values.group}
                    onChange={(e) => {
                      // formik.setFieldValue('group', e.value);

                      formik.setFieldValue("group", e.value);

                      console.log(formik.values);
                    }}
                    options={allGroups}
                    optionLabel="groupName"
                    placeholder="User Groups"
                    maxSelectedLabels={99}
                  />
                </Grid>
                <Grid xs={2}>
                  <Button
                    rounded
                    severity="info"
                    icon="pi pi-users"
                    size="small"
                    onClick={() => setAddGroupDialogVisible(true)}
                  />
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
                    style={{ width: "15.5rem" }}
                    value={formik.values.department}
                    onChange={(e) => {
                      console.log("selected department", e.value);

                      formik.setFieldValue("department", e.value);
                    }}
                    options={allDepartments}
                    placeholder="Department"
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
                      adminButtonLabel === "Yes" ? "pi pi-check" : "pi pi-times"
                    }
                    severity={adminButtonLabel === "Yes" ? "success" : "danger"}
                    label={adminButtonLabel}
                    clickHandler={adminClickHandler}
                  ></MyButton>
                </Grid>
                <Grid xs={6}>
                  <Typography
                    style={{ textAlign: "left", fontWeight: "lighter" }}
                  >
                    Status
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
                    Required Password Change On First Login
                  </Typography>
                </Grid>
                <Grid xs={6}>
                  <MyButton
                    icon={
                      requireLabel === "Yes" ? "pi pi-check" : "pi pi-times"
                    }
                    severity={requireLabel === "Yes" ? "success" : "danger"}
                    label={requireLabel}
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
                    value={formik.values.passwordDuration}
                    defaultValue={90}
                    onChange={(event) => {
                      formik.setFieldValue(
                        "passwordExpiryDuration",
                        event.target.value
                      );

                      // console.log(formik.initialValues.value);

                      // formik.setFieldValue('value',user.userName);

                      console.log(formik.values);
                    }}

                    // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                  />
                </Grid>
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
                        checkBoxHandler={checkBoxHandlerOp360}
                        page="add"
                      ></MyCheckBoxList>
                    </Box>
                  </Card>
                </Grid>
                <Grid xs={12} style={{ columnGap: "1rem" }}>
                  <Card>
                    <Typography
                      style={{
                        textAlign: "left",
                        fontWeight: "lighter",
                        padding: "0.5rem",
                      }}
                    >
                      G360 Pages
                    </Typography>
                    <Divider />

                    <Box sx={{ padding: "0.5rem 1rem" }}>
                      <MyCheckBoxList
                        list={allG360Pages}
                        checkBoxHandler={checkBoxHandlerG360}
                        page="add"
                      ></MyCheckBoxList>
                    </Box>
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
                    required
                    value={formik.values.workFlowHomePage}
                    onChange={(e) => {
                      formik.setFieldValue("workFlowHomePage", e.value);
                    }}
                    options={
                      formik.values.workflowAllottedPageList
                        ? formik.values.workflowAllottedPageList
                        : []
                    }
                    //placeholder="Select your operation360 home page"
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
                    required
                    placeholder="Select Your Home Page"
                    value={formik.values.g360HomePage}
                    onChange={(e) => {
                      formik.setFieldValue("g360HomePage", e.value);
                    }}
                    options={
                      formik.values.g360AllottedPageList
                        ? formik.values.g360AllottedPageList
                        : []
                    }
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
                  <Button icon="pi pi-save"
                      severity="info"
                      size="small"
                      type="submit"
                      label="add user"/>
                </Grid>
              </Grid>
            </Card>

            {/* <label htmlFor="input_value">Email</label> */}

            {/* <Card style={divStyle}>
              <span style={{ position: "relative", bottom: 30 }}>
                <strong style={{ textAlign: "left" }}>Group *</strong>

                <div className="card flex justify-content-center">
                  <MultiSelect
                    defaultValue={["Admin"]}
                    style={{
                      position: "relative",
                      left: 150,
                      height: 35,
                      bottom: 27,
                    }}
                    value={formik.values.group}
                    onChange={(e) => {
                      

                      formik.setFieldValue("group", e.value);

                      console.log(formik.values);
                    }}
                    options={allGroups}
                    optionLabel="groupName"
                    placeholder="User Groups"
                    maxSelectedLabels={99}
                    className="w-full md:w-20rem"
                  />

                  <Button
                    style={{
                      position: "absolute",
                      left: 700,
                      bottom: 30,
                      backgroundColor: "blue",
                      height: 10,
                      width: 20,
                      color: "white",
                    }}
                    onClick={() => setAddGroupDialogVisible(true)}
                  >
                    <i className="pi pi-users"></i>
                  </Button>

                  <AddGroupDialog
                    groups={allGroups}
                    visible={addGroupDialogVisible}
                    onAddGroupHideHandler={() =>
                      setAddGroupDialogVisible(false)
                    }
                    groupAddedController={props.groupAddedController}
                  ></AddGroupDialog>

                  
                </div>
              </span>
            </Card> */}
            {/* 
            <Card style={divStyle}>
              <span style={{ position: "relative", bottom: 37 }}>
                <strong style={{ textAlign: "left" }}>Department * </strong>

                <Dropdown
                  value={formik.values.department}
                  onChange={(e) => {
                    console.log("selected department", e.value);

                    formik.setFieldValue("department", e.value);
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
            </Card> */}

            {/* <Card style={divStyle}>
              <span style={{ position: "relative", bottom: 35 }}>
                <strong style={{ textAlign: "left" }}>Green360 Admin</strong>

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
                <strong style={{ textAlign: "left" }}>Status</strong>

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
                  value={formik.values.passwordDuration}
                  style={{
                    position: "relative",
                    left: 190,
                    height: 35,
                    bottom: 2,
                  }}
                  defaultValue={90}
                  onChange={(event) => {
                    formik.setFieldValue(
                      "passwordExpiryDuration",
                      event.target.value
                    );

                    // console.log(formik.initialValues.value);

                    // formik.setFieldValue('value',user.userName);

                    console.log(formik.values);
                  }}

                  // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                />
              </span>
            </Card> */}

            {/* ========================ADD GROUP BUTTON AND ADD DEPARTMENT BUTTON======================================== */}

            {/* <Card style={divStyle}>
              <strong
                style={{ textAlign: "left", position: "relative", bottom: 30 }}
              >
                Operation 360
              </strong>

              <MyCheckBoxList
                list={allOp360Pages}
                checkBoxHandler={checkBoxHandlerOp360}
                page="add"
              ></MyCheckBoxList>
            </Card> */}

            {/* <Card style={divStyle}>
              <strong
                style={{ textAlign: "left", position: "relative", bottom: 30 }}
              >
                G360
              </strong>

              <MyCheckBoxList
                list={allG360Pages}
                checkBoxHandler={checkBoxHandlerG360}
                page="add"
              ></MyCheckBoxList>
            </Card> */}

            {/* <Card style={divStyle}>
              <span style={{ position: "relative", bottom: 37 }}>
                <strong style={{ textAlign: "left" }}>Department * </strong>

                <Dropdown
                  value={formik.values.workFlowHomePage}
                  onChange={(e) => {
                    console.log("selected department", e.value);

                    formik.setFieldValue("workFlowHomePage", e.value);
                  }}
                //   options={formik.values.all}
                  style={{ position: "relative", left: 302, height: 35 }}
                  placeholder="Department"
                  className="w-full md:w-14rem"
                />
              </span>
            </Card> */}

            {/* <Card style={divStyle}>
              <strong style={{ textAlign: "left" }}>
                Select WorkFlow Home page
              </strong>

              <Dropdown
                required
                value={formik.values.workFlowHomePage}
                onChange={(e) => {
                  formik.setFieldValue("workFlowHomePage", e.value);
                }}
                options={
                  formik.values.workflowAllottedPageList
                    ? formik.values.workflowAllottedPageList
                    : []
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
                required
                value={formik.values.g360HomePage}
                onChange={(e) => {
                  formik.setFieldValue("g360HomePage", e.value);
                }}
                options={
                  formik.values.g360AllottedPageList
                    ? formik.values.g360AllottedPageList
                    : []
                }
                placeholder="Select your home page"
                className="w-full md:w-14rem"
                style={{ position: "relative", left: 235 }}
              />
            </Card> */}
          </span>

          {/* {getFormErrorMessage('value')} */}
        </form>
      </Formik>
    </Dialog>
  );
}
