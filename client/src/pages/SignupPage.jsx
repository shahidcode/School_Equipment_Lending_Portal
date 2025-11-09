import { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  MenuItem,
  Link,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../api";
import { useNavigate, Link as RouterLink } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async () => {
    try {
      await api.post("/auth/signup", form);
      setAlert({ open: true, message: "Signup successful! Redirecting to login", severity: "success" });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setAlert({
        open: true,
        message: err.response?.data?.error || "Signup failed",
        severity: "error",
      });
    }
  };

  const handleClose = () => setAlert({ ...alert, open: false });

  return (
    <Container maxWidth="xs" sx={{ mt: 10 }}>
      <Typography variant="h5" gutterBottom align="center">
        Signup
      </Typography>
      <Box display="flex" flexDirection="column" gap={2}>
        <TextField label="Name" name="name" value={form.name} onChange={handleChange} fullWidth />
        <TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth />
        <TextField
          label="Password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          fullWidth
        />
        <TextField select label="Role" name="role" value={form.role} onChange={handleChange}>
          <MenuItem value="student">Student</MenuItem>
          <MenuItem value="staff">Staff</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
        </TextField>
        <Button variant="contained" onClick={handleSignup}>
          Signup
        </Button>

        <Typography variant="body2" align="center">
          Already have an account?{" "}
          <Link component={RouterLink} to="/login" underline="hover">
            Login here
          </Link>
        </Typography>
      </Box>

      <Snackbar
        open={alert.open}
        autoHideDuration={2000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={alert.severity} onClose={handleClose} sx={{ width: "100%" }}>
          {alert.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
