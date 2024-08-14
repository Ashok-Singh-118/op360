export function setLocalVariablesForSelfJob(
    jobId,
    jobName,
    reviewer,
    status,
    jobstarttime,
    jobendtime,
    reviewerstarttime
)
{
    // Set local variables for self job
   
    const env_jobId_key=process.env.REACT_APP_JOBID;
    const env_jobname_key=process.env.REACT_APP_JOBNAME
    const env_approver_key=process.env.REACT_APP_APPROVER
    const env_status_key=process.env.REACT_APP_JOBSTATUS
    const env_jobstart_time=process.env.REACT_APP_ACTUALJOBSTARTTIME
    const env_jobstop_time=process.env.REACT_APP_ACTUALJOBENDTIME
    const env_reviewer_starttime=process.env.REACT_APP_REVIEWERINTIMATIONTIME

    localStorage.setItem(env_jobId_key,jobId)
    localStorage.setItem(env_jobname_key,jobName)
    localStorage.setItem(env_approver_key,reviewer)
    localStorage.setItem(env_status_key,status)

    localStorage.setItem(env_jobstart_time,jobstarttime ?? '')
    localStorage.setItem(env_jobstop_time,jobendtime ?? '')
    localStorage.setItem(env_reviewer_starttime,reviewerstarttime ?? '')
}