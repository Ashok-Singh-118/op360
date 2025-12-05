import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, Switch, Checkbox, Tooltip, Chip } from '@mui/material';
import { useState } from 'react';
import { Fieldset } from 'primereact/fieldset';
import { Paginator } from 'primereact/paginator';
import { formatDatetime } from './helper';
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord"; 
import InfoIcon from '@mui/icons-material/Info';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { Tooltip as PrimeReactTooltip } from 'primereact/tooltip';
export default function JobOverview({ activityList: updatedActivityList, setActivityList, setFinalJob, finalJob }) {
    const priorityListColor = {
        Critical: "red",
        Normal: 'orange',
        Low: 'blue',}
    const [selectAll, setSelectAll] = useState(false);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(5);
    const activityList = updatedActivityList;
        

    const handleSelectAll = (event) => {
        const newState = event.target.checked;
        setSelectAll(newState);
        setActivityList((prevActivityList) => {
            const updatedList = prevActivityList.map((act) => ({ ...act, enforceStart: newState }));
            setFinalJob((prevFinalJob) => ({
                ...prevFinalJob,
                task: {
                    ...prevFinalJob.task,
                    activityList: updatedList,
                },
            }));
            return updatedList;
        });
    };

    return (
        <Fieldset 
  className="fieldSetStyle forToggleButton" 
  legend={
    <div style={{ display: "flex", alignItems: "center" }}>
    <FiberManualRecordIcon 
      style={{ color: priorityListColor[finalJob.priority], height: ".65rem" }} 
    />
    Job Overview
    {/* <PrimeReactTooltip data-pr-tooltip={finalJob.jobName} target=".jobNameJobOverview" />
      <InfoIcon className='jobNameJobOverview' fontSize='small' style={{height: ".65rem" ,cursor:"pointer"}}/> */}
   
  </div> 
  }
>

            <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2, overflow: 'hidden', mt: 2 }}>
                <Table>
                    <TableHead sx={{ backgroundColor: '#eeeeee' }}>
                        <TableRow>
                            <TableCell align='center'><strong>Activity Name</strong></TableCell>
                            <TableCell align='center'><strong>Sequence</strong></TableCell>
                              <TableCell align='center'><strong>Logbook</strong></TableCell>
                            <TableCell align='center'><strong>Performer</strong></TableCell>
                            <TableCell align='center'><strong>Scheduled Start</strong></TableCell>
                            <TableCell align='center'><strong>Scheduled End</strong></TableCell>
                            <TableCell align='center'><strong>Duration</strong></TableCell>
                            <TableCell align='center' sx={{display:'flex',justifyContent:'center',alignItems:'center'}}>
                                <strong>Enforce Start</strong>
                                <Checkbox size='small' checked={selectAll} onChange={handleSelectAll} color='primary' />
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {activityList.slice(first, first + rows).map((activity, index) => {
                           
                            const performer = activity.performerStatusList.find(p => p.userID === activity.performer)
                            const duration = `${Math.floor(activity.duration / 60)}h ${activity.duration % 60}m`;

                            return (
                                <TableRow key={activity.activityId} sx={{ backgroundColor: index % 2 ? '#fafafa' : 'inherit' }}>
                                    <TableCell align='center'>{activity.activityName || 'N/A'}</TableCell>
                                    <TableCell align='center'>{activity.sequence}</TableCell>
                                    <TableCell align='center'>{activity?.logbook??'N/A'}</TableCell>
                                    <TableCell align='center'>{activity.groupOrDept?activity.groupOrDeptName : performer ? performer.userName : 'N/A'}</TableCell>
                                    <TableCell align='center'>{formatDatetime(activity.scheduledActivityStartTime)}</TableCell>
                                    <TableCell align='center'>{formatDatetime(activity.scheduledActivityEndTime)}</TableCell>
                                    <TableCell align='center'><Chip label={duration} size='small' icon={< ScheduleIcon/>} color='info'/></TableCell>
                                    <TableCell align='center'>
                                        <Switch size='small'
                                            checked={activity.enforceStart}
                                            onChange={(e) => {
                                                setActivityList((prevActivityList) => {
                                                    const updatedList = prevActivityList.map((act) =>
                                                        act.activityId === activity.activityId ? { ...act, enforceStart: e.target.checked } : act
                                                    );
                                                    setFinalJob((prevFinalJob) => ({
                                                        ...prevFinalJob,
                                                        task: {
                                                            ...prevFinalJob.task,
                                                            activityList: updatedList,
                                                        },
                                                    }));
                                                    return updatedList;
                                                });
                                            }}
                                            color='primary'
                                        />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
            <Paginator
                first={first}
                rows={rows}
                totalRecords={activityList.length}
                onPageChange={(e) => setFirst(e.first)}
            />
        </Fieldset>
    );
}




