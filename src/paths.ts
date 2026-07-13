export const paths = {
  index: '/',
  checkout: '/checkout',
  contact: '/contact',
  pricing: '/pricing',
  forcedPasswordReset: '/forced-password-reset',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    verify: '/auth/verify',
    createPassword: '/auth/create-password',
    profileSetup: '/auth/profile-setup',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  authDemo: {
    forgotPassword: {
      classic: '/auth-demo/forgot-password/classic',
      modern: '/auth-demo/forgot-password/modern',
    },
    login: {
      classic: '/auth-demo/login/classic',
      modern: '/auth-demo/login/modern',
    },
    register: {
      classic: '/auth-demo/register/classic',
      modern: '/auth-demo/register/modern',
    },
    resetPassword: {
      classic: '/auth-demo/reset-password/classic',
      modern: '/auth-demo/reset-password/modern',
    },
    verifyCode: {
      classic: '/auth-demo/verify-code/classic',
      modern: '/auth-demo/verify-code/modern',
    },
  },
  dashboard: {
    index: '/dashboard/home',
    home: '/dashboard/home',
    diligenceWorkbenchHome: '/dashboard/diligence/workbench-home',
    diligenceWorkbenchDeal: (dealSlug: string) => `/dashboard/diligence/workbench-home/${dealSlug}`,
    diligenceWorkbenchDealTab: (dealSlug: string, tab: string, subTab?: string) => {
      const params = new URLSearchParams({ tab });
      if (subTab) {
        params.set('subTab', subTab);
      }
      return `/dashboard/diligence/workbench-home/${dealSlug}?${params.toString()}`;
    },
    diligenceMyReviews: '/dashboard/diligence/my-reviews',
    diligenceProvisioning: '/dashboard/diligence/provisioning',
    profileSettings: '/dashboard/profile-settings',
    academy: {
      index: '/dashboard/academy',
      courseDetails: '/dashboard/academy/courses/:courseId',
    },
    account: '/dashboard/account',
    triage: '/dashboard/triage',
    atlas: '/dashboard/atlas',
    atlasContacts: '/dashboard/atlas/contacts',
    atlasContactDetails: (contactId: string | number) => `/dashboard/atlas/contacts/${contactId}`,
    atlasUnassigned: '/dashboard/atlas/unassigned',
    atlasReviewQueue: '/dashboard/atlas/review-queue',
    atlasMergeCandidates: '/dashboard/atlas/merge-candidates',
    atlasProjectProposals: '/dashboard/atlas/project-proposals',
    atlasCategories: '/dashboard/atlas/categories',
    hub: '/dashboard/hub',
    hubTriage: '/dashboard/hub/triage',
    hubMerge: '/dashboard/hub/merge',
    hubLifecycle: '/dashboard/hub/lifecycle',
    hubDeals: '/dashboard/hub/deals',
    hubDealDetails: '/dashboard/hub/deals/:dealId',
    hubPipelineDealDetails: '/dashboard/hub/deals/pipeline/:dealId',
    hubEntities: '/dashboard/hub/entities',
    hubSuppliers: '/dashboard/hub/suppliers',
    hubInvestors: '/dashboard/hub/investors',
    hubFunctions: '/dashboard/hub/functions',
    relationships: '/dashboard/relationships',
    legal: '/dashboard/legal',
    assetOps: '/dashboard/asset-ops',
    marketIntel: '/dashboard/market-intel',
    workflowStudio: '/dashboard/workflow-studio',
    team: '/dashboard/team',
    settings: '/dashboard/settings',
    analytics: '/dashboard/analytics',
    blank: '/dashboard/blank',
    blog: {
      index: '/dashboard/blog',
      postDetails: '/dashboard/blog/:postId',
      postCreate: '/dashboard/blog/create',
    },
    calendar: '/dashboard/calendar',
    chat: '/dashboard/chat',
    crypto: '/dashboard/crypto',
    customers: {
      index: '/dashboard/customers',
      details: '/dashboard/customers/:customerId',
      edit: '/dashboard/customers/:customerId/edit',
    },
    ecommerce: '/dashboard/ecommerce',
    fileManager: '/dashboard/file-manager',
    invoices: {
      index: '/dashboard/invoices',
      details: '/dashboard/invoices/:orderId',
    },
    jobs: {
      index: '/dashboard/jobs',
      create: '/dashboard/jobs/create',
      companies: {
        details: '/dashboard/jobs/companies/:companyId',
      },
    },
    kanban: '/dashboard/kanban',
    logistics: {
      index: '/dashboard/logistics',
      fleet: '/dashboard/logistics/fleet',
    },
    mail: '/dashboard/mail',
    orchestrator:'/dashboard/orchestrator',
    aiAugment: '/dashboard/ai-augment',
    aiPlatform: '/dashboard/ai-platform',
    augmentInsight: '/dashboard/augment-insight',
    augmentHub: '/dashboard/augment-hub',
    assetsDetection: '/dashboard/assets-detection',
    safetyDetection: '/dashboard/safety-detection',

    orders: {
      index: '/dashboard/orders',
      details: '/dashboard/orders/:orderId',
    },
    products: {
      index: '/dashboard/products',
      create: '/dashboard/products/create',
    },
    analyzer: {
      index: '/dashboard/analyzer',
    },
    projects: {
      index: '/dashboard/projects',
      projects: {
        index: '/dashboard/projects/:projectId',
        locations: '/dashboard/projects/:projectId/locations',
        documents: '/dashboard/projects/:projectId/documents',
        activity: '/dashboard/projects/:projectId/activity',
        details: '/dashboard/projects/:projectId/details',
        summary: '/dashboard/projects/:projectId/summary',
      },
      tasks: {
        index: '/dashboard/projects/:projectId/tasks',
      },
      projectPlan: {
        index: '/dashboard/projects/:projectId/project-plan',
      },
      workOrders: {
        index: '/dashboard/projects/:projectId/work-orders',
      },
    },
    mytasks: {
      index: '/dashboard/my-tasks/summary',
      summary: '/dashboard/my-tasks/summary',
      listview: '/dashboard/my-tasks/listview',
      calendar: '/dashboard/my-tasks/calendar',
      boardview: '/dashboard/my-tasks/boardview',
      swimlane: '/dashboard/my-tasks/swimlane',
    },
    augmentAi: {
      index: '/dashboard/augment-ai',
    },
    myprojects: {
      index: '/dashboard/my-projects',
      summary: {
        index: '/dashboard/my-projects/project-details/summary',
      },
      projectplan: {
        index: '/dashboard/my-projects/project-details/projectplan',
      },
      tasks: {
        index: '/dashboard/my-projects/project-details/tasks',
      },
      workorder: {
        index: '/dashboard/my-projects/project-details/workorder',
      },
      dependencies: {
        index: '/dashboard/my-projects/project-details/dependencies',
      },
      location: {
        index: '/dashboard/my-projects/project-details/location',
      },
      media: {
        index: '/dashboard/my-projects/project-details/media',
        projectDocuments: '/dashboard/my-projects/project-details/media/project-documents',
        projectPlanDocuments: '/dashboard/my-projects/project-details/media/project-plan-documents',
      },
      comments: {
        index: '/dashboard/my-projects/project-details/comments',
      },
      calendar: {
        index: '/dashboard/my-projects/project-details/calendar',
      },
      activity: {
        index: '/dashboard/my-projects/project-details/activity',
      },
      builder: {
        index: '/dashboard/my-projects/project-details/builder',
      },
      createProject: {
        index: '/dashboard/my-projects/create-project/use-template',
        projectCompletion: '/dashboard/my-projects/create-project/use-template/project-completion',
        createForm: '/dashboard/my-projects/create-project/use-template/create-form',
      },
    },
    tickets: {
      index: '/dashboard/tickets/ticket-listings/listing',
      mainRouteDetail: '/dashboard/tickets/ticket-details',
      dashboard: '/dashboard/tickets/ticket-listings/dashboard',
      approvals: '/dashboard/tickets/ticket-listings/approvals',
      boardView: '/dashboard/tickets/ticket-listings/board-view',
      calendar: '/dashboard/tickets/ticket-listings/calendar-view',
      summary: {
        index: '/dashboard/tickets/ticket-details/summary',
      },
      details: {
        index: '/dashboard/tickets/ticket-details/details',
      },
      media: {
        index: '/dashboard/tickets/ticket-details/media',
        ticketDocuments: '/dashboard/tickets/ticket-details/media/ticket-documents',
        //ticketPlanDocuments: '/dashboard/tickets/ticket-details/media/ticket-plan-documents',
      },
      comments: {
        index: '/dashboard/tickets/ticket-details/comments',
      },
      activity: {
        index: '/dashboard/tickets/ticket-details/activity',
      },
      createTicket: {
        index: '/dashboard/tickets/create-ticket',
      },
    },
    assets: {
      dashboard: '/dashboard/assets/asset-listing/dashboard',
      index: '/dashboard/assets/asset-listing/asset-management',
      assetManagement: {
        index: '/dashboard/assets/asset-listing/asset-management',
        summary: {
          index: '/dashboard/assets/asset-listing/asset-details/summary',
        },
        details: {
          index: '/dashboard/assets/asset-listing/asset-details/details',
        },
        media: {
          index: '/dashboard/assets/asset-listing/asset-details/media',
          ticketDocuments: '/dashboard/assets/asset-listing/asset-details/media/ticket-documents',
        },
        comments: {
          index: '/dashboard/assets/asset-listing/asset-details/comments',
        },
        activity: {
          index: '/dashboard/assets/asset-listing/asset-details/activity',
        },
      },
      assetMovement: {
        index: '/dashboard/assets/asset-listing/asset-movement',
        summary: {
          index: '/dashboard/assets/asset-listing/movement-details/summary',
        },
        details: {
          index: '/dashboard/assets/asset-listing/movement-details/details',
        },
        'asset-details': {
          index: '/dashboard/assets/asset-listing/movement-details/asset-details',
        },
        media: {
          index: '/dashboard/assets/asset-listing/movement-details/media',
          ticketDocuments: '/dashboard/assets/asset-listing/movement-details/media/ticket-documents',
        },
        comments: {
          index: '/dashboard/assets/asset-listing/movement-details/comments',
        },
        activity: {
          index: '/dashboard/assets/asset-listing/movement-details/activity',
        },
      },
      materialRequest: {
        index: '/dashboard/assets/asset-listing/material-request',
        bom: {
          index: '/dashboard/assets/asset-listing/material-request-details/bom',
        },
      },
    },
    users: {
      index: '/dashboard/user-group/listings/users',
      createUser: {
        index: '/dashboard/user-group/create-user',
      },
      userDetails: {
        index: '/dashboard/user-group/user-details',
      },
      groups: {
        index: '/dashboard/user-group/listings/groups',
      },
      roles: {
        index: '/dashboard/user-group/listings/roles',
      },
      createRole: {
        index: '/dashboard/user-group/create-role',
      },
      createGroups: {
        index: '/dashboard/user-group/create-group',
        general: '/dashboard/user-group/create-group/general',
        user: '/dashboard/user-group/create-group/user',
        roles: '/dashboard/user-group/create-group/roles',
      },
      bulkUsers: {
        index: '/dashboard/user-group/create-user-bulk',
      },
    },
    preferences: {
      index: '/dashboard/preferences',
    },
    rolePermission: {
      index: '/dashboard/role-permission',
      createRole: {
        // index: '/dashboard/role-permission/create-role',
        permissions: '/dashboard/role-permission/permissions',
        users: '/dashboard/role-permission/users',
      },
    },
    licenses: {
      index: '/dashboard/licenses',
    },
    batches: {
      index: '/dashboard/batches/batch-details/tickets',
      projects: '/dashboard/batches/batch-details/projects',
      locations: '/dashboard/batches/batch-details/locations',
    },
    auditLog: {
      index: '/dashboard/audit-log',
    },
    locationTypes: '/dashboard/location-types',
    assetTypes: {
      index: '/dashboard/asset-types',
      assetFieldCols: {
        index: '/dashboard/asset-types/asset-field-cols',
      },
      workflow: {
        index: '/dashboard/asset-types/workflow',
      },
      bom: {
        index: '/dashboard/asset-types/bom',
        bomFlow: {
          index: '/dashboard/asset-types/bom/:bomId/:bomName/:bomStatus/bom-flow',
        },
      },
    },
    ticketTypes: {
      index: '/dashboard/ticket-types',
      ticketFieldSetup: {
        index: '/dashboard/ticket-types/ticket-field-setup',
      },
    },
    aiPage: {
      index: '/dashboard/ai-page',
    },
    locations: {
      index: '/dashboard/locations',
      createLoc: '/dashboard/locations/create-location',
      detailspages: {
        index: '/dashboard/locations/location-details',
      },
      summary: {
        index: '/dashboard/locations/location-details/summary',
      },
      details: {
        index: '/dashboard/locations/location-details/details',
      },
      projects: {
        index: '/dashboard/locations/location-details/projects',
      },
      tasks: {
        index: '/dashboard/locations/location-details/tasks',
        createTask: {
          index: '/dashboard/locations/location-details/task-creation/create-task',
        },
        taskForm: {
          index: '/dashboard/locations/location-details/task-creation/task-form',
        },
      },
      workorder: {
        index: '/dashboard/locations/location-details/workorder',
      },
      dependencies: {
        index: '/dashboard/locations/location-details/dependencies',
      },
      documents: {
        index: '/dashboard/locations/location-details/documents',
        locationDocuments: '/dashboard/locations/location-details/documents/location-documents',
        projectDocuments: '/dashboard/locations/location-details/documents/project-documents',
      },
      analytics: {
        index: '/dashboard/locations/location-details/analytics',
      },
      locationAssets: {
        index: '/dashboard/locations/location-details/assets',
        createMoveRequest: {
          index: '/dashboard/locations/location-details/assets-move-req-page',
        },
        createAsset: {
          index: '/dashboard/locations/location-details/assets-create-new-asset',
        },
      },
      comments: {
        index: '/dashboard/locations/location-details/comments',
      },
      activity: {
        index: '/dashboard/locations/location-details/activity',
      },
    },
    templates: {
      index: '/dashboard/templates',
      project: {
        index: '/dashboard/templates/project',
        summary: {
          index: '/dashboard/templates/project/project-details/summary',
        },
        templates: {
          index: '/dashboard/templates/project/project-details/templates',
        },
        templateDetails: {
          index: '/dashboard/templates/project/project-details/template-details',
        },
      },
      ticket: {
        index: '/dashboard/templates/ticket',
      },
      location: {
        index: '/dashboard/templates/location',
      },
      task: {
        index: '/dashboard/templates/task',
      },
    },
    configuration: {
      index: '/dashboard/templates',
      location: {
        index: '/dashboard/location-types',
      },
      ticket: {
        index: '/dashboard/ticket-types',
      },
    },
    eventLogs: {
      index: '/dashboard/event-logs/summary',
      summary: {
        index: '/dashboard/event-logs/summary',
      },
      logs: {
        index: '/dashboard/event-logs/logs',
      },
      availability: {
        index: '/dashboard/event-logs/availability',
      },
    },
    social: {
      index: '/dashboard/social',
      profile: '/dashboard/social/profile',
      feed: '/dashboard/social/feed',
    },
  },
  components: {
    index: '/components',
    dataDisplay: {
      detailLists: '/components/data-display/detail-lists',
      tables: '/components/data-display/tables',
      quickStats: '/components/data-display/quick-stats',
    },
    lists: {
      groupedLists: '/components/lists/grouped-lists',
      gridLists: '/components/lists/grid-lists',
    },
    forms: '/components/forms',
    modals: '/components/modals',
    charts: '/components/charts',
    buttons: '/components/buttons',
    typography: '/components/typography',
    colors: '/components/colors',
    inputs: '/components/inputs',
  },

  docs: 'https://material-kit-pro-react-docs.devias.io',
  notAuthorized: '/errors/401',
  notFound: '/errors/404',
  serverError: '/errors/500',
};
