import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OnetOccupation {
  code: string;
  title: string;
  description?: string;
  tags?: {
    bright_outlook?: boolean;
    green?: boolean;
  };
}

interface JobImportResult {
  success: boolean;
  jobs_created: number;
  message: string;
  errors?: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting ONET job import process');

    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Sample ONET occupations (since we don't have API key, using predefined data)
    // In production, this would come from ONET API calls
    const onetOccupations: OnetOccupation[] = [
      {
        code: "15-1254.00",
        title: "Web Developers",
        description: "Develop and implement websites, web applications, application databases, and interactive web interfaces. Evaluate code to ensure that it is properly structured, meets industry standards, and is compatible with browsers and devices.",
        tags: { bright_outlook: true, green: false }
      },
      {
        code: "15-1256.00", 
        title: "Software Developers and Software Quality Assurance Analysts and Testers",
        description: "Develop and test software to meet consumers' and clients' needs. Develop upgrades for existing applications and systems. Also test applications and systems to ensure they function correctly.",
        tags: { bright_outlook: true, green: false }
      },
      {
        code: "15-1299.08",
        title: "Computer Systems Engineers/Architects",
        description: "Design and develop solutions to complex applications problems, system administration issues, or network concerns. Perform systems management and integration functions.",
        tags: { bright_outlook: true, green: false }
      },
      {
        code: "13-1161.00",
        title: "Market Research Analysts and Marketing Specialists", 
        description: "Research conditions in local, regional, national, or online markets. Gather information to determine potential sales of a product or service, or plan a marketing or advertising campaign.",
        tags: { bright_outlook: true, green: false }
      },
      {
        code: "15-1212.00",
        title: "Information Security Analysts",
        description: "Plan, implement, upgrade, or monitor security measures for the protection of computer networks and information. Assess system vulnerabilities for security risks and propose solutions.",
        tags: { bright_outlook: true, green: true }
      },
      {
        code: "15-1244.00",
        title: "Network and Computer Systems Administrators",
        description: "Install, configure, and maintain an organization's local area network (LAN), wide area network (WAN), data communications network, operating systems, and physical and virtual servers.",
        tags: { bright_outlook: false, green: true }
      }
    ];

    const jobsToInsert = [];
    const errors = [];

    for (const occupation of onetOccupations) {
      try {
        // Map ONET data to our job schema
        const jobData = {
          title: occupation.title,
          company: "Various Employers", // ONET doesn't provide specific companies
          location: "Multiple Locations",
          job_type: "full-time",
          salary_range: getSalaryRangeForOccupation(occupation.code),
          description: occupation.description || "Position details based on ONET occupational taxonomy.",
          requirements: getRequirementsForOccupation(occupation.code),
          benefits: getStandardBenefits(),
          status: "active"
        };

        jobsToInsert.push(jobData);
        console.log(`Prepared job data for: ${occupation.title}`);
      } catch (error) {
        console.error(`Error processing occupation ${occupation.code}:`, error);
        errors.push(`Failed to process ${occupation.title}: ${error.message}`);
      }
    }

    // Insert jobs into database
    let jobsCreated = 0;
    for (const job of jobsToInsert) {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .insert([job])
          .select();

        if (error) {
          console.error('Database insertion error:', error);
          errors.push(`Failed to insert ${job.title}: ${error.message}`);
        } else {
          jobsCreated++;
          console.log(`Successfully created job: ${job.title}`);
        }
      } catch (error) {
        console.error(`Unexpected error inserting job ${job.title}:`, error);
        errors.push(`Unexpected error for ${job.title}: ${error.message}`);
      }
    }

    const result: JobImportResult = {
      success: jobsCreated > 0,
      jobs_created: jobsCreated,
      message: `Successfully imported ${jobsCreated} jobs from ONET occupational taxonomy`,
      ...(errors.length > 0 && { errors })
    };

    console.log('Import process completed:', result);

    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Fatal error in ONET job import:', error);
    return new Response(
      JSON.stringify({
        success: false,
        jobs_created: 0,
        message: 'Failed to import jobs from ONET',
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

function getSalaryRangeForOccupation(onetCode: string): string {
  // Based on typical ONET occupation salary ranges
  const salaryMap: { [key: string]: string } = {
    "15-1254.00": "$50,000 - $95,000", // Web Developers
    "15-1256.00": "$85,000 - $140,000", // Software Developers
    "15-1299.08": "$95,000 - $160,000", // Systems Engineers
    "13-1161.00": "$45,000 - $85,000", // Market Research Analysts
    "15-1212.00": "$90,000 - $150,000", // Security Analysts
    "15-1244.00": "$60,000 - $105,000", // Network Administrators
  };
  
  return salaryMap[onetCode] || "$45,000 - $85,000";
}

function getRequirementsForOccupation(onetCode: string): string[] {
  // Based on ONET skills and requirements taxonomy
  const requirementsMap: { [key: string]: string[] } = {
    "15-1254.00": [
      "Bachelor's degree in Web Development, Computer Science, or related field",
      "Proficiency in HTML, CSS, JavaScript",
      "Experience with responsive design frameworks",
      "Knowledge of web development tools and technologies",
      "Strong problem-solving and analytical skills"
    ],
    "15-1256.00": [
      "Bachelor's degree in Software Engineering, Computer Science, or related field", 
      "Proficiency in programming languages (Java, Python, C++, etc.)",
      "Experience with software development lifecycle",
      "Knowledge of testing methodologies and quality assurance",
      "Strong analytical and problem-solving abilities"
    ],
    "15-1299.08": [
      "Bachelor's degree in Computer Engineering, Systems Engineering, or related field",
      "Experience with system architecture and design",
      "Knowledge of network protocols and infrastructure",
      "Strong understanding of security principles",
      "Leadership and project management skills"
    ],
    "13-1161.00": [
      "Bachelor's degree in Marketing, Business, Statistics, or related field",
      "Experience with market research methodologies",
      "Proficiency in data analysis tools and statistical software",
      "Strong written and verbal communication skills",
      "Knowledge of consumer behavior and market trends"
    ],
    "15-1212.00": [
      "Bachelor's degree in Cybersecurity, Information Technology, or related field",
      "Industry certifications (CISSP, CISM, Security+)",
      "Experience with security assessment tools and techniques",
      "Knowledge of compliance frameworks and regulations", 
      "Strong analytical and incident response skills"
    ],
    "15-1244.00": [
      "Bachelor's degree in Information Technology, Computer Science, or related field",
      "Experience with network administration and server management",
      "Knowledge of operating systems (Windows, Linux, macOS)",
      "Proficiency in networking protocols and security",
      "Strong troubleshooting and technical support skills"
    ]
  };
  
  return requirementsMap[onetCode] || [
    "Relevant degree or equivalent experience",
    "Strong technical skills in area of specialization",
    "Problem-solving and analytical abilities",
    "Good communication and teamwork skills"
  ];
}

function getStandardBenefits(): string[] {
  return [
    "Health, dental, and vision insurance",
    "401(k) retirement plan with company matching",
    "Paid time off and holidays",
    "Professional development opportunities",
    "Flexible work arrangements"
  ];
}