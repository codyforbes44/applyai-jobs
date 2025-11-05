import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  BarChart3, 
  Shield, 
  DollarSign, 
  Briefcase, 
  Grid3x3, 
  ArrowRight,
  MessageSquare
} from "lucide-react";

interface Section {
  id: string;
  label: string;
  icon: React.ElementType;
}

const sections: Section[] = [
  { id: "comparison-table", label: "Overview", icon: BarChart3 },
  { id: "security-stack", label: "Security", icon: Shield },
  { id: "cost-calculator", label: "Pricing", icon: DollarSign },
  { id: "use-cases", label: "Use Cases", icon: Briefcase },
  { id: "feature-gap", label: "Features", icon: Grid3x3 },
  { id: "migration", label: "Migration", icon: ArrowRight },
  { id: "faq", label: "FAQ", icon: MessageSquare },
];

export function StickyComparisonToolbar() {
  const [activeSection, setActiveSection] = useState<string>("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show toolbar after scrolling past hero (approximately 400px)
      setIsVisible(window.scrollY > 400);

      // Detect active section
      const sectionElements = sections.map(s => ({
        id: s.id,
        element: document.getElementById(s.id)
      }));

      for (const section of sectionElements) {
        if (section.element) {
          const rect = section.element.getBoundingClientRect();
          // Section is in viewport if top is between -100 and middle of screen
          if (rect.top <= window.innerHeight / 2 && rect.bottom >= 100) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Check initial state

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = -80; // Account for sticky toolbar height
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div
      className={`fixed top-16 left-0 right-0 z-40 transition-all duration-300 ${
        isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      }`}
    >
      <div className="bg-background/95 backdrop-blur-md border-b border-border/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollArea className="w-full">
            <div className="flex items-center gap-1 py-2">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                
                return (
                  <Button
                    key={section.id}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    onClick={() => scrollToSection(section.id)}
                    className={`flex items-center gap-2 whitespace-nowrap transition-all duration-200 ${
                      isActive ? "shadow-sm" : "hover:bg-accent"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{section.label}</span>
                  </Button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
