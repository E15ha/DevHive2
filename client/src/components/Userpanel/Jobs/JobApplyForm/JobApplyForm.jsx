import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./JobApplyForm.css";

export default function JobApplicationForm() {
  const navigate = useNavigate();
  const jobIdToApply = 'some-unique-job-id';
  const { jobId } = useParams(); // ✅ Dynamic jobId from URL
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    skills: "",
    resume: null,
    coverLetter: "",
    education: [
      { degree: "", major: "", institute: "", startDate: "", endDate: "" }
    ],
    experience: [
      { company: "", role: "", startDate: "", endDate: "", description: "" }
    ]
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "resume") {
      setFormData({ ...formData, resume: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleEducationChange = (index, e) => {
    const { name, value } = e.target;
    const newEducation = [...formData.education];
    newEducation[index][name] = value;
    setFormData({ ...formData, education: newEducation });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        { degree: "", major: "", institute: "", startDate: "", endDate: "" }
      ]
    });
  };

  const removeEducation = (index) => {
    const newEducation = [...formData.education];
    newEducation.splice(index, 1);
    setFormData({ ...formData, education: newEducation });
  };

  const handleExperienceChange = (index, e) => {
    const { name, value } = e.target;
    const newExperience = [...formData.experience];
    newExperience[index][name] = value;
    setFormData({ ...formData, experience: newExperience });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [
        ...formData.experience,
        { company: "", role: "", startDate: "", endDate: "", description: "" }
      ]
    });
  };

  const removeExperience = (index) => {
    const newExperience = [...formData.experience];
    newExperience.splice(index, 1);
    setFormData({ ...formData, experience: newExperience });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobId) {
      alert("Job ID is missing!");
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("skills", formData.skills);
      formDataToSend.append("coverLetter", formData.coverLetter);
      formDataToSend.append("education", JSON.stringify(formData.education));
      formDataToSend.append("experience", JSON.stringify(formData.experience));
      formDataToSend.append("jobId", jobId);

      if (formData.resume) {
        formDataToSend.append("resume", formData.resume);
      }

      const response = await fetch("http://localhost:8080/api/applications", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        alert("Application submitted successfully!");
        setFormData({
          name: "",
          email: "",
          skills: "",
          resume: null,
          coverLetter: "",
          education: [
            { degree: "", major: "", institute: "", startDate: "", endDate: "" }
          ],
          experience: [
            { company: "", role: "", startDate: "", endDate: "", description: "" }
          ]
        });
        navigate("/jobs");
      } else {
        alert(data.message || "Failed to submit application.");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="job-application-container">
      {/* 🔙 Back to Jobs Button */}
      <div className="job-header">
      <button
        className="back-to-jobs-btn"
        type="button"
        onClick={() => navigate("/jobs")}
      >
        ← Back to Jobs
      </button>


      <h2 className="job-application-heading">Apply for Job</h2>
      </div>

      <form onSubmit={handleSubmit} className="job-application-form">
        <label className="job-application-label">Full Name:</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="job-application-input"
          required
        />

        <label className="job-application-label">Email:</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="job-application-input"
          required
        />

        <label className="job-application-label">Education:</label>
        {formData.education.map((edu, index) => (
          <div key={index} className="education-block">
            <input
              type="text"
              name="degree"
              placeholder="Degree"
              value={edu.degree}
              onChange={(e) => handleEducationChange(index, e)}
              className="job-application-input"
            />
            <input
              type="text"
              name="major"
              placeholder="Major"
              value={edu.major}
              onChange={(e) => handleEducationChange(index, e)}
              className="job-application-input"
            />
            <input
              type="text"
              name="institute"
              placeholder="Institute"
              value={edu.institute}
              onChange={(e) => handleEducationChange(index, e)}
              className="job-application-input"
            />
            <input
              type="month"
              name="startDate"
              placeholder="Start Date"
              value={edu.startDate}
              onChange={(e) => handleEducationChange(index, e)}
              className="job-application-input"
            />
            <input
              type="month"
              name="endDate"
              placeholder="End Date"
              value={edu.endDate}
              onChange={(e) => handleEducationChange(index, e)}
              className="job-application-input"
            />
            {index > 0 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeEducation(index)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" className="add-btn" onClick={addEducation}>
          + Add Education
        </button>

        <label className="job-application-label">Experience:</label>
        {formData.experience.map((exp, index) => (
          <div key={index} className="experience-block">
            <input
              type="text"
              name="company"
              placeholder="Company Name"
              value={exp.company}
              onChange={(e) => handleExperienceChange(index, e)}
              className="job-application-input"
            />
            <input
              type="text"
              name="role"
              placeholder="Role / Job Title"
              value={exp.role}
              onChange={(e) => handleExperienceChange(index, e)}
              className="job-application-input"
            />
            <input
              type="month"
              name="startDate"
              placeholder="Start Date"
              value={exp.startDate}
              onChange={(e) => handleExperienceChange(index, e)}
              className="job-application-input"
            />
            <input
              type="month"
              name="endDate"
              placeholder="End Date"
              value={exp.endDate}
              onChange={(e) => handleExperienceChange(index, e)}
              className="job-application-input"
            />
            <textarea
              name="description"
              placeholder="Description / Responsibilities"
              value={exp.description}
              onChange={(e) => handleExperienceChange(index, e)}
              className="job-application-textarea"
              rows="3"
            />
            {index > 0 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeExperience(index)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" className="add-btn" onClick={addExperience}>
          + Add Experience
        </button>

        <label className="job-application-label">Skills:</label>
        <input
          type="text"
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          className="job-application-input"
        />

        <label className="job-application-label">Resume:</label>
        <input
          type="file"
          name="resume"
          onChange={handleChange}
          className="job-application-input"
          required
        />

        <label className="job-application-label">Cover Letter:</label>
        <textarea
          name="coverLetter"
          value={formData.coverLetter}
          onChange={handleChange}
          className="job-application-textarea"
          rows="5"
        />

        <button type="submit" className="job-application-submit">
          Submit Application
        </button>
      </form>
    </div>
  );
}
