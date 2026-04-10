import 'dotenv/config';
import app from './app';
import { startCronJobs } from './jobs/newsFetcher';

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`[API] Server running on http://localhost:${PORT}`);
  startCronJobs();
});
