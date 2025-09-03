import { 
  User, 
  Request, 
  Submission, 
  Transaction, 
  WithdrawalRequest 
} from '../types';
import { 
  USER_ROLES, 
  INITIAL_CREDIBILITY_SCORE,
  GHANA_REGIONS,
  PROPERTY_TYPES,
  REQUEST_STATUS,
  SUBMISSION_STATUS,
  TRANSACTION_TYPES,
  WITHDRAWAL_STATUS,
  KYC_STATUS
} from '../constants';
import { generateId } from '../utils';

// Global storage for demo data
export const demoData = {
  users: [] as User[],
  requests: [] as Request[],
  submissions: [] as Submission[],
  transactions: [] as Transaction[],
  withdrawals: [] as WithdrawalRequest[],
};

export const createDummyUsers = (): User[] => {
  const users: User[] = [
    // Demo users for quick login
    {
      id: 'client_demo',
      email: 'client@demo.com',
      name: 'John Client',
      phone: '+233241234567',
      role: USER_ROLES.CLIENT,
      credibilityScore: 75,
      ownedCredits: 100,
      earnedCredits: 50,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-01-15T08:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      isOnline: true,
    },
    {
      id: 'admin_demo',
      email: 'admin@demo.com',
      name: 'Jane Admin',
      phone: '+233241234568',
      role: USER_ROLES.SUPER_ADMIN,
      credibilityScore: 100,
      ownedCredits: 500,
      earnedCredits: 200,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-01-01T08:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
      isOnline: true,
    },
    {
      id: 'kyc_demo',
      email: 'kyc@demo.com',
      name: 'Bob KYC Admin',
      phone: '+233241234569',
      role: USER_ROLES.KYC_ADMIN,
      credibilityScore: 95,
      ownedCredits: 200,
      earnedCredits: 150,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-01-01T08:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
      isOnline: false,
    },
    // Additional demo users
    {
      id: generateId(),
      email: 'alice@example.com',
      name: 'Alice Johnson',
      phone: '+233241234570',
      role: USER_ROLES.CLIENT,
      credibilityScore: 85,
      ownedCredits: 75,
      earnedCredits: 120,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-02-01T10:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
      isOnline: true,
    },
    {
      id: generateId(),
      email: 'michael@example.com',
      name: 'Michael Brown',
      phone: '+233241234571',
      role: USER_ROLES.CLIENT,
      credibilityScore: 65,
      ownedCredits: 150,
      earnedCredits: 30,
      kycStatus: KYC_STATUS.PENDING,
      joinDate: '2024-02-15T14:30:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
      isOnline: false,
    },
    {
      id: generateId(),
      email: 'sarah@example.com',
      name: 'Sarah Wilson',
      phone: '+233241234572',
      role: USER_ROLES.CLIENT,
      credibilityScore: 92,
      ownedCredits: 200,
      earnedCredits: 250,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-01-20T09:15:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
      isOnline: true,
    },
    {
      id: generateId(),
      email: 'david@example.com',
      name: 'David Martinez',
      phone: '+233241234573',
      role: USER_ROLES.CLIENT,
      credibilityScore: 45,
      ownedCredits: 25,
      earnedCredits: 10,
      kycStatus: KYC_STATUS.REJECTED,
      joinDate: '2024-03-01T16:45:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
      isOnline: false,
    },
    {
      id: generateId(),
      email: 'emma@example.com',
      name: 'Emma Thompson',
      phone: '+233241234574',
      role: USER_ROLES.CLIENT,
      credibilityScore: 78,
      ownedCredits: 300,
      earnedCredits: 85,
      kycStatus: KYC_STATUS.VERIFIED,
      joinDate: '2024-01-30T11:20:00Z',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
      isOnline: true,
    },
  ];

  demoData.users = users;
  return users;
};

