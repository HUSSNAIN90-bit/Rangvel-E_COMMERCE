"use client";

import { Check } from 'lucide-react';

const steps = [
  { id: 1, name: 'Shipping', description: 'Delivery information' },
  { id: 2, name: 'Payment', description: 'Payment method' },
  { id: 3, name: 'Review', description: 'Order summary' },
  { id: 4, name: 'Confirmation', description: 'Order complete' }
];

type CheckoutStepsProps = {
  currentStep: number;
};

export function CheckoutSteps({ currentStep }: CheckoutStepsProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                step.id < currentStep
                  ? 'bg-gold-500 border-gold-500 text-white'
                  : step.id === currentStep
                  ? 'border-gold-500 text-gold-500'
                  : 'border-neutral-300 text-neutral-400'
              }`}
            >
              {step.id < currentStep ? (
                <Check className="h-5 w-5" />
              ) : (
                <span className="text-sm font-semibold">{step.id}</span>
              )}
            </div>
            <div className="mt-2 text-center">
              <div
                className={`text-sm font-medium ${
                  step.id <= currentStep ? 'text-neutral-900' : 'text-neutral-500'
                }`}
              >
                {step.name}
              </div>
              <div className="text-xs text-neutral-500">{step.description}</div>
            </div>
          </div>
          
          {index < steps.length - 1 && (
            <div
              className={`flex-1 h-px mx-4 transition-all duration-300 ${
                step.id < currentStep ? 'bg-gold-500' : 'bg-neutral-300'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}