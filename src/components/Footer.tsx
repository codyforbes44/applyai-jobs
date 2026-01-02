import { Link } from "react-router-dom";
import { BrainCircuit, Mail, Linkedin } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from "@/components/ui/responsive-components";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerSections = {
    product: [
      { name: "Jobs", href: "/jobs" },
      { name: "Interview Prep", href: "/interview-prep" },
      { name: "Integrations", href: "/integrations" },
    ],
    company: [
      { name: "About Us", href: "/about" },
      { name: "Security", href: "/security-overview" },
      { name: "Employer Partnership", href: "/employer-partnership" },
      { name: "Pricing", href: "/pricing" },
      { name: "Industries", href: "/industries" },
      { name: "Case Studies", href: "/case-studies" },
    ],
    support: [
      { name: "Help Center", href: "/help" },
      { name: "Integrations", href: "/integrations-overview" },
      { name: "Contact Support", href: "mailto:support@applyai.jobs" },
    ],
    legal: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ],
  };

  return (
    <footer className="bg-secondary/5 border-t border-border/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="space-y-4 col-span-1 sm:col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center space-x-2 group min-h-[44px]">
              <BrainCircuit className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
              <span className="text-xl font-bold text-foreground">Apply AI</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Revolutionizing hiring with AI-powered interviews and intelligent job matching.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <a
                href="https://www.linkedin.com/company/108142287"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center -m-2 p-2"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-6 w-6" />
              </a>
              <a
                href="https://x.com/applyai_jobs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center -m-2 p-2"
                aria-label="X (Twitter)"
              >
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3 sm:mb-4">
              Product
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerSections.product.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[44px] sm:min-h-0 flex items-center"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3 sm:mb-4">
              Company
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerSections.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[44px] sm:min-h-0 flex items-center"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Legal Links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3 sm:mb-4">
              Support
            </h3>
            <ul className="space-y-2 sm:space-y-3 mb-6">
              {footerSections.support.map((link) => (
                <li key={link.name}>
                  {link.href.startsWith("mailto:") ? (
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 min-h-[44px] sm:min-h-0"
                    >
                      {link.name === "Contact Support" && <Mail className="h-4 w-4" />}
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[44px] sm:min-h-0 flex items-center"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3 sm:mb-4">
              Legal
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerSections.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[44px] sm:min-h-0 flex items-center"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-border/50">
          <ResponsiveStack direction={{ mobile: 'col', desktop: 'row' }} justify="between" align="center" gap="sm">
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              &copy; {currentYear} Apply AI. All rights reserved.
            </p>
            <a
              href="mailto:support@applyai.jobs"
              className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[44px] sm:min-h-0 flex items-center"
            >
              support@applyai.jobs
            </a>
          </ResponsiveStack>
        </div>
      </div>
    </footer>
  );
};

export default Footer;