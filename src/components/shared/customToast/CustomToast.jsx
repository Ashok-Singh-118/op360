import React, { useState, useRef, useEffect } from 'react';
import { Toast } from 'primereact/toast';

export default function CustomToast({setVisible,visible,toastRef,toastContent}) {
    const clear = () => {
        toastRef.current.clear();
        setVisible(false);
    };

   
    return (
        <div className="card flex justify-content-center">
            <Toast ref={toastRef} position="top-right" onRemove={clear} />
        </div>
    );
}