export const createDummyRequests = (): Request[] => {
  const users = demoData.users;
  if (users.length === 0) createDummyUsers();

  const requests: Request[] = [
    {
      id: generateId(),
      userId: users[0].id, // John Client
      title: '2 Bedroom Apartment in East Legon',
      description: 'Looking for a modern 2-bedroom apartment in East Legon area. Preferably with parking space, good security, and close to shopping centers. Should have reliable water and electricity supply.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Near A&C Mall, close to main road access'
      },
      budget: {
        min: 2000,
        max: 3500
      },
      propertyType: '2 Bedroom',
      reward: 25,
      hasReward: true,
      status: REQUEST_STATUS.OPEN,
      createdAt: '2024-03-01T08:00:00Z',
      expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days from now
      submissionCount: 8,
      acceptedSubmissionCount: 3,
      isRewardDistributed: false,
      user: users[0],
    },
    {
      id: generateId(),
      userId: users[3].id, // Alice Johnson
      title: 'Single Room Self-Contained in Tema',
      description: 'Need a clean single room self-contained in Tema. Should have private bathroom and kitchenette. Good for a single professional.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Close to the harbor, good transport links'
      },
      budget: {
        min: 800,
        max: 1200
      },
      propertyType: 'Single Room',
      reward: 15,
      hasReward: true,
      status: REQUEST_STATUS.OPEN,
      createdAt: '2024-02-28T14:30:00Z',
      expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
      submissionCount: 12,
      acceptedSubmissionCount: 5,
      isRewardDistributed: false,
      user: users[3],
    },
    {
      id: generateId(),
      userId: users[5].id, // Sarah Wilson
      title: '3 Bedroom House in Kumasi',
      description: 'Family looking for a 3-bedroom house in a quiet neighborhood in Kumasi. Must have a compound for children to play and parking for 2 cars.',
      location: {
        region: 'Ashanti',
        city: 'Kumasi',
        area: 'Ahodwo',
        description: 'Residential area, close to schools'
      },
      budget: {
        min: 3000,
        max: 5000
      },
      propertyType: '3 Bedroom',
      reward: 50,
      hasReward: true,
      status: REQUEST_STATUS.OPEN,
      createdAt: '2024-02-25T10:15:00Z',
      expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
      submissionCount: 6,
      acceptedSubmissionCount: 2,
      isRewardDistributed: false,
      user: users[5],
    },
    {
      id: generateId(),
      userId: users[4].id, // Michael Brown
      title: 'Chamber & Hall in Kasoa',
      description: 'Looking for chamber and hall accommodation in Kasoa. Budget-friendly option for a young couple.',
      location: {
        region: 'Greater Accra',
        city: 'Kasoa',
        area: 'New Kasoa',
        description: 'Close to trotro station'
      },
      budget: {
        min: 600,
        max: 1000
      },
      propertyType: 'Chamber & Hall',
      hasReward: false,
      status: REQUEST_STATUS.OPEN,
      createdAt: '2024-02-20T16:45:00Z',
      expiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days from now
      submissionCount: 4,
      acceptedSubmissionCount: 1,
      isRewardDistributed: false,
      user: users[4],
    },
    {
      id: generateId(),
      userId: users[7].id, // Emma Thompson
      title: 'Studio Apartment in Airport Residential',
      description: 'Professional seeking a modern studio apartment in Airport Residential area. Should be furnished or semi-furnished.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'Airport Residential',
        description: 'Close to Kotoka International Airport'
      },
      budget: {
        min: 1500,
        max: 2500
      },
      propertyType: 'Studio',
      reward: 30,
      hasReward: true,
      status: REQUEST_STATUS.EXPIRED,
      createdAt: '2024-01-15T12:00:00Z',
      expiryDate: '2024-02-15T12:00:00Z',
      submissionCount: 10,
      acceptedSubmissionCount: 4,
      isRewardDistributed: true,
      user: users[7],
    },
    {
      id: generateId(),
      userId: users[6].id, // David Martinez
      title: 'Shared Room for Student',
      description: 'University student looking for a shared room near University of Ghana campus. Budget is very tight.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'Legon',
        description: 'Walking distance to UG campus'
      },
      budget: {
        min: 200,
        max: 400
      },
      propertyType: 'Shared Room',
      hasReward: false,
      status: REQUEST_STATUS.OPEN,
      createdAt: '2024-02-10T09:30:00Z',
      expiryDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(), // 25 days from now
      submissionCount: 7,
      acceptedSubmissionCount: 2,
      isRewardDistributed: false,
      user: users[6],
    },
  ];

  demoData.requests = requests;
  return requests;
};

