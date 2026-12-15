import test from 'node:test';
import assert from 'node:assert/strict';
import Task from '../src/models/Task.js';
import Activity from '../src/models/Activity.js';
import User from '../src/models/User.js';
import config from '../src/config/env.js';
import {
  getTasks,
  getTaskAnalytics,
  updateTask,
} from '../src/controllers/taskController.js';
import { forgotPassword } from '../src/controllers/authController.js';
import { updateProfile } from '../src/controllers/userController.js';
import {
  registerValidation,
  profileUpdateValidation,
} from '../src/middleware/validateMiddleware.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    cookies: [],
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    },
  };
  return res;
};

const runValidationChain = async (chains, body) => {
  const req = { body: { ...body }, params: {}, query: {} };
  const res = createMockRes();
  for (const middleware of chains) {
    let nextCalled = false;
    await middleware(req, res, () => {
      nextCalled = true;
    });
    if (!nextCalled) {
      return { req, res, passed: false };
    }
  }
  return { req, res, passed: true };
};

test('getTasks preserves status filter when overdue=true and returns empty for Completed+overdue', async () => {
  const originalFind = Task.find;
  const originalCount = Task.countDocuments;
  const originalDistinct = Task.distinct;

  const capturedQueries = [];
  Task.find = (q) => {
    capturedQueries.push(q);
    return {
      sort: () => ({ skip: () => ({ limit: async () => [] }) }),
    };
  };
  Task.countDocuments = async () => 0;
  Task.distinct = async () => ['Work'];

  try {
    const reqPending = {
      user: { _id: 'user-1' },
      query: { status: 'Pending', overdue: 'true' },
    };
    const resPending = createMockRes();
    await getTasks(reqPending, resPending, (err) => {
      throw err;
    });
    assert.equal(resPending.statusCode, 200);
    assert.equal(capturedQueries[0].status, 'Pending');
    assert.ok(capturedQueries[0].dueDate.$lt instanceof Date);

    const reqCompleted = {
      user: { _id: 'user-1' },
      query: { status: 'Completed', overdue: 'true' },
    };
    const resCompleted = createMockRes();
    await getTasks(reqCompleted, resCompleted, (err) => {
      throw err;
    });
    assert.equal(resCompleted.statusCode, 200);
    assert.deepEqual(resCompleted.body.tasks, []);
    assert.equal(capturedQueries.length, 1);
  } finally {
    Task.find = originalFind;
    Task.countDocuments = originalCount;
    Task.distinct = originalDistinct;
  }
});

test('getTasks applies startDate and endDate filters on dueDate', async () => {
  const originalFind = Task.find;
  const originalCount = Task.countDocuments;
  const originalDistinct = Task.distinct;

  let capturedQuery = null;
  Task.find = (q) => {
    capturedQuery = q;
    return {
      sort: () => ({ skip: () => ({ limit: async () => [] }) }),
    };
  };
  Task.countDocuments = async () => 0;
  Task.distinct = async () => [];

  try {
    const req = {
      user: { _id: 'user-1' },
      query: {
        startDate: '2026-12-01T00:00:00.000Z',
        endDate: '2026-12-31T23:59:59.999Z',
      },
    };
    const res = createMockRes();
    await getTasks(req, res, (err) => {
      throw err;
    });
    assert.equal(res.statusCode, 200);
    assert.equal(capturedQuery.dueDate.$gte.toISOString(), '2026-12-01T00:00:00.000Z');
    assert.equal(capturedQuery.dueDate.$lte.toISOString(), '2026-12-31T23:59:59.999Z');
  } finally {
    Task.find = originalFind;
    Task.countDocuments = originalCount;
    Task.distinct = originalDistinct;
  }
});

