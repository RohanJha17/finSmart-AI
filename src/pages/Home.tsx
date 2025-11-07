import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Target, PiggyBank, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">FinSmart AI</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/auth">
              <Button>Get Started <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
            Take Control of Your Finances with{" "}
            <span className="text-primary">AI</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Track. Analyze. Save. Smarter with FinSmart AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/auth">
              <Button size="lg" className="text-lg px-8">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Try Demo Mode
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-foreground">
          Powerful Features for Smart Finance Management
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<Sparkles className="h-8 w-8 text-primary" />}
            title="AI Expense Categorization"
            description="Automatically categorize your expenses using advanced AI algorithms"
          />
          <FeatureCard
            icon={<Target className="h-8 w-8 text-success" />}
            title="Smart Budgeting"
            description="Set intelligent budgets and get real-time alerts when you're close to limits"
          />
          <FeatureCard
            icon={<TrendingUp className="h-8 w-8 text-primary" />}
            title="Target Tracking"
            description="Monitor your spending targets with visual progress indicators"
          />
          <FeatureCard
            icon={<PiggyBank className="h-8 w-8 text-success" />}
            title="Personalized Insights"
            description="Receive AI-driven recommendations to optimize your savings"
          />
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-card rounded-2xl shadow-card p-8 md:p-12 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-foreground">
            Why Choose FinSmart AI?
          </h2>
          <div className="space-y-6">
            <BenefitItem
              title="Real-time Financial Insights"
              description="Get instant visibility into your spending patterns and financial health"
            />
            <BenefitItem
              title="Predictive Analytics"
              description="Forecast future expenses and prepare for upcoming financial needs"
            />
            <BenefitItem
              title="Goal Achievement"
              description="Set and track savings goals with AI-powered recommendations"
            />
            <BenefitItem
              title="Secure & Private"
              description="Your financial data is encrypted and protected with industry-leading security"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-4xl font-bold text-foreground">
            Ready to Transform Your Financial Future?
          </h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of users who are already saving smarter with FinSmart AI
          </p>
          <Link to="/auth">
            <Button size="lg" className="text-lg px-8">
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/50 backdrop-blur-sm py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2024 FinSmart AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => {
  return (
    <div className="bg-card rounded-xl shadow-card p-6 hover:shadow-lg transition-all">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2 text-foreground">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
};

const BenefitItem = ({ title, description }: { title: string; description: string }) => {
  return (
    <div className="flex items-start space-x-4">
      <div className="h-6 w-6 rounded-full bg-success flex items-center justify-center flex-shrink-0 mt-1">
        <div className="h-2 w-2 rounded-full bg-success-foreground"></div>
      </div>
      <div>
        <h3 className="font-semibold text-foreground mb-1">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
    </div>
  );
};

export default Home;
