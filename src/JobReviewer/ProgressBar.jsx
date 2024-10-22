
import React from 'react';
import { ProgressBar } from 'primereact/progressbar';

/**
 * A component that displays a progress bar for a given list of activities.
 * The progress is calculated as the percentage of activities that have a status of "Completed"
 * 
 * @param {Array} activityList - The list of activities to show progress for
 * @returns {JSX.Element} A JSX element representing a progress bar
 */
export default function ActivityProgress({activityList}) {
    /**
     * Calculates the progress as the percentage of activities that have a status of "Completed"
     * @returns {number} The progress value from 0 to 100
     */
    const progress=()=>{
        return (Math.ceil(activityList.filter((activity)=>activity.actvityStatus==='Completed').length*100/activityList.length))
    }
    return (
        <div className="card">
            <ProgressBar style={{borderRadius:"10px"}} value={progress()}></ProgressBar>
        </div>
    );
}

        