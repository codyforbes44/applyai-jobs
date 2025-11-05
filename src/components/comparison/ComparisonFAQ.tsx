import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const ComparisonFAQ = () => {
  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          <p className="text-lg text-muted-foreground">Common questions about switching to Apply AI</p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          <AccordionItem value="item-1" className="bg-background rounded-lg px-6 border">
            <AccordionTrigger className="text-left hover:no-underline">
              Why is security more important than just AI matching?
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              While AI matching helps you find good candidates, security ensures you're actually interviewing 
              the real person. A 2024 industry study found that 78% of employers experienced hiring fraud, 
              costing an average of $45,000 per fraudulent hire. With remote work becoming standard, identity 
              verification isn't optional anymore—it's essential. Our 7-layer security stack prevents fraud 
              before it costs you money, while our AI ensures you find the right person for the role.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2" className="bg-background rounded-lg px-6 border">
            <AccordionTrigger className="text-left hover:no-underline">
              How does Apply AI compare to using Greenhouse + HireVue combined?
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Using Greenhouse ($5,000/year per seat) plus HireVue ($50 per assessment) typically costs 
              $15,000-25,000 annually for a small team, with separate logins, data silos, and no integrated 
              fraud prevention. Apply AI provides the same functionality (ATS + AI interviews) plus 7-layer 
              security for $199/position/month with unlimited interviews. You save money, get better security, 
              and work in a single unified platform. Plus, we integrate with your existing ATS if you want 
              to keep using it.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3" className="bg-background rounded-lg px-6 border">
            <AccordionTrigger className="text-left hover:no-underline">
              Can I use Apply AI with my existing ATS like Greenhouse or Tenstreet?
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Yes! Apply AI integrates with 20+ major ATS platforms including Greenhouse, Lever, Workday, 
              and Tenstreet. You can use Apply AI specifically for our security-first AI interviews and 
              fraud prevention while keeping your existing ATS for job postings and candidate management. 
              Many customers use this hybrid approach initially before fully migrating to our all-in-one 
              platform. We offer free data migration support and a 30-day overlap period to make the 
              transition seamless.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4" className="bg-background rounded-lg px-6 border">
            <AccordionTrigger className="text-left hover:no-underline">
              What happens to candidate data after hiring?
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              You maintain full control over data retention. Apply AI is GDPR and CCPA compliant with 
              customizable data retention policies. You can choose to: (1) Automatically delete candidate 
              data after 30, 60, or 90 days, (2) Retain data for compliance/audit purposes with encrypted 
              storage, or (3) Transfer candidate data to your HR system and delete from Apply AI. Unlike 
              traditional ATS platforms with fixed retention policies, you decide what works for your 
              organization. All data is encrypted at rest and in transit with SOC 2 Type II certified security.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5" className="bg-background rounded-lg px-6 border">
            <AccordionTrigger className="text-left hover:no-underline">
              How do you prevent discrimination with AI?
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Apply AI uses "explainable AI" that shows exactly why a candidate was scored a certain way, 
              unlike black-box algorithms in traditional tools. Our AI is trained on job-relevant criteria 
              only (skills, experience, qualifications) and explicitly excludes protected characteristics 
              (age, gender, race, etc.). Every decision includes a transparent reasoning report that you 
              can audit. We also conduct regular bias audits of our AI models and publish the results. 
              You maintain final hiring decisions—our AI provides recommendations, not mandates. This 
              transparency is required for EEOC compliance and isn't standard in traditional ATS or AI tools.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
};
