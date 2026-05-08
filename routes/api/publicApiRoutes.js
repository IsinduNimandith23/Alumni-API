const express = require("express");
const router = express.Router();

const publicApiController = require("../../controllers/publicApiController");
const { requireApiKey, requireScope } = require("../../middlewares/apiKeyMiddleware");
const { apiLimiter } = require("../../middlewares/rateLimitMiddleware");

/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: Service status
 *   - name: Mobile AR App
 *     description: Endpoints for the Mobile AR App client — requires `read:alumni_of_day` scope
 */

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Health check
 *     description: Returns service health status. No authentication required. Use this to verify the server is reachable before making authenticated requests.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 */
router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

/**
 * @swagger
 * /api/v1/featured-alumnus:
 *   get:
 *     summary: Get today's featured alumnus
 *     description: |
 *       Returns the alumnus selected as "Alumni of the Day" by the nightly blind bidding system.
 *       Includes full profile details, employment history, and certifications for AR display.
 *
 *       **Required scope:** `read:alumni_of_day`
 *     security:
 *       - bearerAuth: []
 *     tags: [Mobile AR App]
 *     responses:
 *       200:
 *         description: Featured alumnus returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/FeaturedAlumnus'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: No alumnus is featured today
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               message: No featured alumnus for today
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.get(
  "/featured-alumnus",
  apiLimiter,
  requireApiKey,
  requireScope("read:alumni_of_day"),
  publicApiController.getFeaturedAlumnusApi
);

module.exports = router;
