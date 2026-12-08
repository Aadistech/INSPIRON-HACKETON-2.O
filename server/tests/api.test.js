const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { PassThrough } = require('node:stream');
const mongoose = require('mongoose');

const Student = require('../models/Student');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const { SAMPLE_JOBS } = require('../seed/seedJobs');

let app;
const useLiveMongo = Boolean(process.env.TEST_MONGO_URI);

function createInMemoryStore() {
  const stores = {
    students: [],
    jobs: [],
    applications: [],
    savedJobs: [],
  };

  function makeId() {
    return new mongoose.Types.ObjectId().toString();
  }

  function matchCondition(doc, query = {}) {
    return Object.entries(query).every(([key, cond]) => {
      if (key === '$or') {
        return cond.some((sub) => matchCondition(doc, sub));
      }
      const val = doc[key];
      if (cond instanceof RegExp) {
        if (Array.isArray(val)) return val.some((v) => cond.test(String(v)));
        return cond.test(String(val ?? ''));
      }
      if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
        if ('$gte' in cond) return Number(val) >= cond.$gte;
        if ('$all' in cond) {
          return cond.$all.every((rx) =>
            Array.isArray(val) && val.some((item) => rx.test(String(item)))
          );
        }
      }
      return String(val) === String(cond);
    });
  }

  function wrapQuery(resultOrArray, populator) {
    const q = {
      _items: resultOrArray,
      select() {
        return q;
      },
      sort(sortOpt) {
        if (Array.isArray(q._items)) {
          const desc = typeof sortOpt === 'string' ? sortOpt.startsWith('-') : true;
          const field =
            typeof sortOpt === 'string'
              ? sortOpt.replace(/^-/, '')
              : Object.keys(sortOpt)[0];
          q._items = [...q._items].sort((a, b) => {
            const av = new Date(a[field]).getTime() || Number(a[field]) || 0;
            const bv = new Date(b[field]).getTime() || Number(b[field]) || 0;
            return desc ? bv - av : av - bv;
          });
        }
        return q;
      },
      skip(n) {
        if (Array.isArray(q._items)) q._items = q._items.slice(n);
        return q;
      },
      limit(n) {
        if (Array.isArray(q._items)) q._items = q._items.slice(0, n);
        return q;
      },
      populate(field) {
        if (populator) q._items = populator(q._items, field);
        return q;
      },
      then(resolve, reject) {
        return Promise.resolve(q._items).then(resolve, reject);
      },
    };
    return q;
  }

  function attachStudentMethods(doc) {
    const instance = new Student(doc);
    instance._id = doc._id;
    instance.isNew = false;
    return Object.assign(doc, {
      comparePassword: (cand) => instance.comparePassword(cand),
      toJSON: () => {
        const clone = { ...doc };
        delete clone.password;
        return clone;
      },
    });
  }

  // Patch Mongoose Model methods cleanly for in-memory HTTP testing
  Student.findOne = (query) => {
    const found = stores.students.find((s) => matchCondition(s, query));
    return wrapQuery(found ? attachStudentMethods(found) : null);
  };
  Student.findById = (id) => {
    const found = stores.students.find((s) => s._id === String(id));
    return wrapQuery(found ? attachStudentMethods(found) : null);
  };
  Student.create = async (data) => {
    const doc = new Student(data);
    await doc.validate();
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(data.password, 4);
    const saved = {
      ...doc.toObject(),
      _id: makeId(),
      password: hashed,
      createdAt: new Date(),
    };
    stores.students.push(saved);
    return attachStudentMethods(saved);
  };
  Student.findByIdAndUpdate = (id, update) => {
    const idx = stores.students.findIndex((s) => s._id === String(id));
    if (idx === -1) return wrapQuery(null);
    Object.assign(stores.students[idx], update.$set || update);
    return wrapQuery(attachStudentMethods(stores.students[idx]));
  };

  Job.insertMany = async (items) => {
    for (const item of items) {
      const doc = new Job(item);
      await doc.validate();
      stores.jobs.push({ ...doc.toObject(), _id: makeId() });
    }
    return stores.jobs;
  };
  Job.find = (query = {}) => wrapQuery(stores.jobs.filter((j) => matchCondition(j, query)));
  Job.countDocuments = async (query = {}) =>
    stores.jobs.filter((j) => matchCondition(j, query)).length;
  Job.findById = (id) => {
    if (!mongoose.isValidObjectId(id)) {
      const err = new Error('CastError');
      err.name = 'CastError';
      return Promise.reject(err);
    }
    return wrapQuery(stores.jobs.find((j) => j._id === String(id)) || null);
  };
  Job.create = async (data) => {
    const doc = new Job(data);
    await doc.validate();
    const saved = { ...doc.toObject(), _id: makeId() };
    stores.jobs.push(saved);
    return saved;
  };
  Job.findByIdAndUpdate = async (id, update) => {
    const found = stores.jobs.find((j) => j._id === String(id));
    if (!found) return null;
    Object.assign(found, update);
    return found;
  };
  Job.findByIdAndDelete = async (id) => {
    const idx = stores.jobs.findIndex((j) => j._id === String(id));
    if (idx === -1) return null;
    const [removed] = stores.jobs.splice(idx, 1);
    return removed;
  };
  Job.aggregate = async () => {
    const counts = new Map();
    stores.jobs
      .filter((j) => j.isActive)
      .forEach((j) => counts.set(j.sourceName, (counts.get(j.sourceName) || 0) + 1));
    return Array.from(counts.entries()).map(([_id, activeListings]) => ({
      _id,
      activeListings,
    }));
  };

  function populateJob(items) {
    return items.map((item) => ({
      ...item,
      jobId: stores.jobs.find((j) => j._id === String(item.jobId)) || item.jobId,
    }));
  }

  Application.findOne = async (query) =>
    stores.applications.find((a) => matchCondition(a, query)) || null;
  Application.create = async (data) => {
    const doc = new Application(data);
    await doc.validate();
    const saved = {
      ...doc.toObject(),
      _id: makeId(),
      save: async function save() {
        return this;
      },
    };
    stores.applications.push(saved);
    return saved;
  };
  Application.find = (query = {}) =>
    wrapQuery(
      stores.applications.filter((a) => matchCondition(a, query)),
      populateJob
    );
  Application.findById = async (id) =>
    stores.applications.find((a) => a._id === String(id)) || null;

  SavedJob.findOne = async (query) =>
    stores.savedJobs.find((s) => matchCondition(s, query)) || null;
  SavedJob.create = async (data) => {
    const doc = new SavedJob(data);
    await doc.validate();
    const saved = { ...doc.toObject(), _id: makeId() };
    stores.savedJobs.push(saved);
    return saved;
  };
  SavedJob.find = (query = {}) =>
    wrapQuery(
      stores.savedJobs.filter((s) => matchCondition(s, query)),
      populateJob
    );
  SavedJob.findOneAndDelete = async (query) => {
    const idx = stores.savedJobs.findIndex((s) => matchCondition(s, query));
    if (idx === -1) return null;
    const [removed] = stores.savedJobs.splice(idx, 1);
    return removed;
  };
}

