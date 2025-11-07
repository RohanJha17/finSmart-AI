import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="w-full mt-12 bg-gray-900 text-gray-300 border-t border-gray-800 rounded-t-2xl">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {/* Brand Section */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">FinSmart AI</h3>
          <p className="text-sm leading-relaxed text-gray-400">
            Your intelligent finance companion — track, plan, and achieve your goals
            with real-time analytics and AI-powered insights.
          </p>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-base font-semibold text-white mb-3">Categories</h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-white transition cursor-pointer">Expense Tracker</li>
            <li className="hover:text-white transition cursor-pointer">Budget Planning</li>
            <li className="hover:text-white transition cursor-pointer">AI Insights</li>
            <li className="hover:text-white transition cursor-pointer">Financial Goals</li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className="text-base font-semibold text-white mb-3">Resources</h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-white transition cursor-pointer">Help Center</li>
            <li className="hover:text-white transition cursor-pointer">Reports & Analysis</li>
            <li className="hover:text-white transition cursor-pointer">API Access</li>
            <li className="hover:text-white transition cursor-pointer">Developer Docs</li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-base font-semibold text-white mb-3">Support</h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-white transition cursor-pointer">Contact Us</li>
            <li className="hover:text-white transition cursor-pointer">FAQs</li>
            <li className="hover:text-white transition cursor-pointer">Privacy Policy</li>
            <li className="hover:text-white transition cursor-pointer">Terms & Conditions</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800" />

      <div className="max-w-7xl mx-auto px-6 py-4 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} <span className="font-medium text-white">FinSmart AI</span> — 
        Built with 💙 by the <span className="font-medium text-white">FinSmart Team</span>. 
        All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;