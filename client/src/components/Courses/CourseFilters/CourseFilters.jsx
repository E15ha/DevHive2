import React from 'react';
import { FaSearch, FaSortAmountDown } from 'react-icons/fa';
import { BiSignal4, BiSortAZ } from 'react-icons/bi'; // ✅ Correct icon for character (alphabetical)
import './CourseFilters.css';

const CourseFilters = () => {
  return (
    <div className="filter-bar">
      <div className="search-box">
        <input type="text" placeholder="Search Course Name" />
        <FaSearch className="search-icon" />
      </div>
      <div className="filter-button">
        <BiSignal4 className="icon" />
        <span>Level</span>
      </div>
      <div className="filter-button">
        <BiSortAZ className="icon" />
        <span>Character</span>
      </div>
      <div className="filter-button">
        <FaSortAmountDown className="icon" />
        <span>Sort By : Popular</span>
      </div>
    </div>
  );
};

export default CourseFilters;
