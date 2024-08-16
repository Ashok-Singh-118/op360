export async function addJobDetailsInLocalStorage(details)  {
  //   // Retrieve environment variables for keys
  //   const jobNameKey = process.env.REACT_APP_JOBNAME;
  //   const jobIdKey = process.env.REACT_APP_JOBID;
  //   const assignerKey = process.env.REACT_APP_ASSIGNER;
  //   const approverKey = process.env.REACT_APP_APPROVER;
  //   const scheduledJobStartTimeKey = process.env.REACT_APP_SCHEDULEDJOBSTARTTIME;
  //   const scheduledJobEndTimeKey = process.env.REACT_APP_SCHEDULEDJOBENDTIME;
  //   const actualJobStartTimeKey = process.env.REACT_APP_ACTUALJOBSTARTTIME;
  //   const actualJobEndTimeKey = process.env.REACT_APP_ACTUALJOBENDTIME;
  //   const reviewerIntimationTimeKey =
  //     process.env.REACT_APP_REVIEWERINTIMATIONTIME;
  //   const priorityKey = process.env.REACT_APP_PRIORITY;
  //   const instrumentKey = process.env.REACT_APP_INSTRUMENT;
  //   const groupIdKey = process.env.REACT_APP_GROUPID;
  //   const remarksKey = process.env.REACT_APP_REMARKS;
  //   const jobStatusKey = process.env.REACT_APP_JOBSTATUS;
  //   const priorityColorKey = process.env.REACT_APP_PRIORITYCOLOR;
  //   const awaitingTimeKey = process.env.REACT_APP_AWATINGTIME;
  //   const progressKey = process.env.REACT_APP_PROGRESS;
  //   const weekdaysKey = process.env.REACT_APP_WEEKDAYS;
  //   const currentActivityNameKey = process.env.REACT_APP_CURRENTACTIVITYNAME;
  //   const currentPerformerKey = process.env.REACT_APP_CURRENTPERFORMER;
  //   const fileNameKey = process.env.REACT_APP_FILENAME;
  //   const performerListsKey = process.env.REACT_APP_PERFORMERLISTS;
  //   const activityListsKey = process.env.REACT_APP_ACTIVITYLISTS;
  
  //   // Store the job details in localStorage with hardcoded keys
  //  // Store the job details in localStorage with hardcoded keys
  //  localStorage.setItem(jobNameKey, details.JobName || '');
  //  localStorage.setItem(jobIdKey, details.JobId || '');
  //  localStorage.setItem(assignerKey, details.Assigner || '');
  //  localStorage.setItem(approverKey, details.Approver || '');
  //  localStorage.setItem(scheduledJobStartTimeKey, details.ScheduleStart || '');
  //  localStorage.setItem(scheduledJobEndTimeKey, details.ScheduleStop || '');
  //  localStorage.setItem(actualJobStartTimeKey, details.ActualStart || '');
  //  localStorage.setItem(actualJobEndTimeKey, details.ActualStop || '');
  //  localStorage.setItem(reviewerIntimationTimeKey, details.ReviewerIntimationTime || '');
  //  localStorage.setItem(priorityKey, details.Priority || '');
  //  localStorage.setItem(instrumentKey, details.Instrument || '');
  //  localStorage.setItem(groupIdKey, details.GroupId || '');
  //  localStorage.setItem(remarksKey, details.Remarks || '');
  //  localStorage.setItem(jobStatusKey, details.Status || ''); // Status in JSON but jobStatusKey in env
  //  localStorage.setItem(priorityColorKey, details.PriorityColor || ''); // Not present in JSON, assume empty
  //  localStorage.setItem(awaitingTimeKey, details.AwaitingTime || '');
  //  localStorage.setItem(progressKey, details.Progress || '');
  //  localStorage.setItem(weekdaysKey, details.Weekdays || ''); // Weekdays not present in JSON, assume empty
  //  localStorage.setItem(currentActivityNameKey, details.CurrentActivity || ''); // CurrentActivity in JSON but currentActivityNameKey in env
  //  localStorage.setItem(currentPerformerKey, details.CurrentPerformer || ''); // CurrentPerformer not present in JSON, assume empty
  //  localStorage.setItem(fileNameKey, details.FileName || '');
  //  localStorage.setItem(performerListsKey, details.PerformerList || '');
  //  localStorage.setItem(activityListsKey, details.ActivityList || '');
  for(let key in details)
    localStorage.setItem("lv_job."+key,details[key])
  };
  