import {Tag} from 'primereact/tag';

export default function ActiveStatus(props){

    let style = {
        backgroundColor: 'red',
        width: 60,
        height: 30,
        borderRadius: 100,
        color : 'white',
    }

    let text = "Inactive"

    if(props.status === true){

        style.backgroundColor = 'green'
        text = "Active"
    }
    
    return <Tag style={style} value={props.text}></Tag>
}