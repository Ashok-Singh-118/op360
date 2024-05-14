import { Timeline } from 'primereact/timeline';
import { Card } from 'primereact/card';
import { Typography } from '@mui/material';


export default function CustomTimeline({events}) {
    
    // const events = [
    //     { 
    //         sequence: 1, 
    //         activity:[
    //             {activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },{activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         }
    //         ],
    //         color: '#9C27B0',
    //         start: new Date(), // Start date for the first event
    //         end: new Date(), // End date for the first event
    //     },
    //     { 
    //         sequence: 2, 
    //         activity:[
    //             {activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },{activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },
    //         {activityName: 'Processing',
    //         activityStatus: 'Started'} ],// Status for the second event
    //         color: '#673AB7',
    //         start: new Date(), // Start date for the second event
    //         end: new Date(), // End date for the second event
    //     },
    //     { 
    //         sequence: 3, 
    //         activity:[
    //             {activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },{activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },
    //         {activityName: 'Processing',
    //         activityStatus: 'Started'} ], // Status for the third event
    //         color: '#FF9800',
    //         start: new Date(), // Start date for the third event
    //         end: new Date(), // End date for the third event
    //     },
    //     { 
    //         sequence: 4, 
    //         activity:[
    //             {activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },{activityName: 'Ordered',
    //         activityStatus: 'Not Started', // Status for the first event
    //         },
    //         {activityName: 'Processing',
    //         activityStatus: 'Started'} ], // Status for the fourth event
    //         color: '#607D8B',
    //         start: new Date(), // Start date for the fourth event
    //         end: new Date(), // End date for the fourth event
    //     }
    // ];

    const customizedContent = (item) => {
        return (
            <div>
                <Card title={item.sequence}>
                    {item.activity.map((activity, index) => (
                        <div key={index}>
                            <Typography sx={{ color: getStatusColor(activity.activityStatus) }}>{activity.activityName}</Typography>
                        
                        </div>
                    ))}
                </Card>
            </div>
        );
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed':
                return 'green';
            case 'Not Started':
                return 'red';
            default:
                return 'inherit';
        }
    };
    const customizedMarker = (item) => {
        console.log("ITEM::"+JSON.stringify(item))
        const allActivitiesCompleted = item.activity.every(activity => activity.activityStatus === 'Completed');
        const anyActivityInProgress = item.activity.some(activity => activity.activityStatus === 'Started');
        console.log("allActivitiesCompleted"+JSON.stringify(allActivitiesCompleted))
        console.log("anyActivityInProgress"+JSON.stringify(anyActivityInProgress))
        if (allActivitiesCompleted) {
            return (
                <span>
                    <i className="pi pi-check"></i>
                </span>
            );
        } else if (anyActivityInProgress) {
            return (
                <span>
                    <i className="pi pi-spin pi-spinner"></i>
                </span>
            );
        } else {
            return null; // No activities are in progress and not all completed
        }
    };

    return (
        <div className="card">
            <Timeline id="timeline" layout='horizontal' value={events} 
                 //groupsOrder={false} editable eventMargin={10} eventMarginAxis={0}
                 //stackEvents={false} 
                content={customizedContent} 
                marker={customizedMarker} //widgetVar="timelineWdgt"
                />
                
                
        </div>
    );
}
