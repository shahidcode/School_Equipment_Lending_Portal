import { useState, useEffect } from "react";
import {
  Typography,
  Container,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../api";
import Navbar from "../components/Navbar";

export default function BorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const fetchRequests = async () => {
    try {
      const res = await api.get("/borrow", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching borrow requests:", err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/borrow/${id}/${action}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlert({ open: true, message: `Request ${action}ed successfully!`, severity: "success" });
      fetchRequests();
    } catch (err) {
      console.error(err);
      setAlert({
        open: true,
        message: err.response?.data?.error || `Failed to ${action} request`,
        severity: "error",
      });
    }
  };

  const handleCloseAlert = () => setAlert({ ...alert, open: false });

  return (
    <>
      <Navbar />
      <Container sx={{ mt: 5 }}>
        <Typography variant="h5" gutterBottom>
          Borrow Requests Management
        </Typography>

        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>ID</b></TableCell>
                <TableCell><b>Student</b></TableCell>
                <TableCell><b>Equipment</b></TableCell>
                <TableCell><b>Category</b></TableCell>
                <TableCell><b>Qty</b></TableCell>
                <TableCell><b>Start</b></TableCell>
                <TableCell><b>End</b></TableCell>
                <TableCell><b>Status</b></TableCell>
                {user.role !== "student" && <TableCell><b>Actions</b></TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map((req, index) => (
                <TableRow key={req.id}>
                  <TableCell>{index+1}</TableCell>
                  <TableCell>{req.user_name}</TableCell>
                  <TableCell>{req.equipment_name}</TableCell>
                  <TableCell>{req.category}</TableCell>
                  <TableCell>{req.quantity}</TableCell>
                  <TableCell>{new Date(req.start_date).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(req.end_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color:
                          req.status === "PENDING" ? "#FFC107" :
                          req.status === "APPROVED" ? "#4CAF50" :
                          req.status === "REJECTED" ? "#F44336" :
                          "#2196F3",
                      }}
                    >
                      {req.status}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {(req.status === "PENDING" && user.role !== "student") && (
                      <>
                        <Button
                          variant="contained"
                          size="small"
                          color="success"
                          onClick={() => handleAction(req.id, "approve")}
                          sx={{ textTransform: "none", mr: 1 }}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          color="error"
                          onClick={() => handleAction(req.id, "reject")}
                          sx={{ textTransform: "none" }}
                        >
                          Reject
                        </Button>
                      </>
                    )}

                    {req.status === "APPROVED" && (
                      <Button
                        variant="contained"
                        size="small"
                        color="info"
                        onClick={() => handleAction(req.id, "return")}
                        sx={{ textTransform: "none" }}
                      >
                        Mark Returned
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Snackbar
          open={alert.open}
          autoHideDuration={2000}
          onClose={handleCloseAlert}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity={alert.severity} onClose={handleCloseAlert} sx={{ width: "100%" }}>
            {alert.message}
          </Alert>
        </Snackbar>
      </Container>
    </>
  );
}
