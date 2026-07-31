"use client";

import { useMemo, useState } from 'react';
import InstitutePlanSection from './InstitutePlanSection';
import SubscriptionDatesSection from './SubscriptionDatesSection';
import PricingPaymentSection from './PricingPaymentSection';
import BillingNotificationSection from './BillingNotificationSection';
import AdditionalInformationSection from './AdditionalInformationSection';

export default function SubscriptionForm() {
  const [institute, setInstitute] = useState('');
  const [plan, setPlan] = useState('');
  const [planVariant, setPlanVariant] = useState('');
  const [billingCycle, setBillingCycle] = useState('');
  const [startDate, setStartDate] = useState('2025-05-22');
  const [nextBillingDate, setNextBillingDate] = useState('2025-06-22');
  const [endDate, setEndDate] = useState('2026-05-22');
  const [autoRenew, setAutoRenew] = useState(true);
  const [amount, setAmount] = useState('25000');
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [sendInvoiceEmail, setSendInvoiceEmail] = useState(true);
  const [paymentReminder, setPaymentReminder] = useState('3 Days Before');
  const [subscriptionStatus, setSubscriptionStatus] = useState('Active');
  const [purchaseOrder, setPurchaseOrder] = useState('');
  const [referenceSource, setReferenceSource] = useState('Direct');
  const [assignedTo, setAssignedTo] = useState('Super Admin • Super Admin');
  const [tags, setTags] = useState<string[]>(['Renewal']);

  const totalAmount = useMemo(() => {
    const amountValue = parseFloat(amount) || 0;
    const discountValue = parseFloat(discount) || 0;
    const taxValue = parseFloat(tax) || 0;
    const result = amountValue - discountValue + taxValue;
    return `₹ ${result.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }, [amount, discount, tax]);

  return (
    <div className="space-y-6">
      <InstitutePlanSection
        institute={institute}
        plan={plan}
        planVariant={planVariant}
        billingCycle={billingCycle}
        onInstituteChange={setInstitute}
        onPlanChange={setPlan}
        onPlanVariantChange={setPlanVariant}
        onBillingCycleChange={setBillingCycle}
      />
      <SubscriptionDatesSection
        startDate={startDate}
        nextBillingDate={nextBillingDate}
        endDate={endDate}
        autoRenew={autoRenew}
        onStartDateChange={setStartDate}
        onNextBillingDateChange={setNextBillingDate}
        onEndDateChange={setEndDate}
        onAutoRenewChange={setAutoRenew}
      />
      <PricingPaymentSection
        amount={amount}
        discount={discount}
        tax={tax}
        totalAmount={totalAmount}
        paymentMethod={paymentMethod}
        paymentReference={paymentReference}
        notes={notes}
        onAmountChange={setAmount}
        onDiscountChange={setDiscount}
        onTaxChange={setTax}
        onPaymentMethodChange={setPaymentMethod}
        onPaymentReferenceChange={setPaymentReference}
        onNotesChange={setNotes}
      />
      <BillingNotificationSection
        billingEmail={billingEmail}
        sendInvoiceEmail={sendInvoiceEmail}
        paymentReminder={paymentReminder}
        subscriptionStatus={subscriptionStatus}
        onBillingEmailChange={setBillingEmail}
        onSendInvoiceEmailChange={setSendInvoiceEmail}
        onPaymentReminderChange={setPaymentReminder}
        onSubscriptionStatusChange={setSubscriptionStatus}
      />
      <AdditionalInformationSection
        purchaseOrder={purchaseOrder}
        referenceSource={referenceSource}
        assignedTo={assignedTo}
        tags={tags}
        onPurchaseOrderChange={setPurchaseOrder}
        onReferenceSourceChange={setReferenceSource}
        onAssignedToChange={setAssignedTo}
        onTagsChange={setTags}
      />
    </div>
  );
}
