import swaggerJsdoc, { Options } from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options: Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Multi-Tenant SaaS API",
      version: "1.0.0",
      description: "API documentation for multi-tenant SaaS backend",
    },
    servers: [
      {
        url: "http://localhost:3001/api",
        description: "Local server",
      },
    ],
  },
  // Path to your route files where you'll add Swagger annotations
apis: ["./src/routes/*.ts"]

};

export const swaggerSpec = swaggerJsdoc(options);
export const swaggerUiMiddleware = swaggerUi;
