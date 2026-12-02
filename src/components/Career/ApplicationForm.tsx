'use client';

import React, { ChangeEvent, FormEvent, useRef, useState } from 'react';

import { AppliedJob } from '../../types';
import { AppliedJobDefaultFormValues } from '../../utils/constant';
import { createAppliedJob } from '../../utils/db';
import {
  validateEmail,
  validateLinkedIn,
  validateName,
} from '../../utils/formValidation';
import { type UploadFailureReason, uploadResume } from '../../utils/uploadApi';

/**
 * What the candidate is told when the CV does not upload.
 *
 * Every one of these was previously silence: the upload failed, the form said
 * nothing, and the application submitted with no file. Each message has to tell
 * the candidate that their CV did *not* attach and what to do next, because the
 * alternative is them believing they applied when HR received nothing.
 */
const UPLOAD_FAILURE_MESSAGES: Record<UploadFailureReason, string> = {
  timeout:
    'Your CV did not upload — the file server took too long to respond. Please choose the file again. If it keeps failing, email your CV to info@nextlooptechnologies.com.',
  network:
    'Your CV did not upload — we could not reach the file server. Please check your connection and choose the file again, or email your CV to info@nextlooptechnologies.com.',
  rejected:
    'Your CV was not accepted by the file server. Please make sure it is a PDF and try a smaller file, or email it to info@nextlooptechnologies.com.',
  'no-url':
    'Your CV did not upload correctly. Please choose the file again, or email it to info@nextlooptechnologies.com.',
  'not-configured':
    'CV uploads are temporarily unavailable. Please email your CV to info@nextlooptechnologies.com and we will attach it to your application.',
};

const ApplicationForm: React.FC<{ jobId: number }> = ({ jobId }) => {
  const [initialValues, setInitialValues] = useState<AppliedJob>(
    AppliedJobDefaultFormValues
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [isError, setIsError] = useState<string>('');
  const resumeFileInputRef = useRef<HTMLInputElement>(null);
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

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    // A fresh FormData per attempt. The previous one was built once in the
    // component body and appended to, so picking a second file within the same
    // render sent two `file` parts and left it to the host which one to keep.
    const payload = new FormData();
    payload.append('file', file);
    payload.append('folder', 'AdminNextloop/Resumes');

    setResumeError(null);
    setIsError('');
    // Clear any previously attached CV: if this upload fails, the form must not
    // silently submit the file picked before it.
    setInitialValues((prev) => ({ ...prev, resume_id: '', resume_url: '' }));
    setIsUploading(true);

    // `uploadResume` never throws — it reports failure through its return value,
    // which is why there is no try/catch here. The old one could never fire.
    const response = await uploadResume(payload);
    setIsUploading(false);

    if (!response.success) {
      setResumeError(UPLOAD_FAILURE_MESSAGES[response.reason]);
      return;
    }

    setInitialValues((prev) => ({
      ...prev,
      resume_id: response.data.fileId,
      resume_url: response.data.url,
    }));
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
    if (!initialValues.resume_url) {
      setResumeError(
        resumeError ??
          'Please attach your CV before submitting — the upload has not completed.'
      );
      return;
    }
    try {
      setIsLoading(true);

      const payload: AppliedJob = { ...initialValues, job_id: jobId };

      const { success } = await createAppliedJob(payload);

      if (!success)
        return setIsError(
          'We are currently facing some technical issue, Try later!'
        );

      setFeedback('Thankyou for applying!');
      setInitialValues(AppliedJobDefaultFormValues);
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
            accept='.pdf'
            onChange={handleFileChange}
            required
            ref={resumeFileInputRef}
            className='mt-1 block w-full text-sm text-black file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100'
          />
          {isUploading && (
            <p className='text-xs mt-1 text-gray-600'>Uploading your CV…</p>
          )}
          {!isUploading && resumeError && (
            <p className='text-red-500 text-xs mt-1'>{resumeError}</p>
          )}
          {!isUploading && !resumeError && initialValues.resume_url && (
            <p className='text-xs mt-1 text-green-600'>CV attached.</p>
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
        disabled={isLoading || isUploading}
        className={`w-full py-2 px-4 rounded-md ${
          isLoading || isUploading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-orange-500 hover:bg-orange-600 text-white transition duration-200'
        }`}
      >
        {isLoading ? 'Submitting...' : 'Submit Application'}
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
