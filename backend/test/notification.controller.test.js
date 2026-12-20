"use strict";

// Unit tests for the notification controller — getPreferences & updatePreferences.
// Runs with Node's built-in test runner:
//
//   npm test          (i.e. node --test)
//
// The controllers are tested in isolation by stubbing the mongoose model
// statics — no database required.

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const User = require("../src/models/user.model");
const {
  getPreferences,
  updatePreferences,
} = require("../src/controllers/notification.controller");

// --- Test doubles ---------------------------------------------------------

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
  body: {},
  params: {},
  ...overrides,
});

const next = (err) => {
  if (err) throw err;
};

// --- Save & restore model statics -----------------------------------------

let originalFindById;
let originalFindByIdAndUpdate;

beforeEach(() => {
  originalFindById = User.findById;
  originalFindByIdAndUpdate = User.findByIdAndUpdate;
});

afterEach(() => {
  User.findById = originalFindById;
  User.findByIdAndUpdate = originalFindByIdAndUpdate;
});

// Helper: create a chainable .select() stub that returns a user doc
const userDoc = (overrides = {}) => {
  const doc = {
    notificationPreferences: undefined,
    emailNotificationPreferences: undefined,
    ...overrides,
  };
  const chainable = {
    select: () => chainable,
    then: (resolve) => resolve(doc),
  };
  return chainable;
};

const chain = (value) => ({
  select: () => chain(value),
  then: (resolve) => resolve(value),
});

// --- getPreferences -------------------------------------------------------

test("getPreferences: returns all defaults when user has no stored preferences", async () => {
  User.findById = () => userDoc({ notificationPreferences: undefined, emailNotificationPreferences: undefined });

  const res = mockRes();
  await getPreferences(mockReq(), res, next);

  assert.equal(res.body.success, true);
  const prefs = res.body.data.preferences;
  assert.equal(typeof prefs, "object");
  // Every default key should be present and true
  assert.equal(prefs.food_added, true);
  assert.equal(prefs.food_accepted, true);
  assert.equal(prefs.food_completed, true);
  assert.equal(prefs.food_deleted, true);
  assert.equal(prefs.ngo_approved, true);
  assert.equal(prefs.ngo_rejected, true);
  assert.equal(prefs.user_created, true);
  assert.equal(prefs.user_deleted, true);
  assert.equal(prefs.system, true);
  // emailPreferences should also be returned
  const emailPrefs = res.body.data.emailPreferences;
  assert.equal(typeof emailPrefs, "object");
  assert.equal(emailPrefs.food_added, true);
});

test("getPreferences: stored prefs override defaults", async () => {
  // Simulate a user who disabled food_added and ngo_rejected
  User.findById = () =>
    userDoc({
      notificationPreferences: new Map([
        ["food_added", false],
        ["ngo_rejected", false],
      ]),
      emailNotificationPreferences: new Map([
        ["food_accepted", false],
      ]),
    });

  const res = mockRes();
  await getPreferences(mockReq(), res, next);

  assert.equal(res.body.success, true);
  const prefs = res.body.data.preferences;
  assert.equal(prefs.food_added, false); // overridden
  assert.equal(prefs.ngo_rejected, false); // overridden
  assert.equal(prefs.food_accepted, true); // default preserved
  assert.equal(prefs.system, true); // default preserved
  // emailPreferences should reflect stored overrides
  const emailPrefs = res.body.data.emailPreferences;
  assert.equal(emailPrefs.food_accepted, false); // overridden
  assert.equal(emailPrefs.food_added, true); // default preserved
});

test("getPreferences: returns empty object defaults when stored is a plain object", async () => {
  // This is the exact scenario that caused the original crash —
  // notificationPreferences is a plain {} instead of a Map.
  User.findById = () =>
    userDoc({
      notificationPreferences: {},
      emailNotificationPreferences: {},
    });

  const res = mockRes();
  await getPreferences(mockReq(), res, next);

  assert.equal(res.body.success, true);
  const prefs = res.body.data.preferences;
  // All defaults should be present
  assert.equal(prefs.food_added, true);
  assert.equal(prefs.food_accepted, true);
  assert.equal(prefs.system, true);
});

test("getPreferences: returns 404 when user not found", async () => {
  User.findById = () => {
    const chainable = {
      select: () => chainable,
      then: (resolve) => resolve(null),
    };
    return chainable;
  };

  const res = mockRes();
  await getPreferences(mockReq(), res, next);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
});

// --- updatePreferences ----------------------------------------------------

test("updatePreferences: saves allowed preference keys", async () => {
  let capturedUpdate = null;
  User.findByIdAndUpdate = (id, update, opts) => {
    capturedUpdate = { id, update, opts };
    return userDoc({
      notificationPreferences: new Map([
        ["food_added", false],
        ["food_accepted", true],
      ]),
    });
  };

  const res = mockRes();
  await updatePreferences(
    mockReq({
      body: {
        preferences: { food_added: false, food_accepted: true },
      },
    }),
    res,
    next
  );

  assert.equal(res.body.success, true);
  assert.deepEqual(capturedUpdate.update.notificationPreferences, {
    food_added: false,
    food_accepted: true,
  });
});

test("updatePreferences: ignores unknown preference keys", async () => {
  let capturedUpdate = null;
  User.findByIdAndUpdate = (id, update, opts) => {
    capturedUpdate = { id, update, opts };
    return userDoc({ notificationPreferences: new Map() });
  };

  const res = mockRes();
  await updatePreferences(
    mockReq({
      body: {
        preferences: {
          food_added: false,
          bogus_key: true, // should be stripped
        },
      },
    }),
    res,
    next
  );

  assert.equal(res.body.success, true);
  // Only the allowed key should be present
  assert.deepEqual(capturedUpdate.update.notificationPreferences, {
    food_added: false,
  });
});

test("updatePreferences: returns 400 when both preferences and emailPreferences are missing", async () => {
  const res = mockRes();
  await updatePreferences(mockReq({ body: {} }), res, next);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("updatePreferences: saves emailPreferences when provided", async () => {
  let capturedUpdate = null;
  User.findByIdAndUpdate = (id, update, opts) => {
    capturedUpdate = { id, update, opts };
    return userDoc({
      notificationPreferences: new Map(),
      emailNotificationPreferences: new Map([["food_added", false]]),
    });
  };

  const res = mockRes();
  await updatePreferences(
    mockReq({
      body: {
        emailPreferences: { food_added: false },
      },
    }),
    res,
    next
  );

  assert.equal(res.body.success, true);
  assert.deepEqual(capturedUpdate.update.emailNotificationPreferences, {
    food_added: false,
  });
});
