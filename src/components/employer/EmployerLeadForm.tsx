import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ShieldCheck, Lock } from "lucide-react";
import { ResponsiveInput, ResponsiveTextarea } from "@/components/ui/responsive-input";
import { ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveButton } from "@/components/ui/responsive-components";

const LeadSchema = z.object({
  name: z.string().min(2, { message: "Please enter your full name" }),
  email: z.string().email({ message: "Enter a valid work email" }),
  company: z.string().min(2, { message: "Company name is required" }),
  needs: z.string().min(10, { message: "Tell us briefly about your hiring needs" }),
  consent: z.boolean().refine(val => val === true, { message: "Please accept the privacy policy" })
});

type LeadFormValues = z.infer<typeof LeadSchema>;

export function EmployerLeadForm() {
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<LeadFormValues>({
    resolver: zodResolver(LeadSchema),
    defaultValues: { name: "", email: "", company: "", needs: "", consent: false }
  });

  const onSubmit = async (values: LeadFormValues) => {
    try {
      const { data, error } = await supabase.functions.invoke('submit-employer-lead', {
        body: {
          name: values.name,
          email: values.email,
          company: values.company,
          needs: values.needs,
          consent: values.consent,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent
        }
      });

      if (error) throw error;

      toast({
        title: "Thanks!",
        description: "Our team will reach out within 1 business day.",
      });
      reset();
    } catch (e) {
      console.error('Lead submission error:', e);
      toast({
        title: "Submission failed",
        description: "Please try again in a moment.",
        variant: "destructive"
      });
    }
  };

  return (
    <section aria-labelledby="lead-form-title" className="bg-card border rounded-xl p-4 sm:p-6 shadow-sm">
      <h2 
        id="lead-form-title" 
        className="text-xl sm:text-2xl font-bold mb-2"
      >
        Speak with our partnership team
      </h2>
      <ResponsiveText
        size={{ mobile: 'sm', tabletPortrait: 'base' }}
        className="text-muted-foreground mb-4 sm:mb-6"
      >
        Share a few details and we'll tailor a walkthrough to your goals.
      </ResponsiveText>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ResponsiveInput
          label="Full name"
          id="name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          error={errors.name?.message}
          {...register("name")}
        />
        
        <ResponsiveInput
          label="Work email"
          id="email"
          type="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          error={errors.email?.message}
          {...register("email")}
        />
        
        <ResponsiveInput
          label="Company"
          id="company"
          aria-invalid={!!errors.company}
          aria-describedby={errors.company ? "company-error" : undefined}
          error={errors.company?.message}
          {...register("company")}
        />
        
        <ResponsiveTextarea
          label="Hiring needs"
          id="needs"
          rows={4}
          aria-invalid={!!errors.needs}
          aria-describedby={errors.needs ? "needs-error" : undefined}
          error={errors.needs?.message}
          {...register("needs")}
        />
        
        <div className="flex items-start gap-3">
          <input 
            id="consent" 
            type="checkbox" 
            className="mt-1 h-4 w-4 sm:h-5 sm:w-5 focus:ring-ring rounded" 
            {...register("consent")} 
          />
          <label htmlFor="consent" className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            I agree to the privacy policy and understand Apply AI processes data in accordance with GDPR and CCPA.
          </label>
        </div>
        {errors.consent && (
          <p className="text-destructive text-xs sm:text-sm -mt-2">{errors.consent.message}</p>
        )}

        <ResponsiveButton 
          type="submit" 
          size={{ mobile: "lg", desktop: "lg" }}
          fullWidth={{ mobile: true, tabletPortrait: false }}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Request a demo"}
        </ResponsiveButton>
      </form>

      <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
        <ResponsiveStack direction={{ mobile: 'row' }} gap="sm" align="center">
          <ShieldCheck className="h-4 w-4 text-success shrink-0" />
          <ResponsiveText size={{ mobile: 'xs', tabletPortrait: 'sm' }} className="text-muted-foreground">
            Data encrypted in transit and at rest
          </ResponsiveText>
        </ResponsiveStack>
        <ResponsiveStack direction={{ mobile: 'row' }} gap="sm" align="center">
          <Lock className="h-4 w-4 text-primary shrink-0" />
          <ResponsiveText size={{ mobile: 'xs', tabletPortrait: 'sm' }} className="text-muted-foreground">
            GDPR/CCPA compliant. No selling of personal data.
          </ResponsiveText>
        </ResponsiveStack>
      </div>
    </section>
  );
}
