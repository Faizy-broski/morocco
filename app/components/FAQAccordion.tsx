"use client";

import { useState } from "react";

const faqs = [
  {
    question: "Do UK citizens need a visa for Morocco?",
    answer:
      "It depends on the nationality of your passport, not on where you live. A UK resident with a non-UK passport may need a visa even though a British passport holder may not. Choose your passport nationality and the purpose of your trip in the application form and we'll confirm what applies to you, or contact us before you apply.",
  },
  {
    question: "What documents are required?",
    answer:
      "A valid passport (the page with your photo and details), a recent passport-style photograph, and, if you hold one, your other valid visa or UK e-visa / immigration status document. The application form asks for each of these step by step.",
  },
  {
    question: "How long does the process take?",
    answer:
      "Standard processing takes 3 to 5 working days and Urgent processing is the next working day. The time starts once your application is complete and payment has been received.",
  },
  {
    question: "How much does the visa cost?",
    answer:
      "Our service is £120 per applicant for Standard processing and £180 per applicant for Urgent processing. You'll see the total before you pay.",
  },
  {
    question: "Can you check my documents?",
    answer:
      "Yes. Our team reviews every document before submission to make sure everything meets the current requirements.",
  },
  {
    question: "How do I apply?",
    answer:
      "Use the application form on this page. It takes five short steps: eligibility, travel conditions, personal details, further information and documents. Then pay securely online. You can add more than one traveller and finish later from the link we email you.",
  },
];

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div data-anim-group="faq-items" className="w-full md:w-[55%] flex flex-col z-10 pt-4">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        const isLast = index === faqs.length - 1;
        return (
          <div
            key={faq.question}
            data-anim="card"
            className={`border-t border-[#E5E5E5] ${isLast ? "border-b" : ""}`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="w-full py-7 flex items-center justify-between cursor-pointer group text-left"
            >
              <h4 className="font-playfair text-gray-900 text-xl font-medium group-hover:text-brand-red transition">
                {faq.question}
              </h4>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`flex-shrink-0 ml-4 transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-brand-red" : "text-gray-400 group-hover:text-brand-red"
                }`}
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div className="pb-8" hidden={!isOpen}>
                <p className="text-gray-500 text-[15px] leading-relaxed font-medium pr-8">
                  {faq.answer}
                </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
