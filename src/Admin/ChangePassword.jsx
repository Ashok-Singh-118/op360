// import { PrimeIcons } from 'primereact/api';
import { useEffect, useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Form, Formik, useFormik } from "formik";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { Box, Grid, Typography } from "@mui/material";

export default function ChangePassword(props) {
  const [changePassowordDialogvisible, setChangePassowordDialogvisible] =
    useState(props.visible);
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(props.user);
  // const [password, setPassword] = useState(user.password);
  const [passwordChanged, setPasswordChanged] = useState(props.passwordChanged);

  const toast = useRef(null);

  useEffect(() => {
    setUser(props.user);

    setChangePassowordDialogvisible(props.visible);

    // console.log(changePassowordDialogvisible);

    console.log(user);

    setPasswordChanged(props.passwordChanged);
  }, [props]);

  useEffect(() => {
    formik.setFieldValue("password", user.password);
    formik.setFieldValue("confirm", user.password);
  }, [props]);

  const formik = useFormik({
    initialValues: {
      values: "",
      password: "",
      confirm: "",
      // passwordDuration : user.
    },

    validate: (data) => {
      let errors = {};

      if (!data.password) {
        errors.value = "required";
      }

      if (!data.confirm) {
        errors.value = "required";
      }

      return errors;
    },

    onSubmit: (data) => {
      // data && show(data);

      // formik.resetForm();

      // console.log('values',formik.values);

      data.userId = user.userId;

      if (data.password !== data.confirm) {
        formik.setFieldError("mismatch", "Password did not match");

        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: "Password did not match",
          life: 3000,
        });
      }

      props.passwordChangeHandler(data);
    },
  });

  return (
    <div>
      <Button
        onClick={props.changePasswordClickHandler}
        rounded
        severity="info"
        icon="pi pi-key"
        //size="small"
        style={{ width: "35px", height: "35px" }}
      />

      <Dialog
        //maskStyle={{background :"red"}}
        className="newresetDialog"
        style={{ boxShadow: "none !important" }}
        maskClassName="resetDialog"
        header={
          <>
            <Typography
              style={{
                textAlign: "center",
                fontSize: "0.9rem",
                fontWeight: "600",
              }}
            >
              Change Password
            </Typography>
          </>
        }
        headerStyle={{
          textAlign: "center",
          borderBottom: "1px solid #a9a7a785",
          padding: "0.5rem 1rem !important",
        }}
        visible={changePassowordDialogvisible}
        onHide={props.hideHandler}
      >
        <Formik>
          <form onSubmit={formik.handleSubmit}>
            <span className="p-float-label">
              <Toast ref={toast} />
              <Grid
                container
                //rowSpacing={3}
                //columnSpacing={3}
                //style={{ rowGap: "0.6rem" }}
              >
                <Grid xs={12}>
                  <h3 style={{ textAlign: "center", fontSize: "0.8rem" }}>
                    Password
                  </h3>
                </Grid>
                <Grid xs={12} container justifyContent={"center"}>
                  <InputText
                    id="password"
                    name="value"
                    value={formik.values.password}
                    defaultValue={props.user.password}
                    type="password"
                    onChange={(event) => {
                      formik.setFieldValue("password", event.target.value);

                      formik.setFieldValue("userId");
                    }}

                    // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                  />
                </Grid>
                <Grid xs={12}>
                  <h3 style={{ textAlign: "center", fontSize: "0.8rem" }}>
                    Confirm Password
                  </h3>
                </Grid>
                <Grid xs={12} container justifyContent={"center"}>
                  <InputText
                    id="confirm"
                    name="confirm"
                    value={formik.values.confirm}
                    defaultValue={formik.values.confirm}
                    type="password"
                    onChange={(event) => {
                      formik.setFieldValue("confirm", event.target.value);
                    }}

                    // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                  />
                </Grid>

                <Grid
                  xs={12}
                  container
                  justifyContent={"center"}
                  sx={{ marginTop: "1rem" }}
                >
                  <Button type="submit" size="small" label="Submit" />
                </Grid>
              </Grid>
              {/* <Password value={formik.values.password} defaultValue={user.password} style={{position : 'relative',left : 40}} onChange={(e) => formik.setFieldValue('password',e.target.value)} toggleMask /> */}
              {/* {console.log(formik.values)} */}
              <br />
              {/* <h3 style={{ textAlign: "center" }}>confirm password</h3> */}
            </span>
          </form>
        </Formik>
      </Dialog>
    </div>
  );
}
