
import { Beneficiary, BeneficiaryType, GovernmentScheme } from './types';

export const MOCK_BENEFICIARIES: Beneficiary[] = [
  {
    id: '1',
    name: 'Anjali Sharma',
    type: BeneficiaryType.MOTHER,
    age: 26,
    lastPeriodDate: '2023-10-15',
    birthDate: '1997-05-20',
    location: 'Rohini',
    schemes: ['PMMVY', 'JSY'],
    metrics: [
      { date: '2024-01-10', weight: 62, hemoglobin: 11.2 },
      { date: '2024-02-15', weight: 64, hemoglobin: 11.5 },
      { date: '2024-03-20', weight: 66, hemoglobin: 11.8 }
    ],
    immunizations: [
      { id: 'v1', vaccineName: 'TT1', dueDate: '2023-11-20', status: 'COMPLETED', administeredDate: '2023-11-22' },
      { id: 'v2', vaccineName: 'TT2', dueDate: '2023-12-25', status: 'COMPLETED', administeredDate: '2023-12-28' }
    ]
  },
  {
    id: '2',
    name: 'Aarav Kumar',
    type: BeneficiaryType.CHILD,
    age: 1,
    birthDate: '2023-01-15',
    location: 'Dwarka',
    schemes: ['MAA', 'JSSK'],
    metrics: [
      { date: '2023-01-15', weight: 3.2, height: 50 },
      { date: '2023-07-15', weight: 7.5, height: 68 },
      { date: '2024-01-15', weight: 10.1, height: 75 }
    ],
    immunizations: [
      { id: 'c1', vaccineName: 'BCG', dueDate: '2023-01-15', status: 'COMPLETED', administeredDate: '2023-01-15' },
      { id: 'c2', vaccineName: 'OPV-1', dueDate: '2023-02-26', status: 'COMPLETED', administeredDate: '2023-02-28' },
      { id: 'c3', vaccineName: 'DPT-1', dueDate: '2023-02-26', status: 'COMPLETED', administeredDate: '2023-02-28' },
      { id: 'c4', vaccineName: 'Measles-1', dueDate: '2023-10-15', status: 'COMPLETED', administeredDate: '2023-10-20' },
      { id: 'c5', vaccineName: 'DPT Booster', dueDate: '2024-07-15', status: 'PENDING' }
    ]
  }
];

export const GOVT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'PMMVY',
    name: 'PMMVY',
    description: 'Pradhan Mantri Matru Vandana Yojana',
    eligibility: 'First-time pregnant and lactating mothers',
    benefits: '₹5,000 in three installments for nutrition and health.'
  },
  {
    id: 'JSY',
    name: 'Janani Suraksha Yojana',
    description: 'Safe Motherhood Scheme',
    eligibility: 'All pregnant women for institutional delivery',
    benefits: 'Cash assistance to reduce maternal and neonatal mortality.'
  },
  {
    id: 'JSSK',
    name: 'Janani Shishu Suraksha Karyakram',
    description: 'Zero expense delivery and care',
    eligibility: 'All pregnant women and sick infants up to 1 year',
    benefits: 'Free drugs, diagnostics, diet, and transport.'
  }
];

export const KPI_DATA = {
  ancCoverage: [
    { name: '1st Visit', percentage: 92 },
    { name: '2nd Visit', percentage: 85 },
    { name: '3rd Visit', percentage: 78 },
    { name: '4th Visit', percentage: 65 }
  ],
  vaccinationRates: [
    { name: 'BCG', rate: 95 },
    { name: 'OPV', rate: 88 },
    { name: 'DPT', rate: 82 },
    { name: 'Measles', rate: 75 },
    { name: 'Hepatitis B', rate: 90 }
  ],
  nutritionalStatus: [
    { name: 'Normal', value: 65, fill: '#10b981' }, // emerald-500
    { name: 'Underweight', value: 20, fill: '#38bdf8' }, // sky-400
    { name: 'Severely Underweight', value: 15, fill: '#fb923c' } // orange-400
  ],
  regionalData: [
    { id: 'ROH', name: 'Rohini', count: 450, color: '#0d9488' }, // teal-600
    { id: 'DWA', name: 'Dwarka', count: 320, color: '#0ea5e9' }, // sky-500
    { id: 'KAR', name: 'Karol Bagh', count: 280, color: '#10b981' }, // emerald-500
    { id: 'SAK', name: 'Saket', count: 520, color: '#06b6d4' } // cyan-500
  ]
};
