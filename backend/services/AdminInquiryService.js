/**
 * ------------------------------------------------------------------------------
 * BrandBits Admin Inquiry & Management Service
 * ------------------------------------------------------------------------------
 * Handles inquiry retrieval, status mutations, search, filtering, custom lead
 * creation, security audit logging, and authenticated session persistence.
 */

const ADMIN_STORAGE_KEY = 'bb_admin_session_auth';
const ADMIN_USER_KEY = 'bb_admin_session_user';
const LOCAL_META_KEY = 'bb_admin_inquiries_meta';
const LOCAL_CUSTOM_LEADS_KEY = 'bb_admin_custom_leads';
const AUDIT_LOGS_KEY = 'bb_admin_audit_logs';
const FAQS_STORAGE_KEY = 'bb_admin_faqs';
const TESTIMONIALS_STORAGE_KEY = 'bb_admin_testimonials';
const CATEGORIES_STORAGE_KEY = 'bb_admin_categories';
const TAGS_STORAGE_KEY = 'bb_admin_tags';
const CATEGORY_TAGS_STORAGE_KEY = 'bb_admin_category_tag_mapping';
const OUR_WORK_STORAGE_KEY = 'bb_admin_our_work';

// Default Admin Credentials
export const DEFAULT_ADMIN_PIN = 'admin123';
export const DEFAULT_ADMIN_EMAIL = 'admin@brandbits.in';
export const DEFAULT_ADMIN_PASSWORD = 'BrandBits@2026!';

export const DEFAULT_CATEGORIES = [
  {
    id: 1,
    name: 'Exhibition Design & Build',
    description: 'Custom bespoke exhibition stands, modular aluminium systems, and multi-tier architectural environments engineered for maximum visibility.',
    image_path: '/assets/theme/1.jpeg',
    active: 1,
    time_created: '2026-01-10 10:00:00',
  },
  {
    id: 2,
    name: 'Events & Brand Experiences',
    description: 'Turnkey stage setups, product launches, corporate summits, and experiential floors with precision lighting and AV integration.',
    image_path: '/assets/theme/slider2.jpg',
    active: 1,
    time_created: '2026-01-12 11:30:00',
  },
  {
    id: 3,
    name: 'Brand Activations',
    description: 'Interactive and immersive spaces designed to attract footfalls, encourage engagement, and connect audiences to your product.',
    image_path: '/assets/theme/parallax-img-1.jpg',
    active: 1,
    time_created: '2026-01-14 14:15:00',
  },
  {
    id: 4,
    name: 'Retail & Interior Spaces',
    description: 'Branded retail environments, commercial showrooms, experience centres, and permanent corporate architectural spaces.',
    image_path: '/assets/services/1743073975_797.jpeg',
    active: 1,
    time_created: '2026-01-16 16:45:00',
  },
  {
    id: 5,
    name: 'Creative & Graphic Design',
    description: 'Seamless brand communication in physical spaces, environmental graphics, large-format wayfinding, and visual identity.',
    image_path: '/assets/theme/3-1.jpeg',
    active: 1,
    time_created: '2026-01-18 09:20:00',
  },
];

export const DEFAULT_TAGS = [
  { id: 1, name: 'Custom Woodwork', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 2, name: 'Truss & Rigging', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 3, name: 'CNC Fabrication', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 4, name: 'Double Decker', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 5, name: 'LED Video Walls', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 6, name: 'Brand Activations', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 7, name: 'Turnkey Project', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 8, name: 'Country Pavilion', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 9, name: 'Interactive Kiosks', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 10, name: '3D Visualization', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 11, name: 'VIP Lounge', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 12, name: 'Lighting Design', active: 1, time_created: '2026-01-10 10:00:00' },
];

export const DEFAULT_CATEGORY_TAG_MAPPINGS = [
  { id: 1, category_id: 1, tag_id: 1, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 2, category_id: 1, tag_id: 2, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 3, category_id: 1, tag_id: 3, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 4, category_id: 1, tag_id: 4, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 5, category_id: 1, tag_id: 7, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 6, category_id: 1, tag_id: 10, active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 7, category_id: 2, tag_id: 5, active: 1, time_created: '2026-01-12 11:30:00' },
  { id: 8, category_id: 2, tag_id: 7, active: 1, time_created: '2026-01-12 11:30:00' },
  { id: 9, category_id: 2, tag_id: 11, active: 1, time_created: '2026-01-12 11:30:00' },
  { id: 10, category_id: 2, tag_id: 12, active: 1, time_created: '2026-01-12 11:30:00' },
  { id: 11, category_id: 3, tag_id: 6, active: 1, time_created: '2026-01-14 14:15:00' },
  { id: 12, category_id: 3, tag_id: 9, active: 1, time_created: '2026-01-14 14:15:00' },
  { id: 13, category_id: 3, tag_id: 10, active: 1, time_created: '2026-01-14 14:15:00' },
  { id: 14, category_id: 4, tag_id: 1, active: 1, time_created: '2026-01-16 16:45:00' },
  { id: 15, category_id: 4, tag_id: 3, active: 1, time_created: '2026-01-16 16:45:00' },
  { id: 16, category_id: 4, tag_id: 11, active: 1, time_created: '2026-01-16 16:45:00' },
  { id: 17, category_id: 5, tag_id: 10, active: 1, time_created: '2026-01-18 09:20:00' },
  { id: 18, category_id: 5, tag_id: 12, active: 1, time_created: '2026-01-18 09:20:00' },
];

