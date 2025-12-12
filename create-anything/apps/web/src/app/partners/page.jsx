"use client";

import { useState } from "react";
import {
  Building2,
  Rocket,
  Heart,
  Zap,
  CheckCircle,
  TrendingUp,
  Users,
  Shield,
  BarChart3,
  Mail,
  Phone,
  Globe,
  Send,
  AlertCircle,
} from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function PartnersPage() {
  const [formData, setFormData] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    partnershipType: "",
    taskDescription: "",
    estimatedBudget: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    window.location.href = "/";
  };

  const isLoggedIn =
    typeof window !== "undefined" && !!localStorage.getItem("userPhone");

  const partnershipModels = [
    {
      id: "task-publishing",
      icon: Zap,
      title: "Task Publishing Partnership",
      color: "from-blue-600 to-blue-700",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      description: "For businesses that want people to complete specific tasks",
      examples: [
        "App downloads & installations",
        "Survey completion & feedback",
        "Social media engagement (likes, comments, shares)",
        "Product testing & reviews",
        "Video watching & content consumption",
        "Simple digital errands",
      ],
      control: "You control tasks, pricing, and timeline",
    },
    {
      id: "marketing",
      icon: TrendingUp,
      title: "Marketing & Promotion Partnership",
      color: "from-green-600 to-green-700",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      description: "For brands needing targeted outreach",
      examples: [
        "Social media brand awareness campaigns",
        "Influencer engagement programs",
        "Traffic generation to websites/apps",
        "Community building initiatives",
        "Product launch promotions",
        "Viral marketing campaigns",
      ],
      control: "We target the right audience using TaskPesa workers",
    },
    {
      id: "community",
      icon: Heart,
      title: "Community Impact Partnership",
      color: "from-purple-600 to-purple-700",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      description: "For NGOs, CSR programs, and social initiatives",
      examples: [
        "Distribute micro-earning opportunities",
        "Promote digital inclusion programs",
        "Reach low-income communities",
        "Youth digital skills training",
        "Community awareness campaigns",
        "Data collection for social research",
      ],
      control: "Work with TaskPesa to create social impact",
    },
    {
      id: "integration",
      icon: Rocket,
      title: "Platform Integration Partnership",
      color: "from-orange-600 to-orange-700",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      description: "For fintechs, apps, and startups",
      examples: [
        "API integration for task distribution",
        "Automated reward payout systems",
        "Referral program implementation",
        "In-app tasks powered by TaskPesa",
        "White-label task solutions",
        "Custom integration support",
      ],
      control: "Technical partnership with full API access",
    },
  ];

  const benefits = [
    {
      icon: Users,
      title: "Access Large Workforce",
      description:
        "Thousands of verified users ready to complete tasks quickly",
    },
    {
      icon: BarChart3,
      title: "Custom Campaign Tools",
      description:
        "Upload tasks, set pricing, track progress, and pay securely",
    },
    {
      icon: Shield,
      title: "Fraud Prevention",
      description:
        "All tasks are verified before approval to prevent fake submissions",
    },
    {
      icon: TrendingUp,
      title: "Flexible Payments",
      description:
        "Pay per task, per campaign, or monthly depending on your needs",
    },
    {
      icon: CheckCircle,
      title: "Affordable & Scalable",
      description: "Perfect for small businesses and big enterprises alike",
    },
    {
      icon: Building2,
      title: "Compliance Ready",
      description:
        "We help partners stay compliant with Kenyan micro-work regulations",
    },
  ];

  const partnerBenefits = [
    "Partner dashboard with real-time analytics",
    "Task verification system to ensure quality",
    "Detailed activity reports & campaign insights",
    "Direct customer support line",
    "Priority payout processing",
    "Brand placement on TaskPesa app (Premium partners)",
    "Dedicated account manager (Enterprise plans)",
  ];

  const requirements = [
    "Valid business name or registered entity",
    "Primary contact person information",
    "Clear description of tasks or campaigns",
    "Budget allocation for tasks or campaigns",
    "Compliance with TaskPesa guidelines (no harmful or illegal tasks)",
    "Business email and phone number",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/partners/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to submit partnership application",
        );
      }

      setSubmitSuccess(true);
      setFormData({
        businessName: "",
        contactPerson: "",
        email: "",
        phone: "",
        partnershipType: "",
        taskDescription: "",
        estimatedBudget: "",
      });
    } catch (err) {
      console.error("Partnership application error:", err);
      setSubmitError(
        err.message ||
          "Failed to submit partnership application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A]">
      <ProfessionalHeader isLoggedIn={isLoggedIn} onLogout={handleLogout} />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Partner With TaskPesa
            </h1>
            <p className="text-xl sm:text-2xl text-purple-100 mb-8 max-w-3xl mx-auto">
              Unlock new opportunities through digital micro-tasks,
              compliance-ready earning tools, and value-added services.
            </p>
            <p className="text-lg text-purple-200 max-w-2xl mx-auto mb-10">
              Empowering Businesses. Empowering Workers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="#partnership-form"
                className="bg-white text-purple-600 hover:bg-purple-50 px-8 py-4 rounded-lg font-bold text-lg transition inline-flex items-center justify-center gap-2"
              >
                <Send size={20} />
                Become a Partner
              </a>
              <a
                href="#partnership-models"
                className="bg-purple-500 hover:bg-purple-600 px-8 py-4 rounded-lg font-bold text-lg transition"
              >
                Explore Partnerships
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Who We Partner With */}
        <div className="mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-6">
            Who We Partner With
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 text-center mb-12 max-w-3xl mx-auto">
            TaskPesa works with organizations that require verified task
            performers or want to offer earning opportunities to their
            communities
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Brands & Companies",
                desc: "Surveys, promo tasks, social engagement",
                icon: Building2,
              },
              {
                title: "Startups",
                desc: "App downloads, product testing, installations",
                icon: Rocket,
              },
              {
                title: "NGOs & Programs",
                desc: "Awareness campaigns, data collection",
                icon: Heart,
              },
              {
                title: "Fintechs",
                desc: "User verification, KYC, sign-up incentives",
                icon: Zap,
              },
              {
                title: "Education Platforms",
                desc: "Learning tasks, quizzes, content review",
                icon: CheckCircle,
              },
              {
                title: "Digital Creators",
                desc: "Engagement campaigns, viral marketing",
                icon: TrendingUp,
              },
              {
                title: "SMEs",
                desc: "Simple digital jobs, local errands",
                icon: Users,
              },
              {
                title: "Tech Companies",
                desc: "Beta testing, quality assurance, feedback",
                icon: BarChart3,
              },
            ].map((partner, idx) => {
              const Icon = partner.icon;
              return (
                <div
                  key={idx}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 hover:shadow-lg transition border border-gray-200 dark:border-gray-700"
                >
                  <Icon
                    className="text-purple-600 dark:text-purple-400 mb-4"
                    size={32}
                  />
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                    {partner.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {partner.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Why Partner With TaskPesa */}
        <div className="mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
            Why Partner With TaskPesa
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-gray-900/50 rounded-xl p-6 shadow-md border border-gray-200 dark:border-gray-700"
                >
                  <div className="w-14 h-14 bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="text-white" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Partnership Models */}
        <div id="partnership-models" className="mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
            Partnership Models
          </h2>
          <div className="space-y-8">
            {partnershipModels.map((model, idx) => {
              const Icon = model.icon;
              return (
                <div
                  key={idx}
                  className={`bg-gradient-to-r ${model.color} rounded-2xl p-8 text-white shadow-xl`}
                >
                  <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon size={32} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-3">{model.title}</h3>
                      <p className="text-lg mb-4 opacity-90">
                        {model.description}
                      </p>
                      <div className="mb-4">
                        <p className="font-semibold mb-2">Examples:</p>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {model.examples.map((example, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle
                                size={18}
                                className="flex-shrink-0 mt-0.5"
                              />
                              <span className="text-sm">{example}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-white/10 rounded-lg p-4">
                        <p className="font-semibold">✓ {model.control}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* What Partners Get */}
        <div className="mb-20 bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-8 sm:p-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
            What Partners Get
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {partnerBenefits.map((benefit, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 bg-white dark:bg-gray-800 rounded-lg p-4"
              >
                <CheckCircle
                  className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <span className="text-gray-700 dark:text-gray-300">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Partner Requirements */}
        <div className="mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
            Partner Requirements
          </h2>
          <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900/50 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
            <ul className="space-y-4">
              {requirements.map((req, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
                >
                  <CheckCircle
                    className="text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5"
                    size={20}
                  />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Case Study */}
        <div className="mb-20 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 sm:p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-6">Success Story</h2>
          <p className="text-xl mb-4 max-w-3xl mx-auto">
            "A fintech startup boosted their app installs by 3,800+ in 2 weeks
            using TaskPesa micro-task users."
          </p>
          <p className="text-2xl font-bold text-blue-200">
            Costs were 62% lower than traditional marketing.
          </p>
        </div>

        {/* Partnership Form */}
        <div id="partnership-form" className="mb-20">
          <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900/50 rounded-2xl p-8 sm:p-12 shadow-xl border border-gray-200 dark:border-gray-700">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white text-center mb-4">
              Become a Partner
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
              Fill out the form below and our partnerships team will contact you
              within 24 hours
            </p>

            {submitSuccess && (
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                <CheckCircle
                  className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <p className="text-green-700 dark:text-green-300">
                  Thank you for your partnership inquiry! Our team will review
                  your application and contact you within 24 hours.
                </p>
              </div>
            )}

            {submitError && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                <AlertCircle
                  className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <p className="text-red-700 dark:text-red-300">{submitError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Your company or organization name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Contact Person *
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Full name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="email@company.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="+254 700 000 000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Partnership Type *
                </label>
                <select
                  name="partnershipType"
                  value={formData.partnershipType}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select partnership type</option>
                  <option value="task-publishing">Task Publishing</option>
                  <option value="marketing">Marketing & Promotion</option>
                  <option value="community">Community Impact</option>
                  <option value="integration">Platform Integration</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Task/Campaign Description *
                </label>
                <textarea
                  name="taskDescription"
                  value={formData.taskDescription}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Describe what tasks you'd like our users to complete..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Estimated Budget *
                </label>
                <select
                  name="estimatedBudget"
                  value={formData.estimatedBudget}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select budget range</option>
                  <option value="under-50k">Under KES 50,000</option>
                  <option value="50k-100k">KES 50,000 - 100,000</option>
                  <option value="100k-500k">KES 100,000 - 500,000</option>
                  <option value="500k-1m">KES 500,000 - 1,000,000</option>
                  <option value="over-1m">Over KES 1,000,000</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:shadow-lg disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 px-6 rounded-lg transition flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>Submitting...</>
                ) : (
                  <>
                    <Send size={20} />
                    Submit Partnership Application
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-8 sm:p-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            Partnerships Department — TaskPesa
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <a
              href="tel:+254714042946"
              className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-xl hover:shadow-lg transition"
            >
              <Phone
                className="text-purple-600 dark:text-purple-400"
                size={32}
              />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Phone
                </p>
                <p className="font-bold text-gray-900 dark:text-white">
                  0714 042 946
                </p>
              </div>
            </a>

            <a
              href="mailto:timothybanjo42@gmail.com"
              className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-xl hover:shadow-lg transition"
            >
              <Mail
                className="text-purple-600 dark:text-purple-400"
                size={32}
              />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Email
                </p>
                <p className="font-bold text-gray-900 dark:text-white text-sm">
                  timothybanjo42@gmail.com
                </p>
              </div>
            </a>

            <div className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-xl">
              <Globe
                className="text-purple-600 dark:text-purple-400"
                size={32}
              />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Website
                </p>
                <p className="font-bold text-gray-900 dark:text-white">
                  taskpesa.com/partners
                </p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Registration Number:</strong> BN-AYSMKO9W
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
