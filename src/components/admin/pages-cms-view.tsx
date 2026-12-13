"use client";

import React, { useState } from "react";
import {
  FullCmsData,
  PolicySectionItem,
  PaymentMethodItem,
  FaqItem,
} from "@/types/cms";
import { useAdmin } from "./admin-context";

interface PagesCmsViewProps {
  initialCms: FullCmsData;
}

export function PagesCmsView({ initialCms }: PagesCmsViewProps) {
  const { showNotification } = useAdmin();
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialCms));
  const [newlyAddedIds, setNewlyAddedIds] = useState<string[]>([]);
  const hasUnsavedChanges = JSON.stringify(cmsData) !== savedSnapshot;
  const [pageCmsSubTab, setPageCmsSubTab] = useState<
    "contact" | "delivery" | "return" | "terms" | "privacy" | "notfound"
  >("contact");
  const [isSavingCms, setIsSavingCms] = useState(false);

  const handleSaveCms = async (updatedData?: FullCmsData) => {
    setIsSavingCms(true);
    const payload = updatedData || cmsData;

    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setCmsData(data.data);
        setSavedSnapshot(JSON.stringify(data.data));
        setNewlyAddedIds([]);
        showNotification("success", "Pages & Policies CMS content saved and published!");
      } else {
        showNotification("error", data.error || "Failed to save CMS settings.");
      }
    } catch {
      showNotification("error", "Network error while saving CMS data.");
    } finally {
      setIsSavingCms(false);
    }
  };

  // Generic Policy Section Helpers
  const addPolicySection = (policyKey: "termsPage" | "privacyPage" | "returnRefundPage") => {
    const newId = `sec-${Date.now()}`;
    const newSec: PolicySectionItem = {
      id: newId,
      title: { en: "", bn: "" },
      content: { en: "", bn: "" },
    };
    const currentSections = cmsData[policyKey]?.sections || [];
    setCmsData({
      ...cmsData,
      [policyKey]: {
        ...cmsData[policyKey],
        sections: [...currentSections, newSec],
      },
    });
    setNewlyAddedIds((prev) => [...prev, newId]);
    showNotification("success", "New section added (marked NEW). Click Save All Pages when done.");
  };

  const updatePolicySection = (
    policyKey: "termsPage" | "privacyPage" | "returnRefundPage",
    index: number,
    field: "title" | "content",
    value: string
  ) => {
    const currentSections = [...(cmsData[policyKey]?.sections || [])];
    currentSections[index] = {
      ...currentSections[index],
      [field]: { en: value, bn: value },
    };
    setCmsData({
      ...cmsData,
      [policyKey]: {
        ...cmsData[policyKey],
        sections: currentSections,
      },
    });
  };

  const removePolicySection = (
    policyKey: "termsPage" | "privacyPage" | "returnRefundPage",
    index: number
  ) => {
    const currentSections = (cmsData[policyKey]?.sections || []).filter((_, idx) => idx !== index);
    setCmsData({
      ...cmsData,
      [policyKey]: {
        ...cmsData[policyKey],
        sections: currentSections,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Pages & Policies</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Update the text on your Contact, Delivery, Return, Terms, Privacy, and 404 pages without touching any code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSaveCms()}
          disabled={isSavingCms}
          className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          <span>Save All Pages</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: "contact", label: "Contact & FAQs", icon: "contact_support" },
          { key: "delivery", label: "Delivery & Payment", icon: "local_shipping" },
          { key: "return", label: "Return & Refund", icon: "assignment_return" },
          { key: "terms", label: "Terms & Conditions", icon: "gavel" },
          { key: "privacy", label: "Privacy Policy", icon: "security" },
          { key: "notfound", label: "404 Error Page", icon: "error" },
        ].map((sub) => (
          <button
            key={sub.key}
            type="button"
            onClick={() => setPageCmsSubTab(sub.key as any)}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              pageCmsSubTab === sub.key
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white border border-gray-200/80 text-gray-700 hover:bg-gray-50 hover:text-blue-600"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{sub.icon}</span>
            <span>{sub.label}</span>
          </button>
        ))}
      </div>

      {/* Friendly Helper Tip */}
      <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl px-4 py-3 text-xs text-blue-900 flex items-start gap-2.5">
        <span className="font-bold text-blue-600 shrink-0">Tip:</span>
        <span>
          {pageCmsSubTab === "contact" && "Edit the heading, support response time, and frequently asked questions displayed on your Contact page."}
          {pageCmsSubTab === "delivery" && "Explain shipping times, delivery charges, and accepted payment methods clearly for buyers."}
          {pageCmsSubTab === "return" && "Let shoppers know how many days they have to return an item and how refunds are processed."}
          {pageCmsSubTab === "terms" && "Update your store's rules and customer terms of service."}
          {pageCmsSubTab === "privacy" && "Explain how customer phone numbers, addresses, and order details are kept safe."}
          {pageCmsSubTab === "notfound" && "Customize the friendly message shown when a visitor opens a broken or old link."}
        </span>
      </div>

      {/* 1. CONTACT PAGE CMS */}
      {pageCmsSubTab === "contact" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Contact Page Content, Card Wordings & FAQs
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Badge Text</label>
              <input
                type="text"
                value={cmsData.contactPage?.badge?.en || "Customer Support"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      badge: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.contactPage?.title?.en || "Contact Us & Customer Support"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle / Overview Description</label>
              <textarea
                rows={2}
                value={cmsData.contactPage?.subtitle?.en || "We are here to assist you with order tracking, returns, product details, and shopping support."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Support Response Time</label>
              <input
                type="text"
                value={cmsData.contactPage?.responseTime?.en || "Under 15 Minutes"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      responseTime: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
          </div>

          {/* 4 Contact Cards Wordings */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <h4 className="text-xs font-bold text-primary uppercase">4 Contact Support Cards Wordings</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Hotline */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Card 1: Direct Hotline</p>
                <input
                  type="text"
                  placeholder="Card Title (e.g. Call Directly)"
                  value={cmsData.contactPage?.hotlineTitle?.en || "Call Directly"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        hotlineTitle: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Operating Hours (e.g. 9:00 AM - 10:00 PM (Daily))"
                  value={cmsData.contactPage?.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        hotlineHours: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
              </div>

              {/* Card 2: WhatsApp */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Card 2: WhatsApp Chat</p>
                <input
                  type="text"
                  placeholder="Card Title (e.g. Chat on WhatsApp)"
                  value={cmsData.contactPage?.whatsappTitle?.en || "Chat on WhatsApp"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        whatsappTitle: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Button Text (e.g. Open WhatsApp Chat)"
                  value={cmsData.contactPage?.whatsappButtonText?.en || "Open WhatsApp Chat"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        whatsappButtonText: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
              </div>

              {/* Card 3: Address */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Card 3: Address & Warehouse</p>
                <input
                  type="text"
                  placeholder="Card Title (e.g. Visit / Warehouse)"
                  value={cmsData.contactPage?.addressTitle?.en || "Visit / Warehouse"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        addressTitle: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Location Tag (e.g. Dhaka Central Dispatch)"
                  value={cmsData.contactPage?.addressLocationTag?.en || "Dhaka Central Dispatch"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        addressLocationTag: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
              </div>

              {/* Card 4: Email */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Card 4: Email Support</p>
                <input
                  type="text"
                  placeholder="Card Title (e.g. Email Support)"
                  value={cmsData.contactPage?.emailTitle?.en || "Email Support"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        emailTitle: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Email Tag (e.g. Support & Inquiries)"
                  value={cmsData.contactPage?.emailTag?.en || "Support & Inquiries"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      contactPage: {
                        ...cmsData.contactPage,
                        emailTag: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* FAQs Manager */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-primary uppercase">Frequently Asked Questions (FAQs)</h4>
                <p className="text-xs text-muted-olive">Add or edit questions displayed on the contact page.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newFaq: FaqItem = {
                    id: `faq-${Date.now()}`,
                    question: { en: "New Question?", bn: "New Question?" },
                    answer: { en: "Answer details...", bn: "Answer details..." },
                  };
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      faqs: [...(cmsData.contactPage?.faqs || []), newFaq],
                    },
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-2xs"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {(cmsData.contactPage?.faqs || []).map((faq, idx) => (
                <div key={faq.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      placeholder="Question"
                      value={faq.question?.en || ""}
                      onChange={(e) => {
                        const updatedFaqs = [...(cmsData.contactPage?.faqs || [])];
                        updatedFaqs[idx] = {
                          ...updatedFaqs[idx],
                          question: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({
                          ...cmsData,
                          contactPage: { ...cmsData.contactPage, faqs: updatedFaqs },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updatedFaqs = (cmsData.contactPage?.faqs || []).filter((_, i) => i !== idx);
                        setCmsData({
                          ...cmsData,
                          contactPage: { ...cmsData.contactPage, faqs: updatedFaqs },
                        });
                      }}
                      className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={faq.answer?.en || ""}
                    onChange={(e) => {
                      const updatedFaqs = [...(cmsData.contactPage?.faqs || [])];
                      updatedFaqs[idx] = {
                        ...updatedFaqs[idx],
                        answer: { en: e.target.value, bn: e.target.value },
                      };
                      setCmsData({
                        ...cmsData,
                        contactPage: { ...cmsData.contactPage, faqs: updatedFaqs },
                      });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. DELIVERY & PAYMENT CMS */}
      {pageCmsSubTab === "delivery" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Delivery & Payment Guide Content
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.deliveryPaymentPage?.title?.en || "Delivery & Payment Guide"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            {/* Delivery Fees & Timelines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Inside Dhaka Delivery</p>
                <input
                  type="text"
                  placeholder="Timeline (e.g. 24 - 48 Hours)"
                  value={cmsData.deliveryPaymentPage?.insideDhakaTimeline?.en || "24 - 48 Hours"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        insideDhakaTimeline: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
                <div>
                  <label className="block text-[11px] text-muted-olive font-semibold mb-1">Delivery Fee (৳)</label>
                  <input
                    type="number"
                    value={cmsData.deliveryPaymentPage?.insideDhakaFee || 80}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        deliveryPaymentPage: {
                          ...cmsData.deliveryPaymentPage,
                          insideDhakaFee: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <p className="text-xs font-bold text-primary">Outside Dhaka Delivery</p>
                <input
                  type="text"
                  placeholder="Timeline (e.g. 2 - 4 Days)"
                  value={cmsData.deliveryPaymentPage?.outsideDhakaTimeline?.en || "2 - 4 Days"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        outsideDhakaTimeline: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
                <div>
                  <label className="block text-[11px] text-muted-olive font-semibold mb-1">Delivery Fee (৳)</label>
                  <input
                    type="number"
                    value={cmsData.deliveryPaymentPage?.outsideDhakaFee || 150}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        deliveryPaymentPage: {
                          ...cmsData.deliveryPaymentPage,
                          outsideDhakaFee: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Promo Notice / Special Offer Note</label>
              <input
                type="text"
                value={cmsData.deliveryPaymentPage?.promoNotice?.en || "Enjoy Free Nationwide Delivery on all orders of 3 or more products!"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      promoNotice: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
          </div>

          {/* Payment Methods Manager */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-primary uppercase">Payment Methods Cards</h4>
                <p className="text-xs text-muted-olive">Cash on Delivery and Digital Payment methods shown on the guide.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newPm: PaymentMethodItem = {
                    id: `pm-${Date.now()}`,
                    title: { en: "bKash / Nagad Payment", bn: "bKash / Nagad Payment" },
                    content: { en: "Pay instantly using mobile financial services.", bn: "Pay instantly using mobile financial services." },
                    badge: { en: "Instant", bn: "Instant" },
                  };
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      paymentMethods: [...(cmsData.deliveryPaymentPage?.paymentMethods || []), newPm],
                    },
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-2xs"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add Method</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(cmsData.deliveryPaymentPage?.paymentMethods || []).map((pm, idx) => (
                <div key={pm.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      placeholder="Method Title (e.g. Cash On Delivery)"
                      value={pm.title?.en || ""}
                      onChange={(e) => {
                        const updated = [...(cmsData.deliveryPaymentPage?.paymentMethods || [])];
                        updated[idx] = {
                          ...updated[idx],
                          title: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            paymentMethods: updated,
                          },
                        });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (cmsData.deliveryPaymentPage?.paymentMethods || []).filter((_, i) => i !== idx);
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            paymentMethods: updated,
                          },
                        });
                      }}
                      className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Description / instructions"
                    value={pm.content?.en || ""}
                    onChange={(e) => {
                      const updated = [...(cmsData.deliveryPaymentPage?.paymentMethods || [])];
                      updated[idx] = {
                        ...updated[idx],
                        content: { en: e.target.value, bn: e.target.value },
                      };
                      setCmsData({
                        ...cmsData,
                        deliveryPaymentPage: {
                          ...cmsData.deliveryPaymentPage,
                          paymentMethods: updated,
                        },
                      });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. RETURN & REFUND POLICY CMS */}
      {pageCmsSubTab === "return" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">Return & Refund Policy</h3>
              <p className="text-xs text-muted-olive">7-day return policy terms shown at /return-and-refund.</p>
            </div>
            <button
              type="button"
              onClick={() => addPolicySection("returnRefundPage")}
              className="px-3.5 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Section</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.returnRefundPage?.title?.en || "7-Day Return & Replacement Policy"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    returnRefundPage: {
                      ...cmsData.returnRefundPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle Overview</label>
              <textarea
                rows={2}
                value={cmsData.returnRefundPage?.subtitle?.en || "Hassle-free 7-day return and exchange policy for your peace of mind."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    returnRefundPage: {
                      ...cmsData.returnRefundPage,
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-primary uppercase">Policy Sections</h4>
            {(cmsData.returnRefundPage?.sections || []).map((sec, idx) => (
              <div key={sec.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={sec.title?.en || ""}
                    onChange={(e) => updatePolicySection("returnRefundPage", idx, "title", e.target.value)}
                    placeholder="Section Title"
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                  />
                  <button
                    type="button"
                    onClick={() => removePolicySection("returnRefundPage", idx)}
                    className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={sec.content?.en || ""}
                  onChange={(e) => updatePolicySection("returnRefundPage", idx, "content", e.target.value)}
                  placeholder="Section Content..."
                  className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs whitespace-pre-line"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TERMS & CONDITIONS CMS */}
      {pageCmsSubTab === "terms" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">Terms & Conditions Policy</h3>
              <p className="text-xs text-muted-olive">Store purchasing agreement shown at /terms-and-conditions.</p>
            </div>
            <button
              type="button"
              onClick={() => addPolicySection("termsPage")}
              className="px-3.5 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Section</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.termsPage?.title?.en || "Terms & Conditions"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    termsPage: {
                      ...cmsData.termsPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle Overview</label>
              <textarea
                rows={2}
                value={cmsData.termsPage?.subtitle?.en || "Please review our terms of service and order fulfillment guidelines."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    termsPage: {
                      ...cmsData.termsPage,
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-primary uppercase">Policy Sections</h4>
            {(cmsData.termsPage?.sections || []).map((sec, idx) => (
              <div key={sec.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={sec.title?.en || ""}
                    onChange={(e) => updatePolicySection("termsPage", idx, "title", e.target.value)}
                    placeholder="Section Title"
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                  />
                  <button
                    type="button"
                    onClick={() => removePolicySection("termsPage", idx)}
                    className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={sec.content?.en || ""}
                  onChange={(e) => updatePolicySection("termsPage", idx, "content", e.target.value)}
                  placeholder="Section Content..."
                  className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs whitespace-pre-line"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. PRIVACY POLICY CMS */}
      {pageCmsSubTab === "privacy" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">Privacy Policy & Data Security</h3>
              <p className="text-xs text-muted-olive">Customer data privacy and security commitment at /privacy-policy.</p>
            </div>
            <button
              type="button"
              onClick={() => addPolicySection("privacyPage")}
              className="px-3.5 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Section</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.privacyPage?.title?.en || "Privacy Policy & Data Security"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    privacyPage: {
                      ...cmsData.privacyPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle Overview</label>
              <textarea
                rows={2}
                value={cmsData.privacyPage?.subtitle?.en || "How we safeguard your information and process secure orders."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    privacyPage: {
                      ...cmsData.privacyPage,
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-primary uppercase">Policy Sections</h4>
            {(cmsData.privacyPage?.sections || []).map((sec, idx) => (
              <div key={sec.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={sec.title?.en || ""}
                    onChange={(e) => updatePolicySection("privacyPage", idx, "title", e.target.value)}
                    placeholder="Section Title"
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                  />
                  <button
                    type="button"
                    onClick={() => removePolicySection("privacyPage", idx)}
                    className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={sec.content?.en || ""}
                  onChange={(e) => updatePolicySection("privacyPage", idx, "content", e.target.value)}
                  placeholder="Section Content..."
                  className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs whitespace-pre-line"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. 404 NOT FOUND CMS */}
      {pageCmsSubTab === "notfound" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-5">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            404 Page Content
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Badge Text</label>
              <input
                type="text"
                value={cmsData.notFoundPage?.badge?.en || "404 - Page Not Found"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      badge: { en: e.target.value, bn: e.target.value },
                      title: cmsData.notFoundPage?.title || { en: "Oops! Page Not Found", bn: "Oops! Page Not Found" },
                      subtitle: cmsData.notFoundPage?.subtitle || { en: "The page you are looking for might have been removed or does not exist.", bn: "The page you are looking for might have been removed or does not exist." },
                      primaryButtonText: cmsData.notFoundPage?.primaryButtonText || { en: "Back to Home", bn: "Back to Home" },
                      primaryButtonLink: cmsData.notFoundPage?.primaryButtonLink || "/",
                      secondaryButtonText: cmsData.notFoundPage?.secondaryButtonText || { en: "Explore Shop", bn: "Explore Shop" },
                      secondaryButtonLink: cmsData.notFoundPage?.secondaryButtonLink || "/shop",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Headline</label>
              <input
                type="text"
                value={cmsData.notFoundPage?.title?.en || "Oops! Page Not Found"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      badge: cmsData.notFoundPage?.badge || { en: "404", bn: "404" },
                      title: { en: e.target.value, bn: e.target.value },
                      subtitle: cmsData.notFoundPage?.subtitle || { en: "The page you are looking for might have been removed.", bn: "The page you are looking for might have been removed." },
                      primaryButtonText: cmsData.notFoundPage?.primaryButtonText || { en: "Back to Home", bn: "Back to Home" },
                      primaryButtonLink: cmsData.notFoundPage?.primaryButtonLink || "/",
                      secondaryButtonText: cmsData.notFoundPage?.secondaryButtonText || { en: "Explore Shop", bn: "Explore Shop" },
                      secondaryButtonLink: cmsData.notFoundPage?.secondaryButtonLink || "/shop",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle</label>
              <textarea
                rows={2}
                value={cmsData.notFoundPage?.subtitle?.en || "The item or URL you requested could not be located."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      badge: cmsData.notFoundPage?.badge || { en: "404", bn: "404" },
                      title: cmsData.notFoundPage?.title || { en: "Oops! Page Not Found", bn: "Oops! Page Not Found" },
                      subtitle: { en: e.target.value, bn: e.target.value },
                      primaryButtonText: cmsData.notFoundPage?.primaryButtonText || { en: "Back to Home", bn: "Back to Home" },
                      primaryButtonLink: cmsData.notFoundPage?.primaryButtonLink || "/",
                      secondaryButtonText: cmsData.notFoundPage?.secondaryButtonText || { en: "Explore Shop", bn: "Explore Shop" },
                      secondaryButtonLink: cmsData.notFoundPage?.secondaryButtonLink || "/shop",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Save Bar */}
      <div
        className={`sticky bottom-4 z-20 backdrop-blur-xs border rounded-xl p-3.5 shadow-lg flex items-center justify-between gap-3 transition-colors ${
          hasUnsavedChanges
            ? "bg-amber-50/95 border-amber-300"
            : "bg-white/95 border-gray-200"
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-medium">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              hasUnsavedChanges ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
            }`}
          />
          <span className={hasUnsavedChanges ? "text-amber-900" : "text-gray-600"}>
            {hasUnsavedChanges
              ? "You have unsaved changes — click Save All Pages to publish updates."
              : "All page edits are saved and live."}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSaveCms()}
          disabled={isSavingCms}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          <span>Save All Pages</span>
        </button>
      </div>
    </div>
  );
}
