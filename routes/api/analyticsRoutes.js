const express = require("express");
const router = express.Router();
const analyticsController = require("../../controllers/analyticsController");
const { requireApiKey, requireScope } = require("../../middlewares/apiKeyMiddleware");
const { apiLimiter } = require("../../middlewares/rateLimitMiddleware");

// All analytics endpoints require a valid API key with read:analytics scope.
// requireApiKey validates and attaches the key; requireScope checks the permission.
router.use(apiLimiter, requireApiKey, requireScope("read:analytics"));

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: |
 *     University analytics endpoints — requires `read:analytics` scope.
 *     All responses are wrapped in `{ success: true, data: ... }`.
 *     Aggregation results use `{ _id: string, count: integer }` items unless noted otherwise.
 */

// ── Overview ──────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/overview:
 *   get:
 *     summary: Platform overview statistics
 *     description: |
 *       Returns headline counts used by the dashboard stat cards.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Overview statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Overview'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/overview", analyticsController.getOverview);

// ── Employment ────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/top-job-titles:
 *   get:
 *     summary: Top 10 job titles held by alumni
 *     description: |
 *       Returns job titles grouped and counted across all alumni employment records,
 *       sorted by frequency descending. Useful for identifying the most common career outcomes.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of job title counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "Software Engineer", count: 12 }
 *                 - { _id: "Data Analyst", count: 8 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/top-job-titles", analyticsController.getTopJobTitles);

/**
 * @swagger
 * /api/v1/analytics/top-employers:
 *   get:
 *     summary: Top 10 employers of alumni
 *     description: |
 *       Returns companies grouped and counted across all alumni employment records.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of employer counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "Google", count: 5 }
 *                 - { _id: "HSBC", count: 4 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/top-employers", analyticsController.getTopEmployers);

/**
 * @swagger
 * /api/v1/analytics/industry-sectors:
 *   get:
 *     summary: Employment counts by industry sector
 *     description: |
 *       Groups alumni employment records by industry sector (e.g. Technology, Finance).
 *       Excludes records where the sector field was left blank.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of sector counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "Technology", count: 18 }
 *                 - { _id: "Finance", count: 11 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/industry-sectors", analyticsController.getIndustrySectors);

/**
 * @swagger
 * /api/v1/analytics/geographic-distribution:
 *   get:
 *     summary: Alumni counts by location
 *     description: |
 *       Groups alumni employment records by location (city or country).
 *       Useful for understanding where graduates are working post-graduation.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of location counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "London", count: 22 }
 *                 - { _id: "Manchester", count: 7 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/geographic-distribution", analyticsController.getGeographicDistribution);

// ── Certifications ────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/top-certifications:
 *   get:
 *     summary: Top 10 certifications held by alumni
 *     description: |
 *       Returns certification titles grouped and counted across all alumni profiles.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of certification counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "AWS Solutions Architect", count: 12 }
 *                 - { _id: "Google Cloud Professional", count: 9 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/top-certifications", analyticsController.getTopCertifications);

/**
 * @swagger
 * /api/v1/analytics/top-certification-providers:
 *   get:
 *     summary: Top 10 certification providers
 *     description: |
 *       Groups certifications by the awarding body (e.g. Amazon, Microsoft, Google).
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of provider counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "Amazon", count: 20 }
 *                 - { _id: "Microsoft", count: 15 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/top-certification-providers", analyticsController.getTopCertificationProviders);

/**
 * @swagger
 * /api/v1/analytics/certification-trends:
 *   get:
 *     summary: Monthly certification completion counts
 *     description: |
 *       Returns a time-series of how many certifications alumni completed each calendar month.
 *       Useful for identifying growth spikes in professional development activity.
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Array of monthly counts sorted oldest-first
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MonthlyCount'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: { year: 2024, month: 1 }, count: 4 }
 *                 - { _id: { year: 2024, month: 3 }, count: 9 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/certification-trends", analyticsController.getCertificationTrends);

// ── Skills gap ────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/skills-gap:
 *   get:
 *     summary: Curriculum skills gap analysis
 *     description: |
 *       Identifies skills alumni independently acquired post-graduation by merging
 *       certification titles and professional course titles into a single ranked list.
 *
 *       A high count for a skill that is **not** in the university curriculum signals a
 *       gap — graduates are paying to learn it themselves because the programme did not
 *       cover it. Returns up to 20 skills sorted by combined count descending.
 *
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Ranked list of post-graduation skills (curriculum gap signals)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CountItem'
 *             example:
 *               success: true
 *               data:
 *                 - { _id: "Docker", count: 31 }
 *                 - { _id: "Kubernetes", count: 27 }
 *                 - { _id: "Agile/Scrum", count: 24 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/skills-gap", analyticsController.getSkillsGap);

// ── Alumni list ───────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/alumni-list:
 *   get:
 *     summary: List alumni profiles with optional filters
 *     description: |
 *       Returns all alumni profiles. Supports optional filtering by programme,
 *       graduation year, and industry sector. Profiles are sorted newest-first.
 *
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: programme
 *         schema:
 *           type: string
 *         description: Exact programme name to filter by (e.g. `BSc Computer Science`)
 *         example: BSc Computer Science
 *       - in: query
 *         name: graduationYear
 *         schema:
 *           type: integer
 *         description: Four-digit graduation year to filter by
 *         example: 2022
 *       - in: query
 *         name: industrySector
 *         schema:
 *           type: string
 *         description: Industry sector string (partial match, case-insensitive)
 *         example: Technology
 *     responses:
 *       200:
 *         description: Array of matching alumni profiles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AlumnusListItem'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/alumni-list", analyticsController.getAlumniList);

// ── Filter options ────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/analytics/filter-options:
 *   get:
 *     summary: Available filter values for dropdowns
 *     description: |
 *       Returns the distinct set of programmes and graduation years present in the
 *       database. Use this to populate filter dropdowns before calling `/alumni-list`.
 *
 *       **Required scope:** `read:analytics`
 *     security:
 *       - bearerAuth: []
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Available filter options
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/FilterOptions'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get("/filter-options", analyticsController.getFilterOptions);

module.exports = router;
