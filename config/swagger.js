const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Alumni Influencer Platform API",
      version: "1.0.0",
      description: `
## Authentication

All protected endpoints require a Bearer token in the \`Authorization\` header:

\`\`\`
Authorization: Bearer aip_<your-api-key>
\`\`\`

Generate keys at **/developer/api-keys** in the web app.

## Permission Scopes

API keys are scoped to specific client applications. A key missing the required scope receives **403 Forbidden**.

| Scope | Client | Grants Access To |
|---|---|---|
| \`read:alumni_of_day\` | Mobile AR App | \`/featured-alumnus\` |
| \`read:alumni\` | Analytics Dashboard | \`/analytics/alumni-list\`, \`/analytics/filter-options\` |
| \`read:analytics\` | Analytics Dashboard | All other \`/analytics/*\` endpoints |
| \`read:donations\` | Donation Portal | Donation-related endpoints |

## Rate Limiting

All API endpoints are rate-limited. Exceeding the limit returns **429 Too Many Requests**.
      `,
    },
    servers: [
      { url: "http://localhost:3000", description: "Development server" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "API Key",
          description: "Paste your API key (the full `aip_...` string shown at creation).",
        },
      },
      schemas: {
        // ── Shared primitives ──────────────────────────────────────────────
        CountItem: {
          type: "object",
          properties: {
            _id:   { type: "string",  description: "Group label (job title, employer, etc.)" },
            count: { type: "integer", description: "Number of alumni in this group" },
          },
        },
        MonthlyCount: {
          type: "object",
          properties: {
            _id: {
              type: "object",
              properties: {
                year:  { type: "integer", example: 2024 },
                month: { type: "integer", example: 3, description: "1 = January" },
              },
            },
            count: { type: "integer", example: 7 },
          },
        },
        // ── Featured alumnus ──────────────────────────────────────────────
        FeaturedAlumnus: {
          type: "object",
          properties: {
            profile: {
              type: "object",
              properties: {
                bio:             { type: "string",  example: "Software engineer and alumni mentor." },
                linkedinUrl:     { type: "string",  example: "https://linkedin.com/in/janedoe" },
                profileImage:    { type: "string",  example: "/uploads/profile.jpg" },
                programme:       { type: "string",  example: "BSc Computer Science" },
                graduationYear:  { type: "integer", example: 2022 },
                isFeaturedToday: { type: "boolean", example: true },
              },
            },
            user: {
              type: "object",
              properties: {
                fullName: { type: "string", example: "Jane Doe" },
                email:    { type: "string", example: "jane@westminster.ac.uk" },
              },
            },
            employment: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  companyName:    { type: "string",  example: "Google" },
                  jobTitle:       { type: "string",  example: "Software Engineer" },
                  industrySector: { type: "string",  example: "Technology" },
                  location:       { type: "string",  example: "London" },
                  startDate:      { type: "string",  format: "date", example: "2022-07-01" },
                  endDate:        { type: "string",  format: "date", example: null },
                  description:    { type: "string",  example: "Backend infrastructure team." },
                },
              },
            },
            certifications: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title:          { type: "string", example: "AWS Solutions Architect" },
                  provider:       { type: "string", example: "Amazon" },
                  officialUrl:    { type: "string", example: "https://aws.amazon.com/certification/" },
                  completionDate: { type: "string", format: "date", example: "2023-03-15" },
                },
              },
            },
          },
        },
        // ── Overview ──────────────────────────────────────────────────────
        Overview: {
          type: "object",
          properties: {
            totalAlumni:            { type: "integer", example: 42 },
            totalCertifications:    { type: "integer", example: 130 },
            totalEmploymentRecords: { type: "integer", example: 89 },
            featuredAlumni:         { type: "integer", example: 1 },
          },
        },
        // ── Alumni list item ──────────────────────────────────────────────
        AlumnusListItem: {
          type: "object",
          properties: {
            _id:             { type: "string",  example: "664abc123def456" },
            bio:             { type: "string",  example: "Passionate engineer." },
            linkedinUrl:     { type: "string",  example: "https://linkedin.com/in/janedoe" },
            profileImage:    { type: "string",  example: "/uploads/photo.jpg" },
            programme:       { type: "string",  example: "BSc Computer Science" },
            graduationYear:  { type: "integer", example: 2022 },
            isFeaturedToday: { type: "boolean", example: false },
            userId: {
              type: "object",
              properties: {
                fullName: { type: "string", example: "Jane Doe" },
                email:    { type: "string", example: "jane@westminster.ac.uk" },
              },
            },
          },
        },
        // ── Filter options ────────────────────────────────────────────────
        FilterOptions: {
          type: "object",
          properties: {
            programmes:      { type: "array", items: { type: "string" }, example: ["BSc Computer Science", "MBA"] },
            graduationYears: { type: "array", items: { type: "integer" }, example: [2024, 2023, 2022] },
          },
        },
        // ── Error ─────────────────────────────────────────────────────────
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Invalid or revoked API key" },
          },
        },
      },
      // Reusable response definitions
      responses: {
        Unauthorized: {
          description: "Missing, invalid, revoked, or expired API key",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: { message: "Invalid or revoked API key" },
            },
          },
        },
        Forbidden: {
          description: "API key does not have the required scope for this endpoint",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: { message: "Forbidden: this API key does not have the 'read:analytics' permission" },
            },
          },
        },
        TooManyRequests: {
          description: "Rate limit exceeded",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: { message: "Too many requests, please try again later." },
            },
          },
        },
      },
    },
  },
  apis: ["./routes/api/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "Alumni API Docs",
  }));
};

module.exports = setupSwagger;
