// Address of the small ShelfScout online service (see the backend folder).
// It keeps the shared aisles and the anonymous usage counts. The service only
// answers the live app and this laptop (see ALLOWED_ORIGINS in
// backend/worker.js), so anywhere else SERVICE_API is empty: nothing is sent
// and the app works as before.

const LIVE_HOST = "akg1998.github.io";
const LIVE_API = "https://shelfscout-aisles.akshayghavale17.workers.dev";
const LOCAL_API = "http://localhost:8787"; // test service: "npm run dev" in the backend folder

const host = location.hostname;
export const SERVICE_API = host === LIVE_HOST ? LIVE_API : host === "localhost" ? LOCAL_API : "";
