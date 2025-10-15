// Integration services data for MCP settings page
// Based on Builder.io MCP integrations

export interface Integration {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  status: 'active' | 'coming-soon' | 'beta';
  action: 'connect' | 'external-link';
  actionText: string;
  externalUrl?: string;
}

export const integrations: Integration[] = [
  {
    id: 'supabase',
    name: 'Supabase',
    description: 'Add and manage data and authentication with Supabase.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2F6053a50b693545b4843fb279bc6b7431',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'netlify',
    name: 'Netlify',
    description: 'Deploy and manage your Kooder projects to Netlify.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Fb72f288ea00b425f94846bc37172084b',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Connect your Figma account to import designs into Kooder.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2F396ea623c5934693b1e86efa8fd80c9c',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'neon',
    name: 'Neon',
    description: 'Add and manage data and authentication with Neon',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2F327daf0449224ad6aa34e2a5294c6ad5',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect to nearly 8,000 apps through Zapier.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fdaaa205c35f34ae59b2089b3e72222a0',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Manage payments, subscriptions, and customers with Stripe.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Fbb94aaa24e35453b8d1fcc3e0a7723cd',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'builder-cms',
    name: 'Builder CMS',
    description: 'Manage your Builder.io CMS content, models, and assets',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Ff281fff3bb394d90a3b1e4e4eba14c59',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Read and write from Linear tickets',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Fcb9d798d7075402691b26aa7c9c967cc',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Create pages, query databases, and manage your Notion workspace through AI via official Notion MCP server',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2F795248bfe4e3489fbaf3f7d638f0d39d',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'sentry',
    name: 'Sentry',
    description: 'Access Sentry issues, errors, and debugging data.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2F7bbef801abd34847b157999f8a2b90ad',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'context7',
    name: 'Context7',
    description: 'Up to date docs for any library or framework',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Ffc0782469cd94820a863eaffd0ec0e2b',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'semgrep',
    name: 'Semgrep',
    description: 'Scan code for security vulnerabilities for more secure vibe coding',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2F439e36e149134f3081102924291c97aa',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'prisma-postgres',
    name: 'Prisma Postgres',
    description: 'Interact with your Prisma Postgres database',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fa039a82274f1491cb1fa3881c73266a8%2Fb543470ca9fe4638bcfbc123086555d3',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    description: 'Deploy projects, view logs, manage domains, and more via Vercel MCP',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fca074a7b2f7f4afc9df7285338a3d2dc',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
  },
  {
    id: 'convex',
    name: 'Convex',
    description: 'Interact with your Convex database and backend services.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Fdd6767954d42450cb4ec55c556bcb039',
    status: 'coming-soon',
    action: 'connect',
    actionText: 'Connect',
  },
];
