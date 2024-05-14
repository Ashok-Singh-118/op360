
import React, { useEffect, useState } from "react";
import { Checkbox } from "primereact/checkbox";

export default function MyCheckBoxList(props) {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [pages, setPages] = useState([]);

  const { list, page, checkBoxHandler, checkedList,setCheckedList } = props;

  useEffect(() => {

    setPages(list);

    console.log(pages);

    console.log(checkedList);

    if(list)
    setPages(
      list.map((page, index) => {
        return {
          key: index + 1,
          value: page,
        };
      })
    );

    console.log(pages);

  }, [props]);
  

  // const onCategoryChange = (e) => {
    
  //   let _selectedCategories = [...selectedCategories];

  //   if (e.checked) _selectedCategories.push(e.value);
  //   else
  //     _selectedCategories = _selectedCategories.filter(
  //       (page) => page.value !== e.value
  //     );

  //   setSelectedCategories(_selectedCategories);

  //   props.checkBoxHandler(_selectedCategories);

  // };

  const onCategoryChange = (e) => {

    let _selectedCategories = [...selectedCategories];

    if (e.checked)
        _selectedCategories.push(e.value);
    else
        _selectedCategories = _selectedCategories.filter(category => category.key !== e.value.key);

    setSelectedCategories(_selectedCategories);

    // setCheckedList(_selectedCategories);

    props.checkBoxHandler(_selectedCategories);

};

  return (
    <div className="card flex justify-content-center">
      <div className="flex flex-column gap-3">
        {pages
          ? pages.map((page) => {

            let checked = false;

            console.log(checkedList);

            console.log(page);

            if(checkedList && checkedList.includes(page.value))
                
                checked = true;

                console.log(checked);

              return (
                <div key={page.key} className="flex align-items-center">
                  {/* <label htmlFor={page.key} className="ml-5">
                                {page.value}
                                {console.log(page.value)}
                            </label> */}

                  {/* <Checkbox inputId={page.key} name='page' value={page} onChange={onCategoryChange} 
                            checked={selectedCategories.some((item) => item.key === page.key)} 
                            /> */}

                  <div style={{ display: "flex" }}>
                    {/* <Checkbox inputId={page.key} name='page' value={props.checkedList} onChange={onCategoryChange}
                            // checked={props.checkedList.some((item) => item.key === page.key)}
                            // defaultChecked={props.checkedList ? props.checkedList.includes(page) : false}
                            >
                               
                                </Checkbox> */}

                    <Checkbox
                      inputId={page.key}
                      value={page.value}
                      onChange={onCategoryChange}
                      checked={checked}
                      //  checked={checkedList ? checkedList.some((item) => item.key === page.key) : ''}
                    />
                    <div style={{ position: "relative", top: "50",left : '2rem',marginBottom : '1rem'}}>
                      {page.value}
                    </div>
                  </div>
                </div>
              );
            })
          : null}
      </div>
    </div>
  );
}