test('getTaskAnalytics formats weeklyTrend dates in local calendar matching weekday labels', async () => {
  const originalTaskFind = Task.find;
  const originalActivityFind = Activity.find;

  Task.find = () => ({ sort: async () => [] });
  Activity.find = () => ({ sort: () => ({ limit: async () => [] }) });

  try {
    const req = { user: { _id: 'user-1' } };
    const res = createMockRes();
    await getTaskAnalytics(req, res, (err) => {
      throw err;
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.weeklyTrend.length, 7);

    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (const entry of res.body.weeklyTrend) {
      const [y, m, d] = entry.date.split('-').map(Number);
      const localDay = new Date(y, m - 1, d).getDay();
      assert.equal(entry.day, dayLabels[localDay]);
    }
  } finally {
    Task.find = originalTaskFind;
    Activity.find = originalActivityFind;
  }
});

test('updateTask logs updated (not completed) when editing an already-completed task and defaults empty category', async () => {
  const originalFindById = Task.findById;
  const originalActivityCreate = Activity.create;

  const loggedActivities = [];
  const fakeTask = {
    _id: 'task-1',
    userId: 'user-1',
    title: 'Old Title',
    description: '',
    priority: 'Medium',
    status: 'Completed',
    category: 'Work',
    dueDate: new Date('2026-12-20T10:00:00Z'),
    async save() {
      return this;
    },
  };

  Task.findById = async () => fakeTask;
  Activity.create = async (doc) => {
    loggedActivities.push(doc);
    return doc;
  };

  try {
    const req = {
      params: { id: 'task-1' },
      user: { _id: 'user-1' },
      body: { title: 'Updated Title', category: '' },
    };
    const res = createMockRes();
    await updateTask(req, res, (err) => {
      throw err;
    });

    assert.equal(res.statusCode, 200);
    assert.equal(fakeTask.category, 'General');
    assert.equal(loggedActivities.length, 1);
    assert.equal(loggedActivities[0].action, 'updated');
  } finally {
    Task.findById = originalFindById;
    Activity.create = originalActivityCreate;
  }
});

test('forgotPassword uses first CLIENT_URL origin when comma-separated', async () => {
  const originalFindOne = User.findOne;
  const originalClientUrl = config.clientUrl;
  const originalSmtpHost = config.smtp.host;

  config.clientUrl = 'https://app.growsync.dev, http://localhost:5173';
  config.smtp.host = '';

  const fakeUser = {
    name: '<script>alert(1)</script>',
    email: 'user@example.com',
    getResetPasswordToken: () => 'abc123token',
    async save() {
      return this;
    },
  };
  User.findOne = async () => fakeUser;

  const originalInfo = console.info;
  let capturedEmailText = '';
  console.info = (_label, payload) => {
    capturedEmailText = payload?.text || '';
  };

  try {
    const req = { body: { email: 'user@example.com' } };
    const res = createMockRes();
    await forgotPassword(req, res, (err) => {
      throw err;
    });
    assert.equal(res.statusCode, 200);
    assert.ok(
      capturedEmailText.includes('https://app.growsync.dev/reset-password/abc123token')
    );
    assert.ok(!capturedEmailText.includes(','));
  } finally {
    User.findOne = originalFindOne;
    config.clientUrl = originalClientUrl;
    config.smtp.host = originalSmtpHost;
    console.info = originalInfo;
  }
});

test('updateProfile whitelists preferences fields only', async () => {
  const originalFindById = User.findById;

  const fakeUser = {
    _id: 'user-1',
    name: 'Alice',
    email: 'alice@example.com',
    profileImage: '',
    role: 'user',
    preferences: {
      theme: 'light',
      defaultView: 'grid',
      emailNotifications: true,
      toObject() {
        return {
          theme: this.theme,
          defaultView: this.defaultView,
          emailNotifications: this.emailNotifications,
        };
      },
    },
    async save() {
      return this;
    },
  };
  User.findById = async () => fakeUser;

  try {
    const req = {
      user: { _id: 'user-1' },
      body: {
        preferences: {
          theme: 'dark',
          injectedField: 'should-be-ignored',
        },
      },
    };
    const res = createMockRes();
    await updateProfile(req, res, (err) => {
      throw err;
    });
    assert.equal(res.statusCode, 200);
    assert.equal(fakeUser.preferences.theme, 'dark');
    assert.equal(fakeUser.preferences.defaultView, 'grid');
    assert.equal('injectedField' in fakeUser.preferences, false);
  } finally {
    User.findById = originalFindById;
  }
});

test('validation preserves Gmail dots and +subaddress and rejects unsafe profileImage URLs', async () => {
  const regResult = await runValidationChain(registerValidation, {
    name: 'Jane Doe',
    email: 'Jane.Doe+work@gmail.com',
    password: 'password123',
  });
  assert.equal(regResult.passed, true);
  assert.equal(regResult.req.body.email, 'jane.doe+work@gmail.com');

  const badImgResult = await runValidationChain(profileUpdateValidation, {
    profileImage: 'javascript:alert(1)',
  });
  assert.equal(badImgResult.passed, false);
  assert.equal(badImgResult.res.statusCode, 400);

  const goodImgResult = await runValidationChain(profileUpdateValidation, {
    profileImage: 'https://example.com/avatar.png',
    preferences: { theme: 'dark', defaultView: 'board', emailNotifications: false },
  });
  assert.equal(goodImgResult.passed, true);
});
