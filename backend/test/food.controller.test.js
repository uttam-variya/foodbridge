"use strict";

// Unit tests for the role-aware food controller behaviour — getFoods,
// acceptFood and foodStats. Runs with Node's built-in test runner:
//
//   npm test          (i.e. node --test)
//
// The controllers are tested in isolation by stubbing the mongoose model
// statics (Food.find / findById / findOneAndUpdate / aggregate /
// countDocuments, User.countDocuments) — no database required.

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const Food = require("../src/models/food.model");
const User = require("../src/models/user.model");
const {
  getFoods,
  acceptFood,
  foodStats
} = require("../src/controllers/food.controller");

// --- Test doubles ---------------------------------------------------------

// Chainable thenable mimicking a mongoose query: .populate().sort() then awaited.
const chain = (value) => ({
  populate: () => chain(value),
  sort: () => chain(value),
  then: (resolve) => resolve(value)
});

// Fake food document with the instance methods the controller calls.
const doc = (overrides = {}) => ({
  _id: "food1",
  status: "pending",
  acceptedBy: null,
  populate: async () => undefined,
  ...overrides
});

const mockRes = () => {
  const res = { statusCode: null, body: null };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.body = body;
    return res;
  };
  return res;
};

const mockReq = (overrides = {}) => ({
  user: { id: "user1", role: "donor" },
  params: {},
  query: {},
  ...overrides
});

const next = (err) => {
  if (err) throw err;
};

// --- Save & restore model statics ----------------------------------------

const originals = {
  foodFind: Food.find,
  foodFindById: Food.findById,
  foodFindOneAndUpdate: Food.findOneAndUpdate,
  foodAggregate: Food.aggregate,
  foodCount: Food.countDocuments,
  userCount: User.countDocuments
};

beforeEach(() => {
  Food.find = () => chain([]);
  Food.findById = async () => doc();
  Food.findOneAndUpdate = async () => doc();
  Food.aggregate = async () => [];
  Food.countDocuments = async () => 0;
  User.countDocuments = async () => 0;
});

afterEach(() => {
  Food.find = originals.foodFind;
  Food.findById = originals.foodFindById;
  Food.findOneAndUpdate = originals.foodFindOneAndUpdate;
  Food.aggregate = originals.foodAggregate;
  Food.countDocuments = originals.foodCount;
  User.countDocuments = originals.userCount;
});

// --- getFoods: role-aware listing ----------------------------------------

test("getFoods: admin sees every donation", async () => {
  const foods = [{ _id: "a" }, { _id: "b" }];
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain(foods);
  };

  const res = mockRes();
  await getFoods(mockReq({ user: { id: "admin1", role: "admin" } }), res, next);

  assert.deepEqual(capturedFilter, {});
  assert.equal(res.body.success, true);
  assert.deepEqual(res.body.data, foods);
});

test("getFoods: volunteer sees pending donations", async () => {
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain([{ _id: "f1", status: "pending" }]);
  };

  const res = mockRes();
  await getFoods(mockReq({ user: { id: "v1", role: "volunteer" } }), res, next);

  assert.deepEqual(capturedFilter, { status: "pending", hiddenBy: { $ne: "v1" } });
  assert.equal(res.body.data.length, 1);
});

test("getFoods: ngo sees pending donations", async () => {
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain([]);
  };

  await getFoods(mockReq({ user: { id: "n1", role: "ngo" } }), mockRes(), next);

  assert.deepEqual(capturedFilter, { status: "pending", hiddenBy: { $ne: "n1" } });
});

test("getFoods: donor sees only their own donations", async () => {
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain([]);
  };

  await getFoods(mockReq({ user: { id: "d1", role: "donor" } }), mockRes(), next);

  assert.deepEqual(capturedFilter, { donor: "d1" });
});

test("getFoods: status query narrows the admin listing", async () => {
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain([]);
  };

  const req = mockReq({ user: { id: "admin1", role: "admin" }, query: { status: "pending" } });
  await getFoods(req, mockRes(), next);

  assert.deepEqual(capturedFilter, { status: "pending" });
});

test("getFoods: invalid status query is ignored", async () => {
  let capturedFilter = null;
  Food.find = (filter) => {
    capturedFilter = filter;
    return chain([]);
  };

  const req = mockReq({ user: { id: "admin1", role: "admin" }, query: { status: "bogus" } });
  await getFoods(req, mockRes(), next);

  assert.deepEqual(capturedFilter, {});
});

// --- acceptFood -----------------------------------------------------------

test("acceptFood: volunteer can accept a pending donation", async () => {
  Food.findById = async () => doc({ status: "pending" });
  let capturedUpdate = null;
  Food.findOneAndUpdate = async (query, update) => {
    capturedUpdate = { query, update };
    return doc({ status: "accepted", acceptedBy: "v1" });
  };

  const req = mockReq({ user: { id: "v1", role: "volunteer" }, params: { id: "f1" } });
  const res = mockRes();
  await acceptFood(req, res, next);

  assert.equal(res.body.success, true);
  assert.equal(res.body.data.status, "accepted");
  assert.equal(res.body.data.acceptedBy, "v1");
  assert.deepEqual(capturedUpdate.update, { status: "accepted", acceptedBy: "v1" });
});

test("acceptFood: 404 when the donation does not exist", async () => {
  Food.findById = async () => null;

  const res = mockRes();
  await acceptFood(mockReq({ params: { id: "nope" } }), res, next);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
});

test("acceptFood: 400 when the donation was already claimed", async () => {
  Food.findById = async () => doc({ status: "accepted" });

  const res = mockRes();
  await acceptFood(mockReq({ params: { id: "f1" } }), res, next);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /already been claimed/);
});

test("acceptFood: 400 when another user wins the race", async () => {
  Food.findById = async () => doc({ status: "pending" });
  Food.findOneAndUpdate = async () => null;

  const res = mockRes();
  await acceptFood(mockReq({ params: { id: "f1" } }), res, next);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /just claimed/);
});

// --- foodStats ------------------------------------------------------------

test("foodStats: reports donor, ngo and volunteer counts", async () => {
  Food.aggregate = async () => [
    { _id: "pending", count: 3 },
    { _id: "accepted", count: 2 },
    { _id: "completed", count: 1 }
  ];
  Food.countDocuments = async () => 6;
  const byRole = { donor: 4, ngo: 2, volunteer: 1 };
  User.countDocuments = async (filter) => byRole[filter.role] || 0;

  const res = mockRes();
  await foodStats(mockReq({ user: { id: "admin1", role: "admin" } }), res, next);

  assert.equal(res.body.data.total, 6);
  assert.deepEqual(res.body.data.status, { pending: 3, accepted: 2, completed: 1 });
  assert.deepEqual(res.body.data.users, { donor: 4, ngo: 2, volunteer: 1 });
});

test("foodStats: counts stay zero when the database is empty", async () => {
  Food.aggregate = async () => [];
  Food.countDocuments = async () => 0;
  User.countDocuments = async () => 0;

  const res = mockRes();
  await foodStats(mockReq({ user: { id: "admin1", role: "admin" } }), res, next);

  assert.equal(res.body.data.total, 0);
  assert.deepEqual(res.body.data.status, { pending: 0, accepted: 0, completed: 0 });
  assert.deepEqual(res.body.data.users, { donor: 0, ngo: 0, volunteer: 0 });
});
