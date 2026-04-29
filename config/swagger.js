const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Alumni Influencer Platform API",
      version: "1.0.0",
      description: "API documentation for the Alumni Influencer Platform",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "API Key",
        },
      },
      schemas: {
        FeaturedAlumnus: {
          type: "object",
          properties: {
            fullName: { type: "string", example: "Jane Doe" },
            email: { type: "string", example: "jane@westminster.ac.uk" },
            bio: { type: "string", example: "Software engineer and alumni mentor." },
            linkedinUrl: { type: "string", example: "https://linkedin.com/in/janedoe" },
            profileImage: { type: "string", example: "/uploads/profile.jpg" },
            degrees: { type: "array", items: { type: "object" } },
            certifications: { type: "array", items: { type: "object" } },
            licences: { type: "array", items: { type: "object" } },
            courses: { type: "array", items: { type: "object" } },
            employmentHistory: { type: "array", items: { type: "object" } },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Invalid or revoked API key" },
          },
        },
      },
    },
  },
  apis: ["./routes/api/*.js", "./routes/web/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = setupSwagger;