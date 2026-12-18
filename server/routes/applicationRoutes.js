const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { STATUSES } = require('../models/Application');
const c = require('../controllers/applicationController');

const idRule = param('id').isMongoId().withMessage('Invalid application ID');

const createRules = [
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('role').trim().notEmpty().withMessage('Role is required'),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('appliedDate').optional().isISO8601().withMessage('appliedDate must be a valid date'),
  body('jobLink').optional({ checkFalsy: true }).isURL().withMessage('jobLink must be a valid URL'),
  body('notes').optional().isLength({ max: 1000 }).withMessage('Notes max 1000 characters'),
];

const updateRules = [
  body('company').optional().trim().notEmpty().withMessage('Company cannot be empty'),
  body('role').optional().trim().notEmpty().withMessage('Role cannot be empty'),
  ...createRules.slice(2),
];

router.use(protect);

// NOTE: /stats ni /:id ki mundu pettali, lekapothe "stats" ni id anukuntundi
router.get('/stats', c.getStats);

router.route('/').get(c.getApplications).post(createRules, validate, c.createApplication);

router
  .route('/:id')
  .get(idRule, validate, c.getApplication)
  .put(idRule, updateRules, validate, c.updateApplication)
  .delete(idRule, validate, c.deleteApplication);

module.exports = router;
