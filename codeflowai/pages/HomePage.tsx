
import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

const PlanCard: React.FC<{ title: string; price: string; features: string[]; popular?: boolean }> = ({ title, price, features, popular = false }) => (
  <div className={`rounded-xl p-6 border ${popular ? 'border-primary bg-dark-card shadow-lg' : 'border-gray-700 bg-dark-card/50'}`}>
    {popular && <div className="text-center mb-4"><span className="bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">Most Popular</span></div>}
    <h3 className="text-2xl font-bold text-center text-white">{title}</h3>
    <p className="text-center text-dark-subtle mt-2">{price}</p>
    <ul className="mt-6 space-y-4">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start">
          <CheckCircleIcon className="h-6 w-6 text-secondary flex-shrink-0 mr-3" />
          <span className="text-dark-subtle">{feature}</span>
        </li>
      ))}
    </ul>
    <button className={`w-full mt-8 py-3 px-6 rounded-lg font-semibold ${popular ? 'bg-primary hover:bg-indigo-500' : 'bg-gray-600 hover:bg-gray-500'}`}>
      Choose Plan
    </button>
  </div>
);

const HomePage: React.FC = () => {
  return (
    <div className="space-y-24">
      {/* Hero Section */}
      <section className="text-center pt-16">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          Generate Flowcharts & Algorithms Instantly
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-dark-subtle">
          Paste your code, and let our AI visualize your logic and generate step-by-step explanations. Go from complex code to clear diagrams in seconds.
        </p>
        <Link 
          to="/generate" 
          className="mt-10 inline-block bg-primary text-white font-bold py-4 px-8 rounded-lg text-lg hover:bg-indigo-500 transition-transform transform hover:scale-105"
        >
          Get Started For Free
        </Link>
      </section>

      {/* Plans Section */}
      <section>
        <h2 className="text-4xl font-bold text-center mb-12">Pricing Plans</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <PlanCard 
            title="Free"
            price="Free Forever"
            features={['5 generations / day', 'All core languages', 'Community support']}
          />
          <PlanCard 
            title="Pro"
            price="$10 / month"
            features={['Unlimited generations', 'Priority processing', 'Advanced languages', 'Email support']}
            popular={true}
          />
          <PlanCard 
            title="Premium"
            price="$25 / month"
            features={['Everything in Pro', 'Team features', 'API access (soon)', 'Dedicated support']}
          />
        </div>
      </section>
    </div>
  );
};

export default HomePage;
