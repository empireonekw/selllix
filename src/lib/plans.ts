/** Plans shown on /pricing. Edit prices and limits here only. */
export interface Plan { id: 'free' | 'pro' | 'business'; name: string; price: number; period: string; searches: number; features: string[]; cta: string; highlight?: boolean }

export const PLANS: Plan[] = [
  {
    id: 'free', name: 'Free', price: 0, period: 'forever', searches: 10, cta: 'Start free',
    features: ['10 research searches a day', 'Keyword research', 'Category finder', 'Title builder'],
  },
  {
    id: 'pro', name: 'Pro', price: 19, period: 'month', searches: 200, cta: 'Choose Pro', highlight: true,
    features: ['200 research searches a day', 'Everything in Free', 'Product research', 'Item specifics finder', 'Connect your eBay account', 'Saved searches'],
  },
  {
    id: 'business', name: 'Business', price: 49, period: 'month', searches: 1000, cta: 'Choose Business',
    features: ['1,000 research searches a day', 'Everything in Pro', 'Up to 3 eBay accounts', 'Priority support'],
  },
]

export const planFor = (id: string | undefined) => PLANS.find(p => p.id === id) ?? PLANS[0]
