import React, { useEffect, useState } from "react";
import { Checkbox } from "primereact/checkbox";

export default function MyCheckBoxList(props) {
   

    const [selectedCategories, setSelectedCategories] = useState([]);
    const [pages, setPages] = useState([]);

    useEffect(() => {

        setPages(props.list);

        console.log(pages);

        
            setPages(props.list.map((page,index) => {

                return {
                    key : index+1,
                    value : page
                }
            }));
        

        console.log(pages);

    },[props])

    const onCategoryChange = (e) => {
        
        let _selectedCategories = [...selectedCategories];

        if (e.checked)
            _selectedCategories.push(e.value);
        else
            _selectedCategories = _selectedCategories.filter(page => page.value !== e.value);

        setSelectedCategories(_selectedCategories);

        props.checkBoxHandler(_selectedCategories);
    };

    return (
        <div className="card flex justify-content-center">
            <div className="flex flex-column gap-3">
                {pages ? pages.map((page) => {
                   
                   return (
                        <div key={page.key} className="flex align-items-center">
                            
                            <label htmlFor={page.key} className="ml-5">
                                {page.value}
                                {console.log(page.value)}
                            </label>

                            <Checkbox inputId={page.key} name='page' value={page} onChange={onCategoryChange} 
                            checked={selectedCategories.some((item) => item.key === page.key)} 
                            />
                            
                           
                        </div>
                    );
                }) : ''}
            </div>
        </div>
    )
}