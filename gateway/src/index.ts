import express from "express";
import axios from "axios";

const app = express();
app.use(express.json());

const AUTH_API_URL = process.env.AUTH_API_URL || "http://localhost:5001";
const BILLING_API_URL = process.env.BILLING_API_URL || "http://localhost:5002";

// Login — proxies to auth-api
app.post("/login", async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/api/auth/login`, {
      email: req.body.email,
      password: req.body.password,
    });
    const { token, email, role } = response.data;
    res.json({ token, email, role });
  } catch (err: any) {
    res.status(err.response?.status || 500).json({ error: "Authentication failed" });
  }
});

// Get user profile — calls auth-api
app.get("/users/:id", async (req, res) => {
  try {
    const response = await axios.get(`${AUTH_API_URL}/api/auth/users/${req.params.id}`);
    const { id, email, name, status, createdAt } = response.data;
    res.json({ id, email, name, status, createdAt });
  } catch (err: any) {
    res.status(err.response?.status || 500).json({ error: "Failed to fetch user" });
  }
});

// List all users — calls auth-api
app.get("/users", async (req, res) => {
  try {
    const response = await axios.get(`${AUTH_API_URL}/api/auth/users`);
    const { users, total } = response.data;
    res.json({ users, total });
  } catch (err: any) {
    res.status(err.response?.status || 500).json({ error: "Failed to list users" });
  }
});

// Charge a user — calls billing-service
app.post("/charge", async (req, res) => {
  try {
    const response = await axios.post(`${BILLING_API_URL}/api/billing/charge`, {
      user_id: req.body.userId,
      amount: req.body.amount,
      currency: req.body.currency || "USD",
      description: req.body.description,
      user_email : "test@gmail.com"
    });
    const { charge_id, user_id, user_email, amount, currency, status } = response.data;
    res.json({ chargeId: charge_id, userId: user_id, userEmail: user_email, amount, currency, status });
  } catch (err: any) {
    res.status(err.response?.status || 500).json({ error: "Charge failed" });
  }
});

// Get invoice — calls billing-service
app.get("/invoices/:userId", async (req, res) => {
  try {
    const response = await axios.get(
      `${BILLING_API_URL}/api/billing/invoices/${req.params.userId}`
    );
    const { invoice_id, user_id, user_name, charges, total } = response.data;
    res.json({ invoiceId: invoice_id, userId: user_id, userName: user_name, charges, total });
  } catch (err: any) {
    res.status(err.response?.status || 500).json({ error: "Failed to fetch invoice" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Gateway running on port ${PORT}`);
});
