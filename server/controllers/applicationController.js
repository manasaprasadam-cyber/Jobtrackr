const mongoose = require('mongoose');
const Application = require('../models/Application');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIELDS = ['company', 'role', 'status', 'appliedDate', 'jobLink', 'notes'];
const pick = (body) =>
  FIELDS.reduce((acc, f) => (body[f] !== undefined ? { ...acc, [f]: body[f] } : acc), {});

// GET /api/applications?status=&search=&page=&limit=
exports.getApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ company: rx }, { role: rx }];
    }

    const [items, total] = await Promise.all([
      Application.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(filter),
    ]);

    res.json({ items, page, pages: Math.ceil(total / limit), total });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/stats
exports.getStats = async (req, res, next) => {
  try {
    const rows = await Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user._id) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
    rows.forEach((r) => (stats[r._id] = r.count));
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    res.json({ total, ...stats });
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
exports.createApplication = async (req, res, next) => {
  try {
    const app = await Application.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
exports.getApplication = async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id
exports.updateApplication = async (req, res, next) => {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
exports.deleteApplication = async (req, res, next) => {
  try {
    const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
};
