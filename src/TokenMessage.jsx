import React, { useEffect, useState } from 'react'
import { extendTokenExpiration } from './helper/AuthService';
import { Button } from 'primereact/button';
 import { useNavigate } from 'react-router-dom';

function TokenMessage({  toastRef, ...props }) {
    const [countDown, setCountDown] = useState(30); // Initialize countdown with 30 seconds
    // const [tokenExtended, setTokenExtended] = useState(false);
    const navigate = useNavigate();


    useEffect(() => {
        // Create an interval to decrease the countdown every second
        const interval = setInterval(() => {
            setCountDown(prevCount => {
                if (prevCount > 0) {
                    if(prevCount === 1){

                     window.location.href = `/`;
                       localStorage.clear();
                    }
                    return prevCount - 1; // Decrease countdown by 1 each second
                }
                clearInterval(interval); // Clear the interval when countdown reaches 0
               
                return 0; // Ensure the countdown doesn't go below 0
            });
           
        }, 1000);

        // Cleanup the interval when the component is unmounted or countdown reaches 0
        return () => clearInterval(interval);
    }, []); 
  return (
    <div>
          <div
                    className="flex flex-column align-items-start gap-2 p-2"
                    style={{ flex: '1', fontSize: '0.875rem', lineHeight: '1.25rem', color: '#333' }}
                >
                    {/* Warning Message */}
                    <div
                        className="flex align-items-center gap-2 p-1 border-round"
                        style={{
                            backgroundColor: '#fff4e5',
                            color: '#d9822b',
                            border: '1px solid #d9822b',
                            fontSize: '0.75rem',
                            padding: '0.5rem',
                        }}
                    >
                        <i className="pi pi-exclamation-triangle" style={{ fontSize: '1rem' }}></i>
                        <span>Your session will end in the next {countDown} seconds.</span>
                    </div>
                
                    {/* Message Summary */}
                    <div
    className="text-sm font-normal my-2 text-900"
    style={{ whiteSpace: 'nowrap' }} // Prevent text from breaking
>
    {props.message.summary}
</div>

                    
                    {/* Reply Button */}
                    <Button
                        className="p-button-sm flex align-items-center justify-content-center"
                        label="Yes"
                        icon="pi pi-check"
                        severity="success"
                        style={{
                            fontSize: '0.75rem',
                            height: '2rem',
                            padding: '0.5rem 1rem',
                        }}
                        onClick={() => {
                            extendTokenExpiration();
                            // setTokenExtended(true);
                            console.log('Yes clicked');
                             toastRef.current.clear();
                            // setTimeout(() => setVisible(true), 10000);
                        }}
                    />
                </div>
    </div>
  )
}

export default TokenMessage