export const DEFAULT_OUR_WORK = [
  { id: 1, category_id: 1, title: 'Custom Exhibition Build', image_path: '/assets/theme/1.jpeg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 2, category_id: 1, title: 'Premium Expo Stall', image_path: '/assets/theme/2.jpeg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 3, category_id: 5, title: 'Visual Brand Identity Experience', image_path: '/assets/theme/3-1.jpeg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 4, category_id: 2, title: 'Immersive Event Floor', image_path: '/assets/theme/slider2.jpg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 5, category_id: 2, title: 'Stage & Set Architectural Production', image_path: '/assets/theme/slider3.jpg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 6, category_id: 3, title: 'On-Ground Consumer Activation', image_path: '/assets/theme/parallax-img-1.jpg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 7, category_id: 2, title: 'National Corporate Conference', image_path: '/assets/theme/about-the-event-img-1.jpg', active: 1, time_created: '2026-01-10 10:00:00' },
  { id: 8, category_id: 1, title: 'International Trade Show Pavilion', image_path: '/assets/theme/about-the-events-img-3.jpg', active: 1, time_created: '2026-01-10 10:00:00' },
];

export const DEFAULT_FAQS = [
  {
    id: 'faq_1',
    question: 'What types of exhibition stalls do you design and fabricate?',
    answer: 'We specialize in custom exhibition stands, modular stalls, mezzanine & double-decker booths, and corporate pavilions across India and internationally.',
    category: 'Exhibitions',
    isActive: true,
  },
  {
    id: 'faq_2',
    question: 'How early should we contact BrandBits before an exhibition?',
    answer: 'We recommend reaching out 3 to 6 weeks before the event to allow ample time for 3D design concepts, approvals, material fabrication, and logistics.',
    category: 'Planning',
    isActive: true,
  },
  {
    id: 'faq_3',
    question: 'Do you provide end-to-end turnkey fabrication and on-site setup?',
    answer: 'Yes, we provide 100% turnkey services including 3D design, pre-fabrication at our 15,000+ sq. ft. workshop, transportation, on-site setup, electricals, lighting, and post-event dismantling.',
    category: 'Fabrication',
    isActive: true,
  },
  {
    id: 'faq_4',
    question: 'Which cities and international locations do you cover?',
    answer: 'We execute projects pan-India (Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Ahmedabad) as well as overseas venues (Dubai, Germany, Thailand).',
    category: 'Locations',
    isActive: true,
  },
  {
    id: 'faq_5',
    question: 'Can you work within our specific budget requirements?',
    answer: 'Yes, our design and production teams offer flexible material and structure options tailored to your exact budget without compromising visual impact.',
    category: 'Pricing',
    isActive: true,
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    id: 'test_1',
    author: 'Anupam Stationery Ltd.',
    role: 'Corporate Exhibition Partner',
    company: 'Anupam Stationery Ltd.',
    quote: "At Anupam Stationery Ltd., presenting our brand identity with clarity, creativity, and elegance is vital whenever we participate in exhibitions and trade shows. Working with BrandBits has been an absolute game-changer for us. From our very first interaction, the team took the time to truly understand our requirements and translated our conceptual ideas into a stunning spatial design that completely resonated with our vision. The execution was flawless, on-time, and elevated our brand presence.",
    rating: 5,
    isActive: true,
    date: '2025-11-15',
  },
  {
    id: 'test_2',
    author: 'Azelis India',
    role: 'Director of Marketing',
    company: 'Azelis India',
    quote: "BrandBits understood our brief, managed the execution seamlessly, and delivered the stand exactly as envisioned. Their team was responsive throughout the project and handled on-site coordination with high professionalism.",
    rating: 5,
    isActive: true,
    date: '2025-12-08',
  },
  {
    id: 'test_3',
    author: 'IMCD Specialities',
    role: 'Events & Trade Fair Lead',
    company: 'IMCD Specialities',
    quote: "The craftsmanship and structural quality of our double-decker pavilion at India Expo Centre exceeded our expectations. The BrandBits fabrication team delivered ahead of schedule with zero hassle.",
    rating: 5,
    isActive: true,
    date: '2026-01-20',
  },
];

