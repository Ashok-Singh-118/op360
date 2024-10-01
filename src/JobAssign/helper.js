import dayjs from "dayjs";

// export function adjustForWeekdays(date, weekdays) {
//     console.log("Selected Weekdays : ",weekdays)
//     console.log("Incoming Endtime with format: ",dayjs(date)?.format('D MMM YY h:mm A'))
//     let adjustedDate = dayjs(date);

//     // Skip weekends based on the value of weekdays
//     switch (weekdays) {
//       case "5": // Skip Saturday and Sunday
//       console.log("Skip Saturday and Sunday")
//         while (adjustedDate.day() === 6 || adjustedDate.day() === 0) { // 6 = Saturday, 0 = Sunday
//           adjustedDate = adjustedDate.add(1, "day");
//         }
//         break;
//       case "6": // Skip only Sunday
//       console.log("Skip Sunday")
//         while (adjustedDate.day() === 0) { // 0 = Sunday
//           adjustedDate = adjustedDate.add(1, "day");
//         }
//         break;
//       default:
//         break; // No adjustment for other values
//     }

//     return adjustedDate;
//   };

export function adjustForWeekdays(startDate, duration, weekdays) {
    console.log("Starting Date: ", startDate);
    console.log("Total Duration (minutes): ", duration);
    console.log("Weekdays option: ", weekdays);

    let remainingDuration = duration;
    let adjustedEndDate = dayjs(startDate);
    
    console.log("Initial Start Date: ", adjustedEndDate.format('D MMM YY h:mm A'));

    while (remainingDuration > 0) {
        const dayOfWeek = adjustedEndDate.day();

        if (dayOfWeek === 6 && weekdays === '5') {
            // Skip Saturday if '5' is selected for skipping weekends
            console.log("Saturday encountered, skipping to Monday");
            adjustedEndDate = adjustedEndDate.add(2, "day").hour(0).minute(0); // Jump to Monday 12:00 AM
        } else if (dayOfWeek === 0 && (weekdays === '5' || weekdays === '6')) {
            // Skip Sunday if '5' or '6' is selected for skipping weekends or just Sundays
            console.log("Sunday encountered, skipping to Monday");
            adjustedEndDate = adjustedEndDate.add(1, "day").hour(0).minute(0); // Jump to Monday 12:00 AM
        } else {
            // Calculate minutes till midnight
            const minutesTillMidnight = 1440 - (adjustedEndDate.hour() * 60 + adjustedEndDate.minute());
            if (remainingDuration > minutesTillMidnight) {
                console.log(`Adding ${minutesTillMidnight} minutes to reach the next day`);
                adjustedEndDate = adjustedEndDate.add(minutesTillMidnight, 'minute').hour(0).minute(0); // Start at 12:00 AM next day
                remainingDuration -= minutesTillMidnight;
            } else {
                console.log(`Adding the remaining duration of ${remainingDuration} minutes`);
                adjustedEndDate = adjustedEndDate.add(remainingDuration, 'minute');
                remainingDuration = 0; // No more duration left
            }
        }

        console.log("Updated time after adjustment: ", adjustedEndDate.format('D MMM YY h:mm A'));
    }

    return adjustedEndDate;
}


 export function fetchCurrentActivityList(activityList,fromdate,weekdays)
    {
      //let current_duration =0;
      console.log('fetchCurrentActivityList() called')
      let current_starttime=dayjs(fromdate);
  
     
    // Initialize objects to store start and end times for each sequence
    const sequenceStartTimes = {};
    const sequenceMaxEndTimes = {};
    
    const newList = activityList.map(obj => {
        let startTime;
        let endTime;
        // let bufferDuration = obj.duration + obj.buffer;

        const activityDuration=obj.duration;
        const bufferDuration=obj.buffer
    
        // If the sequence has already been processed, use its start and end times
        if (sequenceStartTimes[obj.sequence]) {
            startTime = sequenceStartTimes[obj.sequence];
        } else {
            // For the first activity of a sequence, set the start time
            startTime = current_starttime.format('YYYY-MM-DDTHH:mm:ss.SSSZ');
            sequenceStartTimes[obj.sequence] = startTime;
        }
    
        // Calculate the end time for the current activity
        const calculatedStartTime=dayjs(startTime).add(bufferDuration,'minute').format('YYYY-MM-DDTHH:mm:ss.SSSZ')
        let calculatedEndTime = dayjs(calculatedStartTime).add(activityDuration, 'minute');
    
        // Apply skipping logic based on weekdays
        if (weekdays === "5") {
            // Skip weekends (Saturday and Sunday)
            calculatedEndTime = skipWeekends(calculatedStartTime, activityDuration);
        } else if (weekdays === "6") {
            // Skip only Sundays
            calculatedEndTime = skipSundays(calculatedStartTime, activityDuration);
        }
    
        endTime = calculatedEndTime.format('YYYY-MM-DDTHH:mm:ss.SSSZ');
    
        // Update the maximum end time for the sequence
        if (!sequenceMaxEndTimes[obj.sequence] || dayjs(endTime).isAfter(sequenceMaxEndTimes[obj.sequence])) {
            sequenceMaxEndTimes[obj.sequence] = dayjs(endTime);
        }
    
        // Update current_starttime to the highest end time of this sequence
        current_starttime = dayjs(sequenceMaxEndTimes[obj.sequence]);
    
        return createActivity(
            obj.taskId || null,
            null,
            obj.jobId || null,
            obj.activityId || null,
            obj.activityName || null,
            obj.sequence || null,
            obj.logbook || null,
            obj.duration || null,
            obj.xPos || null,
            obj.yPos || null,
            obj.performer || "",
            obj.approver || "",
            calculatedStartTime,
            endTime,
            obj.actualActivityStartTime || null,
            obj.actualActivityEndTime || null,
            obj.notBelongToPerformer || false,
            obj.notBelongToApprover || false,
            obj.actvityStatus || "Not Started",
            obj.isActvityBtnDisableOnCompletion || false,
            obj.isActvityBtnDisbleForActvtOrder || false,
            obj.actAbrv || null,
            obj.available || true,
            obj.performerAvlReasons || [],
            obj.assetAvailable || true,
            obj.assetAvlReasons || [],
            obj.actualActvtyStrt || null,
            obj.actualActvtEnd || null,
            obj.reviewerActivityStartTime || null,
            obj.reviewerActivityStopTime || null,
            obj.remarks || null,
            obj.assetId || "",
            obj.assetName || "",
            obj.assetIDList || [],
            obj.assetNameList || [],
            obj.groupOrDept || false,
            obj.groupOrDeptName || '',
            obj.performerType || null,
            obj.getGroupOrDeptWisePerformer || null,
            obj.completedActivity || 0,
            obj.pendingActivity || 0,
            obj.rejectedActivity || 0,
            obj.date || null,
            obj.actvtCount || 0,
            obj.actFile || null,
            obj.buffer || 0,
            obj.delayDueToBuffer || null,
            obj.enforce || false,
            obj.selectedAssetList || null,
            obj.selectedAssetIdsList || null,
            obj.activityUserGroupList || [],
            obj.activityDepartment || '',
            obj.filterSelection || 'individuals'
        );
    });
    return newList;
    }


   export function createActivity(taskId, taskName, jobId, activityId, activityName, sequence, logbook, duration, xPos, yPos, performer, approver, scheduledActivityStartTime, scheduledActivityEndTime, actualActivityStartTime, actualActivityEndTime, notBelongToPerformer, notBelongToApprover, actvityStatus, isActvityBtnDisableOnCompletion, isActvityBtnDisbleForActvtOrder, actAbrv, available, performerAvlReasons, assetAvailable, assetAvlReasons, actualActvtyStrt, actualActvtEnd, reviewerActivityStartTime, reviewerActivityStopTime, remarks, assetId, assetName, assetIDList, assetNameList, groupOrDept, groupOrDeptName, performerType, getGroupOrDeptWisePerformer, completedActivity, pendingActivity, rejectedActivity, date, actvtCount, actFile, buffer, delayDueToBuffer, enforce, selectedAssetList, selectedAssetIdsList,activityUserGroupList,
        activityDepartment,filterSelection) {
        return {
            taskId: taskId,
            taskName: taskName,
            jobId: jobId,
            activityId: activityId,
            activityName: activityName,
            sequence: sequence,
            logbook: logbook,
            duration: duration,
            xPos: xPos,
            yPos: yPos,
            performer: performer,
            approver: approver,
            scheduledActivityStartTime: scheduledActivityStartTime,
            scheduledActivityEndTime: scheduledActivityEndTime,
            actualActivityStartTime: actualActivityStartTime,
            actualActivityEndTime: actualActivityEndTime,
            notBelongToPerformer: notBelongToPerformer,
            notBelongToApprover: notBelongToApprover,
            // actvityStatus: actvityStatus,
            actvityStatus:'Not Started',
            isActvityBtnDisableOnCompletion: isActvityBtnDisableOnCompletion,
            isActvityBtnDisbleForActvtOrder: isActvityBtnDisbleForActvtOrder,
            actAbrv: actAbrv,
            available: available,
            performerAvlReasons: performerAvlReasons,
            assetAvailable: assetAvailable,
            assetAvlReasons: assetAvlReasons,
            actualActvtyStrt: actualActvtyStrt,
            actualActvtEnd: actualActvtEnd,
            reviewerActivityStartTime: reviewerActivityStartTime,
            reviewerActivityStopTime: reviewerActivityStopTime,
            remarks: remarks,
            assetId: assetId,
            assetName: assetName,
            assetIDList: assetIDList,
            assetNameList: assetNameList,
            groupOrDept: groupOrDept,
            groupOrDeptName: groupOrDeptName,
            performerType: performerType,
            getGroupOrDeptWisePerformer: getGroupOrDeptWisePerformer,
            completedActivity: completedActivity,
            pendingActivity: pendingActivity,
            rejectedActivity: rejectedActivity,
            date: date,
            actvtCount: actvtCount,
            actFile: actFile,
            buffer: buffer,
            delayDueToBuffer: delayDueToBuffer,
            enforce: enforce,
            selectedAssetList: selectedAssetList,
            selectedAssetIdsList: selectedAssetIdsList,
            activityUserGroupList:activityUserGroupList,
            activityDepartment:activityDepartment,
            filterSelection:filterSelection
            
        };
    }

    export function skipWeekends (startDate, duration){
        let adjustedEndDate = dayjs(startDate);
        let daysAdded = 0;
      
        while (daysAdded < duration) {
          const dayOfWeek = adjustedEndDate.day();
      
          // If it's Saturday (6) or Sunday (0), skip to Monday
          if (dayOfWeek === 6) {
            adjustedEndDate = adjustedEndDate.add(2, "day"); // Skip to Monday
          } else if (dayOfWeek === 0) {
            adjustedEndDate = adjustedEndDate.add(1, "day"); // Skip to Monday
          } else {
            // Only add minutes on weekdays
            adjustedEndDate = adjustedEndDate.add(1, "minute");
            daysAdded++;
          }
        }
      
        return adjustedEndDate;
      };
      
    
      export function skipSundays(startDate, duration) {
        let adjustedEndDate = dayjs(startDate);
        let minutesAdded = 0;
        
        console.log(`Start Date: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
        console.log(`Total Duration (minutes): ${duration}`);
        
        while (minutesAdded < duration) {
          const dayOfWeek = adjustedEndDate.day();
          
          console.log(`\nCurrent Date and Time: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
          console.log(`Day of the Week: ${dayOfWeek === 0 ? 'Sunday' : adjustedEndDate.format('dddd')}`);
          console.log(`Minutes Added So Far: ${minutesAdded}`);
      
          if (dayOfWeek === 0) {
            // If it's Sunday, skip to Monday 12:00 AM
            adjustedEndDate = adjustedEndDate.add(1, 'day').startOf('day');
            console.log('It\'s Sunday, skipping to Monday 12:00 AM');
            console.log(`New Date and Time after skipping: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
          } else {
            // Add minutes only on non-Sunday days
            const nextDay = adjustedEndDate.add(1, 'day').startOf('day');
            const remainingMinutesInDay = nextDay.diff(adjustedEndDate, 'minute');
            
            console.log(`Remaining Minutes in the Current Day: ${remainingMinutesInDay}`);
            
            if (remainingMinutesInDay + minutesAdded <= duration) {
              // If remaining minutes in the day are less than or equal to the remaining duration
              minutesAdded += remainingMinutesInDay;
              adjustedEndDate = nextDay; // Move to the next day
              console.log(`Worked through the day, advancing to the next day: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
            } else {
              // If remaining duration fits within the current day, add it and stop
              const minutesToAdd = duration - minutesAdded;
              adjustedEndDate = adjustedEndDate.add(minutesToAdd, 'minute');
              minutesAdded = duration; // End the loop
              console.log(`Adding the final ${minutesToAdd} minutes, finishing on: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
            }
          }
        }
      
        console.log(`\nFinal Adjusted End Date and Time: ${adjustedEndDate.format('D MMM YYYY h:mm A')}`);
        return adjustedEndDate;
      }


      export function calculateTotalDuration(activityList) {
        console.log('calculateTotalDuration() called');
      
        // Step 1: Calculate the total duration for each sequence
        const sequenceDurationMap = activityList.reduce((acc, activity) => {
          const { sequence, duration, buffer } = activity;
          const totalDuration = duration + buffer; // Add buffer to duration directly
          acc[sequence] = Math.max(acc[sequence] || 0, totalDuration); // Track the highest duration for the sequence
          return acc;
        }, {});
      
        // Step 2: Sum up the highest durations for all sequences
        const total_activity_duration = Object.values(sequenceDurationMap).reduce(
          (sum, duration) => sum + duration,
          0
        );
      
        console.log("Task Total Duration (with buffers):", total_activity_duration);
      
        return total_activity_duration;
      }
      

     export function createTask(
        creationTime,
        taskName,
        taskId,
        status,
        reviewer,
        remarks,
        description,
        creator,
        hourMinutes,
        activityList
      ) {
        return {
          creationTime: creationTime || null,
          taskName: taskName || null,
          taskId: taskId || null,
          status: status || null,
          reviewer: reviewer || null,
          remarks: remarks || null,
          description: description || null,
          creator: creator || null,
          hourMinutes: hourMinutes || null,
          activityList: activityList || [],
        };
      }


      export function createJobDetails(
        task,
        jobName,
        jobID,
        instrument,
        assigner,
        approver,
        scheduledJobStartTime,
        scheduledJobEndTime,
        actualJobStartTime,
        actualJobEndTime,
        priority,
        groupId,
        weekdays,
        jobStatus,
        adhoc
      ) {
        return {
          task: task || null,
          jobName: jobName || null, //This will be populated with the JobName
          jobID: jobID || null,
          instrument: instrument || null,
          assigner: assigner || null,
          approver: approver || null,
          scheduledJobStartTime: scheduledJobStartTime || null,
          scheduledJobEndTime: scheduledJobEndTime || null,
          actualJobStartTime: actualJobStartTime || null,
          actualJobEndTime: actualJobEndTime || null,
          priority: priority || null,
          groupId: groupId || null,
          weekdays: weekdays || null, //remember in the pojo itself the weekdays is set to 5
          jobStatus: "Not Started", //By default every new job create will have a default status of Not Started
          adhoc:adhoc || false
        };
      }


       export function createUserDropdown(userName, userValue) {
    return {
      userName: userName,
      userValue: userValue,
    };
  }

  export function formatDuration(minutesToFormat) {
    const minutes = minutesToFormat;
    const days = Math.floor(minutes / 1440); // 1440 minutes in a day
    const hours = Math.floor((minutes % 1440) / 60); // 60 minutes in an hour
    const mins = minutes % 60;

    return `${days > 0 ? `${days}d ` : ""}${
      hours > 0 ? `${hours}h ` : ""
    }${mins}m`;
  }

  export function formatDatetime(datetime)
  {
    return dayjs(datetime).format('D MMM YY h:mm A');
  }
      