async function request(path, { method = 'GET', token, body } = {}) {
  const socket = new PassThrough();
  const req = new http.IncomingMessage(socket);
  req.method = method;
  req.url = path;
  req.headers = {
    host: 'localhost:5000',
    origin: 'http://localhost:5173',
  };

  let rawBody = '';
  if (body !== undefined) {
    rawBody = JSON.stringify(body);
    req.headers['content-type'] = 'application/json';
    req.headers['content-length'] = String(Buffer.byteLength(rawBody));
  }
  if (token) {
    req.headers.authorization = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    const res = new http.ServerResponse(req);
    const chunks = [];

    res.assignSocket(socket);
    res.write = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const text = Buffer.concat(chunks).toString('utf8');
      const bodyStart = text.indexOf('\r\n\r\n');
      const jsonText = bodyStart !== -1 ? text.slice(bodyStart + 4) : text;
      try {
        resolve({ status: res.statusCode, data: JSON.parse(jsonText) });
      } catch (err) {
        reject(new Error(`Failed to parse JSON response (${res.statusCode}): ${jsonText}`));
      }
    };

    app(req, res);
    if (rawBody) {
      req.push(rawBody);
    }
    req.push(null);
  });
}

test.before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_careerconnect';
  process.env.CLIENT_URL = 'http://localhost:5173';

  if (useLiveMongo) {
    await mongoose.connect(process.env.TEST_MONGO_URI);
    await Promise.all([
      Student.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
    ]);
  } else {
    createInMemoryStore();
  }

  await Job.insertMany(SAMPLE_JOBS);

  const { createApp } = require('../server');
  app = createApp();
});

