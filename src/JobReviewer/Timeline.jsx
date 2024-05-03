import { Timeline } from 'primereact/timeline';
import { Card } from 'primereact/card';


export default function CustomTimeline({  }) {
    
    const events = [
        { 
            sequence: 1, 
            activityName: 'Ordered',
            activityStatus: 'Not Started', // Status for the first event
            color: '#9C27B0',
            start: new Date(), // Start date for the first event
            end: new Date(), // End date for the first event
        },
        { 
            sequence: 2, 
            activityName: 'Processing',
            activityStatus: 'Started', // Status for the second event
            color: '#673AB7',
            start: new Date(), // Start date for the second event
            end: new Date(), // End date for the second event
        },
        { 
            sequence: 3, 
            activityName: 'Shipped',
            activityStatus: 'Sent for approval', // Status for the third event
            color: '#FF9800',
            start: new Date(), // Start date for the third event
            end: new Date(), // End date for the third event
        },
        { 
            sequence: 4, 
            activityName: 'Delivered',
            activityStatus: 'Completed', // Status for the fourth event
            color: '#607D8B',
            start: new Date(), // Start date for the fourth event
            end: new Date(), // End date for the fourth event
        }
    ];

    const customizedContent = (item) => {
        return (
            <div>
                <Card title={` ${item.sequence}`} >
                    <div>{item.activityName}</div>
                </Card>
            </div>
        );
    };

    const customizedMarker = (item) => {
        if (item.activityStatus === 'Completed') {
            return (
                <span >
                    <i className="pi pi-check"></i>
                </span>
            );
        }
        else if (item.activityStatus === 'Started') {
            return (
                <span >
                    <i className="pi pi-spin pi-spinner" //style={{ fontSize: '2rem' }}
                    ></i>

                </span>
            );
        }
         else {
            return null; // Return null if status is not 'Completed'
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
