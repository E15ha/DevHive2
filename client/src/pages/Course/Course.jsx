import React from "react";
import CoursesHero from "../../components/Courses/CoursesHero/CoursesHero";
import CourseSection from "../../components/Courses/Coursecard/CourseSection";
import CourseFilters from "../../components/Courses/CourseFilters/CourseFilters";


const Course = () => {
  return (
    <div>
      <CoursesHero />
      <CourseFilters />
      <CourseSection />
    </div>
  );
};

export default Course;
