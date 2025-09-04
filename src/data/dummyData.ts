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
  let users = demoData.users;
  if (users.length === 0) {
    users = createDummyUsers();
  }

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
  let users = demoData.users;
  let requests = demoData.requests;
  
  if (users.length === 0) {
    users = createDummyUsers();
  }
  if (requests.length === 0) {
    requests = createDummyRequests();
  }

  const submissions: Submission[] = [
    // Submissions for "2 Bedroom Apartment in East Legon" (request[0]) - Comprehensive acceptance flow
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[3].id, // Alice Johnson
      title: 'Premium 2BR with Pool & Gym - East Legon',
      description: 'Stunning 2-bedroom apartment in a luxury gated community. Features include 24/7 security with CCTV, backup generator, swimming pool, fully equipped gym, children\'s playground, and dedicated parking. The apartment has modern fixtures, central air conditioning, walk-in closets, and a balcony with garden views. Located just 3 minutes from A&C Mall.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: '3 minutes from A&C Mall, opposite American International School, gated community'
      },
      rent: 3200,
      deposit: 6400,
      features: [
        'Gated Community', '24/7 Security with CCTV', 'Swimming Pool', 'Fully Equipped Gym', 
        'Children\'s Playground', 'Backup Generator', 'Central Air Conditioning', 
        'Balcony with Garden View', 'Modern Kitchen', 'Dedicated Parking Space'
      ],
      contactInfo: {
        phone: '+233241234570',
        whatsapp: '+233241234570',
        email: 'alice.properties@example.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-03-01T10:30:00Z',
      rewardReceived: 1, // Mini reward for accepted submission
      user: users[3],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[5].id, // Sarah Wilson
      title: 'Garden View 2BR with Study - East Legon',
      description: 'Beautiful 2-bedroom apartment with additional study/home office space. The unit features a private garden area, perfect for relaxation and outdoor activities. Pet-friendly environment with ample space for pets to roam. Recently renovated with smart home features.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Quiet residential street, 5 minutes walk to East Legon shops'
      },
      rent: 2800,
      deposit: 5600,
      features: [
        'Private Garden Area', 'Home Office/Study Room', 'Pet Friendly Environment', 
        'Smart Home Features', 'Solar Water Heating', 'Energy Efficient Appliances',
        'Renovated Kitchen', 'Master Bedroom Ensuite', 'Parking Space'
      ],
      contactInfo: {
        phone: '+233241234572',
        whatsapp: '+233241234572',
        email: 'sarah.homes@example.com'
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
      title: 'Executive 2BR Near Shopping District - East Legon',
      description: 'Exceptionally located 2-bedroom executive apartment in the heart of East Legon\'s shopping district. Walking distance to Accra Mall, A&C Mall, and numerous restaurants. The apartment features floor-to-ceiling windows, modern appliances, marble countertops, and a private balcony.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Walking distance to Accra Mall and A&C Mall, heart of shopping district'
      },
      rent: 3500,
      deposit: 7000,
      features: [
        'Walking Distance to Malls', 'Floor-to-Ceiling Windows', 'Marble Countertops',
        'Modern Appliances Package', 'Private Balcony', 'Executive Finishes',
        'Underground Parking', 'Elevator Access', 'Concierge Service'
      ],
      contactInfo: {
        phone: '+233241234574',
        whatsapp: '+233241234574',
        email: 'emma.executive@example.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-03-02T08:45:00Z',
      rewardReceived: 1,
      user: users[7],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[4].id, // Michael Brown
      title: 'Ultra-Luxury 2BR Penthouse - East Legon Extension',
      description: 'Exclusive 2-bedroom penthouse apartment with panoramic city views. Features include private rooftop terrace, jacuzzi, wine cellar, smart home automation, premium Italian marble finishes, and a private elevator. This is luxury living at its finest.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'East Legon Extension, premium high-rise building, panoramic city views'
      },
      rent: 5500,
      deposit: 11000,
      features: [
        'Penthouse Level', 'Private Rooftop Terrace', 'Jacuzzi', 'Wine Cellar',
        'Smart Home Automation', 'Italian Marble Finishes', 'Private Elevator',
        'Panoramic City Views', 'Housekeeping Service', 'Valet Parking', '24/7 Concierge'
      ],
      contactInfo: {
        phone: '+233241234571',
        whatsapp: '+233241234571',
        email: 'michael.luxury@example.com'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-02T14:30:00Z',
      user: users[4],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[6].id, // David Martinez
      title: 'Affordable 2BR Starter Home - East Legon Borders',
      description: 'Budget-friendly 2-bedroom apartment perfect for young professionals or small families starting out. While basic, the unit is clean, well-maintained, and offers good value for money. Located on the borders of East Legon.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Borders of East Legon, main road access, public transport available'
      },
      rent: 1800,
      deposit: 3600,
      features: [
        'Budget Friendly', 'Clean and Well-Maintained', 'Basic Amenities',
        'Public Transport Access', 'Main Road Location', 'Water Supply',
        'Electricity Stable', 'Security Gate', 'Parking Available'
      ],
      contactInfo: {
        phone: '+233241234573',
        email: 'david.budget@example.com'
      },
      status: SUBMISSION_STATUS.REJECTED,
      createdAt: '2024-03-01T16:45:00Z',
      user: users[6],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[1].id, // Jane Admin
      title: 'Diplomatic Quarter 2BR - East Legon',
      description: 'Sophisticated 2-bedroom apartment in the diplomatic quarter of East Legon. Features enhanced security, executive finishes, and proximity to embassies and international schools.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Diplomatic quarter, near embassies and international schools'
      },
      rent: 4200,
      deposit: 8400,
      features: [
        'Diplomatic Quarter Location', 'Enhanced Security', 'Executive Finishes',
        'Private Study Room', 'Near Embassies', 'International School Access',
        'Business Center Access', 'VIP Services'
      ],
      contactInfo: {
        phone: '+233241234568',
        email: 'jane.diplomatic@example.com'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-02T11:20:00Z',
      user: users[1],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[0].id, // John Client
      title: 'Tech-Smart 2BR with Home Office - East Legon',
      description: 'Modern 2-bedroom apartment designed for the tech-savvy professional. Features high-speed fiber internet, smart lighting, automated climate control, and a dedicated home office with tech setup. Perfect for remote workers.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Tech hub area, fiber internet coverage, co-working spaces nearby'
      },
      rent: 3400,
      deposit: 6800,
      features: [
        'High-Speed Fiber Internet', 'Smart Lighting System', 'Automated Climate Control',
        'Dedicated Home Office', 'Tech Setup Ready', 'Video Conferencing Setup',
        'Backup Power System', 'Co-working Space Access'
      ],
      contactInfo: {
        phone: '+233241234567',
        whatsapp: '+233241234567',
        email: 'john.tech@example.com'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-02T16:15:00Z',
      user: users[0],
      request: requests[0],
    },
    {
      id: generateId(),
      requestId: requests[0].id,
      userId: users[2].id, // Bob KYC Admin
      title: 'Substandard 2BR - Poor Condition',
      description: 'Two-bedroom apartment available at low cost. Please note that the property needs significant repairs and maintenance. Some plumbing issues, electrical problems, and general wear and tear.',
      location: {
        region: 'Greater Accra',
        city: 'Accra',
        area: 'East Legon',
        description: 'Older building, needs renovation, limited parking'
      },
      rent: 1500,
      deposit: 3000,
      features: [
        'Low Cost', 'Needs Repairs', 'Basic Structure', 'Limited Amenities'
      ],
      contactInfo: {
        phone: '+233241234569'
      },
      status: SUBMISSION_STATUS.REJECTED,
      createdAt: '2024-03-01T09:00:00Z',
      user: users[2],
      request: requests[0],
    },
    
    // Submissions for "Single Room Self-Contained in Tema" (request[1]) - Rich variety
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[0].id, // John Client
      title: 'Executive Single Room - Harbor View Tema',
      description: 'Exceptional single room self-contained unit with stunning harbor views. Perfect for young professionals working in the port area. Features modern fixtures, high-speed internet, air conditioning, and a fully equipped kitchenette. The building has 24/7 security and backup generator.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Direct harbor view, 5 minutes to Tema Port, secure building with elevator'
      },
      rent: 1100,
      deposit: 2200,
      features: [
        'Harbor View', 'Air Conditioning', 'High-Speed Internet', 'Modern Kitchenette',
        'Private Bathroom', '24/7 Security', 'Backup Generator', 'Elevator Access',
        'Water Storage', 'Cable TV Ready', 'Furnished Option Available'
      ],
      contactInfo: {
        phone: '+233241234567',
        whatsapp: '+233241234567',
        email: 'john.harbor@example.com'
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
      userId: users[3].id, // Alice Johnson
      title: 'Professional Single Room - Community 25',
      description: 'Perfect single room for working professionals. Recently renovated with modern amenities, reliable power supply, and excellent water pressure. The room includes a work desk area, fast internet connection, and is located in a quiet, safe neighborhood.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Quiet residential area, close to banks and shopping, good security'
      },
      rent: 950,
      deposit: 1900,
      features: [
        'Recently Renovated', 'Work Desk Area', 'Fast Internet', 'Excellent Water Pressure',
        'Reliable Power Supply', 'Quiet Neighborhood', 'Safe Location', 'Modern Fixtures',
        'Private Entrance', 'Parking Available'
      ],
      contactInfo: {
        phone: '+233241234570',
        whatsapp: '+233241234570',
        email: 'alice.professional@example.com'
      },
      status: SUBMISSION_STATUS.ACCEPTED,
      createdAt: '2024-02-28T14:45:00Z',
      rewardReceived: 1,
      user: users[3],
      request: requests[1],
    },
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[4].id, // Michael Brown
      title: 'Luxury Single Room with AC - Community 25',
      description: 'Premium single room with air conditioning, modern bathroom, and small kitchen area. Great ventilation and natural light. The unit is fully furnished with quality furniture and appliances. However, the rent is above the requested budget range.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Close to the main road, easy transport access, modern building'
      },
      rent: 1400,
      deposit: 2800,
      features: [
        'Air Conditioning', 'Fully Furnished', 'Modern Bathroom', 'Kitchen Area', 
        'Quality Furniture', 'Good Ventilation', 'Natural Light', 'Modern Building'
      ],
      contactInfo: {
        phone: '+233241234571',
        email: 'michael.luxury@example.com'
      },
      status: SUBMISSION_STATUS.REJECTED,
      createdAt: '2024-03-01T14:00:00Z',
      user: users[4],
      request: requests[1],
    },
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[7].id, // Emma Thompson
      title: 'Cozy Single Room - Partial Harbor View',
      description: 'Cozy and comfortable single room with partial harbor view. Self-contained with modern fixtures and reliable utilities. The room is well-ventilated with good natural lighting. Perfect for someone who appreciates a peaceful environment.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Partial harbor view, peaceful environment, close to amenities'
      },
      rent: 1050,
      deposit: 2100,
      features: [
        'Partial Harbor View', 'Modern Fixtures', 'Reliable Utilities', 'Self-Contained', 
        'Secure Building', 'Good Ventilation', 'Natural Lighting', 'Peaceful Environment'
      ],
      contactInfo: {
        phone: '+233241234574',
        whatsapp: '+233241234574',
        email: 'emma.cozy@example.com'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-01T09:30:00Z',
      user: users[7],
      request: requests[1],
    },
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[5].id, // Sarah Wilson
      title: 'Student-Friendly Single Room - Budget Option',
      description: 'Basic but clean single room perfect for students or budget-conscious individuals. While it lacks some modern amenities, it provides essential facilities at an affordable price. Good for short-term stays.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Student area, affordable, basic amenities available'
      },
      rent: 650,
      deposit: 1300,
      features: [
        'Student Friendly', 'Budget Option', 'Basic but Clean', 'Essential Facilities',
        'Affordable Price', 'Short-term Friendly'
      ],
      contactInfo: {
        phone: '+233241234572',
        email: 'sarah.budget@example.com'
      },
      status: SUBMISSION_STATUS.REJECTED,
      createdAt: '2024-02-29T11:20:00Z',
      user: users[5],
      request: requests[1],
    },
    {
      id: generateId(),
      requestId: requests[1].id,
      userId: users[6].id, // David Martinez
      title: 'Modern Single Room - Tech Ready',
      description: 'Tech-ready single room with high-speed internet, multiple power outlets, and modern amenities. Perfect for digital professionals and remote workers. Includes workspace setup and video conferencing capabilities.',
      location: {
        region: 'Greater Accra',
        city: 'Tema',
        area: 'Community 25',
        description: 'Tech-friendly area, good internet coverage, business district nearby'
      },
      rent: 1150,
      deposit: 2300,
      features: [
        'High-Speed Internet', 'Multiple Power Outlets', 'Workspace Setup', 
        'Video Conferencing Ready', 'Modern Amenities', 'Tech-Friendly Environment'
      ],
      contactInfo: {
        phone: '+233241234573',
        whatsapp: '+233241234573',
        email: 'david.tech@example.com'
      },
      status: SUBMISSION_STATUS.PENDING,
      createdAt: '2024-03-01T13:45:00Z',
      user: users[6],
      request: requests[1],
    },

    // Additional submissions for other requests if they exist
    // Submissions for "3 Bedroom House in Kumasi" (request[2]) if exists
    ...(requests[2] ? [
      {
        id: generateId(),
        requestId: requests[2].id,
        userId: users[3].id, // Alice Johnson
        title: 'Family Paradise 3BR - Kumasi Ahodwo',
        description: 'Exceptional 3-bedroom family house with expansive compound, perfect for families with children. Located in prestigious Ahodwo neighborhood with top-tier schools nearby. Features include a children\'s play area, mature garden with fruit trees, 3-car garage, and domestic quarters for house help.',
        location: {
          region: 'Ashanti',
          city: 'Kumasi',
          area: 'Ahodwo',
          description: 'Prestigious Ahodwo neighborhood, near international schools, family-friendly community'
        },
        rent: 2700,
        deposit: 5400,
        features: [
          'Expansive Compound', 'Children\'s Play Area', 'Mature Garden with Fruit Trees', 
          '3-Car Garage', 'Domestic Quarters', 'Near Top Schools', 'Family-Friendly Community',
          'Security System', 'Backup Water Storage', 'Spacious Living Areas'
        ],
        contactInfo: {
          phone: '+233241234570',
          whatsapp: '+233241234570',
          email: 'alice.family@example.com'
        },
        status: SUBMISSION_STATUS.ACCEPTED,
        createdAt: '2024-02-27T13:45:00Z',
        rewardReceived: 1,
        user: users[3],
        request: requests[2],
      },
      {
        id: generateId(),
        requestId: requests[2].id,
        userId: users[5].id, // Sarah Wilson
        title: 'Eco-Friendly 3BR House - Modern Kumasi',
        description: 'Environmentally conscious 3-bedroom house with solar panels, rainwater harvesting system, and energy-efficient appliances. Contemporary design with open-plan living, modern kitchen, and sustainable features throughout.',
        location: {
          region: 'Ashanti',
          city: 'Kumasi',
          area: 'Ahodwo',
          description: 'Modern eco-friendly neighborhood, good infrastructure, sustainable community'
        },
        rent: 3100,
        deposit: 6200,
        features: [
          'Solar Panel System', 'Rainwater Harvesting', 'Energy-Efficient Appliances',
          'Contemporary Design', 'Open-Plan Living', 'Modern Kitchen', 'Sustainable Features',
          'LED Lighting', 'Smart Home Features', 'Eco-Friendly Materials'
        ],
        contactInfo: {
          phone: '+233241234572',
          whatsapp: '+233241234572',
          email: 'sarah.eco@example.com'
        },
        status: SUBMISSION_STATUS.PENDING,
        createdAt: '2024-02-28T10:15:00Z',
        user: users[5],
        request: requests[2],
      },
      {
        id: generateId(),
        requestId: requests[2].id,
        userId: users[7].id, // Emma Thompson
        title: 'Executive 3BR with Home Office - Kumasi',
        description: 'Executive-level 3-bedroom house designed for professionals. Features dedicated home office, conference room, high-speed internet infrastructure, and executive finishes. Perfect for business executives or professionals who work from home.',
        location: {
          region: 'Ashanti',
          city: 'Kumasi',
          area: 'Ahodwo',
          description: 'Executive area, business district proximity, professional community'
        },
        rent: 3500,
        deposit: 7000,
        features: [
          'Dedicated Home Office', 'Conference Room', 'High-Speed Internet Infrastructure',
          'Executive Finishes', 'Business Center Access', 'Professional Community',
          'Security System', 'Backup Generator', 'Executive Parking'
        ],
        contactInfo: {
          phone: '+233241234574',
          whatsapp: '+233241234574',
          email: 'emma.executive@example.com'
        },
        status: SUBMISSION_STATUS.PENDING,
        createdAt: '2024-02-28T15:30:00Z',
        user: users[7],
        request: requests[2],
      },
      {
        id: generateId(),
        requestId: requests[2].id,
        userId: users[4].id, // Michael Brown
        title: 'Basic 3BR Family House - Budget Option',
        description: 'Simple 3-bedroom house suitable for budget-conscious families. While basic, the house is structurally sound and provides essential family living space. Some maintenance issues need attention.',
        location: {
          region: 'Ashanti',
          city: 'Kumasi',
          area: 'Ahodwo',
          description: 'Affordable area, basic amenities, family-oriented'
        },
        rent: 1800,
        deposit: 3600,
        features: [
          'Budget-Friendly', 'Basic Family Living', 'Structurally Sound',
          'Essential Amenities', 'Family-Oriented Area'
        ],
        contactInfo: {
          phone: '+233241234571',
          email: 'michael.basic@example.com'
        },
        status: SUBMISSION_STATUS.REJECTED,
        createdAt: '2024-02-27T09:20:00Z',
        user: users[4],
        request: requests[2],
      }
    ] : []),

    // Submissions for "Studio Apartment in Takoradi" (request[3]) if exists
    ...(requests[3] ? [
      {
        id: generateId(),
        requestId: requests[3].id,
        userId: users[6].id, // David Martinez
        title: 'Oceanfront Studio Paradise - Takoradi Beach',
        description: 'Breathtaking studio apartment with direct ocean views and beach access. Perfect for someone who loves the beach lifestyle and peaceful coastal environment. Features floor-to-ceiling windows, modern studio layout, and furnished beachside living.',
        location: {
          region: 'Western',
          city: 'Takoradi',
          area: 'Beach Road',
          description: 'Direct oceanfront location with private beach access, pristine coastal setting'
        },
        rent: 1800,
        deposit: 3600,
        features: [
          'Direct Ocean Views', 'Private Beach Access', 'Floor-to-Ceiling Windows',
          'Modern Studio Layout', 'Furnished', 'Beachside Living', 'Peaceful Environment',
          'Coastal Breeze', 'Sunset Views', 'Water Sports Access'
        ],
        contactInfo: {
          phone: '+233241234573',
          whatsapp: '+233241234573',
          email: 'david.beach@example.com'
        },
        status: SUBMISSION_STATUS.ACCEPTED,
        createdAt: '2024-02-26T15:30:00Z',
        rewardReceived: 1,
        user: users[6],
        request: requests[3],
      },
      {
        id: generateId(),
        requestId: requests[3].id,
        userId: users[7].id, // Emma Thompson
        title: 'Business District Studio - Takoradi Center',
        description: 'Contemporary studio apartment in the bustling heart of Takoradi business district. Walking distance to shops, restaurants, banks, and offices. Perfect for business professionals who value convenience and urban lifestyle.',
        location: {
          region: 'Western',
          city: 'Takoradi',
          area: 'City Center',
          description: 'Central business district, walking distance to amenities, urban lifestyle'
        },
        rent: 1400,
        deposit: 2800,
        features: [
          'Business District Location', 'Walking Distance to Shops', 'Near Restaurants',
          'Bank Access', 'Office Proximity', 'Urban Lifestyle', 'Public Transport Hub',
          'Business Services', 'Contemporary Design'
        ],
        contactInfo: {
          phone: '+233241234574',
          whatsapp: '+233241234574',
          email: 'emma.business@example.com'
        },
        status: SUBMISSION_STATUS.REJECTED,
        createdAt: '2024-02-27T08:20:00Z',
        user: users[7],
        request: requests[3],
      },
      {
        id: generateId(),
        requestId: requests[3].id,
        userId: users[0].id, // John Client
        title: 'Artist\'s Loft Studio - Creative Quarter',
        description: 'Unique studio space in Takoradi\'s emerging creative quarter. High ceilings, excellent natural light, and artistic community atmosphere. Perfect for artists, designers, or creative professionals seeking inspiration.',
        location: {
          region: 'Western',
          city: 'Takoradi',
          area: 'Creative Quarter',
          description: 'Emerging arts district, creative community, galleries and studios nearby'
        },
        rent: 1300,
        deposit: 2600,
        features: [
          'High Ceilings', 'Excellent Natural Light', 'Artistic Community',
          'Creative Quarter Location', 'Gallery Access', 'Studio Spaces Nearby',
          'Artistic Inspiration', 'Cultural Events Access'
        ],
        contactInfo: {
          phone: '+233241234567',
          whatsapp: '+233241234567',
          email: 'john.artist@example.com'
        },
        status: SUBMISSION_STATUS.PENDING,
        createdAt: '2024-02-26T11:45:00Z',
        user: users[0],
        request: requests[3],
      }
    ] : []),
  ];

  demoData.submissions = submissions;
  return submissions;
};

export const createDummyTransactions = (): Transaction[] => {
  let users = demoData.users;
  if (users.length === 0) {
    users = createDummyUsers();
  }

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
  let users = demoData.users;
  if (users.length === 0) {
    users = createDummyUsers();
  }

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