test.after(async () => {
  if (useLiveMongo) {
    await mongoose.disconnect();
  }
});

test('Mongoose schemas enforce validation and unique indexes', async () => {
  const invalidJob = new Job({
    title: 'Bad URL Job',
    company: 'Demo Co',
    location: 'Mumbai',
    jobType: 'Internship',
    workMode: 'Remote',
    description: 'Test',
    eligibility: 'All',
    stipend: '₹10,000',
    deadline: new Date('2027-01-01'),
    applyUrl: 'javascript:alert(1)',
    sourceName: 'Internshala',
    sourceWebsite: 'https://internshala.com/',
    externalJobUrl: 'https://example.com/job',
  });
  await assert.rejects(() => invalidJob.validate(), /applyUrl must be a valid HTTPS URL/);

  const appIndexes = Application.schema.indexes();
  const hasUniqueAppIndex = appIndexes.some(
    ([fields, opts]) => fields.studentId === 1 && fields.jobId === 1 && opts.unique === true
  );
  assert.equal(hasUniqueAppIndex, true);

  const savedIndexes = SavedJob.schema.indexes();
  const hasUniqueSavedIndex = savedIndexes.some(
    ([fields, opts]) => fields.studentId === 1 && fields.jobId === 1 && opts.unique === true
  );
  assert.equal(hasUniqueSavedIndex, true);
});

