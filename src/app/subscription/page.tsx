'use client';

import { useState } from 'react';
import { Crown, Check, X, Lock, Star, Zap, Trophy, Shield, CreditCard, Smartphone, Wallet, Building2, type LucideIcon } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function SubscriptionPage() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const price = billingCycle === 'monthly' ? 199 : Math.round((1990 / 12));
  const yearlyTotal = 1990;

  const pricingFeatures = [
    { label: t('subscription.cmpMarketplaceChart'), free: t('subscription.cmpMarketplaceFree'), premium: t('subscription.cmpMarketplacePrem') },
    { label: t('subscription.cmpPriceAlerts'), free: t('subscription.cmpPriceAlertsFree'), premium: t('subscription.cmpPriceAlertsPrem') },
    { label: t('subscription.cmpTournamentSlot'), free: t('subscription.cmpTournamentSlotFree'), premium: t('subscription.cmpTournamentSlotPrem') },
    { label: t('subscription.cmpQuests'), free: t('subscription.cmpQuestsFree'), premium: t('subscription.cmpQuestsPrem') },
    { label: t('subscription.cmpPredictions'), free: false as const, premium: t('subscription.cmpPredictionsPrem') },
    { label: t('subscription.cmpStreamer'), free: t('subscription.cmpStreamerFree'), premium: t('subscription.cmpStreamerPrem') },
    { label: t('subscription.cmpProfile'), free: t('subscription.cmpProfileFree'), premium: t('subscription.cmpProfilePrem') },
    { label: t('subscription.cmpAds'), free: t('subscription.cmpAdsFree'), premium: t('subscription.cmpAdsPrem') },
    { label: t('subscription.cmpSupport'), free: t('subscription.cmpSupportFree'), premium: t('subscription.cmpSupportPrem') },
  ];

  const faqItems = [
    { question: t('subscription.faqQ1'), answer: t('subscription.faqA1') },
    { question: t('subscription.faqQ2'), answer: t('subscription.faqA2') },
    { question: t('subscription.faqQ3'), answer: t('subscription.faqA3') },
    { question: t('subscription.faqQ4'), answer: t('subscription.faqA4') },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-900/40 via-gray-900 to-amber-900/20 py-16 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.15),transparent_60%)]" />
        <div className="relative max-w-4xl mx-auto text-center space-y-4">
          <div className="flex justify-center">
            <Crown className="w-16 h-16 text-amber-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black gradient-text">{t('subscription.heroTitle')}</h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            {t('subscription.heroDesc')}
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <span className={`text-sm font-semibold ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-500'}`}>{t('subscription.monthly')}</span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative w-12 h-6 rounded-full transition-all ${billingCycle === 'yearly' ? 'bg-violet-600' : 'bg-gray-700'}`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${billingCycle === 'yearly' ? 'left-7' : 'left-1'}`}
              />
            </button>
            <span className={`text-sm font-semibold ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-500'}`}>
              {t('subscription.yearly')}
              <span className="ml-1 text-xs text-green-400">{t('subscription.save23')}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12">

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 -mt-8">

          {/* Free Tier */}
          <Reveal className="card space-y-6">
            <div>
              <div className="text-sm text-gray-400 font-semibold uppercase tracking-wider mb-1">{t('subscription.freeTier')}</div>
              <div className="text-4xl font-black">฿0</div>
              <div className="text-gray-500 text-sm">{t('subscription.forever')}</div>
            </div>
            <ul className="space-y-3">
              {[
                t('subscription.freeFeat1'),
                t('subscription.freeFeat2'),
                t('subscription.freeFeat3'),
                t('subscription.freeFeat4'),
                t('subscription.freeFeat5'),
                t('subscription.freeFeat6'),
                t('subscription.freeFeat7'),
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-gray-300">
                  <Check className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  {feat}
                </li>
              ))}
              {[
                t('subscription.freeLocked1'),
                t('subscription.freeLocked2'),
                t('subscription.freeLocked3'),
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-gray-600">
                  <X className="w-4 h-4 text-gray-700 flex-shrink-0" />
                  {feat}
                </li>
              ))}
            </ul>
            <button className="btn-secondary w-full" disabled>
              {t('subscription.currentPlan')}
            </button>
          </Reveal>

          {/* Premium Tier */}
          <Reveal delay={100} className="card border-2 border-amber-500/60 bg-gradient-to-b from-amber-900/10 to-gray-900 relative space-y-6">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="badge-premium px-4 py-1 text-sm flex items-center gap-1"><Star className="w-3.5 h-3.5" /> {t('subscription.mostPopular')}</span>
            </div>
            <div>
              <div className="text-sm text-amber-400 font-semibold uppercase tracking-wider mb-1">Premium</div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-black text-amber-400">
                  ฿{billingCycle === 'yearly' ? price : 199}
                </span>
                <span className="text-gray-400 text-sm mb-1">{t('subscription.perMonth')}</span>
              </div>
              {billingCycle === 'yearly' && (
                <div className="text-xs text-green-400">{t('subscription.billedYearly', { n: yearlyTotal.toLocaleString() })}</div>
              )}
              {billingCycle === 'monthly' && (
                <div className="text-gray-500 text-xs">{t('subscription.billedMonthly')}</div>
              )}
            </div>
            <ul className="space-y-3">
              {[
                { icon: <Zap className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat1') },
                { icon: <Star className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat2') },
                { icon: <Trophy className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat3') },
                { icon: <Zap className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat4') },
                { icon: <Crown className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat5') },
                { icon: <Star className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat6') },
                { icon: <Shield className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat7') },
                { icon: <Check className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat8') },
                { icon: <Check className="w-4 h-4 text-amber-400" />, text: t('subscription.premFeat9') },
              ].map((feat) => (
                <li key={feat.text} className="flex items-center gap-2 text-sm text-gray-200">
                  {feat.icon}
                  {feat.text}
                </li>
              ))}
            </ul>
            <button className="btn-primary w-full text-base py-3 flex items-center justify-center gap-2 font-bold">
              <Crown className="w-5 h-5" />
              {t('subscription.upgradeNow')}
            </button>
          </Reveal>
        </div>

        {/* Feature Comparison Table */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">{t('subscription.compareFeatures')}</h2>
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-800/50">
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold w-1/2">{t('subscription.featureCol')}</th>
                    <th className="text-center py-3 px-4 text-gray-300 font-semibold w-1/4">Free</th>
                    <th className="text-center py-3 px-4 text-amber-400 font-bold w-1/4">Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {pricingFeatures.map((feat, i) => (
                    <tr key={feat.label} className={`border-b border-gray-800/50 ${i % 2 === 0 ? 'bg-gray-800/10' : ''}`}>
                      <td className="py-3 px-4 text-gray-300">{feat.label}</td>
                      <td className="py-3 px-4 text-center">
                        {typeof feat.free === 'boolean' ? (
                          feat.free ? (
                            <Check className="w-4 h-4 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-gray-600 mx-auto" />
                          )
                        ) : (
                          <span className="text-gray-400 text-xs">{feat.free}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {typeof feat.premium === 'boolean' ? (
                          feat.premium ? (
                            <Check className="w-4 h-4 text-amber-400 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-gray-600 mx-auto" />
                          )
                        ) : (
                          <span className="text-amber-300 text-xs font-semibold">{feat.premium}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="card space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Shield className="text-green-400 w-5 h-5" />
            {t('subscription.paymentMethods')}
          </h2>
          <div className="flex flex-wrap gap-3">
            {([
              { icon: CreditCard, name: 'Visa / Mastercard' },
              { icon: Smartphone, name: 'PromptPay' },
              { icon: Wallet, name: 'TrueMoney Wallet' },
              { icon: Building2, name: 'Internet Banking' },
            ] as { icon: LucideIcon; name: string }[]).map((method) => (
              <div
                key={method.name}
                className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
              >
                <method.icon className="w-5 h-5 text-gray-300" />
                <span className="text-sm text-gray-300">{method.name}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            {t('subscription.sslNotice')}
          </p>
        </div>

        {/* FAQ */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">{t('subscription.faqTitle')}</h2>
          <div className="space-y-2">
            {faqItems.map((faq, i) => (
              <Reveal key={i} delay={i * 50} className="card">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between text-left gap-4"
                >
                  <span className="font-semibold text-sm">{faq.question}</span>
                  <span className={`text-violet-400 text-lg font-bold flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {openFaq === i && (
                  <div className="mt-3 pt-3 border-t border-gray-800 text-sm text-gray-400 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center space-y-4 py-8">
          <h3 className="text-2xl font-bold">{t('subscription.finalCtaTitle')}</h3>
          <p className="text-gray-400">{t('subscription.finalCtaDesc')}</p>
          <button className="btn-primary px-12 py-3 text-lg flex items-center gap-2 mx-auto">
            <Crown className="w-5 h-5" />
            {t('subscription.finalCtaBtn')}
          </button>
          <p className="text-xs text-gray-600">{t('subscription.finalCtaNote')}</p>
        </div>

      </div>
    </div>
  );
}
