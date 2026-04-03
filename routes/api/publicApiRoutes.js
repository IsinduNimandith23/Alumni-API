const express = require("express");
const router = express.Router();

const publicApiController = require("../../controllers/publicApiController");
const { requireApiKey } = require("../../middlewares/apiKeyMiddleware");
const { apiLimiter } = require("../../middlewares/rateLimitMiddleware");

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Health check
 *     description: Returns service health status for setup and monitoring checks.
 *     tags:
 *       - Public API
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
 *     description: Returns the currently active featured alumnus profile and related profile data.
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Public API
 *     responses:
 *       200:
 *         description: Featured alumnus returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FeaturedAlumnus'
 *       401:
 *         description: Missing, invalid, revoked, or expired API key
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No featured alumnus found for today
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/featured-alumnus", apiLimiter, requireApiKey, publicApiController.getFeaturedAlumnusApi);

module.exports = router;