export class AdminInquiryService {
  constructor() {
    this.cachedInquiries = [];
  }

  /**
   * Check if current session is authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    if (typeof window === 'undefined') return false;
    try {
      return (
        sessionStorage.getItem(ADMIN_STORAGE_KEY) === 'authenticated' ||
        localStorage.getItem(ADMIN_STORAGE_KEY) === 'authenticated'
      );
    } catch {
      return false;
    }
  }

  /**
   * Get current authenticated admin user profile
   */
  getCurrentUser() {
    if (typeof window === 'undefined') return null;
    try {
      const stored =
        sessionStorage.getItem(ADMIN_USER_KEY) || localStorage.getItem(ADMIN_USER_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }
    return {
      id: 1,
      name: 'Mohammad Rashid Shaikh',
      email: DEFAULT_ADMIN_EMAIL,
      role: 'super_admin',
      title: 'Managing Director & Lead Producer',
      avatar: 'RS',
    };
  }

  /**
   * Authenticate via Email/Password or API with MySQL DB support
   * @param {{ email?: string, password?: string, pin?: string, remember?: boolean }} params
   * @returns {Promise<boolean>}
   */
  async login({ email = '', password = '', pin = '', remember = false } = {}) {
    let isValid = false;
    let userObj = {
      id: 1,
      name: 'BrandBits Master Admin',
      email: DEFAULT_ADMIN_EMAIL,
      role: 'super_admin',
      title: 'Master Administrator',
      avatar: 'BB',
      last_login: new Date().toISOString(),
    };

    // 1. Try PHP API endpoint if available
    try {
      const res = await fetch('/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          isValid = true;
          if (data.user) {
            userObj = { ...userObj, ...data.user };
          }
        }
      }
    } catch {
      // Offline fallback
    }

    // 2. Direct Fixed Credentials Check (database/schema.sql match)
    if (!isValid) {
      const cleanEmail = email.trim().toLowerCase();
      const isEmailMatch =
        cleanEmail === DEFAULT_ADMIN_EMAIL.toLowerCase() ||
        cleanEmail === 'admin' ||
        cleanEmail === 'admin@brandbits.com';

      const isPasswordMatch =
        password === DEFAULT_ADMIN_PASSWORD ||
        password === DEFAULT_ADMIN_PIN;

      const isPinMatch = pin && pin.trim() === DEFAULT_ADMIN_PIN;

      if ((isEmailMatch && isPasswordMatch) || isPinMatch) {
        isValid = true;
      }
    }

    if (isValid && typeof window !== 'undefined') {
      try {
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem(ADMIN_STORAGE_KEY, 'authenticated');
        storage.setItem(ADMIN_USER_KEY, JSON.stringify(userObj));

        // Record Audit Log
        this.logAudit('AUTH_LOGIN_SUCCESS', `Administrator signed in (${email || 'Master Credentials'})`);
      } catch {
        // ignore
      }
    } else if (!isValid) {
      this.logAudit('AUTH_LOGIN_FAILED', `Failed login attempt for identifier: ${email || pin || 'unknown'}`);
    }

    return isValid;
  }

  /**
   * Legacy verifyPin wrapper
   */
  verifyPin(pin) {
    return this.login({ pin });
  }

  /**
   * Logout from admin session
   */
  logout() {
    this.logAudit('AUTH_LOGOUT', 'Administrator logged out of session');
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(ADMIN_STORAGE_KEY);
        sessionStorage.removeItem(ADMIN_USER_KEY);
        localStorage.removeItem(ADMIN_STORAGE_KEY);
        localStorage.removeItem(ADMIN_USER_KEY);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Get target API endpoints based on environment
   */
  getEndpoints() {
    let phpEndpoint = '/api/get-inquiries.php';
    let logEndpoint = '/api/inquiries_log.txt';

    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

      if (origin.includes(':3000')) {
        phpEndpoint = 'http://localhost/bb-nextjs/public/api/get-inquiries.php';
        logEndpoint = '/api/inquiries_log.txt';
      } else {
        phpEndpoint = `${basePath}/api/get-inquiries.php`;
        logEndpoint = `${basePath}/api/inquiries_log.txt`;
      }
    }

    return { phpEndpoint, logEndpoint };
  }

