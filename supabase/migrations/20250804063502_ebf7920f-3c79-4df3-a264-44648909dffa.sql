
-- Insert sample job postings into the jobs table
INSERT INTO public.jobs (title, company, location, job_type, salary_range, description, requirements, benefits, status) VALUES
(
  'Senior Frontend Developer',
  'TechCorp Solutions',
  'San Francisco, CA (Remote)',
  'full-time',
  '$120,000 - $160,000',
  'We are looking for an experienced Frontend Developer to join our growing team. You will be responsible for building modern, responsive web applications using React and TypeScript.',
  ARRAY['5+ years of React experience', 'TypeScript proficiency', 'Experience with modern build tools', 'Strong CSS and HTML skills', 'Git version control'],
  ARRAY['Health, dental, and vision insurance', 'Flexible PTO policy', '401k with company matching', 'Remote work options', 'Professional development budget'],
  'active'
),
(
  'AI/ML Engineer',
  'DataFlow Inc',
  'New York, NY',
  'full-time',
  '$140,000 - $180,000',
  'Join our AI team to develop cutting-edge machine learning solutions. You will work on natural language processing, computer vision, and predictive analytics projects.',
  ARRAY['Masters in Computer Science or related field', 'Python and TensorFlow/PyTorch experience', 'Experience with cloud platforms (AWS/GCP)', 'Strong statistical background', '3+ years ML experience'],
  ARRAY['Comprehensive health coverage', 'Stock options', 'Flexible working hours', 'Learning and development stipend', 'Gym membership'],
  'active'
),
(
  'Product Manager',
  'InnovateCo',
  'Austin, TX (Hybrid)',
  'full-time',
  '$100,000 - $130,000',
  'We are seeking a Product Manager to drive our product strategy and roadmap. You will work closely with engineering, design, and business teams to deliver exceptional user experiences.',
  ARRAY['3+ years product management experience', 'Experience with Agile methodologies', 'Strong analytical skills', 'Excellent communication skills', 'Technical background preferred'],
  ARRAY['Health and wellness benefits', 'Flexible work arrangements', 'Professional development opportunities', 'Company equity', 'Unlimited PTO'],
  'active'
),
(
  'UX/UI Designer',
  'DesignStudio Pro',
  'Los Angeles, CA',
  'contract',
  '$80 - $120 per hour',
  'We need a talented UX/UI Designer to help redesign our flagship product. You will conduct user research, create wireframes, and design beautiful, intuitive interfaces.',
  ARRAY['Portfolio demonstrating UX/UI skills', 'Proficiency in Figma and Adobe Creative Suite', 'User research experience', 'Understanding of design systems', '4+ years design experience'],
  ARRAY['Competitive hourly rate', 'Flexible schedule', 'Remote work option', 'Potential for full-time conversion', 'Creative freedom'],
  'active'
),
(
  'DevOps Engineer',
  'CloudTech Systems',
  'Seattle, WA (Remote)',
  'full-time',
  '$110,000 - $150,000',
  'Join our DevOps team to build and maintain scalable cloud infrastructure. You will work with containerization, CI/CD pipelines, and monitoring systems.',
  ARRAY['AWS/Azure certification preferred', 'Docker and Kubernetes experience', 'CI/CD pipeline experience', 'Infrastructure as Code (Terraform)', 'Linux system administration'],
  ARRAY['Full remote work', 'Health insurance coverage', '401k matching', 'Home office stipend', 'Continuous learning budget'],
  'active'
);
