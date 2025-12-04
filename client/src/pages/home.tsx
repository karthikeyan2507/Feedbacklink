import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link as LinkIcon, MessageSquare, CheckCircle, Upload, Share2, ListChecks, Menu, X, Twitter, Linkedin, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { waitlistSignupSchema, type WaitlistSignup, type ABVariation } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useABTest } from "@/hooks/use-ab-test";
import { AnalyticsProvider, useAnalyticsContext } from "@/contexts/analytics-context";

function WaitlistForm({ variant = "default", formId = "hero", onSuccess: onSuccessCallback, ctaText = "Join the waitlist" }: { variant?: "default" | "compact"; formId?: string; onSuccess?: () => void; ctaText?: string }) {
  const [isSuccess, setIsSuccess] = useState(false);
  const hasFocused = useRef(false);
  const { trackFormFocus, trackFormSubmit, trackFormSuccess } = useAnalyticsContext();
  
  const form = useForm<WaitlistSignup>({
    resolver: zodResolver(waitlistSignupSchema),
    defaultValues: {
      email: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: WaitlistSignup) => {
      trackFormSubmit();
      const response = await apiRequest("POST", "/api/waitlist", data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Something went wrong");
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || "Something went wrong");
      }
      return result;
    },
    onSuccess: () => {
      trackFormSuccess();
      setIsSuccess(true);
      form.reset();
      onSuccessCallback?.();
    },
  });

  const handleFocus = () => {
    if (!hasFocused.current) {
      trackFormFocus();
      hasFocused.current = true;
    }
  };

  const onSubmit = (data: WaitlistSignup) => {
    mutation.mutate(data);
  };

  if (isSuccess) {
    return (
      <div 
        className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-md p-4 text-center"
        data-testid={`success-message-${formId}`}
      >
        <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">You're on the list!</span>
        </div>
        <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">
          We'll email you before launch.
        </p>
        <ShareButtons />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3" data-testid={`form-waitlist-${formId}`}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="email"
                  placeholder="Enter your work email"
                  className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700"
                  data-testid={`input-email-${formId}`}
                  onFocus={handleFocus}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full bg-[#c2f2fe] text-gray-800 border border-[#a8e6f5] font-medium"
          disabled={mutation.isPending}
          data-testid={`button-submit-${formId}`}
        >
          {mutation.isPending ? "Joining..." : ctaText}
        </Button>
        {variant === "default" && (
          <p className="text-xs text-muted-foreground text-center">
            No spam. We'll only email you about the launch.
          </p>
        )}
        {mutation.isError && (
          <p className="text-sm text-destructive text-center" data-testid={`error-message-${formId}`}>
            Something went wrong. Please try again.
          </p>
        )}
      </form>
    </Form>
  );
}

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-[#c2f2fe] flex items-center justify-center">
              <LinkIcon className="w-4 h-4 text-gray-800" />
            </div>
            <span className="font-semibold text-lg text-foreground" data-testid="text-logo">FeedbackLink</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-how-it-works"
            >
              How it works
            </button>
            <button
              onClick={() => scrollToSection("why-messy")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-for-agencies"
            >
              For agencies
            </button>
            <button
              onClick={() => scrollToSection("cta-bottom")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-faq"
            >
              FAQ
            </button>
          </nav>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 dark:border-gray-800">
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => scrollToSection("how-it-works")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 text-left"
                data-testid="link-mobile-how-it-works"
              >
                How it works
              </button>
              <button
                onClick={() => scrollToSection("why-messy")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 text-left"
                data-testid="link-mobile-for-agencies"
              >
                For agencies
              </button>
              <button
                onClick={() => scrollToSection("cta-bottom")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 text-left"
                data-testid="link-mobile-faq"
              >
                FAQ
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function HeroSection({ abVariant }: { abVariant: ABVariation }) {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left">
            <h1 
              className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground leading-tight tracking-tight"
              data-testid="text-hero-title"
            >
              {abVariant.headline}
            </h1>
            <p 
              className="mt-6 text-lg text-muted-foreground leading-relaxed"
              data-testid="text-hero-subtitle"
            >
              {abVariant.subheadline}
            </p>
            
            <ul className="mt-8 space-y-4">
              <li className="flex items-start gap-3" data-testid="text-benefit-1">
                <div className="w-6 h-6 rounded-full bg-[#c2f2fe]/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </div>
                <span className="text-foreground">One link for every creative review.</span>
              </li>
              <li className="flex items-start gap-3" data-testid="text-benefit-2">
                <div className="w-6 h-6 rounded-full bg-[#c2f2fe]/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </div>
                <span className="text-foreground">All comments organized in one place.</span>
              </li>
              <li className="flex items-start gap-3" data-testid="text-benefit-3">
                <div className="w-6 h-6 rounded-full bg-[#c2f2fe]/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </div>
                <span className="text-foreground">Clear summary of what to change next.</span>
              </li>
            </ul>
          </div>

          <div className="flex justify-center lg:justify-end">
            <Card 
              className="w-full max-w-md p-6 sm:p-8 bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800"
              style={{
                boxShadow: "0 4px 20px -4px rgba(194, 242, 254, 0.4), 0 8px 40px -8px rgba(0, 0, 0, 0.1)"
              }}
              data-testid="card-waitlist"
            >
              <h2 className="text-xl font-semibold text-foreground mb-1">
                Join the early access waitlist
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                Be the first to know when we launch.
              </p>
              <WaitlistForm ctaText={abVariant.ctaText} />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyMessySection() {
  const painPoints = [
    {
      icon: MessageSquare,
      title: "Too many channels",
      description: "Feedback scattered across WhatsApp, email, Slack, and spreadsheets. Nothing in one place.",
    },
    {
      icon: LinkIcon,
      title: "No single source of truth",
      description: "Multiple versions, conflicting comments, and no clarity on which feedback is final.",
    },
    {
      icon: ListChecks,
      title: "Slow approvals",
      description: "Endless back-and-forth delays projects. Teams lose time hunting for the latest update.",
    },
  ];

  return (
    <section id="why-messy" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-[#c2f2fe]/10 dark:bg-[#c2f2fe]/5">
      <div className="max-w-6xl mx-auto">
        <h2 
          className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-12"
          data-testid="text-why-messy-title"
        >
          Why your feedback gets messy
        </h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          {painPoints.map((point, index) => (
            <Card 
              key={index}
              className="p-6 bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800"
              style={{
                boxShadow: "0 2px 12px -2px rgba(194, 242, 254, 0.3), 0 4px 20px -4px rgba(0, 0, 0, 0.05)"
              }}
              data-testid={`card-pain-point-${index + 1}`}
            >
              <div className="w-12 h-12 rounded-md bg-[#c2f2fe]/30 flex items-center justify-center mb-4">
                <point.icon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {point.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {point.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: 1,
      icon: Upload,
      title: "Upload or link your creative",
      description: "Add your designs, videos, or documents to start collecting feedback.",
    },
    {
      number: 2,
      icon: Share2,
      title: "Share one feedback link",
      description: "Send a single link to your team or client. No accounts needed.",
    },
    {
      number: 3,
      icon: ListChecks,
      title: "Get a clear summary",
      description: "See all changes and approvals in one organized view.",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h2 
          className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-12"
          data-testid="text-how-it-works-title"
        >
          How it works
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center" data-testid={`step-${step.number}`}>
              <div className="relative inline-flex items-center justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#c2f2fe]/30 flex items-center justify-center">
                  <step.icon className="w-7 h-7 text-gray-700 dark:text-gray-300" />
                </div>
                <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#c2f2fe] flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-800">{step.number}</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ShareButtons() {
  const [copied, setCopied] = useState(false);
  const { trackShareClick } = useAnalyticsContext();
  
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = "I just joined the FeedbackLink waitlist - a tool to centralize all creative feedback in one simple link!";

  const handleTwitterShare = () => {
    trackShareClick("twitter");
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=450');
  };

  const handleLinkedInShare = () => {
    trackShareClick("linkedin");
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=450');
  };

  const handleCopyLink = async () => {
    trackShareClick("copy");
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800">
      <p className="text-sm text-emerald-600 dark:text-emerald-500 mb-3 text-center">
        Spread the word:
      </p>
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleTwitterShare}
          className="gap-1.5"
          data-testid="button-share-twitter"
        >
          <Twitter className="w-3.5 h-3.5" />
          <span className="text-xs">Twitter</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLinkedInShare}
          className="gap-1.5"
          data-testid="button-share-linkedin"
        >
          <Linkedin className="w-3.5 h-3.5" />
          <span className="text-xs">LinkedIn</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className="gap-1.5"
          data-testid="button-share-copy"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="text-xs">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
    </div>
  );
}

function SocialProofSection() {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 border-y border-gray-100 dark:border-gray-800">
      <div className="max-w-6xl mx-auto">
        <p 
          className="text-center text-sm text-muted-foreground"
          data-testid="text-social-proof"
        >
          Made for marketing teams, agencies, and freelancers.
        </p>
      </div>
    </section>
  );
}

function BottomCTASection() {
  return (
    <section id="cta-bottom" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-[#c2f2fe]/10 dark:bg-[#c2f2fe]/5">
      <div className="max-w-md mx-auto text-center">
        <h2 
          className="text-2xl sm:text-3xl font-bold text-foreground mb-6"
          data-testid="text-bottom-cta-title"
        >
          Get early access when we launch
        </h2>
        <WaitlistForm variant="compact" formId="bottom" />
        <p className="text-xs text-muted-foreground mt-4">
          No spam. We'll only email you about the launch.
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-gray-100 dark:border-gray-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#c2f2fe] flex items-center justify-center">
              <LinkIcon className="w-3 h-3 text-gray-800" />
            </div>
            <span className="text-sm text-muted-foreground">FeedbackLink</span>
          </div>
          
          <nav className="flex items-center gap-6 flex-wrap justify-center">
            <a 
              href="#" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-privacy"
            >
              Privacy
            </a>
            <a 
              href="#" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-contact"
            >
              Contact
            </a>
            <div className="flex items-center gap-3">
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Twitter"
                data-testid="link-twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="LinkedIn"
                data-testid="link-linkedin"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </nav>
        </div>
        
        <p className="text-xs text-muted-foreground text-center mt-6">
          © {new Date().getFullYear()} FeedbackLink. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function HomeContent({ abVariant }: { abVariant: ABVariation }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection abVariant={abVariant} />
        <WhyMessySection />
        <HowItWorksSection />
        <SocialProofSection />
        <BottomCTASection />
      </main>
      <Footer />
    </div>
  );
}

export default function Home() {
  const abVariant = useABTest();

  return (
    <AnalyticsProvider variant={abVariant.id}>
      <HomeContent abVariant={abVariant} />
    </AnalyticsProvider>
  );
}
