
// import { PrimeIcons } from 'primereact/api';
import { useEffect, useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Form, Formik, useFormik } from "formik";
import { Button } from 'primereact/button';
import { Password } from "primereact/password";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";


export default function ChangePassword(props){

    const [changePassowordDialogvisible,setChangePassowordDialogvisible] = useState(props.visible);
    const [showPassword, setShowPassword] = useState(false);
    const [user,setUser] = useState(props.user);
    // const [password, setPassword] = useState(user.password);
    const [passwordChanged ,setPasswordChanged] = useState(props.passwordChanged);

    const toast = useRef(null);

    useEffect(() => {

        setUser(props.user);

        setChangePassowordDialogvisible(props.visible);

        // console.log(changePassowordDialogvisible);

        console.log(user);

        setPasswordChanged(props.passwordChanged);

    },[props])

    let buttonStyle = {
        position : 'relative',
        left : 50,
        backgroundColor: 'grey',
        width: 60,
        height: 30,
        borderRadius: 100,
        color : 'white',
        padding : 20,
    }

    let dialogStyle = {
        position : 'relative',
        right : 20,
        width: 400,
        height: 400,
        color : 'white',
    }

    useEffect(() =>{

        formik.setFieldValue('password',user.password);
        formik.setFieldValue('confirm',user.password);

    },[props])


    const formik = useFormik({

        initialValues: {
            values: '',
            password : '',
            confirm : ''
            // passwordDuration : user.
        },

        validate: (data) => {
            let errors = {};

            if (!data.password) {
                errors.value = 'required';
            }

            if(!data.confirm){
                errors.value = 'required'
            }

            return errors;
        },

        onSubmit: (data) => {
            // data && show(data);
            
            // formik.resetForm();

            // console.log('values',formik.values);    

            data.userId = user.userId;

            if(data.password !== data.confirm){

                formik.setFieldError('mismatch','Password did not match')

                toast.current.show({severity:'error', summary: 'Error', detail: 'Password did not match' , life: 3000});

            }

            props.passwordChangeHandler(data);
        }
    });

    

    return <div>
    <Card style={buttonStyle} onClick={props.changePasswordClickHandler}><i className="pi pi-key" style={{ fontSize: '2rem',position:'relative',bottom : 55,right :25}}></i>
    </Card>

    <Dialog header='Change Password' headerStyle={{textAlign : "center"}} style={dialogStyle} visible={changePassowordDialogvisible} onHide={props.hideHandler}>

        <Formik >

            <form onSubmit={formik.handleSubmit}>

                <span className="p-float-label">

            <Toast ref={toast}/>

            <h3 style={{textAlign : 'center'}}>password</h3>

            {/* <Password value={formik.values.password} defaultValue={user.password} style={{position : 'relative',left : 40}} onChange={(e) => formik.setFieldValue('password',e.target.value)} toggleMask /> */}

    {/* {console.log(formik.values)} */}
            
            <InputText
                                    id="password"
                                    name="value"
                                    value={formik.values.password}
                                    defaultValue={props.user.password}
                                    style={{ position: 'relative', left: 50, height: 35 }}
                                    type="password"
                                    
                                    onChange={(event) => {

                                        formik.setFieldValue('password', event.target.value);

                                        formik.setFieldValue('userId',)
                                    }
                                }

                                // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                                />

<br /> <br />

            <h3 style={{textAlign : 'center'}}>confirm password</h3>
            
            <InputText
                                    id="confirm"
                                    name="confirm"
                                    value={formik.values.confirm}
                                    defaultValue={formik.values.confirm}
                                    style={{ position: 'relative', left: 50, height: 35 }}
                                    type="password"
                                    
                                    onChange={(event) => {

                                        formik.setFieldValue('confirm', event.target.value);

                                    }
                                }

                                // className={classNames({ 'p-invalid': isFormFieldInvalid('value') })}
                                />


                                    <Button type="submit" style={{position : 'relative',top : 60, right : 120,width : 100}}label="Submit"/>
           
                                    </span>

            </form>

        </Formik>
        
    </Dialog>
            </div>
    
}