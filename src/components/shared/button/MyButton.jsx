import { Button } from "primereact/button";



export default function MyButton(props){

       
        return <Button type='button' label={props.label} style={props.style} onClick={props.clickHandler}></Button>
}