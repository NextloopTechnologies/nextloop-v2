'use client';

import React, { ChangeEvent, FormEvent, useRef, useState } from 'react';

import { AppliedJob } from '../../types';
import { AppliedJobDefaultFormValues } from '../../utils/constant';
import { submitApplication } from '../../utils/db';
import {
  validateEmail,
  validateLinkedIn,
  validateName,
} from '../../utils/formValidation';

/**
 * Mirrors `upload.limits.fileSize` in payload.config.ts. Checked here only so
 * an oversized file is refused instantly instead of after a 5MB round trip —
 * the server checks it again, because a client-side limit is a courtesy.
 */
const MAX_CV_BYTES = 5_000_000;

/** Matches the `mimeTypes` list on the resumes collection. */
const ACCEPTED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

const ApplicationForm: React.FC<{ jobId: number }> = ({ jobId }) => {
  const [initialValues, setInitialValues] = useState<AppliedJob>(
    AppliedJobDefaultFormValues
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [isError, setIsError] = useState<string>('');
  const resumeFileInputRef = useRef<HTMLInputElement>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    fullname: string | null;
    email: string | null;
    linkedin_url: string | null;
    phone: string | null;
  }>({ fullname: null, email: null, linkedin_url: null, phone: null });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setInitialValues({ ...initialValues, [name]: value });
  };

  /**
   * Holds the file; sends nothing.
   *
   * This used to POST the CV to a third-party host the moment it was picked,
   * then keep the URL that came back. That host went quiet on 2026-08-20 and
   * the form had no way to notice, so 594 applications were submitted with an
   * empty resume URL. The file now travels with the application itself, in one
   * request — so there is no window in which a CV can be lost between two
   * services, and no CV is uploaded for an application that is never sent.
   */
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    setIsError('');

    if (!file) {
      setResumeFile(null);
      setResumeError(null);
      return;
    }

    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      setResumeFile(null);
      setResumeError('Please upload your CV as a PDF or Word document.');
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setResumeFile(null);
      setResumeError('That file is too large. Please upload a CV under 5MB.');
      return;
    }

    setResumeError(null);
    setResumeFile(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = {
      fullname: validateName(initialValues.fullname) || null,
      email: validateEmail(initialValues.email) || null,
      linkedin_url: validateLinkedIn(initialValues.linkedin_url) || null,
      phone: !initialValues.phone.trim() ? 'Phone number is required.' : null,
    };
    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      return;
    }

    /**
     * The hard stop.
     *
     * `required` on the file input only proves the candidate *picked* a file —
     * it says nothing about whether the upload returned a URL. Without this
     * check the form happily submitted `resume_url: ''`, which is how every
     * application since 2026-08-20 arrived at HR with no CV. An application with
     * no CV is not a successful application, so it is refused here rather than
     * accepted and quietly filed as incomplete.
     */
    if (!resumeFile) {
      setResumeError(resumeError ?? 'Please attach your CV before submitting.');
      return;
    }
    try {
      setIsLoading(true);

      const body = new FormData();
      body.append('job_id', String(jobId));
      body.append('fullname', initialValues.fullname);
      body.append('email', initialValues.email);
      body.append('phone', initialValues.phone);
      body.append('cover_letter', initialValues.cover_letter);
      body.append('github_url', initialValues.github_url);
      body.append('linkedin_url', initialValues.linkedin_url);
      body.append('experience', initialValues.experience ?? '');
      body.append('resume', resumeFile);

      const { success, msgText } = await submitApplication(body);

      // The server tells "that file is too large" apart from "we broke", and
      // the candidate can act on the first, so its message is preferred.
      if (!success)
        return setIsError(
          msgText || 'We are currently facing some technical issue, Try later!'
        );

      setFeedback('Thankyou for applying!');
      setInitialValues(AppliedJobDefaultFormValues);
      setResumeFile(null);
      setResumeError(null);
      setErrors({
        fullname: null,
        email: null,
        linkedin_url: null,
        phone: null,
      });

      if (resumeFileInputRef.current) {
        resumeFileInputRef.current.value = '';
      }
    } catch (error) {
      setIsError('Server Error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='md:max-w-[50%] w-full flex flex-col space-y-6 '
    >
      <h2 className='text-2xl text-orange-500 font-bold mb-4'>
        Submit Your Application
      </h2>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> Name:
          <input
            type='text'
            name='fullname'
            value={initialValues.fullname}
            onChange={handleChange}
            className='mt-1 p-3 form-input'
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                fullname: validateName(initialValues.fullname) || null,
              }))
            }
            onFocus={() => setErrors((prev) => ({ ...prev, fullname: null }))}
          />
          {errors.fullname && (
            <p className='text-red-500 text-xs mt-1'>{errors.fullname}</p>
          )}
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> Email:
          <input
            type='email'
            name='email'
            value={initialValues.email}
            onChange={handleChange}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                email: validateEmail(initialValues.email) || null,
              }))
            }
            onFocus={() => setErrors((prev) => ({ ...prev, email: null }))}
            className='mt-1 p-3 form-input'
          />
          {errors.email && (
            <p className='text-red-500 text-xs mt-1'>{errors.email}</p>
          )}
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> Phone:
          <input
            type='tel'
            name='phone'
            value={initialValues.phone}
            onChange={handleChange}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                phone: !initialValues.phone.trim()
                  ? 'Phone number is required.'
                  : null,
              }))
            }
            onFocus={() => setErrors((prev) => ({ ...prev, phone: null }))}
            pattern='[6-9]{1}[0-9]{9}'
            title='Must be 10 digits and start between 6-9'
            className='mt-1 p-3 form-input'
            maxLength={10}
          />
          {errors.phone && (
            <p className='text-red-500 text-xs mt-1'>{errors.phone}</p>
          )}
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> Resume:
          <input
            type='file'
            name='resume'
            accept='.pdf,.doc,.docx'
            onChange={handleFileChange}
            required
            ref={resumeFileInputRef}
            className='mt-1 block w-full text-sm text-black file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100'
          />
          {resumeError && (
            <p className='text-red-500 text-xs mt-1'>{resumeError}</p>
          )}
          {!resumeError && resumeFile && (
            <p className='text-xs mt-1 text-green-600'>
              {resumeFile.name} attached.
            </p>
          )}
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> LinkedIn:
          <input
            type='text'
            name='linkedin_url'
            value={initialValues.linkedin_url}
            onChange={handleChange}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                linkedin_url:
                  validateLinkedIn(initialValues.linkedin_url) || null,
              }))
            }
            onFocus={() =>
              setErrors((prev) => ({ ...prev, linkedin_url: null }))
            }
            className='mt-1 p-3 form-input'
          />
          {errors.linkedin_url && (
            <p className='text-red-500 text-xs mt-1'>{errors.linkedin_url}</p>
          )}
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          Cover Letter:
          <textarea
            name='cover_letter'
            value={initialValues.cover_letter}
            onChange={handleChange}
            className='mt-1 p-3 form-input'
            minLength={3}
          />
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          Github:
          <input
            type='text'
            name='github_url'
            value={initialValues.github_url}
            onChange={handleChange}
            className='mt-1 p-3 form-input'
          />
        </label>
      </div>
      <div className='mb-4'>
        <label className='form-label mb-2'>
          <span className='text-red-500'>*</span> Experience:
          <select
            name='experience'
            value={initialValues.experience}
            onChange={handleChange}
            required
            className='mt-1 p-3 form-input'
          >
            <option value='0-1'>0-1 years</option>
            <option value='1-3'>1-3 years</option>
            <option value='3-5'>3-5 years</option>
            <option value='5+'>5+ years</option>
          </select>
        </label>
      </div>
      <button
        type='submit'
        disabled={isLoading}
        className={`w-full py-2 px-4 rounded-md ${
          isLoading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-orange-500 hover:bg-orange-600 text-white transition duration-200'
        }`}
      >
        {isLoading ? 'Submitting your application…' : 'Submit Application'}
      </button>
      {feedback ? (
        <p className='mt-4 text-green-500'>{feedback}</p>
      ) : (
        <p className='mt-4 text-red-500'>{isError}</p>
      )}
    </form>
  );
};

export default ApplicationForm;
