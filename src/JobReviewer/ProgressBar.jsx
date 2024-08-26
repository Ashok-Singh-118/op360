
import React from 'react';
import { ProgressBar } from 'primereact/progressbar';

export default function ActivityProgress({activityList}) {
    const progress=()=>{
        return (Math.ceil(activityList.filter((activity)=>activity.actvityStatus==='Completed').length*100/activityList.length))
    }
    return (
        <div className="card">
            <ProgressBar style={{borderRadius:"10px"}} value={progress()}></ProgressBar>
        </div>
    );
}
        