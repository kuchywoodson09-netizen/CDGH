import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { submitApplication, submitPledge } from '../lib/api';
import type { DonationPledge, OrgSettings, ProgramItem } from '../types';

export type InvolvementTab = 'partnership' | 'volunteer' | 'support';

interface PartnershipAndInvolvementProps {
  settings: OrgSettings;
  programs: ProgramItem[];
  requestedTab?: InvolvementTab;
  preselectedProgramTitle?: string;
  onOpenSafeguarding: () => void;
}

export function PartnershipAndInvolvementSection({
  settings,
  programs,
  requestedTab = 'partnership',
  preselectedProgramTitle = '',
  onOpenSafeguarding,
}: PartnershipAndInvolvementProps) {
  const [activeTab, setActiveTab] = useState<InvolvementTab>(requestedTab);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmationRef, setConfirmationRef] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Shared / Application fields
  const [applicantName, setApplicantName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [programInterest, setProgramInterest] = useState(preselectedProgramTitle || 'General Organizational Mandate');
  const [availabilityOrScope, setAvailabilityOrScope] = useState('NGO Implementing Partnership');
  const [message, setMessage] = useState('');

  // Donation Pledge fields (active only when donationsEnabled is true)
  const [currency, setCurrency] = useState<'USD' | 'KES'>('USD');
  const [amount, setAmount] = useState<string>('100');
  const [frequency, setFrequency] = useState<'one_time' | 'monthly'>('one_time');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'bank_transfer' | 'external_link'>('bank_transfer');
  const [transactionRef, setTransactionRef] = useState('');
  const [pledgeReceipt, setPledgeReceipt] = useState<DonationPledge | null>(null);

  useEffect(() => {
    setActiveTab(requestedTab);
    if (requestedTab === 'volunteer') {
      setAvailabilityOrScope('Remote Digital / Technical Mentorship');
    } else if (requestedTab === 'partnership') {
      setAvailabilityOrScope('NGO Implementing Partnership');
    } else {
      setAvailabilityOrScope('Program Sponsorship / Institutional Support');
    }
  }, [requestedTab]);

  useEffect(() => {
    if (preselectedProgramTitle) {
      setProgramInterest(preselectedProgramTitle);
    }
  }, [preselectedProgramTitle]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const resetForm = () => {
    setApplicantName('');
    setOrganizationName('');
    setEmail('');
    setPhone('');
    setCountry('');
    setMessage('');
    setTransactionRef('');
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setConfirmationRef('');
    setSubmitting(true);

    try {
      const type =
        activeTab === 'partnership'
          ? 'partnership'
          : activeTab === 'volunteer'
            ? 'volunteer'
            : 'sponsorship';

      const result = await submitApplication({
        type,
        applicantName,
        organizationName,
        email,
        phone,
        country,
        programInterest,
        availabilityOrScope,
        message,
      });

      setConfirmationRef(result.referenceCode);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePledgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setPledgeReceipt(null);
    setSubmitting(true);

    try {
      const matchedProg = programs.find((p) => p.title === programInterest);
      const result = await submitPledge({
        donorName: applicantName,
        donorEmail: email,
        country,
        currency,
        amount: Number(amount),
        frequency,
        programId: matchedProg?.id || '',
        programTitle: programInterest,
        paymentMethod,
        transactionRef,
      });
      setPledgeReceipt(result);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not record pledge. Please verify your entries.');
    } finally {
      setSubmitting(false);
    }
  };

  const presetAmounts = currency === 'USD' ? ['50', '100', '250', '500'] : ['2500', '5000', '10000', '25000'];

  return (
    <section id="get-involved" className="bg-white border-b border-slate-200 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Flagship Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-orange-700">
            05. Partnership &amp; Institutional Credibility Hub
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            Partner with a grounded local implementer in Kakuma
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Designed for international NGOs, foundations, digital education supporters, volunteers,
            and donors conducting due diligence before establishing a formal collaboration with CDGH.
          </p>
        </div>

        {/* 5-Point Institutional Due-Diligence Matrix */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 border border-slate-200 rounded-xl p-6 bg-slate-50">
          <div className="lg:pr-4 lg:border-r border-slate-200">
            <p className="font-mono text-xs text-blue-900 font-medium">01. What We Do</p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Deliver 8 community programs spanning OVC education, classroom construction, digital
              skills, livelihoods, women &amp; youth empowerment, disability inclusion, and child
              protection.
            </p>
          </div>
          <div className="lg:px-4 lg:border-r border-slate-200">
            <p className="font-mono text-xs text-blue-900 font-medium">02. Where We Operate</p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              On-the-ground presence in Kakuma Refugee Camp and neighboring Turkana West host
              communities, northern Kenya.
            </p>
          </div>
          <div className="lg:px-4 lg:border-r border-slate-200">
            <p className="font-mono text-xs text-blue-900 font-medium">03. Who Leads CDGH</p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Founded and led by Bisimwa Sadiki Prosper (CEO), operating transparently alongside
              Disability Inclusion Community (DICB) while registration completes.
            </p>
          </div>
          <div className="lg:px-4 lg:border-r border-slate-200">
            <p className="font-mono text-xs text-blue-900 font-medium">04. Supporting Evidence</p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Verified-only reporting metrics, safeguarding-consented field media, and published
              governance briefs without inflated numbers.
            </p>
          </div>
          <div className="lg:pl-4">
            <p className="font-mono text-xs text-blue-900 font-medium">05. How to Engage</p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Submit an institutional partnership inquiry, volunteer application, or program
              sponsorship commitment directly below with instant tracking ID.
            </p>
          </div>
        </div>

        {/* Action Portal */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Guidance Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Who Collaborates With CDGH
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="pb-3 border-b border-slate-100">
                  <strong className="text-slate-900 block">International NGOs</strong>
                  Seeking a trusted community-based implementing partner with local language and
                  refugee-host reach in Turkana West.
                </li>
                <li className="pb-3 border-b border-slate-100">
                  <strong className="text-slate-900 block">Foundations &amp; Grantmakers</strong>
                  Supporting classroom infrastructure, orphaned and vulnerable children, women&apos;s
                  cooperatives, and disability inclusion.
                </li>
                <li className="pb-3 border-b border-slate-100">
                  <strong className="text-slate-900 block">Digital Education Institutions</strong>
                  Providing refurbished laptops, digital curricula, or remote mentorship for Kakuma
                  youth.
                </li>
                <li>
                  <strong className="text-slate-900 block">Individual Volunteers &amp; Donors</strong>
                  Contributing specialized skills, fundraising support, or verified program
                  sponsorships.
                </li>
              </ul>

              <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-blue-900 shrink-0" aria-hidden="true" />
                  <span>Child Protection &amp; Safeguarding Bound</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenSafeguarding}
                  className="text-xs font-semibold text-blue-900 hover:underline cursor-pointer shrink-0"
                >
                  Review Policy
                </button>
              </div>
            </div>
          </div>

          {/* Right Interactive Forms Column */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('partnership');
                  setErrorMsg('');
                  setConfirmationRef('');
                  setPledgeReceipt(null);
                  setAvailabilityOrScope('NGO Implementing Partnership');
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'partnership'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Become a Partner
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('volunteer');
                  setErrorMsg('');
                  setConfirmationRef('');
                  setPledgeReceipt(null);
                  setAvailabilityOrScope('Remote Digital / Technical Mentorship');
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'volunteer'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Apply to Volunteer
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('support');
                  setErrorMsg('');
                  setConfirmationRef('');
                  setPledgeReceipt(null);
                  setAvailabilityOrScope('Program Sponsorship / Institutional Support');
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'support'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Support &amp; Donate
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            {confirmationRef && (
              <div className="mt-5 p-5 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm font-semibold text-blue-950">
                  Submission recorded and forwarded to CDGH leadership
                </p>
                <p className="mt-1 text-xs text-blue-900">
                  Keep your tracking reference for follow-up correspondence:
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <code className="font-mono text-sm font-semibold text-blue-900 bg-white px-3 py-1.5 rounded border border-blue-200">
                    {confirmationRef}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('ref', confirmationRef)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                  >
                    {copiedKey === 'ref' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'ref' ? 'Copied' : 'Copy ID'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Support / Donation Gate Notice when donationsEnabled is false */}
            {activeTab === 'support' && !settings.donationsEnabled && (
              <div className="mt-6 p-4 rounded-lg bg-orange-50 border border-orange-200">
                <p className="text-xs font-semibold text-orange-900">
                  Financial Arrangement Governance Notice
                </p>
                <p className="mt-1 text-xs text-orange-800 leading-relaxed">
                  {settings.donationNotice}
                </p>
              </div>
            )}

            {/* Active Pledge Form ONLY when donationsEnabled is true */}
            {activeTab === 'support' && settings.donationsEnabled ? (
              <div className="mt-6">
                {pledgeReceipt ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <p className="text-xs font-medium text-blue-900">Donation Pledge Receipt</p>
                        <h4 className="font-display text-lg font-semibold text-slate-900">
                          Reference: <span className="font-mono">{pledgeReceipt.referenceCode}</span>
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-orange-700 font-medium">
                        Status: Pending Verification
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">Donor</span>
                        <span className="font-medium text-slate-900">{pledgeReceipt.donorName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Amount</span>
                        <span className="font-mono font-semibold text-slate-900">
                          {pledgeReceipt.currency} {pledgeReceipt.amount.toLocaleString()} ({pledgeReceipt.frequency === 'monthly' ? 'Monthly' : 'One-Time'})
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-500 block">Program Allocation</span>
                        <span className="font-medium text-slate-900">{pledgeReceipt.programTitle}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPledgeReceipt(null)}
                      className="text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                    >
                      Record Another Contribution
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePledgeSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                          Currency &amp; Frequency
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCurrency('USD');
                              setAmount('100');
                            }}
                            className={`flex-1 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                              currency === 'USD'
                                ? 'bg-blue-900 text-white border-blue-900'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            USD ($)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCurrency('KES');
                              setAmount('5000');
                            }}
                            className={`flex-1 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                              currency === 'KES'
                                ? 'bg-blue-900 text-white border-blue-900'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            KES (KSh)
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                          Contribution Cadence
                        </label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value as 'one_time' | 'monthly')}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="one_time">One-Time Contribution</option>
                          <option value="monthly">Monthly Support Pledge</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Select Amount ({currency})
                      </label>
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        {presetAmounts.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setAmount(preset)}
                            className={`py-2 font-mono text-xs font-medium rounded-lg border cursor-pointer ${
                              amount === preset
                                ? 'bg-blue-50 border-blue-900 text-blue-900'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {currency} {Number(preset).toLocaleString()}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="1"
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        placeholder="Enter custom amount"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Program Designation
                      </label>
                      <select
                        value={programInterest}
                        onChange={(e) => setProgramInterest(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="General Community Fund">General Community Fund</option>
                        {programs.map((p) => (
                          <option key={p.id} value={p.title}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Approved Transfer Details */}
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3 text-xs">
                      <p className="font-semibold text-slate-900">
                        Verified Transfer Channels
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 bg-white border border-slate-200 rounded-lg">
                          <p className="font-semibold text-blue-900">M-Pesa (Kenya / Local)</p>
                          <p className="mt-1 text-slate-600">
                            Paybill: <span className="font-mono text-slate-900">{settings.mpesaPaybill}</span>
                          </p>
                          <p className="text-slate-600">
                            Account: <span className="font-mono text-slate-900">{settings.mpesaAccount}</span>
                          </p>
                        </div>
                        <div className="p-3 bg-white border border-slate-200 rounded-lg">
                          <p className="font-semibold text-blue-900">Bank / International Wire</p>
                          <p className="mt-1 text-slate-600">{settings.bankName}</p>
                          <p className="text-slate-600">
                            Acc: <span className="font-mono text-slate-900">{settings.bankAccountNumber}</span>
                          </p>
                          <p className="text-slate-600">
                            SWIFT: <span className="font-mono text-slate-900">{settings.bankSwift}</span>
                          </p>
                        </div>
                      </div>
                      {settings.externalDonationUrl && (
                        <a
                          href={settings.externalDonationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-orange-700 hover:underline"
                        >
                          <span>Proceed to Official External Giving Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Payment Channel Used
                        </label>
                        <select
                          value={paymentMethod}
                          onChange={(e) =>
                            setPaymentMethod(e.target.value as 'mpesa' | 'bank_transfer' | 'external_link')
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="bank_transfer">Bank Transfer / Wire</option>
                          <option value="mpesa">M-Pesa Mobile Money</option>
                          {settings.externalDonationUrl && (
                            <option value="external_link">External Donation Link</option>
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          M-Pesa / Wire Reference (Optional)
                        </label>
                        <input
                          type="text"
                          value={transactionRef}
                          onChange={(e) => setTransactionRef(e.target.value)}
                          placeholder="e.g., M-Pesa confirmation code"
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 px-5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Recording Pledge...' : 'Submit Donation Pledge & Generate Receipt'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* Partner / Volunteer / Sponsorship Inquiry Form */
              <form onSubmit={handleApplicationSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organization.org"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {activeTab === 'partnership'
                        ? 'Organization / Institution *'
                        : 'Affiliation / Background'}
                    </label>
                    <input
                      type="text"
                      required={activeTab === 'partnership'}
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder={
                        activeTab === 'partnership'
                          ? 'NGO, Foundation, or Institution'
                          : 'University, employer, or independent'
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Country &amp; Phone / WhatsApp
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Country"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Program Area of Interest
                    </label>
                    <select
                      value={programInterest}
                      onChange={(e) => setProgramInterest(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="General Organizational Mandate">
                        General Organizational Mandate
                      </option>
                      {programs.map((p) => (
                        <option key={p.id} value={p.title}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {activeTab === 'volunteer'
                        ? 'Engagement Mode'
                        : activeTab === 'partnership'
                          ? 'Collaboration Model'
                          : 'Support Scope'}
                    </label>
                    <select
                      value={availabilityOrScope}
                      onChange={(e) => setAvailabilityOrScope(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {activeTab === 'volunteer' ? (
                        <>
                          <option value="Remote Digital / Technical Mentorship">
                            Remote Digital / Technical Mentorship
                          </option>
                          <option value="On-Site Volunteering in Kakuma">
                            On-Site Volunteering in Kakuma
                          </option>
                          <option value="Curriculum / Fundraising Support">
                            Curriculum / Fundraising Support
                          </option>
                        </>
                      ) : activeTab === 'partnership' ? (
                        <>
                          <option value="NGO Implementing Partnership">
                            NGO Implementing Partnership
                          </option>
                          <option value="Foundation / Institutional Grant">
                            Foundation / Institutional Grant
                          </option>
                          <option value="Digital Education Equipment & Curriculum">
                            Digital Education Equipment &amp; Curriculum
                          </option>
                          <option value="Classroom Construction Co-Funding">
                            Classroom Construction Co-Funding
                          </option>
                        </>
                      ) : (
                        <>
                          <option value="Program Sponsorship / Institutional Support">
                            Program Sponsorship / Institutional Support
                          </option>
                          <option value="In-Kind Laptops & Learning Materials">
                            In-Kind Laptops &amp; Learning Materials
                          </option>
                          <option value="Request Formal Financial Documentation">
                            Request Formal Financial Documentation
                          </option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {activeTab === 'partnership'
                      ? 'Partnership Objectives & Due-Diligence Questions *'
                      : activeTab === 'volunteer'
                        ? 'Relevant Skills, Experience & Availability *'
                        : 'How Would You Like to Support CDGH? *'}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your goals, timeline, and any specific questions for CDGH leadership..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Submitting...'
                    : activeTab === 'partnership'
                      ? 'Submit Partnership Inquiry'
                      : activeTab === 'volunteer'
                        ? 'Submit Volunteer Application'
                        : 'Submit Support & Sponsorship Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
