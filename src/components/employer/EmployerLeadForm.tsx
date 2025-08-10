import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ShieldCheck, Lock } from "lucide-react";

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
      // Submit to secure edge function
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
    <section aria-labelledby="lead-form-title" className="bg-card border rounded-xl p-6 shadow-sm">
      <h2 id="lead-form-title" className="text-2xl font-bold mb-2">Speak with our partnership team</h2>
      <p className="text-muted-foreground mb-6">Share a few details and we'll tailor a walkthrough to your goals.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">Full name</label>
          <Input id="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
          {errors.name && <p id="name-error" className="text-destructive text-sm mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Work email</label>
          <Input id="email" type="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          {errors.email && <p id="email-error" className="text-destructive text-sm mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="company" className="block text-sm font-medium mb-1">Company</label>
          <Input id="company" aria-invalid={!!errors.company} aria-describedby={errors.company ? "company-error" : undefined} {...register("company")} />
          {errors.company && <p id="company-error" className="text-destructive text-sm mt-1">{errors.company.message}</p>}
        </div>
        <div>
          <label htmlFor="needs" className="block text-sm font-medium mb-1">Hiring needs</label>
          <Textarea id="needs" rows={4} aria-invalid={!!errors.needs} aria-describedby={errors.needs ? "needs-error" : undefined} {...register("needs")} />
          {errors.needs && <p id="needs-error" className="text-destructive text-sm mt-1">{errors.needs.message}</p>}
        </div>
        <div className="flex items-start gap-2">
          <input id="consent" type="checkbox" className="mt-1 focus:ring-ring" {...register("consent")} />
          <label htmlFor="consent" className="text-sm text-muted-foreground">
            I agree to the privacy policy and understand Apply AI processes data in accordance with GDPR and CCPA.
          </label>
        </div>
        {errors.consent && <p className="text-destructive text-sm -mt-2">{errors.consent.message}</p>}

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Submitting..." : "Request a demo"}
        </Button>
      </form>

      <div className="mt-6 grid gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-success" />
          <span>Data encrypted in transit and at rest</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" />
          <span>GDPR/CCPA compliant. No selling of personal data.</span>
        </div>
      </div>
    </section>
  );
}
