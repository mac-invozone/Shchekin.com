import { Mail, Linkedin, Github, Twitter } from 'lucide-react';
import { InlineChat } from './InlineChat';

export function ContactPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="py-20 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="mb-4">Let's Connect</h1>
          <p className="text-xl text-gray-300">
            I'm always excited to discuss new projects and opportunities
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          {/* Contact Methods */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-gray-50 rounded-xl p-8">
              <Mail className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="mb-2">Email</h3>
              <p className="text-gray-600 mb-4">
                For project inquiries and collaborations
              </p>
              <a
                href="mailto:hello@shchekin.com"
                className="text-blue-600 hover:underline"
              >
                hello@shchekin.com
              </a>
            </div>

            <div className="bg-gray-50 rounded-xl p-8">
              <h3 className="mb-4">Social</h3>
              <div className="space-y-3">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <Linkedin className="w-5 h-5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <Github className="w-5 h-5" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <Twitter className="w-5 h-5" />
                  <span>Twitter</span>
                </a>
              </div>
            </div>
          </div>

          {/* Inline Chat */}
          <div className="mb-16">
            <InlineChat
              title="Chat with Alex's AI Assistant"
              subtitle="Get instant answers about services, availability, and how we can work together"
              placeholder="What services are you interested in?"
            />
          </div>

          {/* Additional Info */}
          <div className="text-center">
            <h3 className="mb-4">Prefer to Schedule a Call?</h3>
            <p className="text-gray-600 mb-6">
              Book a free 30-minute consultation to discuss your project
            </p>
            <a
              href="https://calendly.com/alex-shchekin"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Schedule a Call
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            {[
              {
                q: 'What is your typical project timeline?',
                a: 'Project timelines vary based on scope and complexity. A typical website takes 4-8 weeks, while larger projects may take 2-3 months. We\'ll discuss specific timelines during our initial consultation.',
              },
              {
                q: 'What is your pricing structure?',
                a: 'Pricing depends on project requirements, scope, and timeline. I offer both fixed-price projects and hourly rates. Let\'s discuss your needs to provide an accurate quote.',
              },
              {
                q: 'Do you work with clients remotely?',
                a: 'Yes! I work with clients worldwide. I\'m experienced in remote collaboration and use modern tools to ensure smooth communication throughout the project.',
              },
              {
                q: 'What happens after the project is complete?',
                a: 'I provide ongoing support and maintenance options. You\'ll receive all source files and documentation. I\'m also available for future updates and enhancements.',
              },
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <h4 className="mb-2">{faq.q}</h4>
                <p className="text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
