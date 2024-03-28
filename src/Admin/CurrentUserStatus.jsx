import { useState } from 'react';
import '../Admin/css/CurrentUserStatus.css';

export default function CurrentUserStatus(props){

    let [usersCount,setUsersCount] = useState(0);

    usersCount = props.usersCount;

    return <div>

        <div className="currentUserBox">
            <h3 className='boxText'>current active users</h3>   
            <div className="currentUserNumber">{usersCount}</div>
        </div>
    </div>
}