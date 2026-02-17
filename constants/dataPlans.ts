/**
 * Data plans for VTU - planId, network, type, size, amount, validity.
 * Network must match Sell screen chips: MTN | Airtel | Glo | 9mobile
 */
export interface DataPlan {
  id: number;
  network: string;
  type: string;
  size: string;
  amount: number;
  validity: string;
  planName: string;
}

export const DATA_PLANS: DataPlan[] = [
  { id: 1, network: 'MTN', type: 'SME', size: '500MB', amount: 340, validity: '30days', planName: '500MB 30days' },
  { id: 2, network: 'MTN', type: 'SME', size: '1GB', amount: 439, validity: '30days', planName: '1GB 30days' },
  { id: 3, network: 'MTN', type: 'SME', size: '2GB', amount: 900, validity: 'Monthly', planName: '2GB Monthly' },
  { id: 4, network: 'MTN', type: 'SME', size: '3GB', amount: 1350, validity: '30days', planName: '3GB 30days' },
  { id: 5, network: 'MTN', type: 'SME', size: '5GB', amount: 2250, validity: '30days', planName: '5GB 30days' },
  { id: 19, network: 'MTN', type: 'COOPERATE GIFTING', size: '500MB', amount: 400, validity: '30days', planName: '500MB 30days' },
  { id: 20, network: 'MTN', type: 'COOPERATE GIFTING', size: '1GB', amount: 700, validity: '30days', planName: '1GB 30days' },
  { id: 21, network: 'MTN', type: 'COOPERATE GIFTING', size: '2GB', amount: 1660, validity: '30days', planName: '2GB 30days' },
  { id: 24, network: 'MTN', type: 'COOPERATE GIFTING', size: '10GB', amount: 8300, validity: '30days', planName: '10GB 30days' },
  { id: 7, network: 'Airtel', type: 'SME', size: '500MB', amount: 493, validity: '7days', planName: '500MB 7days' },
  { id: 8, network: 'Airtel', type: 'SME', size: '1GB', amount: 784, validity: '7days', planName: '1GB 7days' },
  { id: 9, network: 'Airtel', type: 'SME', size: '2GB', amount: 1500, validity: '30days', planName: '2GB 30days' },
  { id: 10, network: 'Airtel', type: 'SME', size: '4GB', amount: 2525, validity: '30days', planName: '4GB 30days' },
  { id: 26, network: 'Airtel', type: 'SME', size: '10GB', amount: 4000, validity: '30days', planName: '10GB 30days' },
  { id: 11, network: 'Glo', type: 'GIFTING', size: '1.5GB', amount: 460, validity: '30days', planName: '1.5GB 30days' },
  { id: 12, network: 'Glo', type: 'GIFTING', size: '2.9GB', amount: 940, validity: '30days', planName: '2.9GB 30days' },
  { id: 13, network: 'Glo', type: 'GIFTING', size: '4.1GB', amount: 1290, validity: '30days', planName: '4.1GB 30days' },
  { id: 14, network: 'Glo', type: 'GIFTING', size: '5.8GB', amount: 1850, validity: '30days', planName: '5.8GB 30days' },
  { id: 15, network: 'Glo', type: 'GIFTING', size: '10GB', amount: 3030, validity: '30days', planName: '10GB 30days' },
  { id: 29, network: 'Glo', type: 'COOPERATE GIFTING', size: '200MB', amount: 110, validity: '30days', planName: '200MB 30days' },
  { id: 30, network: 'Glo', type: 'COOPERATE GIFTING', size: '500MB', amount: 200, validity: '30days', planName: '500MB 30days' },
  { id: 31, network: 'Glo', type: 'COOPERATE GIFTING', size: '1GB', amount: 400, validity: '30days', planName: '1GB 30days' },
  { id: 25, network: '9mobile', type: 'SME', size: '1.1GB', amount: 400, validity: '30days', planName: '1.1GB 30days' },
  { id: 27, network: '9mobile', type: 'GIFTING', size: '1.5GB', amount: 880, validity: '30days', planName: '1.5GB 30days' },
  { id: 28, network: '9mobile', type: 'GIFTING', size: '500MB', amount: 450, validity: '30days', planName: '500MB 30days' },
];

export function getDataPlansByNetwork(network: string): DataPlan[] {
  return DATA_PLANS.filter((p) => p.network === network);
}
