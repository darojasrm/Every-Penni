import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Middleware to verify JWT
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; // "Bearer TOKEN"
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ error: "No token provided" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    // 401 (not 403) so the frontend can treat any auth failure as "log in again".
    if (err) return res.status(401).json({ error: "Session expired" });
    req.user = user; // store user info in request
    next();
  });
};
