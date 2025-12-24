// scripts/seed.js

const { PrismaClient, Role, OrderStatus } = require('./generated/prisma');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data in correct order (respecting foreign keys)
  console.log('🧹 Cleaning existing data...');
  await prisma.workflowStage.deleteMany();
  await prisma.order.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.list.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organisation.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);

  // ===== ORGANISATION 1: Creative Studios =====
  console.log('🏢 Creating Organisation 1: Creative Studios...');
  const creativeStudios = await prisma.organisation.create({
    data: {
      name: 'Creative Studios Inc.',
      email: 'info@creativestudios.com',
      phone: '+1-555-0100',
      address: '123 Art Street, New York, NY 10001',
    },
  });

  // Users for Creative Studios
  const cs_superAdmin = await prisma.user.create({
    data: {
      email: 'admin@creativestudios.com',
      name: 'Alice Morrison',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
      organisationId: creativeStudios.id,
    },
  });

  const cs_admin = await prisma.user.create({
    data: {
      email: 'manager@creativestudios.com',
      name: 'Bob Chen',
      password: hashedPassword,
      role: Role.ADMIN,
      organisationId: creativeStudios.id,
    },
  });

  const cs_clients = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john.doe@techcorp.com',
        name: 'John Doe',
        password: hashedPassword,
        role: Role.CLIENT,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'sarah.wilson@startup.io',
        name: 'Sarah Wilson',
        password: hashedPassword,
        role: Role.CLIENT,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike.brown@retailco.com',
        name: 'Mike Brown',
        password: hashedPassword,
        role: Role.CLIENT,
        organisationId: creativeStudios.id,
      },
    }),
  ]);

  const cs_artists = await Promise.all([
    prisma.user.create({
      data: {
        email: 'emma.artist@creativestudios.com',
        name: 'Emma Rodriguez',
        password: hashedPassword,
        role: Role.ARTIST,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'david.designer@creativestudios.com',
        name: 'David Kim',
        password: hashedPassword,
        role: Role.ARTIST,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'lisa.illustrator@creativestudios.com',
        name: 'Lisa Thompson',
        password: hashedPassword,
        role: Role.ARTIST,
        organisationId: creativeStudios.id,
      },
    }),
  ]);

  // Stages for Creative Studios
  const cs_stages = await Promise.all([
    prisma.stage.create({
      data: {
        name: 'Initial Consultation',
        description: 'Discussing project requirements with client',
        color: '#3B82F6',
        organisationId: creativeStudios.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Concept Development',
        description: 'Creating initial concepts and sketches',
        color: '#8B5CF6',
        organisationId: creativeStudios.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Client Review',
        description: 'Waiting for client feedback',
        color: '#F59E0B',
        organisationId: creativeStudios.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Production',
        description: 'Creating final artwork',
        color: '#10B981',
        organisationId: creativeStudios.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Final Delivery',
        description: 'Delivering completed work to client',
        color: '#06B6D4',
        organisationId: creativeStudios.id,
      },
    }),
  ]);

  // Workflows for Creative Studios
  const cs_workflow1 = await prisma.workflow.create({
    data: {
      name: 'Standard Art Commission',
      description: 'Standard workflow for commissioned artwork',
      organisationId: creativeStudios.id,
      createdById: cs_admin.id,
      isActive: true,
    },
  });

  const cs_workflow2 = await prisma.workflow.create({
    data: {
      name: 'Express Design Service',
      description: 'Fast-track workflow for urgent projects',
      organisationId: creativeStudios.id,
      createdById: cs_admin.id,
      isActive: true,
    },
  });

  // Workflow stages for workflow 1
  await Promise.all([
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow1.id,
        stageId: cs_stages[0].id,
        order: 1,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow1.id,
        stageId: cs_stages[1].id,
        order: 2,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow1.id,
        stageId: cs_stages[2].id,
        order: 3,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow1.id,
        stageId: cs_stages[3].id,
        order: 4,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow1.id,
        stageId: cs_stages[4].id,
        order: 5,
      },
    }),
  ]);

  // Workflow stages for workflow 2 (express - skips client review)
  await Promise.all([
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow2.id,
        stageId: cs_stages[0].id,
        order: 1,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow2.id,
        stageId: cs_stages[1].id,
        order: 2,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow2.id,
        stageId: cs_stages[3].id,
        order: 3,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: cs_workflow2.id,
        stageId: cs_stages[4].id,
        order: 4,
      },
    }),
  ]);

  // Lists for Creative Studios
  const cs_lists = await Promise.all([
    prisma.list.create({
      data: {
        name: 'Q4 Priority Projects',
        userId: cs_clients[0].id,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.list.create({
      data: {
        name: 'Brand Redesign Collection',
        userId: cs_clients[1].id,
        organisationId: creativeStudios.id,
      },
    }),
    prisma.list.create({
      data: {
        name: 'Marketing Campaign Assets',
        userId: cs_clients[2].id,
        organisationId: creativeStudios.id,
      },
    }),
  ]);

  // Orders for Creative Studios
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const twoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  await Promise.all([
    // PENDING orders
    prisma.order.create({
      data: {
        title: 'Corporate Logo Redesign',
        description: 'Modern, minimalist logo for tech company rebrand',
        status: OrderStatus.PENDING,
        clientId: cs_clients[0].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[0].id,
        listId: cs_lists[0].id,
        tag: 'branding',
        scheduledStartTime: tomorrow,
        scheduledEndTime: twoWeeks,
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Product Packaging Design',
        description: 'Eco-friendly packaging design for new product line',
        status: OrderStatus.PENDING,
        clientId: cs_clients[1].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[0].id,
        tag: 'packaging',
        scheduled: false,
        inList: false,
      },
    }),

    // IN_PROGRESS orders
    prisma.order.create({
      data: {
        title: 'Website Hero Illustrations',
        description: 'Set of 5 custom illustrations for homepage sections',
        status: OrderStatus.IN_PROGRESS,
        clientId: cs_clients[0].id,
        artistId: cs_artists[0].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[1].id,
        listId: cs_lists[0].id,
        tag: 'illustration',
        startTime: threeDaysAgo,
        scheduledStartTime: fiveDaysAgo,
        scheduledEndTime: nextWeek,
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Social Media Content Pack',
        description: '30 branded social media graphics for Instagram and LinkedIn',
        status: OrderStatus.IN_PROGRESS,
        clientId: cs_clients[1].id,
        artistId: cs_artists[1].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow2.id,
        currentStageId: cs_stages[3].id,
        listId: cs_lists[1].id,
        tag: 'social-media',
        startTime: twoDaysAgo,
        scheduledStartTime: threeDaysAgo,
        scheduledEndTime: tomorrow,
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Annual Report Infographics',
        description: 'Data visualization and infographics for annual report',
        status: OrderStatus.IN_PROGRESS,
        clientId: cs_clients[2].id,
        artistId: cs_artists[2].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[2].id,
        listId: cs_lists[2].id,
        tag: 'infographic',
        startTime: fiveDaysAgo,
        scheduled: false,
        inList: true,
      },
    }),

    // COMPLETED orders
    prisma.order.create({
      data: {
        title: 'Brand Style Guide',
        description: 'Comprehensive brand guidelines document with color palette, typography, and usage rules',
        status: OrderStatus.COMPLETED,
        clientId: cs_clients[0].id,
        artistId: cs_artists[0].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[4].id,
        listId: cs_lists[0].id,
        tag: 'branding',
        startTime: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        endTime: fiveDaysAgo,
        scheduledStartTime: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000),
        scheduledEndTime: weekAgo,
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Trade Show Booth Graphics',
        description: 'Large format graphics for 10x10 trade show booth',
        status: OrderStatus.COMPLETED,
        clientId: cs_clients[1].id,
        artistId: cs_artists[1].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow2.id,
        currentStageId: cs_stages[4].id,
        tag: 'print',
        startTime: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        endTime: weekAgo,
        scheduled: false,
        inList: false,
      },
    }),

    // CANCELLED order
    prisma.order.create({
      data: {
        title: 'Mascot Character Design',
        description: 'Cartoon mascot for brand - project cancelled due to budget cuts',
        status: OrderStatus.CANCELLED,
        clientId: cs_clients[2].id,
        artistId: cs_artists[2].id,
        organisationId: creativeStudios.id,
        workflowId: cs_workflow1.id,
        currentStageId: cs_stages[1].id,
        tag: 'character-design',
        startTime: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        endTime: threeDaysAgo,
        scheduled: false,
        inList: false,
      },
    }),
  ]);

  console.log('✅ Creative Studios setup completed!');

  // ===== ORGANISATION 2: Digital Arts Agency =====
  console.log('🏢 Creating Organisation 2: Digital Arts Agency...');
  const digitalArts = await prisma.organisation.create({
    data: {
      name: 'Digital Arts Agency',
      email: 'hello@digitalartsagency.com',
      phone: '+1-555-0200',
      address: '456 Design Avenue, San Francisco, CA 94102',
    },
  });

  // Users for Digital Arts Agency
  const da_superAdmin = await prisma.user.create({
    data: {
      email: 'owner@digitalartsagency.com',
      name: 'Rachel Green',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
      organisationId: digitalArts.id,
    },
  });

  const da_admin = await prisma.user.create({
    data: {
      email: 'pm@digitalartsagency.com',
      name: 'Tom Anderson',
      password: hashedPassword,
      role: Role.ADMIN,
      organisationId: digitalArts.id,
    },
  });

  const da_clients = await Promise.all([
    prisma.user.create({
      data: {
        email: 'jennifer.lopez@fashionbrand.com',
        name: 'Jennifer Lopez',
        password: hashedPassword,
        role: Role.CLIENT,
        organisationId: digitalArts.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'robert.smith@foodservice.com',
        name: 'Robert Smith',
        password: hashedPassword,
        role: Role.CLIENT,
        organisationId: digitalArts.id,
      },
    }),
  ]);

  const da_artists = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alex.graphic@digitalartsagency.com',
        name: 'Alex Martinez',
        password: hashedPassword,
        role: Role.ARTIST,
        organisationId: digitalArts.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'sophia.creative@digitalartsagency.com',
        name: 'Sophia Lee',
        password: hashedPassword,
        role: Role.ARTIST,
        organisationId: digitalArts.id,
      },
    }),
  ]);

  // Stages for Digital Arts Agency
  const da_stages = await Promise.all([
    prisma.stage.create({
      data: {
        name: 'Briefing',
        description: 'Understanding project scope and requirements',
        color: '#EF4444',
        organisationId: digitalArts.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Design Draft',
        description: 'Creating initial design mockups',
        color: '#F97316',
        organisationId: digitalArts.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Revisions',
        description: 'Implementing client feedback',
        color: '#FBBF24',
        organisationId: digitalArts.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Finalization',
        description: 'Final touches and quality check',
        color: '#34D399',
        organisationId: digitalArts.id,
      },
    }),
  ]);

  // Workflow for Digital Arts Agency
  const da_workflow = await prisma.workflow.create({
    data: {
      name: 'Digital Design Process',
      description: 'Our standard digital design workflow',
      organisationId: digitalArts.id,
      createdById: da_admin.id,
      isActive: true,
    },
  });

  await Promise.all([
    prisma.workflowStage.create({
      data: {
        workflowId: da_workflow.id,
        stageId: da_stages[0].id,
        order: 1,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: da_workflow.id,
        stageId: da_stages[1].id,
        order: 2,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: da_workflow.id,
        stageId: da_stages[2].id,
        order: 3,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: da_workflow.id,
        stageId: da_stages[3].id,
        order: 4,
      },
    }),
  ]);

  // Lists for Digital Arts Agency
  const da_lists = await Promise.all([
    prisma.list.create({
      data: {
        name: 'Spring Collection Launch',
        userId: da_clients[0].id,
        organisationId: digitalArts.id,
      },
    }),
    prisma.list.create({
      data: {
        name: 'Restaurant Menu Designs',
        userId: da_clients[1].id,
        organisationId: digitalArts.id,
      },
    }),
  ]);

  // Orders for Digital Arts Agency
  await Promise.all([
    prisma.order.create({
      data: {
        title: 'E-commerce Banner Ads',
        description: 'Responsive banner ads for spring sale campaign',
        status: OrderStatus.IN_PROGRESS,
        clientId: da_clients[0].id,
        artistId: da_artists[0].id,
        organisationId: digitalArts.id,
        workflowId: da_workflow.id,
        currentStageId: da_stages[1].id,
        listId: da_lists[0].id,
        tag: 'web-design',
        startTime: yesterday,
        scheduledStartTime: twoDaysAgo,
        scheduledEndTime: nextWeek,
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Restaurant Menu Design',
        description: 'Elegant menu design for fine dining restaurant',
        status: OrderStatus.PENDING,
        clientId: da_clients[1].id,
        organisationId: digitalArts.id,
        workflowId: da_workflow.id,
        currentStageId: da_stages[0].id,
        listId: da_lists[1].id,
        tag: 'print',
        scheduledStartTime: tomorrow,
        scheduledEndTime: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        scheduled: true,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Email Newsletter Template',
        description: 'Branded HTML email template for marketing campaigns',
        status: OrderStatus.COMPLETED,
        clientId: da_clients[0].id,
        artistId: da_artists[1].id,
        organisationId: digitalArts.id,
        workflowId: da_workflow.id,
        currentStageId: da_stages[3].id,
        tag: 'email-design',
        startTime: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        endTime: twoDaysAgo,
        scheduled: false,
        inList: false,
      },
    }),
  ]);

  console.log('✅ Digital Arts Agency setup completed!');

  // ===== ORGANISATION 3: Freelance Design Hub =====
  console.log('🏢 Creating Organisation 3: Freelance Design Hub...');
  const freelanceHub = await prisma.organisation.create({
    data: {
      name: 'Freelance Design Hub',
      email: 'contact@freelancedesignhub.com',
      phone: '+1-555-0300',
      address: '789 Creative Lane, Austin, TX 78701',
    },
  });

  // Users for Freelance Design Hub (smaller team)
  const fh_admin = await prisma.user.create({
    data: {
      email: 'admin@freelancedesignhub.com',
      name: 'Chris Taylor',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
      organisationId: freelanceHub.id,
    },
  });

  const fh_client = await prisma.user.create({
    data: {
      email: 'amanda.jones@nonprofit.org',
      name: 'Amanda Jones',
      password: hashedPassword,
      role: Role.CLIENT,
      organisationId: freelanceHub.id,
    },
  });

  const fh_artist = await prisma.user.create({
    data: {
      email: 'jordan.designer@freelancedesignhub.com',
      name: 'Jordan Williams',
      password: hashedPassword,
      role: Role.ARTIST,
      organisationId: freelanceHub.id,
    },
  });

  // Simple stages for Freelance Hub
  const fh_stages = await Promise.all([
    prisma.stage.create({
      data: {
        name: 'To Do',
        description: 'Projects waiting to start',
        color: '#94A3B8',
        organisationId: freelanceHub.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'In Progress',
        description: 'Currently working on',
        color: '#3B82F6',
        organisationId: freelanceHub.id,
      },
    }),
    prisma.stage.create({
      data: {
        name: 'Done',
        description: 'Completed projects',
        color: '#22C55E',
        organisationId: freelanceHub.id,
      },
    }),
  ]);

  // Simple workflow
  const fh_workflow = await prisma.workflow.create({
    data: {
      name: 'Simple Project Flow',
      description: 'Basic workflow for freelance projects',
      organisationId: freelanceHub.id,
      createdById: fh_admin.id,
      isActive: true,
    },
  });

  await Promise.all([
    prisma.workflowStage.create({
      data: {
        workflowId: fh_workflow.id,
        stageId: fh_stages[0].id,
        order: 1,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: fh_workflow.id,
        stageId: fh_stages[1].id,
        order: 2,
      },
    }),
    prisma.workflowStage.create({
      data: {
        workflowId: fh_workflow.id,
        stageId: fh_stages[2].id,
        order: 3,
      },
    }),
  ]);

  // List for Freelance Hub
  const fh_list = await prisma.list.create({
    data: {
      name: 'Nonprofit Campaign',
      userId: fh_client.id,
      organisationId: freelanceHub.id,
    },
  });

  // Orders for Freelance Hub
  await Promise.all([
    prisma.order.create({
      data: {
        title: 'Charity Event Poster',
        description: 'Eye-catching poster design for fundraising event',
        status: OrderStatus.IN_PROGRESS,
        clientId: fh_client.id,
        artistId: fh_artist.id,
        organisationId: freelanceHub.id,
        workflowId: fh_workflow.id,
        currentStageId: fh_stages[1].id,
        listId: fh_list.id,
        tag: 'poster',
        startTime: yesterday,
        scheduled: false,
        inList: true,
      },
    }),
    prisma.order.create({
      data: {
        title: 'Donation Page Graphics',
        description: 'Graphics for online donation landing page',
        status: OrderStatus.PENDING,
        clientId: fh_client.id,
        organisationId: freelanceHub.id,
        workflowId: fh_workflow.id,
        currentStageId: fh_stages[0].id,
        tag: 'web-graphics',
        scheduled: false,
        inList: false,
      },
    }),
  ]);

  console.log('✅ Freelance Design Hub setup completed!');

  // Summary
  const totalUsers = await prisma.user.count();
  const totalOrders = await prisma.order.count();
  const totalLists = await prisma.list.count();
  const totalOrganisations = await prisma.organisation.count();
  const totalWorkflows = await prisma.workflow.count();
  const totalStages = await prisma.stage.count();

  console.log('\n🎉 Database seeding completed successfully!\n');
  console.log('📊 Summary:');
  console.log(`   - Organisations: ${totalOrganisations}`);
  console.log(`   - Users: ${totalUsers}`);
  console.log(`   - Lists: ${totalLists}`);
  console.log(`   - Orders: ${totalOrders}`);
  console.log(`   - Workflows: ${totalWorkflows}`);
  console.log(`   - Stages: ${totalStages}`);
  console.log('\n🔐 All users have password: password123\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });