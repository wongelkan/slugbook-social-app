import 'dotenv/config';
import server from './app.js';

const port = process.env.PORT || 3010;

server.listen(port, () => {
  console.log(`slugbook api running at http://localhost:${port}/api/v0`);
  console.log(`api docs at http://localhost:${port}/api/v0/docs`);
});
