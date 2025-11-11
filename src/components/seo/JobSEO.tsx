import { useEffect } from "react";
import { Job } from "@/types/job";
import { generateJobPostingSchema } from "@/utils/seo/schemas";
import type { JobPosting } from "@/utils/seo/schemas";

interface JobSEOProps {
  job: Job;
}

export function JobSEO({ job }: JobSEOProps) {
  useEffect(() => {
    // Calculate validThrough (30 days from created_at or now)
    const createdDate = new Date(job.created_at);
    const validThrough = new Date(createdDate);
    validThrough.setDate(validThrough.getDate() + 30);

    // Map job_type to employmentType
    const employmentTypeMap: Record<string, JobPosting['employmentType']> = {
      'full-time': 'FULL_TIME',
      'part-time': 'PART_TIME',
      'contract': 'CONTRACT',
      'internship': 'INTERN',
      'temporary': 'TEMPORARY'
    };

    const jobPosting: JobPosting = {
      title: job.title,
      description: job.description,
      datePosted: job.created_at,
      validThrough: validThrough.toISOString(),
      employmentType: employmentTypeMap[job.job_type] || 'FULL_TIME',
      hiringOrganization: {
        name: job.company,
        sameAs: `https://applyai.jobs/company/${job.company.toLowerCase().replace(/\s+/g, '-')}`,
        logo: 'https://applyai.jobs/ai-recruit-logo-square.png'
      },
      jobLocation: {
        remote: true,
        addressCountry: 'US'
      },
      qualifications: job.requirements.join(', '),
      responsibilities: job.description,
      benefits: job.benefits,
      industry: job.category
    };

    // Add salary if available
    if (job.salary_range) {
      const salaryMatch = job.salary_range.match(/\$?([\d,]+)k?\s*-\s*\$?([\d,]+)k?/i);
      if (salaryMatch) {
        const minValue = parseInt(salaryMatch[1].replace(/,/g, '')) * 1000;
        const maxValue = parseInt(salaryMatch[2].replace(/,/g, '')) * 1000;
        jobPosting.baseSalary = {
          currency: 'USD',
          value: {
            minValue,
            maxValue,
            unitText: 'YEAR'
          }
        };
      }
    }

    const schema = generateJobPostingSchema(jobPosting);

    // Add schema to document
    const scriptId = `job-posting-schema-${job.id}`;
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById(scriptId);
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [job]);

  return null;
}
