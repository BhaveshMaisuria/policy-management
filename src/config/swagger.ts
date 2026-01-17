import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Policy Management API",
      version: "1.0.0",
    },
    servers: [{ url: "http://localhost:4000/api/v1" }],
  },
  apis: ["./src/routes/**/*.ts", "./dist/routes/**/*.js"],
});