export const createDummySubmissions = (): Submission[] => {
  const users = demoData.users;
  const requests = demoData.requests;
  
  if (users.length === 0) createDummyUsers();
  if (requests.length === 0) createDummyRequests();

  const submissions: Submission[] = [
    // Submissions for "2 Bedroom Apartment in East Legon"
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[3].id, // Alice Johnson
      title: 'Modern 2BR Apartment - East Legon',
      description: 'Beautiful 2-bedroom apartment with modern fixtures, 24/7 security, backup generator, and parking space. Located in a gated community.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: '5 minutes from A&C Mall'
      },
      rent: 3200,
      deposit: 6400,
      features: ['Parking', '24/7 Security', 'Generator', 'Gated Community', 'Modern Kitchen'],
      contactInfo: {
        phone: '+233241234570',
        whatsapp: '+233241234570',
        email: 'alice@example.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-03-01T10:30:00Z',
      rewardReceived: 1, // Mini reward
      user: users[3],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[5].id, // Sarah Wilson
      title: 'Spacious 2BR with Garden - East Legon',
      description: 'Spacious 2-bedroom apartment with a small garden, perfect for relaxation. All amenities included.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Quiet residential area'
      },
      rent: 2800,
      deposit: 5600,
      features: ['Garden', 'Parking', 'Security', 'Quiet Area'],
      contactInfo: {
        phone: '+233241234572',
        email: 'sarah@example.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-03-01T12:15:00Z',
      rewardReceived: 1,
      user: users[5],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[7].id, // Emma Thompson
      title: '2BR Near Shopping Centers',
      description: 'Well-maintained 2-bedroom apartment very close to major shopping centers and restaurants.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Walking distance to malls'
      },
      rent: 3500,
      deposit: 7000,
      features: ['Close to Malls', 'Restaurants Nearby', 'Public Transport'],
      contactInfo: {
        phone: '+233241234574',
        whatsapp: '+233241234574'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-02T08:45:00Z',
      user: users[7],
      request: requests[0],
    },
    // Submissions for "Single Room Self-Contained in Tema"
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[0].id, // John Client
      title: 'Clean Single Room - Community 25',
      description: 'Very clean single room self-contained with private bathroom and kitchenette. Perfect for professionals.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Safe neighborhood'
      },
      rent: 1000,
      deposit: 2000,
      features: ['Private Bathroom', 'Kitchenette', 'Safe Area', 'Water Always Available'],
      contactInfo: {
        phone: '+233241234567',
        email: 'john@demo.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-02-28T16:20:00Z',
      rewardReceived: 1,
      user: users[0],
      request: requests[1],
    },
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[4].id, // Michael Brown
      title: 'Modern Single Room with AC',
      description: 'Modern single room with air conditioning, private bathroom, and small kitchen area.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Close to the main road'
      },
      rent: 1200,
      deposit: 2400,
      features: ['Air Conditioning', 'Private Bathroom', 'Kitchen Area', 'Good Ventilation'],
      contactInfo: {
        phone: '+233241234571'
      },
      status: SUBMISSION_STATUS.REJECTED,
      createdAt: '2024-03-01T14:00:00Z',
      user: users[4],
      request: requests[1],
    },
  ];

  demoData.submissions = submissions;
  return submissions;
};

