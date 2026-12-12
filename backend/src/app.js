import express from 'express';
import cors from 'cors';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import yaml from 'js-yaml';
import swaggerUi from 'swagger-ui-express';
import OpenApiValidator from 'express-openapi-validator';

import {login} from './router/login.js';
import {checkAuth} from './middleware/auth.js';
import {
  getPosts, createPost, updatePost, deletePost, likePost, unlikePost,
} from './router/posts.js';
import {getSavedPosts, savePost, unsavePost} from './router/savedPost.js';
import {getGroups} from './router/groups.js';
import {getGroupPosts, createGroupPost} from './router/groupPosts.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const specPath = path.join(here, '..', 'api', 'openapi.yaml');

const app = express();
app.use(express.json());
app.use(express.urlencoded({extended: false}));

// dev and preview frontends run on other ports
app.use(cors({origin: ['http://localhost:3000', 'http://localhost:4173']}));

// interactive api docs
const spec = yaml.load(fs.readFileSync(specPath, 'utf8'));
app.use('/api/v0/docs', swaggerUi.serve, swaggerUi.setup(spec));

// reject anything that doesn't match the openapi spec
app.use(OpenApiValidator.middleware({
  apiSpec: specPath,
  validateRequests: true,
  validateResponses: true,
}));

app.post('/api/v0/login', login);

app.get('/api/v0/post', checkAuth, getPosts);
app.post('/api/v0/post', checkAuth, createPost);
app.put('/api/v0/post/:id', checkAuth, updatePost);
app.delete('/api/v0/post/:id', checkAuth, deletePost);
app.post('/api/v0/post/:id/like', checkAuth, likePost);
app.delete('/api/v0/post/:id/like', checkAuth, unlikePost);

app.get('/api/v0/saved', checkAuth, getSavedPosts);
app.post('/api/v0/saved/:postId', checkAuth, savePost);
app.delete('/api/v0/saved/:postId', checkAuth, unsavePost);

app.get('/api/v0/group', checkAuth, getGroups);
app.get('/api/v0/group/:id/post', checkAuth, getGroupPosts);
app.post('/api/v0/group/:id/post', checkAuth, createGroupPost);

// validator and route errors come back as json
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    message: err.message,
    errors: err.errors,
  });
});

const server = http.createServer(app);

export default server;
export {app};
