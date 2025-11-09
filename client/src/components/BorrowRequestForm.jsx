import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  Snackbar
} from "@mui/material";
import api from "../api";

export default function BorrowRequestForm({ open, onClose, equipment, onSuccess }) {
  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });

  const token = localStorage.getItem("token");

  const handleSubmit = async () => {
    try {
      await api.post(
        "/borrow",
        {
          equipment_id: equipment.id,
          quantity,
          start_date: startDate,
          end_date: endDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAlert({ open: true, message: "Request submitted", severity: "success" });
      setTimeout(() => {
        setAlert({ ...alert, open: false });
        onSuccess();
        onClose();
      }, 1000);
    } catch (err) {
      setAlert({ open: true, message: err.response?.data?.error || "Request failed", severity: "error" });
    }
  };

  const closeAlert = () => setAlert({ ...alert, open: false });

  return (
    <>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Request {equipment.name}</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="Quantity" type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          <TextField label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} InputLabelProps={{ shrink: true }} />
          <TextField label="End date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} InputLabelProps={{ shrink: true }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Request</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={alert.open} autoHideDuration={2000} onClose={closeAlert} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={alert.severity} onClose={closeAlert} sx={{ width: "100%" }}>{alert.message}</Alert>
      </Snackbar>
    </>
  );
}