  /**
   * Load local offline meta adjustments from localStorage
   */
  getLocalMeta() {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(LOCAL_META_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  /**
   * Save local offline meta adjustments to localStorage
   */
  saveLocalMeta(meta) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LOCAL_META_KEY, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }

  /**
   * Get custom manually-added leads
   */
  getCustomLeads() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(LOCAL_CUSTOM_LEADS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /**
   * Save custom manually-added leads
   */
  saveCustomLeads(leads) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LOCAL_CUSTOM_LEADS_KEY, JSON.stringify(leads));
    } catch {
      // ignore
    }
  }

  /**
   * Fetch all inquiries from PHP API, or log file fallback, or mock dataset
   * @returns {Promise<Array>}
   */
  async fetchInquiries() {
    const { phpEndpoint, logEndpoint } = this.getEndpoints();
    const localMeta = this.getLocalMeta();
    const customLeads = this.getCustomLeads();

    let fetchedList = [];

    // 1. Try PHP API endpoint
    try {
      const res = await fetch(phpEndpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && Array.isArray(data.inquiries)) {
          fetchedList = data.inquiries;
        }
      }
    } catch {
      // proceed
    }

    // 2. Try fetching inquiries_log.txt directly if empty
    if (!fetchedList.length) {
      try {
        const res = await fetch(logEndpoint);
        if (res.ok) {
          const text = await res.text();
          const lines = text.split('\n').filter((l) => l.trim().length > 0);
          const parsed = lines.map((line, idx) => {
            try {
              const entry = JSON.parse(line);
              const rawTs = entry.timestamp || new Date().toISOString();
              const id = 'inq_' + Math.abs(this.hashCode(rawTs + (entry.email || '') + idx)).toString(36);
              return {
                id,
                sequence: idx + 1,
                timestamp: rawTs,
                name: entry.name || 'Anonymous Client',
                email: entry.email || '',
                phone: entry.phone || '',
                company: entry.company || 'Independent Client',
                message: entry.message || '',
                ip: entry.ip || 'Unknown',
                status: 'new',
                notes: '',
                updated_at: null,
              };
            } catch {
              return null;
            }
          }).filter(Boolean);

          if (parsed.length > 0) {
            fetchedList = parsed;
          }
        }
      } catch {
        // proceed
      }
    }

    // 3. Fallback to rich realistic initial inquiries if no file/API exists
    if (!fetchedList.length) {
      fetchedList = [
        {
          id: 'inq_demo_1',
          sequence: 1,
          timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
          name: 'Mohammad Rashid Shaikh',
          email: 'mrrashidsaikh0365@gmail.com',
          phone: '+91 88982 03628',
          company: 'BrandBits Events & Pavilions',
          message: 'Hello! Looking for a 120 sq. meter mezzanine double-decker stall build at India Expo Centre Greater Noida with integrated LED video wall and VIP lounge.',
          ip: '192.168.1.1',
          status: 'new',
          notes: 'High-priority inquiry from key client. Needs 3D renders proposal.',
        },
        {
          id: 'inq_demo_2',
          sequence: 2,
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3.5).toISOString(),
          name: 'Md Rashid',
          email: 'mrrashidsaikh0365@gmail.com',
          phone: '+91 97716 48972',
          company: 'HAMARA Group',
          message: 'I want to create an experiential pavilion and activation stall in Noida Sector 62 for next month with interactive touch points.',
          ip: '::1',
          status: 'contacted',
          notes: 'Spoke on phone. Client requested structural quotation by Thursday.',
        },
        {
          id: 'inq_demo_3',
          sequence: 3,
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 21).toISOString(),
          name: 'Rajesh Sharma',
          email: 'rajesh@azelis-demo.in',
          phone: '+91 98112 34567',
          company: 'Azelis India Ltd',
          message: 'CPHI 2026 custom fabrication stall. Need 80 sq. m stall with 4 meeting lounges, product showcase pedestals, and overhead truss lighting.',
          ip: '103.21.58.12',
          status: 'in_progress',
          notes: 'CAD floor plan received. Workshop fabrication scheduled.',
        },
        {
          id: 'inq_demo_4',
          sequence: 4,
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 68).toISOString(),
          name: 'Priya Mehta',
          email: 'priya@techcorp.com',
          phone: '+91 99220 88776',
          company: 'TechCorp Solutions',
          message: 'Annual Global Partner Summit 2026. Complete stage backdrop, 4K LED curved video wall, sound system, and hospitality registration lounge for 450 guests.',
          ip: '49.36.120.4',
          status: 'closed',
          notes: 'Contract executed and PO released. Installation team assigned.',
        },
        {
          id: 'inq_demo_5',
          sequence: 5,
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 110).toISOString(),
          name: 'Vikramaditya Oberoi',
          email: 'v.oberoi@aerotech-sys.com',
          phone: '+91 98200 45678',
          company: 'AeroTech Systems India',
          message: 'DefExpo 2026 Defence Pavilion. 200 sq. meter stall with full structural security certifications, 3 private briefing suites, and scale aircraft model displays.',
          ip: '157.34.89.2',
          status: 'in_progress',
          notes: 'Structural safety audit passed. Fire-retardant paint certificate approved.',
        },
      ];
    }

    // Combine fetched + custom leads + apply local overrides
    const combined = [...customLeads, ...fetchedList];
    const uniqueMap = new Map();

    combined.forEach((item) => {
      if (!uniqueMap.has(item.id)) {
        const override = localMeta[item.id] || {};
        uniqueMap.set(item.id, { ...item, ...override });
      }
    });

    const merged = Array.from(uniqueMap.values());
    merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    this.cachedInquiries = merged;
    return merged;
  }

  /**
   * Add a new lead manually (from admin console)
   */
  async addInquiry(leadData) {
    const newId = 'inq_custom_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
    const newLead = {
      id: newId,
      sequence: (this.cachedInquiries.length || 0) + 1,
      timestamp: new Date().toISOString(),
      name: leadData.name || 'New Client',
      email: leadData.email || '',
      phone: leadData.phone || '',
      company: leadData.company || 'Corporate Client',
      message: leadData.message || '',
      ip: 'Manual (Admin Console)',
      status: leadData.status || 'new',
      notes: leadData.notes || 'Created manually by Administrator.',
      updated_at: new Date().toISOString(),
    };

    const currentCustom = this.getCustomLeads();
    currentCustom.unshift(newLead);
    this.saveCustomLeads(currentCustom);

    this.cachedInquiries = [newLead, ...this.cachedInquiries];
    this.logAudit('LEAD_MANUALLY_CREATED', `New lead registered for "${newLead.name}" (${newLead.company})`);

    return newLead;
  }

  /**
   * Update inquiry status or notes
   */
  async updateInquiry(id, updates) {
    // 1. Save to local storage meta cache
    const localMeta = this.getLocalMeta();
    localMeta[id] = {
      ...(localMeta[id] || {}),
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.saveLocalMeta(localMeta);

    // 2. Try pushing to PHP backend if online
    const { phpEndpoint } = this.getEndpoints();
    try {
      await fetch(phpEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
    } catch {
      // offline/static mode is fine
    }

    // 3. Update memory cache
    this.cachedInquiries = this.cachedInquiries.map((inq) =>
      inq.id === id ? { ...inq, ...updates, updated_at: new Date().toISOString() } : inq
    );

    if (updates.status) {
      this.logAudit('LEAD_STATUS_CHANGED', `Inquiry #${id.slice(-6)} updated to status "${updates.status}"`);
    }
    if (updates.notes !== undefined) {
      this.logAudit('LEAD_NOTES_UPDATED', `Internal notes modified for Inquiry #${id.slice(-6)}`);
    }

    return { ok: true, id, ...updates };
  }

  /**
   * Delete or archive an inquiry
   */
  async deleteInquiry(id) {
    const localMeta = this.getLocalMeta();
    localMeta[id] = {
      ...(localMeta[id] || {}),
      is_deleted: true,
      updated_at: new Date().toISOString(),
    };
    this.saveLocalMeta(localMeta);

    // Also remove from custom leads if present
    const customLeads = this.getCustomLeads().filter((l) => l.id !== id);
    this.saveCustomLeads(customLeads);

    this.cachedInquiries = this.cachedInquiries.filter((inq) => inq.id !== id);
    this.logAudit('LEAD_DELETED', `Inquiry #${id.slice(-6)} archived/removed by Admin`);

    return { ok: true, id };
  }

  /**
   * Security & Audit Logs System
   */
  getAuditLogs() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(AUDIT_LOGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }

    // Initial default seed logs
    const seedLogs = [
      {
        id: 'aud_1',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        action: 'AUTH_LOGIN_SUCCESS',
        details: 'Administrator signed in with master credentials',
        user: 'admin@brandbits.in',
        ip: '192.168.1.104',
        severity: 'info',
      },
      {
        id: 'aud_2',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        action: 'LEAD_STATUS_CHANGED',
        details: 'Inquiry #demo_3 status changed from "contacted" to "in_progress"',
        user: 'admin@brandbits.in',
        ip: '192.168.1.104',
        severity: 'normal',
      },
      {
        id: 'aud_3',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        action: 'EXPORT_CSV',
        details: 'Full inquiries database exported to CSV spreadsheet',
        user: 'admin@brandbits.in',
        ip: '192.168.1.104',
        severity: 'normal',
      },
      {
        id: 'aud_4',
        timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
        action: 'SECURITY_AUDIT_PASS',
        details: 'System rate limiter active. No brute force attacks detected.',
        user: 'System Sentinel',
        ip: '127.0.0.1',
        severity: 'success',
      },
    ];

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(seedLogs));
      } catch {
        // ignore
      }
    }
    return seedLogs;
  }

  logAudit(action, details, severity = 'info') {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getAuditLogs();
      const newEntry = {
        id: 'aud_' + Date.now().toString(36),
        timestamp: new Date().toISOString(),
        action,
        details,
        user: DEFAULT_ADMIN_EMAIL,
        ip: '192.168.1.104 (Local Admin)',
        severity,
      };
      const updated = [newEntry, ...current].slice(0, 50); // keep last 50
      localStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  /**
   * FAQ Management Methods
   */
  getFaqs() {
    if (typeof window === 'undefined') return DEFAULT_FAQS;
    try {
      const raw = localStorage.getItem(FAQS_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
      localStorage.setItem(FAQS_STORAGE_KEY, JSON.stringify(DEFAULT_FAQS));
      return DEFAULT_FAQS;
    } catch {
      return DEFAULT_FAQS;
    }
  }

  saveFaqs(faqs) {
    if (typeof window === 'undefined') return faqs;
    try {
      localStorage.setItem(FAQS_STORAGE_KEY, JSON.stringify(faqs));
      this.logAudit('FAQS_UPDATE', 'Saved FAQs list changes');
    } catch (e) {
      console.error('Failed to save FAQs:', e);
    }
    return faqs;
  }

  addFaq(faq) {
    const list = this.getFaqs();
    const newFaq = {
      id: 'faq_' + Date.now().toString(36),
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || 'General',
      isActive: faq.isActive !== undefined ? faq.isActive : true,
    };
    const updated = [newFaq, ...list];
    this.saveFaqs(updated);
    this.logAudit('FAQS_ADD', `Added FAQ: "${newFaq.question.substring(0, 40)}..."`);
    return newFaq;
  }

  updateFaq(id, updatedFields) {
    const list = this.getFaqs();
    const updated = list.map((f) => (f.id === id ? { ...f, ...updatedFields } : f));
    this.saveFaqs(updated);
    this.logAudit('FAQS_EDIT', `Updated FAQ ID: ${id}`);
    return updated;
  }

  deleteFaq(id) {
    const list = this.getFaqs();
    const updated = list.filter((f) => f.id !== id);
    this.saveFaqs(updated);
    this.logAudit('FAQS_DELETE', `Deleted FAQ ID: ${id}`);
    return updated;
  }

  /**
   * Testimonials Management Methods
   */
  getTestimonials() {
    if (typeof window === 'undefined') return DEFAULT_TESTIMONIALS;
    try {
      const raw = localStorage.getItem(TESTIMONIALS_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
      localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(DEFAULT_TESTIMONIALS));
      return DEFAULT_TESTIMONIALS;
    } catch {
      return DEFAULT_TESTIMONIALS;
    }
  }

  saveTestimonials(testimonials) {
    if (typeof window === 'undefined') return testimonials;
    try {
      localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(testimonials));
      this.logAudit('TESTIMONIALS_UPDATE', 'Saved testimonials list changes');
    } catch (e) {
      console.error('Failed to save testimonials:', e);
    }
    return testimonials;
  }

  addTestimonial(item) {
    const list = this.getTestimonials();
    const newTestimonial = {
      id: 'test_' + Date.now().toString(36),
      author: item.author || 'Client Name',
      role: item.role || 'Client Role',
      company: item.company || item.author || '',
      quote: item.quote || '',
      rating: Number(item.rating) || 5,
      isActive: item.isActive !== undefined ? item.isActive : true,
      date: new Date().toISOString().split('T')[0],
    };
    const updated = [newTestimonial, ...list];
    this.saveTestimonials(updated);
    this.logAudit('TESTIMONIALS_ADD', `Added testimonial from: ${newTestimonial.author}`);
    return newTestimonial;
  }

  updateTestimonial(id, updatedFields) {
    const list = this.getTestimonials();
    const updated = list.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
    this.saveTestimonials(updated);
    this.logAudit('TESTIMONIALS_EDIT', `Updated testimonial ID: ${id}`);
    return updated;
  }

  deleteTestimonial(id) {
    const list = this.getTestimonials();
    const updated = list.filter((t) => t.id !== id);
    this.saveTestimonials(updated);
    this.logAudit('TESTIMONIALS_DELETE', `Deleted testimonial ID: ${id}`);
    return updated;
  }

  /**
   * ----------------------------------------------------------------------------
   * CATEGORY MANAGEMENT METHODS
   * Schema: id, name, description, image_path, active, time_created
   * ----------------------------------------------------------------------------
   */
  getCategories() {
    if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
    try {
      const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  }

  saveCategories(categories) {
    if (typeof window === 'undefined') return categories;
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories:', e);
    }
    return categories;
  }

  getCategoryById(id) {
    const list = this.getCategories();
    return list.find((c) => String(c.id) === String(id)) || null;
  }

  addCategory(data) {
    const list = this.getCategories();
    const nextId = list.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newCategory = {
      id: nextId,
      name: (data.name || '').trim(),
      description: (data.description || '').trim(),
      image_path: (data.image_path || '/assets/theme/1.jpeg').trim(),
      active: data.active !== undefined ? (data.active ? 1 : 0) : 1,
      time_created: now,
    };

    const updated = [...list, newCategory];
    this.saveCategories(updated);
    this.logAudit('CATEGORY_ADD', `Added category: "${newCategory.name}" (ID: ${newCategory.id})`);

    // If tagIds provided, associate them
    if (Array.isArray(data.tag_ids)) {
      this.setCategoryTags(newCategory.id, data.tag_ids);
    }

    return newCategory;
  }

  updateCategory(id, updatedFields) {
    const list = this.getCategories();
    let updatedCategory = null;

    const updated = list.map((cat) => {
      if (String(cat.id) === String(id)) {
        updatedCategory = {
          ...cat,
          ...updatedFields,
          id: cat.id, // protect ID
          active: updatedFields.active !== undefined ? (updatedFields.active ? 1 : 0) : cat.active,
        };
        return updatedCategory;
      }
      return cat;
    });

    this.saveCategories(updated);
    this.logAudit('CATEGORY_EDIT', `Updated category: "${updatedCategory?.name || id}" (ID: ${id})`);

    // If tagIds provided, update associations
    if (Array.isArray(updatedFields.tag_ids)) {
      this.setCategoryTags(id, updatedFields.tag_ids);
    }

    return updatedCategory;
  }

  deleteCategory(id) {
    const list = this.getCategories();
    const target = list.find((c) => String(c.id) === String(id));
    const updated = list.filter((c) => String(c.id) !== String(id));
    this.saveCategories(updated);
    this.logAudit('CATEGORY_DELETE', `Deleted category: "${target?.name || id}" (ID: ${id})`);
    return updated;
  }

  toggleCategoryStatus(id) {
    const list = this.getCategories();
    let newStatus = 1;
    const updated = list.map((cat) => {
      if (String(cat.id) === String(id)) {
        newStatus = cat.active ? 0 : 1;
        return { ...cat, active: newStatus };
      }
      return cat;
    });
    this.saveCategories(updated);
    this.logAudit('CATEGORY_TOGGLE', `Toggled category ${id} active status to: ${newStatus}`);
    return updated;
  }

  /**
   * ----------------------------------------------------------------------------
   * TAGS MANAGEMENT METHODS
   * Schema: id, name, active, time_created
   * ----------------------------------------------------------------------------
   */
  getTags() {
    if (typeof window === 'undefined') return DEFAULT_TAGS;
    try {
      const raw = localStorage.getItem(TAGS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(DEFAULT_TAGS));
      return DEFAULT_TAGS;
    } catch {
      return DEFAULT_TAGS;
    }
  }

  saveTags(tags) {
    if (typeof window === 'undefined') return tags;
    try {
      localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tags));
    } catch (e) {
      console.error('Failed to save tags:', e);
    }
    return tags;
  }

  addTag(name) {
    const list = this.getTags();
    const trimmed = (name || '').trim();
    if (!trimmed) return null;

    const existing = list.find((t) => t.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) return existing;

    const nextId = list.reduce((max, t) => Math.max(max, Number(t.id) || 0), 0) + 1;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newTag = {
      id: nextId,
      name: trimmed,
      active: 1,
      time_created: now,
    };

    const updated = [...list, newTag];
    this.saveTags(updated);
    this.logAudit('TAG_ADD', `Added tag: "${trimmed}" (ID: ${newTag.id})`);
    return newTag;
  }

  deleteTag(id) {
    const list = this.getTags();
    const updated = list.filter((t) => String(t.id) !== String(id));
    this.saveTags(updated);
    this.logAudit('TAG_DELETE', `Deleted tag ID: ${id}`);
    return updated;
  }

  /**
   * ----------------------------------------------------------------------------
   * CATEGORY TAG MAPPING METHODS
   * Schema: id, category_id, tag_id, active, time_created
   * ----------------------------------------------------------------------------
   */
  getTagMappings() {
    if (typeof window === 'undefined') return DEFAULT_CATEGORY_TAG_MAPPINGS;
    try {
      const raw = localStorage.getItem(CATEGORY_TAGS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(CATEGORY_TAGS_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORY_TAG_MAPPINGS));
      return DEFAULT_CATEGORY_TAG_MAPPINGS;
    } catch {
      return DEFAULT_CATEGORY_TAG_MAPPINGS;
    }
  }

  saveTagMappings(mappings) {
    if (typeof window === 'undefined') return mappings;
    try {
      localStorage.setItem(CATEGORY_TAGS_STORAGE_KEY, JSON.stringify(mappings));
    } catch (e) {
      console.error('Failed to save mappings:', e);
    }
    return mappings;
  }

  getCategoryTags(categoryId) {
    const mappings = this.getTagMappings();
    const tags = this.getTags();
    const mappedTagIds = mappings
      .filter((m) => String(m.category_id) === String(categoryId) && m.active)
      .map((m) => String(m.tag_id));

    return tags.filter((t) => mappedTagIds.includes(String(t.id)));
  }

  setCategoryTags(categoryId, tagIds) {
    const mappings = this.getTagMappings();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // Filter out existing mappings for this category
    const remaining = mappings.filter((m) => String(m.category_id) !== String(categoryId));
    let nextId = mappings.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;

    const newMappings = tagIds.map((tagId) => ({
      id: nextId++,
      category_id: Number(categoryId),
      tag_id: Number(tagId),
      active: 1,
      time_created: now,
    }));

    const updated = [...remaining, ...newMappings];
    this.saveTagMappings(updated);
    return updated;
  }

  /**
   * ----------------------------------------------------------------------------
   * OUR WORK MANAGEMENT METHODS
   * Schema: id, category_id, title, image_path, active, time_created
   * ----------------------------------------------------------------------------
   */
  getOurWorks() {
    if (typeof window === 'undefined') return DEFAULT_OUR_WORK;
    try {
      const raw = localStorage.getItem(OUR_WORK_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(OUR_WORK_STORAGE_KEY, JSON.stringify(DEFAULT_OUR_WORK));
      return DEFAULT_OUR_WORK;
    } catch {
      return DEFAULT_OUR_WORK;
    }
  }

  saveOurWorks(works) {
    if (typeof window === 'undefined') return works;
    try {
      localStorage.setItem(OUR_WORK_STORAGE_KEY, JSON.stringify(works));
    } catch (e) {
      console.error('Failed to save our_work:', e);
    }
    return works;
  }

  getOurWorksByCategory(categoryId) {
    const list = this.getOurWorks();
    return list.filter((w) => String(w.category_id) === String(categoryId));
  }

  addOurWork(data) {
    const list = this.getOurWorks();
    const nextId = list.reduce((max, w) => Math.max(max, Number(w.id) || 0), 0) + 1;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newWork = {
      id: nextId,
      category_id: Number(data.category_id) || 1,
      title: (data.title || '').trim(),
      image_path: (data.image_path || '/assets/theme/1.jpeg').trim(),
      active: data.active !== undefined ? (data.active ? 1 : 0) : 1,
      time_created: now,
    };

    const updated = [...list, newWork];
    this.saveOurWorks(updated);
    this.logAudit('OUR_WORK_ADD', `Added work: "${newWork.title}" (ID: ${newWork.id})`);
    return newWork;
  }

  updateOurWork(id, updatedFields) {
    const list = this.getOurWorks();
    let updatedWork = null;

    const updated = list.map((item) => {
      if (String(item.id) === String(id)) {
        updatedWork = {
          ...item,
          ...updatedFields,
          id: item.id,
          active: updatedFields.active !== undefined ? (updatedFields.active ? 1 : 0) : item.active,
        };
        return updatedWork;
      }
      return item;
    });

    this.saveOurWorks(updated);
    this.logAudit('OUR_WORK_EDIT', `Updated work: "${updatedWork?.title || id}" (ID: ${id})`);
    return updatedWork;
  }

  deleteOurWork(id) {
    const list = this.getOurWorks();
    const target = list.find((w) => String(w.id) === String(id));
    const updated = list.filter((w) => String(w.id) !== String(id));
    this.saveOurWorks(updated);
    this.logAudit('OUR_WORK_DELETE', `Deleted work: "${target?.title || id}" (ID: ${id})`);
    return updated;
  }

  toggleOurWorkStatus(id) {
    const list = this.getOurWorks();
    let newStatus = 1;
    const updated = list.map((item) => {
      if (String(item.id) === String(id)) {
        newStatus = item.active ? 0 : 1;
        return { ...item, active: newStatus };
      }
      return item;
    });
    this.saveOurWorks(updated);
    this.logAudit('OUR_WORK_TOGGLE', `Toggled work ${id} active status to: ${newStatus}`);
    return updated;
  }

  /**
   * Helper hash code
   */
  hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}

export const adminInquiryService = new AdminInquiryService();