export const createDummyTransactions = (): Transaction[] => {
  const users = demoData.users;
  if (users.length === 0) createDummyUsers();

  const transactions: Transaction[] = [
    {
      id: generateId(),
      userId: users[0].id,
      type: TRANSACTION_TYPES.PURCHASE,
      amount: 100,
      creditType: 'owned',
      description: 'Purchased credits via Mobile Money',
      createdAt: '2024-02-28T10:00:00Z',
    },
    {
      id: generateId(),
      userId: users[0].id,
      type: TRANSACTION_TYPES.ESCROW_LOCK,
      amount: 25,
      creditType: 'owned',
      description: 'Reward locked for request: 2 Bedroom Apartment in East Legon',
      metadata: {
        requestId: demoData.requests[0]?.id,
      },
      createdAt: '2024-03-01T08:00:00Z',
    },
    {
      id: generateId(),
      userId: users[3].id,
      type: TRANSACTION_TYPES.MINI_REWARD,
      amount: 1,
      creditType: 'earned',
      description: 'Mini reward for accepted submission',
      metadata: {
        submissionId: demoData.submissions[0]?.id,
      },
      createdAt: '2024-03-01T10:30:00Z',
    },
    {
      id: generateId(),
      userId: users[5].id,
      type: TRANSACTION_TYPES.WITHDRAWAL,
      amount: 50,
      creditType: 'earned',
      description: 'Withdrawal to Mobile Money',
      createdAt: '2024-02-25T15:30:00Z',
    },
  ];

  demoData.transactions = transactions;
  return transactions;
};

export const createDummyWithdrawals = (): WithdrawalRequest[] => {
  const users = demoData.users;
  if (users.length === 0) createDummyUsers();

  const withdrawals: WithdrawalRequest[] = [
    {
      id: generateId(),
      userId: users[5].id, // Sarah Wilson
      amount: 50,
      requestedAmount: 50,
      approvedAmount: 50,
      status: WITHDRAWAL_STATUS.APPROVED,
      paymentMethod: 'momo',
      paymentDetails: {
        accountNumber: '0241234572',
        accountName: 'Sarah Wilson',
        momoProvider: 'MTN'
      },
      processedBy: users[2].id, // Bob KYC Admin
      createdAt: '2024-02-25T15:00:00Z',
      processedAt: '2024-02-25T15:30:00Z',
    },
    {
      id: generateId(),
      userId: users[3].id, // Alice Johnson
      amount: 60,
      requestedAmount: 60,
      status: WITHDRAWAL_STATUS.PENDING,
      paymentMethod: 'bank',
      paymentDetails: {
        accountNumber: '1234567890',
        accountName: 'Alice Johnson',
        bankName: 'GCB Bank'
      },
      createdAt: '2024-03-01T12:00:00Z',
    },
    {
      id: generateId(),
      userId: users[6].id, // David Martinez
      amount: 25,
      requestedAmount: 25,
      status: WITHDRAWAL_STATUS.REJECTED,
      paymentMethod: 'momo',
      paymentDetails: {
        accountNumber: '0241234573',
        accountName: 'David Martinez',
        momoProvider: 'Vodafone'
      },
      rejectionReason: 'KYC verification incomplete',
      processedBy: users[2].id,
      createdAt: '2024-02-20T10:00:00Z',
      processedAt: '2024-02-20T16:00:00Z',
    },
  ];

  demoData.withdrawals = withdrawals;
  return withdrawals;
};

// Initialize all dummy data
export const initializeDummyData = () => {
  createDummyUsers();
  createDummyRequests();
  createDummySubmissions();
  createDummyTransactions();
  createDummyWithdrawals();
  
  console.log('Dummy data initialized:', demoData);
  return demoData;
};

// Helper functions to get data
export const getDummyUsers = () => demoData.users.length > 0 ? demoData.users : createDummyUsers();
export const getDummyRequests = () => demoData.requests.length > 0 ? demoData.requests : createDummyRequests();
export const getDummySubmissions = () => demoData.submissions.length > 0 ? demoData.submissions : createDummySubmissions();
export const getDummyTransactions = () => demoData.transactions.length > 0 ? demoData.transactions : createDummyTransactions();
export const getDummyWithdrawals = () => demoData.withdrawals.length > 0 ? demoData.withdrawals : createDummyWithdrawals();