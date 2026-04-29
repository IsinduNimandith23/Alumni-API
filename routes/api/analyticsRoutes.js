const express = require("express");
const router = express.Router();
const analyticsController = require("../../controllers/analyticsController");

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Platform analytics endpoints (no auth required)
 */

/**
 * @swagger
 * /api/v1/analytics/overview:
 *   get:
 *     summary: Platform overview statistics
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Overview stats returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalAlumni:   { type: integer, example: 42 }
 *                 verifiedAlumni: { type: integer, example: 38 }
 *                 totalBids:     { type: integer, example: 120 }
 *                 featuredToday: { type: boolean, example: true }
 */
router.get("/overview", analyticsController.getOverview);

/**
 * @swagger
 * /api/v1/analytics/top-job-titles:
 *   get:
 *     summary: Top 10 job titles held by alumni
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of job title counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:   { type: string,  example: "Software Engineer" }
 *                   count: { type: integer, example: 8 }
 */
router.get("/top-job-titles", analyticsController.getTopJobTitles);

/**
 * @swagger
 * /api/v1/analytics/top-employers:
 *   get:
 *     summary: Top 10 employers of alumni
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of employer counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:   { type: string,  example: "Google" }
 *                   count: { type: integer, example: 5 }
 */
router.get("/top-employers", analyticsController.getTopEmployers);

/**
 * @swagger
 * /api/v1/analytics/top-certifications:
 *   get:
 *     summary: Top 10 certifications held by alumni
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of certification counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:   { type: string,  example: "AWS Solutions Architect" }
 *                   count: { type: integer, example: 12 }
 */
router.get("/top-certifications", analyticsController.getTopCertifications);

/**
 * @swagger
 * /api/v1/analytics/top-certification-providers:
 *   get:
 *     summary: Top 10 certification providers
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of provider counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:   { type: string,  example: "AWS" }
 *                   count: { type: integer, example: 20 }
 */
router.get("/top-certification-providers", analyticsController.getTopCertificationProviders);

/**
 * @swagger
 * /api/v1/analytics/certification-trends:
 *   get:
 *     summary: Certification completion trends over time
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of monthly certification counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:   { type: string,  example: "2024-03" }
 *                   count: { type: integer, example: 7 }
 */
router.get("/certification-trends", analyticsController.getCertificationTrends);

/**
 * @swagger
 * /api/v1/analytics/alumni-list:
 *   get:
 *     summary: List all verified alumni with basic profile info
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of alumni profiles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   fullName:      { type: string,  example: "Jane Doe" }
 *                   linkedinUrl:   { type: string,  example: "https://linkedin.com/in/janedoe" }
 *                   profileImage:  { type: string,  example: "/uploads/profile.jpg" }
 *                   isFeaturedToday: { type: boolean, example: false }
 */
router.get("/alumni-list", analyticsController.getAlumniList);

module.exports = router;