test('Health endpoint returns healthy status', async () => {
  const res = await request('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
});

test('End-to-end API flow: Auth, Jobs, Sources, Apply, Tracker, Saved, Profile & Admin', async () => {
  // 1. Register student (attempting role: admin must default to student)
  const regRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Riya Patel',
      email: 'riya.patel@student.edu.in',
      password: 'Password123!',
      college: 'VJTI Mumbai',
      degree: 'B.Tech IT',
      year: '3rd Year',
      skills: ['React', 'JavaScript'],
      role: 'admin',
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.data.success, true);
  assert.ok(regRes.data.token);
  assert.equal(regRes.data.student.role, 'student');
  assert.equal(regRes.data.student.password, undefined);

  const studentToken = regRes.data.token;

  // 2. Duplicate email blocked
  const dupReg = await request('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Riya Duplicate',
      email: 'riya.patel@student.edu.in',
      password: 'Password123!',
    },
  });
  assert.equal(dupReg.status, 409);

  // 3. Login & invalid password check
  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'riya.patel@student.edu.in', password: 'WrongPassword' },
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'riya.patel@student.edu.in', password: 'Password123!' },
  });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.data.student.password, undefined);

  // 4. JWT Protected /api/auth/me
  const unauthMe = await request('/api/auth/me');
  assert.equal(unauthMe.status, 401);

  const authMe = await request('/api/auth/me', { token: studentToken });
  assert.equal(authMe.status, 200);
  assert.equal(authMe.data.student.email, 'riya.patel@student.edu.in');

  // 5. Jobs listing, filtering & sources
  const allJobs = await request('/api/jobs?limit=20');
  assert.equal(allJobs.status, 200);
  assert.equal(allJobs.data.total, 12);

  const prospleJobs = await request('/api/jobs?source=Prosple');
  assert.equal(prospleJobs.status, 200);
  assert.ok(prospleJobs.data.jobs.length > 0);
  assert.ok(prospleJobs.data.jobs.every((j) => j.sourceName === 'Prosple'));

  const internshalaMumbai = await request('/api/jobs?source=Internshala&location=Mumbai');
  assert.equal(internshalaMumbai.status, 200);
  assert.ok(internshalaMumbai.data.jobs.length > 0);

  const skillSearch = await request('/api/jobs?skills=React,Node.js');
  assert.equal(skillSearch.status, 200);
  assert.ok(skillSearch.data.jobs.length >= 1);

  const sourcesRes = await request('/api/sources');
  assert.equal(sourcesRes.status, 200);
  assert.equal(sourcesRes.data.sources.length, 4);

  // 6. Job details
  const targetJob = allJobs.data.jobs[0];
  const detailRes = await request(`/api/jobs/${targetJob._id}`);
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.data.job._id, targetJob._id);

  // 7. Student blocked from admin job creation
  const studentCreateJob = await request('/api/jobs', {
    method: 'POST',
    token: studentToken,
    body: { title: 'Unauthorized Role' },
  });
  assert.equal(studentCreateJob.status, 403);

  // 8. Apply workflow (authoritative redirectUrl, Clicked Apply, no duplicates)
  const applyRes = await request(`/api/applications/apply/${targetJob._id}`, {
    method: 'POST',
    token: studentToken,
    body: { redirectUrl: 'https://evil.example.org/phish' },
  });
  assert.equal(applyRes.status, 201);
  assert.equal(applyRes.data.application.status, 'Clicked Apply');
  assert.equal(applyRes.data.redirectUrl, targetJob.applyUrl);

  const appId = applyRes.data.application._id;

  const dupApply = await request(`/api/applications/apply/${targetJob._id}`, {
    method: 'POST',
    token: studentToken,
  });
  assert.equal(dupApply.status, 409);

  // Confirm submitted
  const confirmRes = await request(`/api/applications/${appId}/confirm`, {
    method: 'PATCH',
    token: studentToken,
  });
  assert.equal(confirmRes.status, 200);
  assert.equal(confirmRes.data.application.status, 'Submitted (student-confirmed)');

  // Update status
  const statusRes = await request(`/api/applications/${appId}/status`, {
    method: 'PATCH',
    token: studentToken,
    body: { status: 'Shortlisted' },
  });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.application.status, 'Shortlisted');

  const myApps = await request('/api/applications/my', { token: studentToken });
  assert.equal(myApps.status, 200);
  assert.equal(myApps.data.count, 1);

  // 9. Saved Jobs & duplicate prevention
  const saveRes = await request(`/api/saved-jobs/${targetJob._id}`, {
    method: 'POST',
    token: studentToken,
  });
  assert.equal(saveRes.status, 201);

  const dupSave = await request(`/api/saved-jobs/${targetJob._id}`, {
    method: 'POST',
    token: studentToken,
  });
  assert.equal(dupSave.status, 409);

  const getSaved = await request('/api/saved-jobs', { token: studentToken });
  assert.equal(getSaved.status, 200);
  assert.equal(getSaved.data.count, 1);

  const delSaved = await request(`/api/saved-jobs/${targetJob._id}`, {
    method: 'DELETE',
    token: studentToken,
  });
  assert.equal(delSaved.status, 200);

  // 10. Student Profile update
  const updateProfile = await request('/api/students/profile', {
    method: 'PUT',
    token: studentToken,
    body: {
      college: 'COEP Technological University',
      skills: ['React', 'Node.js', 'MongoDB'],
      resumeUrl: 'https://example.com/resumes/riya-patel.pdf',
      role: 'admin',
    },
  });
  assert.equal(updateProfile.status, 200);
  assert.equal(updateProfile.data.profile.college, 'COEP Technological University');
  assert.equal(updateProfile.data.profile.role, 'student');
  assert.equal(updateProfile.data.profile.password, undefined);

  // 11. Admin CRUD & expired deadline rejection
  await Student.create({
    name: 'Portal Admin',
    email: 'admin@careerconnect.example.com',
    password: 'AdminPassword123!',
    role: 'admin',
  });
  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@careerconnect.example.com',
      password: 'AdminPassword123!',
    },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const createdJobRes = await request('/api/jobs', {
    method: 'POST',
    token: adminToken,
    body: {
      title: 'Expired Demo Internship',
      company: 'TestCorp (Demo)',
      location: 'Mumbai',
      jobType: 'Internship',
      workMode: 'Remote',
      description: 'Expired opportunity test',
      eligibility: 'All students',
      skills: ['JavaScript'],
      stipend: '₹15,000 / month',
      deadline: '2020-01-01T00:00:00.000Z',
      applyUrl: 'https://example.com/demo-apply/expired',
      sourceName: 'Internshala',
    },
  });
  assert.equal(createdJobRes.status, 201);
  const expiredJobId = createdJobRes.data.job._id;

  const applyExpired = await request(`/api/applications/apply/${expiredJobId}`, {
    method: 'POST',
    token: studentToken,
  });
  assert.equal(applyExpired.status, 400);

  const delJobRes = await request(`/api/jobs/${expiredJobId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delJobRes.status, 200);
});
